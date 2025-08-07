"use client";

import { useSession, signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [spotifyConnected, setSpotifyConnected] = useState(false);
  const [youtubeConnected, setYoutubeConnected] = useState(false);

  useEffect(() => {
    if (session) {
      // Check which provider is connected
      if (session.provider === "spotify") {
        setSpotifyConnected(true);
      } else if (session.provider === "google") {
        setYoutubeConnected(true);
      }

      // If both are connected, go to dashboard
      if (spotifyConnected && youtubeConnected) {
        router.push("/dashboard");
      }
    }
  }, [session, router, spotifyConnected, youtubeConnected]);

  const handleSpotifyConnect = () => {
    signIn("spotify");
  };

  const handleYouTubeConnect = () => {
    signIn("google");
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-white border-t-transparent"></div>
      </div>
    );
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
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-4xl mx-auto px-4 py-16">
        <div className="text-center">
          <h1 className="text-5xl font-bold mb-6">
            Convert Spotify Playlists to{" "}
            <span className="text-green-500">YouTube Music</span>
          </h1>
          <p className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto">
            Seamlessly transfer your favorite playlists from Spotify to YouTube
            Music with preserved song order and batch processing.
          </p>

          {/* Auth Cards */}
          <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto mb-12">
            <div className="border border-gray-800 rounded-lg p-6 bg-gray-900">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-2xl">
                    🎵
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">Spotify</h3>
                    <p className="text-gray-400 text-sm">Access playlists</p>
                  </div>
                </div>
                {spotifyConnected ? (
                  <span className="text-green-500 text-sm">✓ Connected</span>
                ) : (
                  <span className="text-gray-500 text-sm">Not connected</span>
                )}
              </div>
              <button
                onClick={handleSpotifyConnect}
                disabled={spotifyConnected}
                className="w-full bg-green-500 hover:bg-green-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-2 px-4 rounded-lg transition-colors"
              >
                {spotifyConnected ? "Connected" : "Connect Spotify"}
              </button>
            </div>

            <div className="border border-gray-800 rounded-lg p-6 bg-gray-900">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center text-2xl">
                    📺
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">YouTube Music</h3>
                    <p className="text-gray-400 text-sm">Create playlists</p>
                  </div>
                </div>
                {youtubeConnected ? (
                  <span className="text-green-500 text-sm">✓ Connected</span>
                ) : (
                  <span className="text-gray-500 text-sm">Not connected</span>
                )}
              </div>
              <button
                onClick={handleYouTubeConnect}
                disabled={youtubeConnected}
                className="w-full bg-red-500 hover:bg-red-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-2 px-4 rounded-lg transition-colors"
              >
                {youtubeConnected ? "Connected" : "Connect YouTube"}
              </button>
            </div>
          </div>

          {spotifyConnected && youtubeConnected && (
            <button
              onClick={() => router.push("/dashboard")}
              className="inline-flex items-center px-8 py-3 bg-white text-black font-medium rounded-lg hover:bg-gray-200 transition-colors"
            >
              Continue to Dashboard
            </button>
          )}
        </div>

        {/* Features */}
        <div className="mt-20 grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center mx-auto mb-4">
              📋
            </div>
            <h3 className="text-lg font-semibold mb-2">Batch Processing</h3>
            <p className="text-gray-400 text-sm">
              Convert multiple playlists at once with real-time progress
              tracking
            </p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center mx-auto mb-4">
              🎯
            </div>
            <h3 className="text-lg font-semibold mb-2">Order Preserved</h3>
            <p className="text-gray-400 text-sm">
              Maintains exact song order from your original Spotify playlists
            </p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center mx-auto mb-4">
              ⚡
            </div>
            <h3 className="text-lg font-semibold mb-2">Smart Matching</h3>
            <p className="text-gray-400 text-sm">
              Advanced algorithm to find the best matches for your songs
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 mt-20">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="text-center text-gray-400 text-sm">
            Built for personal use and friends. No data is stored permanently.
          </div>
        </div>
      </footer>
    </div>
  );
}
