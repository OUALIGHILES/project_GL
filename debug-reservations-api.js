// Debug script to test the reservations API
const { exec } = require('child_process');

console.log('Testing the reservations API endpoint...');

// Check if the environment variables are properly set
console.log('\nChecking environment variables...');
const requiredEnvVars = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY'
];

let missingEnvVars = [];
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    missingEnvVars.push(envVar);
  }
}

if (missingEnvVars.length > 0) {
  console.log('❌ Missing required environment variables:');
  missingEnvVars.forEach(envVar => console.log(`  - ${envVar}`));
  console.log('\nPlease make sure these environment variables are set in your .env.local file.');
} else {
  console.log('✅ All required environment variables are present');
}

// Instructions for testing
console.log('\nTo test the API endpoint:');
console.log('1. Make sure your Next.js development server is running: npm run dev');
console.log('2. Ensure you are logged in and have a valid session token in cookies');
console.log('3. Call the API with: GET http://localhost:3000/api/reservations?userType=owner');
console.log('\nThe improved error handling should now provide more specific error messages.');
console.log('Check the server console for detailed error logs if issues persist.');