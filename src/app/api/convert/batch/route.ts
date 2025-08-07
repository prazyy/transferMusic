import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { withRequestLogging, logger } from "@/lib/logger"
import { conversionQueue } from "@/lib/queue"
import { redis } from "@/lib/redis"

export async function POST(request: NextRequest) {
  const log = withRequestLogging(request)
  
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.spotify?.accessToken || !session?.google?.accessToken) {
      log.warn("Unauthorized access attempt")
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { playlistIds } = await request.json()
    
    if (!playlistIds || !Array.isArray(playlistIds) || playlistIds.length === 0) {
      log.warn("Invalid playlist IDs provided", { playlistIds })
      return NextResponse.json({
        error: "Playlist IDs array is required"
      }, { status: 400 })
    }

    const conversionId = `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    const jobPromises = playlistIds.map(playlistId =>
      conversionQueue.add("convert-playlist", {
        playlistId,
        accessToken: session.spotify!.accessToken,
        conversionId,
      })
    )
    
    const jobs = await Promise.all(jobPromises)
    
    await redis.set(`conversion:${conversionId}:total`, playlistIds.length)

    log.info("Batch conversion started", { conversionId, count: playlistIds.length })

    return NextResponse.json({
      conversionId,
      jobIds: jobs.map(job => job.id),
      message: "Conversion started",
    })
  } catch (error) {
    log.error("Error starting batch conversion", { error })
    return NextResponse.json(
      { error: "Failed to start conversion" },
      { status: 500 }
    )
  }
}

export async function convertSinglePlaylist(playlistId: string, accessToken: string) {
  // Fetch playlist details
  const playlistResponse = await fetch(
    `${process.env.NEXTAUTH_URL}/api/playlists/spotify/${playlistId}/tracks`,
    {
      headers: { Authorization: `Bearer ${accessToken}` }
    }
  )
  
  if (!playlistResponse.ok) {
    throw new Error("Failed to fetch playlist tracks")
  }

  const { tracks } = await playlistResponse.json()
  
  // Get playlist info
  const playlistInfoResponse = await fetch(
    `https://api.spotify.com/v1/playlists/${playlistId}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` }
    }
  )
  
  const playlistInfo = await playlistInfoResponse.json()
  const playlistName = playlistInfo.name

  // Create YouTube playlist
  const createPlaylistResponse = await fetch(
    `${process.env.NEXTAUTH_URL}/api/youtube/playlist/create`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        title: playlistName,
        description: `Converted from Spotify playlist: ${playlistName}`,
      }),
    }
  )

  if (!createPlaylistResponse.ok) {
    throw new Error("Failed to create YouTube playlist")
  }

  const { playlistId: youtubePlaylistId, url: youtubePlaylistUrl } = 
    await createPlaylistResponse.json()

  // Convert tracks sequentially to maintain order
  const failedMatches = []
  let successfulMatches = 0

  for (let i = 0; i < tracks.length; i++) {
    const track = tracks[i]
    
    try {
      // Search for the track on YouTube
      const searchResponse = await fetch(
        `${process.env.NEXTAUTH_URL}/api/youtube/search`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ track }),
        }
      )

      if (searchResponse.ok) {
        const { match } = await searchResponse.json()
        
        if (match) {
          // Add to YouTube playlist with position to maintain order
          const addResponse = await fetch(
            `${process.env.NEXTAUTH_URL}/api/youtube/playlist/add-video`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`,
              },
              body: JSON.stringify({
                playlistId: youtubePlaylistId,
                videoId: match.videoId,
                position: i,
              }),
            }
          )

          if (addResponse.ok) {
            successfulMatches++
          } else {
            failedMatches.push({
              track,
              reason: "Failed to add to YouTube playlist",
            })
          }
        } else {
          failedMatches.push({
            track,
            reason: "No suitable match found on YouTube",
          })
        }
      } else {
        failedMatches.push({
          track,
          reason: "Search failed",
        })
      }
    } catch (error) {
      failedMatches.push({
        track,
        reason: `Error: ${error instanceof Error ? error.message : "Unknown error"}`,
      })
    }

    // Add delay between requests to respect rate limits
    await new Promise(resolve => setTimeout(resolve, 1000))
  }

  return {
    playlistId,
    playlistName,
    totalTracks: tracks.length,
    successfulMatches,
    failedMatches,
    youtubePlaylistId,
    youtubePlaylistUrl,
  }
}

// GET endpoint to check conversion progress
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const conversionId = searchParams.get("conversionId")
  
  if (!conversionId) {
    return NextResponse.json({ error: "Conversion ID required" }, { status: 400 })
  }

  const total = await redis.get(`conversion:${conversionId}:total`)
  const results = await redis.lrange(`conversion:${conversionId}:results`, 0, -1)
  
  return NextResponse.json({
    total,
    completed: results.length,
    results: results.map(r => JSON.parse(r)),
  })
}
