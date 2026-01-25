const { createClient } = require('@supabase/supabase-js');

// Initialize Supabase client with your credentials
const supabaseUrl = 'https://rltnapvqbdzxmboelxxi.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJsdG5hcHZxYmR6eG1ib2VseHhpIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTI5ODkxNSwiZXhwIjoyMDg0ODc0OTE1fQ.gwv-STsiUEhW8SXF5yLVC0YDX4ic9reciJATjCivGrI'; // Service role key

const supabase = createClient(supabaseUrl, supabaseKey);

async function runStoragePoliciesMigration() {
  console.log('Starting storage policies migration...');

  try {
    // First, let's check if the profile bucket exists
    const { data: buckets, error: bucketsError } = await supabase.storage.listBuckets();
    
    if (bucketsError) {
      console.error('Error fetching buckets:', bucketsError);
    } else {
      console.log('Existing buckets:', buckets.map(b => b.name));
    }

    // Try to create the profile bucket if it doesn't exist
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
      console.log('Profile bucket creation error (if not duplicate):', bucketError);
    } else if (profileBucket) {
      console.log('Profile bucket created successfully:', profileBucket);
    } else {
      console.log('Profile bucket already exists');
    }

    // Since we can't use execute_sql RPC in this environment, 
    // we'll provide the SQL commands that need to be run manually in the SQL Editor
    console.log('\n--- IMPORTANT ---');
    console.log('To complete the setup, please run the following SQL commands in your Supabase SQL Editor:');
    console.log('\n1. Go to your Supabase Dashboard');
    console.log('2. Navigate to Database > SQL Editor');
    console.log('3. Copy and paste the following SQL commands:');
    console.log('');
    console.log('-- Enable row level security on storage.objects if not already enabled');
    console.log('ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;');
    console.log('');
    console.log('-- Allow authenticated users to upload to profile bucket');
    console.log("CREATE POLICY \"Allow_authenticated_users_to_upload_to_profile_bucket\" ON storage.objects");
    console.log("FOR INSERT TO authenticated");
    console.log("WITH CHECK (bucket_id = 'profile' AND (storage.foldername(name))[1] = auth.uid()::text);");
    console.log('');
    console.log('-- Allow authenticated users to update objects in profile bucket');
    console.log("CREATE POLICY \"Allow_authenticated_users_to_update_profile_images\" ON storage.objects");
    console.log("FOR UPDATE TO authenticated");
    console.log("USING (bucket_id = 'profile' AND (storage.foldername(name))[1] = auth.uid()::text);");
    console.log('');
    console.log('-- Allow public read access to profile bucket');
    console.log("CREATE POLICY \"Allow_public_read_access_to_profile_bucket\" ON storage.objects");
    console.log("FOR SELECT TO public");
    console.log("USING (bucket_id = 'profile');");
    console.log('');
    console.log('-- Allow authenticated users to delete from profile bucket');
    console.log("CREATE POLICY \"Allow_authenticated_users_to_delete_from_profile_bucket\" ON storage.objects");
    console.log("FOR DELETE TO authenticated");
    console.log("USING (bucket_id = 'profile' AND (storage.foldername(name))[1] = auth.uid()::text);");
    console.log('');
    console.log('After running these commands in the SQL Editor, your profile picture upload functionality will be fully operational.');

    console.log('\n✅ Migration script completed. Remember to run the SQL commands in the SQL Editor to finalize the setup.');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

// Run the migration
runStoragePoliciesMigration();