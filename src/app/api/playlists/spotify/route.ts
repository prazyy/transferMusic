import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { withRequestLogging } from "@/lib/logger"
import { SpotifyPlaylist } from "@/types/spotify"

export async function GET(request: NextRequest) {
  const log = withRequestLogging(request)

  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.spotify?.accessToken) {
      log.warn("Unauthorized access attempt to fetch playlists")
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Fetch user's playlists from Spotify
    const response = await fetch("https://api.spotify.com/v1/me/playlists?limit=50", {
      headers: {
        Authorization: `Bearer ${session.spotify.accessToken}`,
      },
    })

    if (!response.ok) {
      if (response.status === 401) {
        if (session.user) {
          log.warn("Spotify token expired", { userId: session.user.id })
        }
        return NextResponse.json({ error: "Spotify token expired" }, { status: 401 })
      }
      log.error("Spotify API error", { status: response.status })
      throw new Error(`Spotify API error: ${response.status}`)
    }

    const data = await response.json()
    
    // Filter out playlists with 0 tracks and format the response
    const playlists = data.items
      .filter((playlist: SpotifyPlaylist) => playlist.tracks.total > 0)
      .map((playlist: SpotifyPlaylist) => ({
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
    
    log.info("Successfully fetched playlists", { count: playlists.length })
    return NextResponse.json({ playlists })
  } catch (error) {
    log.error("Error fetching Spotify playlists", { error })
    return NextResponse.json(
      { error: "Failed to fetch playlists" },
      { status: 500 }
    )
  }
}
