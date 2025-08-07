# 🔐 Security Setup Guide for MoveSongs

## 🚨 CRITICAL: Fix Google OAuth "Access Blocked" Error

The error you're seeing occurs because your Google OAuth app is in **testing mode**. Here's how to fix it:

### Option 1: Publish Your OAuth App (Recommended for Production)

1. **Go to Google Cloud Console**
   - Visit: https://console.cloud.google.com/
   - Select your project

2. **Navigate to OAuth Consent Screen**
   - Go to APIs & Services → OAuth consent screen
   - Click "PUBLISH APP" button
   - Follow the verification process (may take a few days)

3. **Update Redirect URIs**
   - Go to APIs & Services → Credentials
   - Edit your OAuth 2.0 Client ID
   - Add these redirect URIs:
     ```
     http://localhost:3000/api/auth/callback/google (for development)
     https://your-domain.vercel.app/api/auth/callback/google (for production)
     ```

### Option 2: Add Test Users (Quick Fix for Development)

1. **Go to OAuth Consent Screen**
   - In Google Cloud Console
   - Click "ADD USERS" under Test users section
   - Add your email and any other test users

2. **Test User Limitations**
   - Only added emails can sign in
   - Maximum 100 test users
   - App remains in testing mode

## 🔑 Environment Variables Setup

### 1. Generate Secure NextAuth Secret

```bash
# Generate a secure secret
openssl rand -base64 32
```

### 2. Update .env.local (Development)

```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-generated-secret-here
SPOTIFY_CLIENT_ID=your-spotify-client-id
SPOTIFY_CLIENT_SECRET=your-spotify-client-secret
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
NODE_ENV=development
```

### 3. Production Environment Variables

For Vercel deployment, set these in your Vercel dashboard:

```env
NEXTAUTH_URL=https://your-domain.vercel.app
NEXTAUTH_SECRET=your-production-secret
SPOTIFY_CLIENT_ID=your-spotify-client-id
SPOTIFY_CLIENT_SECRET=your-spotify-client-secret
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
NODE_ENV=production
```

## 🛡️ Security Best Practices

### 1. API Credentials Security

- ✅ **Never commit real credentials to Git**
- ✅ **Use different credentials for dev/prod**
- ✅ **Rotate secrets regularly**
- ✅ **Use environment variables only**

### 2. OAuth Configuration

#### Spotify Setup:
1. Go to https://developer.spotify.com/dashboard
2. Create/edit your app
3. Add redirect URIs:
   - `http://localhost:3000/api/auth/callback/spotify`
   - `https://your-domain.vercel.app/api/auth/callback/spotify`

#### Google Setup:
1. Go to https://console.cloud.google.com/
2. Enable YouTube Data API v3
3. Create OAuth 2.0 credentials
4. Add redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://your-domain.vercel.app/api/auth/callback/google`

### 3. Domain Security

- ✅ **Update NEXTAUTH_URL for production**
- ✅ **Configure CORS properly**
- ✅ **Use HTTPS in production**
- ✅ **Validate redirect URIs**

## 🚀 Deployment Checklist

Before hosting your application:

- [ ] Generate secure NEXTAUTH_SECRET
- [ ] Update all environment variables
- [ ] Publish Google OAuth app OR add test users
- [ ] Update OAuth redirect URIs for production domain
- [ ] Test authentication flow
- [ ] Verify API rate limits
- [ ] Enable error monitoring

## 🔧 Testing Authentication

1. **Start development server:**
   ```bash
   npm run dev
   ```

2. **Test sign-in flow:**
   - Visit http://localhost:3000/auth/signin
   - Try both Spotify and Google sign-in
   - Check for any errors in console

3. **Verify token handling:**
   - Check if tokens are properly stored
   - Test API calls with stored tokens
   - Verify refresh token functionality

## 📞 Support

If you encounter issues:

1. Check browser console for errors
2. Verify all environment variables are set
3. Ensure OAuth apps are properly configured
4. Check redirect URIs match exactly
5. Verify API quotas and limits

## 🔄 Next Steps

After fixing authentication:

1. Test the complete user flow
2. Implement proper error handling
3. Add rate limiting
4. Set up monitoring
5. Deploy to production
6. Monitor for authentication errors
