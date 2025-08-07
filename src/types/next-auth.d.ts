import NextAuth from "next-auth"
import { JWT } from "next-auth/jwt"

declare module "next-auth" {
  interface Session {
    accessToken?: string
    refreshToken?: string
    provider?: string
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string
    refreshToken?: string
    provider?: string
  }
}

export interface SpotifyPlaylist {
  id: string
  name: string
  description: string
  images: Array<{ url: string; height: number; width: number }>
  tracks: {
    total: number
  }
  owner: {
    display_name: string
  }
}

export interface SpotifyTrack {
  id: string
  name: string
  artists: Array<{ name: string }>
  album: {
    name: string
  }
  duration_ms: number
}

export interface YouTubePlaylist {
  id: string
  snippet: {
    title: string
    description: string
    thumbnails: {
      default: { url: string }
      medium: { url: string }
      high: { url: string }
    }
  }
}

export interface ConversionResult {
  playlistId: string
  playlistName: string
  totalTracks: number
  successfulMatches: number
  failedMatches: Array<{
    track: SpotifyTrack
    reason: string
  }>
  youtubePlaylistId?: string
  youtubePlaylistUrl?: string
}

export interface BatchConversionProgress {
  currentPlaylist: string
  currentTrack: number
  totalTracks: number
  completedPlaylists: number
  totalPlaylists: number
  results: ConversionResult[]
}
