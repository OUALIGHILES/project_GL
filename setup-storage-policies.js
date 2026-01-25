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

async function setupStoragePolicies() {
  try {
    console.log('Setting up storage policies for the "profile" bucket...');

    // Enable RLS on storage.objects table
    const { error: rlsError } = await supabase.rpc('extension_enable_rls', {
      schema_name: 'storage',
      table_name: 'objects'
    });

    if (rlsError) {
      console.log('RLS might already be enabled or error occurred:', rlsError.message);
    } else {
      console.log('RLS enabled on storage.objects');
    }

    // Create policy to allow authenticated users to upload to profile bucket
    const { error: insertPolicyError } = await supabase
      .from('storage.buckets')
      .update({ public: false }) // Ensure the bucket is not public for security
      .eq('id', 'profile');

    if (insertPolicyError) {
      console.log('Error updating bucket settings:', insertPolicyError.message);
    } else {
      console.log('Updated profile bucket settings');
    }

    // Since we can't directly set RLS policies via the JS client for storage in all cases,
    // we'll provide the SQL that needs to be run in the Supabase SQL editor
    console.log('\nThe following SQL should be run in your Supabase SQL Editor to configure proper RLS policies:');
    console.log(`
-- Enable row level security on storage.objects if not already enabled
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Create policy to allow authenticated users to upload to profile bucket
CREATE POLICY "Allow authenticated users to upload to profile bucket" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'profile');

-- Create policy to allow authenticated users to update objects in profile bucket
CREATE POLICY "Allow authenticated users to update profile images" ON storage.objects
FOR UPDATE TO authenticated
USING (bucket_id = 'profile');

-- Create policy to allow all users to read from profile bucket (for displaying images)
CREATE POLICY "Allow public read access to profile bucket" ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'profile');

-- Create policy to allow users to delete their own profile images
CREATE POLICY "Allow authenticated users to delete from profile bucket" ON storage.objects
FOR DELETE TO authenticated
USING (
  bucket_id = 'profile' 
  AND (storage.foldername(name))[1] = auth.uid()::text  -- Checks if the first folder in the path matches the user's ID
);
    `);

    console.log('\nAlternatively, you can run this simplified version that allows authenticated users to manage their own files:');
    console.log(`
-- Enable row level security on storage.objects if not already enabled
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to upload to profile bucket
CREATE POLICY "Allow authenticated users to upload to profile bucket" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'profile' AND (storage.foldername(name))[1] = auth.uid()::text);

-- Allow authenticated users to update objects in profile bucket
CREATE POLICY "Allow authenticated users to update profile images" ON storage.objects
FOR UPDATE TO authenticated
USING (bucket_id = 'profile' AND (storage.foldername(name))[1] = auth.uid()::text);

-- Allow public read access to profile bucket
CREATE POLICY "Allow public read access to profile bucket" ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'profile');

-- Allow authenticated users to delete from profile bucket
CREATE POLICY "Allow authenticated users to delete from profile bucket" ON storage.objects
FOR DELETE TO authenticated
USING (bucket_id = 'profile' AND (storage.foldername(name))[1] = auth.uid()::text);
    `);

    console.log('\nAfter running the SQL, your profile picture upload functionality should work properly.');
  } catch (error) {
    console.error('Unexpected error:', error);
    process.exit(1);
  }
}

// Run the function
setupStoragePolicies();