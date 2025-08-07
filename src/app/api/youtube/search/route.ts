import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getYouTubeClient, scoreMatch } from "@/lib/youtube"
import { withRequestLogging } from "@/lib/logger"
import { SpotifyTrack } from "@/types/next-auth"

export async function POST(request: NextRequest) {
  const log = withRequestLogging(request)

  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.google?.accessToken) {
      log.warn("Unauthorized YouTube search attempt")
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { track }: { track: SpotifyTrack } = await request.json()
    
    if (!track || !track.name || !track.artists) {
      log.warn("Invalid track data for YouTube search", { track })
      return NextResponse.json({ error: "Invalid track data" }, { status: 400 })
    }

    const youtube = getYouTubeClient(session.google.accessToken)
    const artistNames = track.artists.map((a) => a.name).join(" ")
    
    // Try different search queries
    const searchQueries = [
      `${artistNames} - ${track.name}`,
      `${track.name} ${artistNames}`,
      `${track.name}`,
    ]

    let bestMatch = null
    let bestScore = 0

    for (const query of searchQueries) {
      try {
        const searchResponse = await youtube.search.list({
          part: ["snippet"],
          q: query,
          type: ["video"],
          maxResults: 10,
          videoCategoryId: "10", // Music category
        })

        const videos = searchResponse.data.items || []
        
        for (const video of videos) {
          if (!video.snippet?.title || !video.id?.videoId) continue
          
          const score = scoreMatch(track, video.snippet.title)
          
          if (score > bestScore && score > 0.6) { // Minimum threshold
            bestScore = score
            bestMatch = {
              videoId: video.id.videoId,
              title: video.snippet.title,
              channelTitle: video.snippet.channelTitle,
              score: score,
            }
          }
        }

        // If we found a good match, break early
        if (bestScore > 0.8) break
      } catch (error) {
        log.error("YouTube search query failed", { query, error })
        continue
      }
    }
    
    log.info("YouTube search completed", { track: track.name, bestMatch })
    return NextResponse.json({
      match: bestMatch,
      searchedTrack: track,
    })
  } catch (error) {
    log.error("Error searching YouTube", { error })
    return NextResponse.json(
      { error: "Failed to search YouTube" },
      { status: 500 }
    )
  }
}
