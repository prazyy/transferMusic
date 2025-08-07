import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !session.accessToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const playlistId = params.id
    const tracks = []
    let nextUrl = `https://api.spotify.com/v1/playlists/${playlistId}/tracks?limit=100`

    // Fetch all tracks from the playlist (handle pagination)
    while (nextUrl) {
      const response = await fetch(nextUrl, {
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
      
      // Filter out null tracks and format the response
      const validTracks = data.items
        .filter((item: any) => item.track && item.track.id)
        .map((item: any) => ({
          id: item.track.id,
          name: item.track.name,
          artists: item.track.artists.map((artist: any) => ({
            name: artist.name,
          })),
          album: {
            name: item.track.album.name,
          },
          duration_ms: item.track.duration_ms,
        }))

      tracks.push(...validTracks)
      nextUrl = data.next
    }

    return NextResponse.json({ tracks })
  } catch (error) {
    console.error("Error fetching Spotify playlist tracks:", error)
    return NextResponse.json(
      { error: "Failed to fetch playlist tracks" },
      { status: 500 }
    )
  }
}
