import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getYouTubeClient } from "@/lib/youtube"

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !session.accessToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { playlistId, videoId, position } = await request.json()
    
    if (!playlistId || !videoId) {
      return NextResponse.json({ 
        error: "Playlist ID and video ID are required" 
      }, { status: 400 })
    }

    const youtube = getYouTubeClient(session.accessToken)
    
    const requestBody: any = {
      snippet: {
        playlistId: playlistId,
        resourceId: {
          kind: "youtube#video",
          videoId: videoId,
        },
      },
    }

    // Add position if specified to maintain order
    if (typeof position === "number") {
      requestBody.snippet.position = position
    }

    const response = await youtube.playlistItems.insert({
      part: ["snippet"],
      requestBody: requestBody,
    })

    return NextResponse.json({
      success: true,
      itemId: response.data.id,
    })
  } catch (error) {
    console.error("Error adding video to YouTube playlist:", error)
    return NextResponse.json(
      { error: "Failed to add video to playlist" },
      { status: 500 }
    )
  }
}
