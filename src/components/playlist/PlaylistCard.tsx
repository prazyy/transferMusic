"use client";

import { SpotifyPlaylist } from "@/types/next-auth";
import Image from "next/image";

interface PlaylistCardProps {
  playlist: SpotifyPlaylist;
  isSelected: boolean;
  onToggle: (playlistId: string) => void;
}

export default function PlaylistCard({
  playlist,
  isSelected,
  onToggle,
}: PlaylistCardProps) {
  const imageUrl = playlist.images?.[0]?.url || "/placeholder-playlist.png";

  return (
    <div
      className={`border rounded-lg p-4 cursor-pointer transition-all duration-200 ${
        isSelected
          ? "border-green-500 bg-green-500/10"
          : "border-gray-800 bg-gray-900 hover:border-gray-700"
      }`}
      onClick={() => onToggle(playlist.id)}
    >
      <div className="flex items-start space-x-3">
        <div className="relative">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => onToggle(playlist.id)}
            className="absolute top-2 left-2 z-10 w-4 h-4 text-green-500 bg-gray-800 border-gray-600 rounded focus:ring-green-500"
            onClick={(e) => e.stopPropagation()}
          />
          <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-gray-800 flex items-center justify-center">
            {imageUrl && imageUrl !== "/placeholder-playlist.png" ? (
              <Image
                src={imageUrl}
                alt={playlist.name}
                fill
                className="object-cover"
                sizes="64px"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <div className="text-2xl">🎵</div>
            )}
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-white truncate">{playlist.name}</h3>
          <p className="text-sm text-gray-400 mt-1">
            {playlist.tracks.total} tracks
          </p>
          <p className="text-xs text-gray-500 mt-1">
            by {playlist.owner.display_name}
          </p>
          {playlist.description && (
            <p className="text-xs text-gray-500 mt-2 line-clamp-2">
              {playlist.description}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
