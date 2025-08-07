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

    const { title, description } = await request.json()
    
    if (!title) {
      return NextResponse.json({ error: "Playlist title is required" }, { status: 400 })
    }

    const youtube = getYouTubeClient(session.accessToken)
    
    const response = await youtube.playlists.insert({
      part: ["snippet", "status"],
      requestBody: {
        snippet: {
          title: title,
          description: description || `Converted from Spotify playlist: ${title}`,
        },
        status: {
          privacyStatus: "private", // Create as private playlist
        },
      },
    })

    const playlist = response.data
    
    return NextResponse.json({
      playlistId: playlist.id,
      title: playlist.snippet?.title,
      url: `https://music.youtube.com/playlist?list=${playlist.id}`,
    })
  } catch (error) {
    console.error("Error creating YouTube playlist:", error)
    return NextResponse.json(
      { error: "Failed to create YouTube playlist" },
      { status: 500 }
    )
  }
}
