import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

// In-memory storage for conversion progress (in production, use Redis or database)
const conversionProgress = new Map()

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !session.accessToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { playlistIds } = await request.json()
    
    if (!playlistIds || !Array.isArray(playlistIds) || playlistIds.length === 0) {
      return NextResponse.json({ 
        error: "Playlist IDs array is required" 
      }, { status: 400 })
    }

    // Generate a unique conversion ID
    const conversionId = `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    // Initialize progress tracking
    conversionProgress.set(conversionId, {
      status: "starting",
      totalPlaylists: playlistIds.length,
      completedPlaylists: 0,
      currentPlaylist: null,
      results: [],
      startTime: new Date(),
    })

    // Start the conversion process asynchronously
    processConversion(conversionId, playlistIds, session.accessToken)
      .catch(error => {
        console.error("Conversion process failed:", error)
        const progress = conversionProgress.get(conversionId)
        if (progress) {
          progress.status = "failed"
          progress.error = error.message
        }
      })

    return NextResponse.json({
      conversionId,
      message: "Conversion started",
    })
  } catch (error) {
    console.error("Error starting batch conversion:", error)
    return NextResponse.json(
      { error: "Failed to start conversion" },
      { status: 500 }
    )
  }
}

async function processConversion(
  conversionId: string, 
  playlistIds: string[], 
  accessToken: string
) {
  const progress = conversionProgress.get(conversionId)
  if (!progress) return

  progress.status = "processing"

  for (let i = 0; i < playlistIds.length; i++) {
    const playlistId = playlistIds[i]
    progress.currentPlaylist = playlistId
    
    try {
      const result = await convertSinglePlaylist(playlistId, accessToken)
      progress.results.push(result)
      progress.completedPlaylists = i + 1
    } catch (error) {
      console.error(`Failed to convert playlist ${playlistId}:`, error)
      progress.results.push({
        playlistId,
        playlistName: "Unknown",
        totalTracks: 0,
        successfulMatches: 0,
        failedMatches: [],
        error: error.message,
      })
      progress.completedPlaylists = i + 1
    }

    // Add delay between playlists to respect rate limits
    if (i < playlistIds.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 2000))
    }
  }

  progress.status = "completed"
  progress.currentPlaylist = null
  progress.endTime = new Date()
}

async function convertSinglePlaylist(playlistId: string, accessToken: string) {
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
        reason: `Error: ${error.message}`,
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

  const progress = conversionProgress.get(conversionId)
  
  if (!progress) {
    return NextResponse.json({ error: "Conversion not found" }, { status: 404 })
  }

  return NextResponse.json(progress)
}
