const fs = require('fs');
const { createClient } = require('@supabase/supabase-js');

// Read environment variables from .env.local
const envContent = fs.readFileSync('.env.local', 'utf8');
const envVars = {};
envContent.split('\n').forEach(line => {
  if(line.trim() && !line.startsWith('#')) {
    const [key, ...value] = line.split('=');
    envVars[key.trim()] = value.join('=').trim();
  }
});

// Initialize Supabase client with your credentials
const supabaseUrl = envVars.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = envVars.SUPABASE_SERVICE_ROLE_KEY;

if (!serviceRoleKey) {
  console.error('Error: SUPABASE_SERVICE_ROLE_KEY environment variable is not set');
  console.log('Please set the SUPABASE_SERVICE_ROLE_KEY environment variable with your Supabase service role key');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function createProfileBucket() {
  try {
    console.log('Creating "profile" storage bucket...');
    
    const { data, error } = await supabase
      .storage
      .createBucket('profile', {
        public: true, // Set to true so profile images can be publicly accessible
        fileSizeLimit: '5MB',
        allowedMimeTypes: ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp']
      });

    if (error) {
      if (error.code === 'DUPLICATE_BUCKET') {
        console.log('✅ Storage bucket "profile" already exists');
      } else {
        console.error('Error creating bucket:', error);
        process.exit(1);
      }
    } else {
      console.log('✅ Storage bucket "profile" created successfully:', data);
    }

    // Configure bucket policies to allow authenticated users to upload and view images
    console.log('Configuring bucket policies...');
    
    // Since we can't directly set RLS policies via the JS client for storage,
    // we'll provide the SQL that needs to be run in the Supabase SQL editor
    console.log('\nThe following SQL should be run in your Supabase SQL Editor to configure proper policies:');
    console.log(`
-- Enable row level security on storage.objects
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Create policy to allow authenticated users to upload to profile bucket
CREATE POLICY "Allow authenticated users to upload to profile bucket" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'profile');

-- Create policy to allow authenticated users to update objects in profile bucket
CREATE POLICY "Allow authenticated users to update profile images" ON storage.objects
FOR UPDATE TO authenticated
USING (bucket_id = 'profile');

-- Create policy to allow all users to read from profile bucket (since it's public)
CREATE POLICY "Allow public read access to profile bucket" ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'profile');

-- Create policy to allow users to delete their own profile images
CREATE POLICY "Allow authenticated users to delete from profile bucket" ON storage.objects
FOR DELETE TO authenticated
USING (bucket_id = 'profile');
    `);

    console.log('✅ Profile bucket setup complete!');
  } catch (error) {
    console.error('Unexpected error:', error);
    process.exit(1);
  }
}

// Run the function
createProfileBucket();