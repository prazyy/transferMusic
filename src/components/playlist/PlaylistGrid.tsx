"use client"

import { SpotifyPlaylist } from "@/types/next-auth"
import PlaylistCard from "./PlaylistCard"

interface PlaylistGridProps {
  playlists: SpotifyPlaylist[]
  selectedPlaylists: string[]
  onTogglePlaylist: (playlistId: string) => void
  searchQuery: string
}

export default function PlaylistGrid({ 
  playlists, 
  selectedPlaylists, 
  onTogglePlaylist,
  searchQuery 
}: PlaylistGridProps) {
  const filteredPlaylists = playlists.filter(playlist =>
    playlist.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    playlist.owner.display_name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (filteredPlaylists.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 mb-2">
          {searchQuery ? 'No playlists found matching your search' : 'No playlists found'}
        </div>
        {searchQuery && (
          <div className="text-sm text-gray-500">
            Try adjusting your search terms
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {filteredPlaylists.map((playlist) => (
        <PlaylistCard
          key={playlist.id}
          playlist={playlist}
          isSelected={selectedPlaylists.includes(playlist.id)}
          onToggle={onTogglePlaylist}
        />
      ))}
    </div>
  )
}
