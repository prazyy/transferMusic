"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { BatchConversionProgress, ConversionResult } from "@/types/next-auth"
import LoadingSpinner from "@/components/ui/LoadingSpinner"

export default function ResultsPage() {
  const [results, setResults] = useState<BatchConversionProgress | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const searchParams = useSearchParams()
  const conversionId = searchParams.get("conversionId")

  useEffect(() => {
    if (!conversionId) {
      setError("No conversion ID provided")
      setLoading(false)
      return
    }

    fetchResults()
  }, [conversionId])

  const fetchResults = async () => {
    try {
      const response = await fetch(`/api/convert/batch?conversionId=${conversionId}`)
      
      if (response.ok) {
        const data = await response.json()
        setResults(data)
      } else {
        setError("Failed to fetch conversion results")
      }
    } catch (err) {
      setError("Error fetching results")
      console.error("Error fetching results:", err)
    } finally {
      setLoading(false)
    }
  }

  const calculateOverallStats = () => {
    if (!results?.results) return { totalTracks: 0, successfulTracks: 0, successRate: 0 }
    
    const totalTracks = results.results.reduce((sum, r) => sum + r.totalTracks, 0)
    const successfulTracks = results.results.reduce((sum, r) => sum + r.successfulMatches, 0)
    const successRate = totalTracks > 0 ? Math.round((successfulTracks / totalTracks) * 100) : 0
    
    return { totalTracks, successfulTracks, successRate }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error || !results) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">❌</div>
          <h1 className="text-2xl font-bold mb-2">Error Loading Results</h1>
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

  const { totalTracks, successfulTracks, successRate } = calculateOverallStats()

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="border-b border-gray-800">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                🎵
              </div>
              <span className="text-xl font-bold">Playlist Converter</span>
            </div>
            <button
              onClick={() => router.push("/dashboard")}
              className="text-gray-400 hover:text-white transition-colors"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🎉</div>
          <h1 className="text-3xl font-bold mb-2">Conversion Complete!</h1>
          <p className="text-gray-400">
            {results.results.length} playlist{results.results.length !== 1 ? 's' : ''} processed
          </p>
        </div>

        {/* Overall Summary */}
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Overall Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-500">{successfulTracks}</div>
              <div className="text-gray-400">Successful Matches</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-red-500">{totalTracks - successfulTracks}</div>
              <div className="text-gray-400">Failed Matches</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-500">{successRate}%</div>
              <div className="text-gray-400">Success Rate</div>
            </div>
          </div>
        </div>

        {/* Individual Playlist Results */}
        <div className="space-y-6">
          {results.results.map((result: ConversionResult, index: number) => (
            <div key={index} className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-semibold">{result.playlistName}</h3>
                  <p className="text-gray-400">
                    {result.successfulMatches}/{result.totalTracks} tracks matched 
                    ({Math.round((result.successfulMatches / result.totalTracks) * 100)}% success rate)
                  </p>
                </div>
                {result.youtubePlaylistUrl && (
                  <a
                    href={result.youtubePlaylistUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
                  >
                    <span>📺</span>
                    <span>Open in YouTube Music</span>
                  </a>
                )}
              </div>

              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex justify-between text-sm text-gray-400 mb-2">
                  <span>Conversion Progress</span>
                  <span>{result.successfulMatches}/{result.totalTracks}</span>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full"
                    style={{ 
                      width: `${(result.successfulMatches / result.totalTracks) * 100}%` 
                    }}
                  />
                </div>
              </div>

              {/* Failed Matches */}
              {result.failedMatches && result.failedMatches.length > 0 && (
                <details className="mt-4">
                  <summary className="cursor-pointer text-red-400 hover:text-red-300 font-medium">
                    View {result.failedMatches.length} failed matches
                  </summary>
                  <div className="mt-3 space-y-2 max-h-48 overflow-y-auto">
                    {result.failedMatches.map((failed, failIndex) => (
                      <div key={failIndex} className="bg-gray-800 p-3 rounded text-sm">
                        <div className="font-medium">
                          {failed.track.name} - {failed.track.artists.map(a => a.name).join(", ")}
                        </div>
                        <div className="text-red-400 text-xs mt-1">
                          {failed.reason}
                        </div>
                      </div>
                    ))}
                  </div>
                </details>
              )}

              {/* Error Message */}
              {result.error && (
                <div className="mt-4 bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                  <div className="text-red-400 font-medium">Error</div>
                  <div className="text-red-300 text-sm">{result.error}</div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="mt-8 text-center space-x-4">
          <button
            onClick={() => router.push("/dashboard")}
            className="bg-gray-800 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Convert More Playlists
          </button>
          
          <button
            onClick={() => window.print()}
            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Save Results
          </button>
        </div>

        {/* Tips */}
        <div className="mt-8 bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
          <h3 className="text-yellow-400 font-medium mb-2">💡 Tips for Better Results</h3>
          <ul className="text-yellow-300 text-sm space-y-1">
            <li>• Songs with clear artist and title information match better</li>
            <li>• Some songs may not be available on YouTube Music</li>
            <li>• Regional availability can affect matching results</li>
            <li>• You can manually search for failed matches on YouTube Music</li>
          </ul>
        </div>
      </main>
    </div>
  )
}
