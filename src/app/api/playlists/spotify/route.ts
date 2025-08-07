import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !session.accessToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Fetch user's playlists from Spotify
    const response = await fetch("https://api.spotify.com/v1/me/playlists?limit=50", {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
      },
    })

    if (!response.ok) {
      if (response.status === 401) {
        return NextResponse.json({ error: "Spotify token expired" }, { status: 401 })
      }
      throw new Error(`Spotify API error: ${response.status}`)
    }

    const data = await response.json()
    
    // Filter out playlists with 0 tracks and format the response
    const playlists = data.items
      .filter((playlist: any) => playlist.tracks.total > 0)
      .map((playlist: any) => ({
        id: playlist.id,
        name: playlist.name,
        description: playlist.description,
        images: playlist.images,
        tracks: {
          total: playlist.tracks.total,
        },
        owner: {
          display_name: playlist.owner.display_name,
        },
      }))

    return NextResponse.json({ playlists })
  } catch (error) {
    console.error("Error fetching Spotify playlists:", error)
    return NextResponse.json(
      { error: "Failed to fetch playlists" },
      { status: 500 }
    )
  }
}
