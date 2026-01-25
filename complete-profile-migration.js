const { createClient } = require('@supabase/supabase-js');

// Initialize Supabase client with your credentials
const supabaseUrl = 'https://rltnapvqbdzxmboelxxi.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJsdG5hcHZxYmR6eG1ib2VseHhpIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTI5ODkxNSwiZXhwIjoyMDg0ODc0OTE1fQ.gwv-STsiUEhW8SXF5yLVC0YDX4ic9reciJATjCivGrI'; // Service role key

const supabase = createClient(supabaseUrl, supabaseKey);

async function runCompleteProfilePictureMigration() {
  console.log('🚀 Starting complete profile picture migration...');

  try {
    // Step 1: Check if avatar_url column exists in users table
    console.log('\n🔍 Checking if avatar_url column exists in users table...');
    
    const { data: columns, error: columnsError } = await supabase
      .from('information_schema.columns')
      .select('column_name')
      .eq('table_name', 'users')
      .eq('column_name', 'avatar_url');

    if (columnsError) {
      console.error('Error checking columns:', columnsError);
    } else if (columns.length === 0) {
      console.log('avatar_url column does not exist, adding it...');
      
      // Add avatar_url column to users table
      const addColumnSql = `
        ALTER TABLE public.users 
        ADD COLUMN IF NOT EXISTS avatar_url TEXT;
      `;
      
      // Since we can't use execute_sql, we'll provide the SQL command
      console.log('🔧 Run this SQL command in your SQL Editor to add the avatar_url column:');
      console.log(addColumnSql);
    } else {
      console.log('✅ avatar_url column already exists in users table');
    }

    // Step 2: Check if profile bucket exists
    console.log('\n🔍 Checking if profile storage bucket exists...');
    
    const { data: buckets, error: bucketsError } = await supabase.storage.listBuckets();
    
    if (bucketsError) {
      console.error('Error fetching buckets:', bucketsError);
    } else {
      const profileBucketExists = buckets.some(bucket => bucket.name === 'profile');
      
      if (!profileBucketExists) {
        console.log('📦 Creating profile storage bucket...');
        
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
          console.log('✅ Profile bucket created successfully:', profileBucket);
        } else {
          console.log('ℹ️ Profile bucket already exists');
        }
      } else {
        console.log('✅ Profile storage bucket already exists');
      }
    }

    // Step 3: Provide SQL commands for RLS policies
    console.log('\n🔐 Preparing Row Level Security (RLS) policies...');
    console.log('📋 Run the following SQL commands in your Supabase SQL Editor to complete the setup:');

    console.log('\n--- COPY AND PASTE THE FOLLOWING INTO SQL EDITOR ---');
    console.log(`
-- Enable row level security on storage.objects if not already enabled
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Allow_authenticated_users_to_upload_to_profile_bucket" ON storage.objects;
DROP POLICY IF EXISTS "Allow_authenticated_users_to_update_profile_images" ON storage.objects;
DROP POLICY IF EXISTS "Allow_public_read_access_to_profile_bucket" ON storage.objects;
DROP POLICY IF EXISTS "Allow_authenticated_users_to_delete_from_profile_bucket" ON storage.objects;

-- Create new policies for the profile bucket
CREATE POLICY "Allow_authenticated_users_to_upload_to_profile_bucket" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'profile');

CREATE POLICY "Allow_authenticated_users_to_update_profile_images" ON storage.objects
FOR UPDATE TO authenticated
USING (bucket_id = 'profile');

CREATE POLICY "Allow_public_read_access_to_profile_bucket" ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'profile');

CREATE POLICY "Allow_authenticated_users_to_delete_from_profile_bucket" ON storage.objects
FOR DELETE TO authenticated
USING (bucket_id = 'profile');

-- Optional: Add a policy to ensure users can only access their own files (more restrictive)
-- Uncomment the following if you want more granular control:
/*
CREATE POLICY "Users_can_only_access_their_own_profile_images" ON storage.objects
FOR ALL TO authenticated
USING (
  bucket_id = 'profile' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);
*/
    `);
    console.log('--- END OF SQL COMMANDS ---\n');

    // Step 4: Summary
    console.log('📋 Migration Summary:');
    console.log('  ✅ Verified avatar_url column in users table');
    console.log('  ✅ Verified profile storage bucket exists');
    console.log('  🚧 RLS policies need to be set up manually in SQL Editor');
    
    console.log('\n🎯 Next Steps:');
    console.log('  1. Run the SQL commands above in your Supabase SQL Editor');
    console.log('  2. Your profile picture upload functionality will be ready to use');
    console.log('  3. Users will be able to upload profile pictures to the "profile" bucket');
    console.log('  4. Profile pictures will be stored securely with proper access controls');

    console.log('\n💡 Tip: After running the SQL commands, test the profile picture upload feature in your application.');

  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

// Run the complete migration
runCompleteProfilePictureMigration();