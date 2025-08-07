"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { BatchConversionProgress } from "@/types/next-auth"
import ProgressBar from "@/components/ui/ProgressBar"
import LoadingSpinner from "@/components/ui/LoadingSpinner"

interface ConversionPageProps {
  params: { id: string }
}

export default function ConversionPage({ params }: ConversionPageProps) {
  const [progress, setProgress] = useState<BatchConversionProgress | null>(null)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const conversionId = params.id

  useEffect(() => {
    if (!conversionId) return

    const pollProgress = async () => {
      try {
        const response = await fetch(`/api/convert/batch?conversionId=${conversionId}`)
        
        if (response.ok) {
          const data = await response.json()
          setProgress(data)
          
          // If conversion is completed, redirect to results after a short delay
          if (data.status === "completed") {
            setTimeout(() => {
              router.push(`/results?conversionId=${conversionId}`)
            }, 2000)
          }
        } else {
          setError("Failed to fetch conversion progress")
        }
      } catch (err) {
        setError("Error fetching progress")
        console.error("Error polling progress:", err)
      }
    }

    // Poll immediately and then every 2 seconds
    pollProgress()
    const interval = setInterval(pollProgress, 2000)

    return () => clearInterval(interval)
  }, [conversionId, router])

  if (error) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">❌</div>
          <h1 className="text-2xl font-bold mb-2">Conversion Failed</h1>
          <p className="text-gray-400 mb-4">{error}</p>
          <button
            onClick={() => router.push("/dashboard")}
            className="bg-white text-black px-6 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  if (!progress) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  const getStatusIcon = () => {
    switch (progress.status) {
      case "starting":
        return "🚀"
      case "processing":
        return "⚙️"
      case "completed":
        return "✅"
      case "failed":
        return "❌"
      default:
        return "⏳"
    }
  }

  const getStatusText = () => {
    switch (progress.status) {
      case "starting":
        return "Initializing conversion..."
      case "processing":
        return "Converting playlists..."
      case "completed":
        return "Conversion completed!"
      case "failed":
        return "Conversion failed"
      default:
        return "Processing..."
    }
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="border-b border-gray-800">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
              🎵
            </div>
            <span className="text-xl font-bold">Playlist Converter</span>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">{getStatusIcon()}</div>
          <h1 className="text-3xl font-bold mb-2">{getStatusText()}</h1>
          <p className="text-gray-400">
            Converting {progress.totalPlaylists} playlist{progress.totalPlaylists !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Overall Progress */}
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Overall Progress</h2>
          <ProgressBar
            current={progress.completedPlaylists}
            total={progress.totalPlaylists}
            label="Playlists"
            className="mb-4"
          />
          
          {progress.status === "processing" && progress.currentPlaylist && (
            <div className="text-sm text-gray-400">
              Currently processing: {progress.currentPlaylist}
            </div>
          )}
        </div>

        {/* Completed Playlists */}
        {progress.results && progress.results.length > 0 && (
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Completed Playlists</h2>
            <div className="space-y-3">
              {progress.results.map((result, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
                  <div>
                    <div className="font-medium">{result.playlistName}</div>
                    <div className="text-sm text-gray-400">
                      {result.successfulMatches}/{result.totalTracks} tracks matched
                    </div>
                  </div>
                  <div className="text-right">
                    {result.error ? (
                      <span className="text-red-400">❌ Failed</span>
                    ) : (
                      <span className="text-green-400">✅ Complete</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Auto-redirect message */}
        {progress.status === "completed" && (
          <div className="mt-6 text-center">
            <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
              <p className="text-green-400">
                🎉 All done! Redirecting to results page...
              </p>
            </div>
          </div>
        )}

        {/* Manual navigation */}
        <div className="mt-8 text-center">
          <button
            onClick={() => router.push("/dashboard")}
            className="bg-gray-800 hover:bg-gray-700 text-white px-6 py-2 rounded-lg font-medium transition-colors mr-4"
          >
            Back to Dashboard
          </button>
          
          {progress.status === "completed" && (
            <button
              onClick={() => router.push(`/results?conversionId=${conversionId}`)}
              className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg font-medium transition-colors"
            >
              View Results
            </button>
          )}
        </div>
      </main>
    </div>
  )
}
