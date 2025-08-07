# 🚀 Production Deployment Guide

## 🔧 Pre-Deployment Setup

### 1. Generate Secure Secrets

```bash
# Generate NextAuth secret
node scripts/generate-secret.js

# Or use OpenSSL
openssl rand -base64 32
```

### 2. Configure OAuth Applications

#### Google OAuth Setup:
1. **Publish your OAuth app** (to fix "Access blocked" error):
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Navigate to APIs & Services → OAuth consent screen
   - Click "PUBLISH APP" and complete verification

2. **Update redirect URIs**:
   ```
   https://your-domain.vercel.app/api/auth/callback/google
   ```

#### Spotify OAuth Setup:
1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Edit your app settings
3. Add redirect URI:
   ```
   https://your-domain.vercel.app/api/auth/callback/spotify
   ```

## 🌐 Vercel Deployment

### 1. Environment Variables

Set these in your Vercel dashboard (Settings → Environment Variables):

```env
NEXTAUTH_URL=https://your-domain.vercel.app
NEXTAUTH_SECRET=your-generated-secret-here
SPOTIFY_CLIENT_ID=your-spotify-client-id
SPOTIFY_CLIENT_SECRET=your-spotify-client-secret
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
UPSTASH_REDIS_REST_URL=your-upstash-redis-url
UPSTASH_REDIS_REST_TOKEN=your-upstash-redis-token
NODE_ENV=production
```

### 2. Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### 3. Custom Domain (Optional)

1. Add your domain in Vercel dashboard
2. Update DNS records
3. Update OAuth redirect URIs with new domain

## 🔒 Security Checklist

### Before Going Live:

- [ ] ✅ Generated secure NEXTAUTH_SECRET
- [ ] ✅ Published Google OAuth app
- [ ] ✅ Updated all redirect URIs
- [ ] ✅ Set production environment variables
- [ ] ✅ Removed development credentials
- [ ] ✅ Tested authentication flow
- [ ] ✅ Verified API rate limits
- [ ] ✅ Enabled HTTPS only
- [ ] ✅ Configured error monitoring

### Security Best Practices:

1. **Environment Variables**:
   - Use different secrets for dev/prod
   - Never expose secrets in client code
   - Rotate secrets regularly

2. **OAuth Configuration**:
   - Verify redirect URIs are exact matches
   - Use HTTPS for all production URLs
   - Monitor for unauthorized access

3. **API Security**:
   - Implement rate limiting
   - Monitor API usage
   - Set up error alerts

## 🧪 Testing Production

### 1. Authentication Flow Test

1. Visit your production URL
2. Test Spotify sign-in
3. Test Google sign-in
4. Verify dashboard access
5. Test playlist conversion

### 2. Error Handling Test

1. Test with invalid credentials
2. Test network failures
3. Verify error pages display correctly
4. Check error logging

## 📊 Monitoring & Maintenance

### 1. Set Up Monitoring

- **Vercel Analytics**: Monitor performance
- **Error Tracking**: Use Sentry or similar
- **Uptime Monitoring**: Use UptimeRobot
- **API Monitoring**: Track rate limits

### 2. Regular Maintenance

- Monitor OAuth app status
- Check API quotas and limits
- Update dependencies regularly
- Rotate secrets periodically

## 🚨 Troubleshooting

### Common Issues:

1. **"Access blocked" error**:
   - Ensure Google OAuth app is published
   - Check redirect URIs match exactly

2. **Authentication fails**:
   - Verify environment variables
   - Check OAuth app configurations
   - Ensure NEXTAUTH_URL is correct

3. **API errors**:
   - Check rate limits
   - Verify API credentials
   - Monitor quota usage

### Debug Steps:

1. Check Vercel function logs
2. Verify environment variables
3. Test OAuth flows manually
4. Check browser console errors
5. Verify redirect URIs

## 📞 Support Resources

- [NextAuth.js Documentation](https://next-auth.js.org/)
- [Vercel Documentation](https://vercel.com/docs)
- [Google OAuth Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Spotify Web API Documentation](https://developer.spotify.com/documentation/web-api/)

## 🔄 Post-Deployment

After successful deployment:

1. **Test thoroughly** with real users
2. **Monitor performance** and errors
3. **Set up alerts** for critical issues
4. **Document** any custom configurations
5. **Plan** for scaling and updates
