"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { SpotifyPlaylist } from "@/types/next-auth";
import PlaylistGrid from "@/components/playlist/PlaylistGrid";
import ConversionModal from "@/components/conversion/ConversionModal";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { useApi } from "@/hooks/useApi";

async function fetchPlaylistsApi(): Promise<SpotifyPlaylist[]> {
  const response = await fetch("/api/playlists/spotify");
  if (!response.ok) {
    throw new Error("Failed to fetch playlists");
  }
  const data = await response.json();
  return data.playlists || [];
}

async function startConversionApi(playlistIds: string[]): Promise<{ conversionId: string }> {
  const response = await fetch("/api/convert/batch", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ playlistIds }),
  });
  if (!response.ok) {
    throw new Error("Failed to start conversion");
  }
  return response.json();
}

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { data: playlists, status: playlistsStatus, error: playlistsError, execute: fetchPlaylists } = useApi(fetchPlaylistsApi);
  const { status: conversionStatus, error: conversionError, execute: startConversion } = useApi(startConversionApi);
  const [selectedPlaylists, setSelectedPlaylists] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showConversionModal, setShowConversionModal] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
    } else if (session) {
      fetchPlaylists();
    }
  }, [session, status, router, fetchPlaylists]);

  const handleTogglePlaylist = (playlistId: string) => {
    setSelectedPlaylists((prev) =>
      prev.includes(playlistId)
        ? prev.filter((id) => id !== playlistId)
        : [...prev, playlistId]
    );
  };

  const handleSelectAll = () => {
    if (!playlists) return;
    const filteredPlaylistIds = playlists
      .filter(
        (playlist) =>
          playlist.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          playlist.owner.display_name
            .toLowerCase()
            .includes(searchQuery.toLowerCase())
      )
      .map((playlist) => playlist.id);

    setSelectedPlaylists(filteredPlaylistIds);
  };

  const handleDeselectAll = () => {
    setSelectedPlaylists([]);
  };

  const handleStartConversion = async () => {
    const result = await startConversion(selectedPlaylists);
    if (result) {
      router.push(`/conversion/${result.conversionId}`);
    }
  };

  const selectedPlaylistObjects = playlists?.filter((p) =>
    selectedPlaylists.includes(p.id)
  ) || [];

  if (status === "loading" || playlistsStatus === 'loading') {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }
  
  if (playlistsError) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">❌</div>
          <h1 className="text-2xl font-bold mb-2">Error</h1>
          <p className="text-gray-400 mb-4">{playlistsError}</p>
          <button
            onClick={() => fetchPlaylists()}
            className="bg-white text-black px-6 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="border-b border-gray-800">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                🎵
              </div>
              <span className="text-xl font-bold">Playlist Converter</span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-400">
                {session?.user?.name}
              </span>
              <button
                onClick={() => signOut()}
                className="text-sm text-gray-400 hover:text-white transition-colors"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Search and Controls */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-6">Your Spotify Playlists</h1>

          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search playlists..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-green-500"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleSelectAll}
                className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors"
              >
                Select All
              </button>
              <button
                onClick={handleDeselectAll}
                className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors"
              >
                Deselect All
              </button>
            </div>
          </div>

          {/* Selection Summary */}
          {selectedPlaylists.length > 0 && (
            <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4 mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-green-400 font-medium">
                    {selectedPlaylists.length} playlist
                    {selectedPlaylists.length !== 1 ? "s" : ""} selected
                  </span>
                  <span className="text-gray-400 ml-2">
                    (
                    {selectedPlaylistObjects.reduce(
                      (sum, p) => sum + p.tracks.total,
                      0
                    )}{" "}
                    total tracks)
                  </span>
                </div>
                <button
                  onClick={() => setShowConversionModal(true)}
                  className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  Convert Selected
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Playlist Grid */}
        <PlaylistGrid
          playlists={playlists || []}
          selectedPlaylists={selectedPlaylists}
          onTogglePlaylist={handleTogglePlaylist}
          searchQuery={searchQuery}
        />

        {/* Conversion Modal */}
        <ConversionModal
          isOpen={showConversionModal}
          onClose={() => setShowConversionModal(false)}
          onConfirm={handleStartConversion}
          selectedPlaylists={selectedPlaylistObjects}
          isLoading={conversionStatus === 'loading'}
        />
        {conversionError && (
          <div className="fixed bottom-4 right-4 bg-red-500 text-white p-4 rounded-lg shadow-lg">
            <p><strong>Conversion Error:</strong> {conversionError}</p>
          </div>
        )}
      </main>
    </div>
  );
}
