# Spotify to YouTube Music Playlist Converter

A Next.js web application that converts Spotify playlists to YouTube Music playlists using official APIs. Built with a dark mode Vercel-style design for personal use and friends.

## Features

- **Batch Processing**: Convert multiple playlists at once
- **Order Preservation**: Maintains exact song order from Spotify playlists
- **Smart Matching**: Advanced algorithm to find the best YouTube Music matches
- **Real-time Progress**: Live progress tracking during conversion
- **Dark Mode Design**: Clean, minimal Vercel-style interface
- **Mobile Responsive**: Works seamlessly on all devices

## Tech Stack

- **Frontend**: Next.js 15, React, TypeScript, Tailwind CSS
- **Authentication**: NextAuth.js with OAuth
- **APIs**: Spotify Web API, YouTube Data API v3
- **Deployment**: Vercel

## Setup Instructions

### 1. Clone and Install

```bash
git clone <repository-url>
cd spotify-youtube-converter
npm install
```

### 2. Environment Variables

Copy `.env.example` to `.env.local` and fill in your API credentials:

```bash
cp .env.example .env.local
```

### 3. Get API Credentials

#### Spotify API

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Create a new app
3. Add redirect URI: `http://localhost:3000/api/auth/callback/spotify`
4. Copy Client ID and Client Secret

#### Google/YouTube API

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable YouTube Data API v3
4. Create OAuth 2.0 credentials
5. Add redirect URI: `http://localhost:3000/api/auth/callback/google`
6. Copy Client ID and Client Secret

### 4. Configure Environment

Update `.env.local`:

```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-nextauth-secret-here
SPOTIFY_CLIENT_ID=your-spotify-client-id
SPOTIFY_CLIENT_SECRET=your-spotify-client-secret
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment to Vercel

### 1. Deploy to Vercel

```bash
npm install -g vercel
vercel
```

### 2. Configure Environment Variables

In Vercel dashboard, add all environment variables from `.env.local`.

### 3. Update Redirect URIs

Update your OAuth app redirect URIs to include your production domain:

- Spotify: `https://your-domain.vercel.app/api/auth/callback/spotify`
- Google: `https://your-domain.vercel.app/api/auth/callback/google`

## Usage

1. **Connect Accounts**: Sign in with both Spotify and YouTube/Google
2. **Select Playlists**: Choose multiple playlists to convert
3. **Start Conversion**: Batch convert with real-time progress
4. **View Results**: See success rates and access new YouTube Music playlists

## API Rate Limits

- **Spotify**: 100 requests per minute
- **YouTube**: 100 requests per 100 seconds per user
- The app includes automatic delays to respect these limits

## Limitations

- Songs must be available on YouTube Music
- Some tracks may not match perfectly due to naming differences
- Regional availability affects matching results
- Private playlists require appropriate permissions

## Contributing

This is a personal project, but feel free to fork and modify for your own use.

## License

MIT License - feel free to use for personal projects.

## Support

For issues or questions, please check the existing issues or create a new one.

---

Built with ❤️ for music lovers who want to migrate their playlists seamlessly.
