const { createClient } = require('@supabase/supabase-js');

// Initialize Supabase client with your credentials
const supabaseUrl = 'https://rltnapvqbdzxmboelxxi.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJsdG5hcHZxYmR6eG1ib2VseHhpIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTI5ODkxNSwiZXhwIjoyMDg0ODc0OTE1fQ.gwv-STsiUEhW8SXF5yLVC0YDX4ic9reciJATjCivGrI'; // Service role key

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkAndFixStoragePolicies() {
  console.log('Checking and attempting to fix storage policies...');

  try {
    // First, let's check if the profile bucket exists
    const { data: buckets, error: bucketsError } = await supabase.storage.listBuckets();
    
    if (bucketsError) {
      console.error('Error fetching buckets:', bucketsError);
    } else {
      console.log('Existing buckets:', buckets.map(b => b.name));
    }

    // Check if the profile bucket exists
    const profileBucketExists = buckets.some(bucket => bucket.name === 'profile');
    
    if (!profileBucketExists) {
      console.log('Profile bucket does not exist, creating it...');
      const { data: profileBucket, error: bucketError } = await supabase
        .storage
        .createBucket('profile', {
          id: 'profile',
          name: 'profile',
          public: true,
          avif_autodetection: false,
          file_size_limit: 5242880, // 5MB
          allowed_mime_types: ['image/png', 'image/jpeg', 'image/webp', 'image/gif']
        });

      if (bucketError && bucketError.code !== 'DUPLICATE_BUCKET') {
        console.error('Error creating profile bucket:', bucketError);
      } else if (profileBucket) {
        console.log('Profile bucket created successfully:', profileBucket);
      } else {
        console.log('Profile bucket already exists');
      }
    }

    // Attempt to update the bucket to ensure it's public
    const { error: updateError } = await supabase
      .from('storage.buckets')
      .update({ public: true })
      .eq('id', 'profile');

    if (updateError) {
      console.log('Note: Could not update bucket public setting (may not have permissions):', updateError.message);
    } else {
      console.log('Profile bucket updated to be public');
    }

    // Provide the exact SQL commands to run in the SQL Editor
    console.log('\n--- CRITICAL STEP ---');
    console.log('You MUST run the following SQL commands in your Supabase SQL Editor:');
    console.log('');
    console.log('1. Go to your Supabase Dashboard');
    console.log('2. Navigate to Database > SQL Editor');
    console.log('3. Copy and paste ALL of the following SQL commands:');
    console.log('');
    console.log('-- First, check if RLS is enabled on storage.objects');
    console.log('SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = \'storage\' AND tablename = \'objects\';');
    console.log('');
    console.log('-- Enable row level security on storage.objects if not already enabled');
    console.log('ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;');
    console.log('');
    console.log('-- Drop existing policies if they exist (to avoid conflicts)');
    console.log('DROP POLICY IF EXISTS "Allow_authenticated_users_to_upload_to_profile_bucket" ON storage.objects;');
    console.log('DROP POLICY IF EXISTS "Allow_authenticated_users_to_update_profile_images" ON storage.objects;');
    console.log('DROP POLICY IF EXISTS "Allow_public_read_access_to_profile_bucket" ON storage.objects;');
    console.log('DROP POLICY IF EXISTS "Allow_authenticated_users_to_delete_from_profile_bucket" ON storage.objects;');
    console.log('');
    console.log('-- Create new policies for the profile bucket');
    console.log("CREATE POLICY \"Allow_authenticated_users_to_upload_to_profile_bucket\" ON storage.objects");
    console.log("FOR INSERT TO authenticated");
    console.log("WITH CHECK (bucket_id = 'profile');");
    console.log('');
    console.log("CREATE POLICY \"Allow_authenticated_users_to_update_profile_images\" ON storage.objects");
    console.log("FOR UPDATE TO authenticated");
    console.log("USING (bucket_id = 'profile');");
    console.log('');
    console.log("CREATE POLICY \"Allow_public_read_access_to_profile_bucket\" ON storage.objects");
    console.log("FOR SELECT TO public");
    console.log("USING (bucket_id = 'profile');");
    console.log('');
    console.log("CREATE POLICY \"Allow_authenticated_users_to_delete_from_profile_bucket\" ON storage.objects");
    console.log("FOR DELETE TO authenticated");
    console.log("USING (bucket_id = 'profile');");
    console.log('');
    console.log('After running these commands in the SQL Editor, your profile picture upload functionality should work.');
    console.log('');
    console.log('IMPORTANT: Run ALL commands in sequence in the SQL Editor. The first command checks the current state,');
    console.log('then enable RLS, drop existing policies, and create new ones.');

  } catch (error) {
    console.error('Error in checkAndFixStoragePolicies:', error);
    process.exit(1);
  }
}

// Run the function
checkAndFixStoragePolicies();