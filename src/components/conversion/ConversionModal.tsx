"use client"

import { SpotifyPlaylist } from "@/types/next-auth"

interface ConversionModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  selectedPlaylists: SpotifyPlaylist[]
  isLoading?: boolean
}

export default function ConversionModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  selectedPlaylists,
  isLoading = false 
}: ConversionModalProps) {
  if (!isOpen) return null

  const totalTracks = selectedPlaylists.reduce((sum, playlist) => sum + playlist.tracks.total, 0)

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-gray-800 rounded-lg max-w-md w-full p-6">
        <h2 className="text-xl font-bold text-white mb-4">
          Convert Playlists?
        </h2>
        
        <p className="text-gray-400 mb-4">
          You're about to convert {selectedPlaylists.length} playlist{selectedPlaylists.length !== 1 ? 's' : ''} 
          with a total of {totalTracks} tracks to YouTube Music.
        </p>

        <div className="max-h-48 overflow-y-auto mb-4">
          <div className="space-y-2">
            {selectedPlaylists.map((playlist) => (
              <div key={playlist.id} className="flex justify-between items-center text-sm">
                <span className="text-white truncate">{playlist.name}</span>
                <span className="text-gray-400 ml-2">
                  {playlist.tracks.total} tracks
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3 mb-4">
          <p className="text-yellow-400 text-sm">
            ⚠️ Song order will be preserved. This process may take several minutes.
          </p>
        </div>

        <div className="flex space-x-3">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 bg-gray-800 hover:bg-gray-700 disabled:opacity-50 text-white py-2 px-4 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className="flex-1 bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white py-2 px-4 rounded-lg transition-colors flex items-center justify-center"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                Converting...
              </>
            ) : (
              'Start Conversion'
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
