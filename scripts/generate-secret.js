#!/usr/bin/env node

/**
 * Generate a secure NextAuth secret
 * Usage: node scripts/generate-secret.js
 */

const crypto = require('crypto');

function generateSecureSecret() {
  // Generate 32 random bytes and convert to base64
  const secret = crypto.randomBytes(32).toString('base64');
  return secret;
}

function main() {
  console.log('🔐 Generating secure NextAuth secret...\n');
  
  const secret = generateSecureSecret();
  
  console.log('Generated NEXTAUTH_SECRET:');
  console.log('========================');
  console.log(secret);
  console.log('========================\n');
  
  console.log('📋 Copy this secret to your environment variables:');
  console.log(`NEXTAUTH_SECRET=${secret}\n`);
  
  console.log('⚠️  Security Notes:');
  console.log('- Keep this secret secure and private');
  console.log('- Use different secrets for development and production');
  console.log('- Never commit secrets to version control');
  console.log('- Rotate secrets regularly for security');
}

if (require.main === module) {
  main();
}

module.exports = { generateSecureSecret };
