import { google } from "googleapis"

export function getYouTubeClient(accessToken: string) {
  const oauth2Client = new google.auth.OAuth2()
  oauth2Client.setCredentials({ access_token: accessToken })
  
  return google.youtube({
    version: "v3",
    auth: oauth2Client,
  })
}

export function calculateSimilarity(str1: string, str2: string): number {
  const s1 = str1.toLowerCase().trim()
  const s2 = str2.toLowerCase().trim()
  
  if (s1 === s2) return 1.0
  
  // Simple similarity calculation based on common words
  const words1 = s1.split(/\s+/)
  const words2 = s2.split(/\s+/)
  
  const commonWords = words1.filter(word => 
    words2.some(w => w.includes(word) || word.includes(w))
  )
  
  return commonWords.length / Math.max(words1.length, words2.length)
}

export function scoreMatch(
  spotifyTrack: { name: string; artists: Array<{ name: string }> },
  youtubeTitle: string
): number {
  const artistNames = spotifyTrack.artists.map(a => a.name).join(" ")
  const spotifyTitle = spotifyTrack.name
  
  // Calculate title similarity (70% weight)
  const titleSimilarity = calculateSimilarity(spotifyTitle, youtubeTitle)
  
  // Calculate artist similarity (30% weight)
  const artistSimilarity = calculateSimilarity(artistNames, youtubeTitle)
  
  return titleSimilarity * 0.7 + artistSimilarity * 0.3
}
