const fs = require('fs');

// Read environment variables from .env.local
const envContent = fs.readFileSync('.env.local', 'utf8');
const envVars = {};
envContent.split('\n').forEach(line => {
  if(line.trim() && !line.startsWith('#')) {
    const [key, ...value] = line.split('=');
    envVars[key.trim()] = value.join('=').trim();
  }
});

// Get Supabase credentials
const supabaseUrl = envVars.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = envVars.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseKey) {
  console.error('Error: SUPABASE_SERVICE_ROLE_KEY environment variable is not set');
  process.exit(1);
}

async function runStoragePoliciesSetup() {
  console.log('Setting up storage policies for the "profile" bucket...');

  try {
    // Define the SQL commands to execute for storage policies
    const sqlCommands = [
      // Enable row level security on storage.objects if not already enabled
      `ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;`,
      
      // Allow authenticated users to upload to profile bucket
      `DO $$
       BEGIN
         IF NOT EXISTS (
           SELECT 1 FROM pg_policies 
           WHERE schemaname = 'storage' 
           AND tablename = 'objects' 
           AND policyname = 'Allow_authenticated_users_to_upload_to_profile_bucket'
         ) THEN
           CREATE POLICY "Allow_authenticated_users_to_upload_to_profile_bucket" ON storage.objects
           FOR INSERT TO authenticated
           WITH CHECK (bucket_id = 'profile' AND (storage.foldername(name))[1] = auth.uid()::text);
         END IF;
       END
       $$;`,
       
      // Allow authenticated users to update objects in profile bucket
      `DO $$
       BEGIN
         IF NOT EXISTS (
           SELECT 1 FROM pg_policies 
           WHERE schemaname = 'storage' 
           AND tablename = 'objects' 
           AND policyname = 'Allow_authenticated_users_to_update_profile_images'
         ) THEN
           CREATE POLICY "Allow_authenticated_users_to_update_profile_images" ON storage.objects
           FOR UPDATE TO authenticated
           USING (bucket_id = 'profile' AND (storage.foldername(name))[1] = auth.uid()::text);
         END IF;
       END
       $$;`,
       
      // Allow public read access to profile bucket
      `DO $$
       BEGIN
         IF NOT EXISTS (
           SELECT 1 FROM pg_policies 
           WHERE schemaname = 'storage' 
           AND tablename = 'objects' 
           AND policyname = 'Allow_public_read_access_to_profile_bucket'
         ) THEN
           CREATE POLICY "Allow_public_read_access_to_profile_bucket" ON storage.objects
           FOR SELECT TO public
           USING (bucket_id = 'profile');
         END IF;
       END
       $$;`,
       
      // Allow authenticated users to delete from profile bucket
      `DO $$
       BEGIN
         IF NOT EXISTS (
           SELECT 1 FROM pg_policies 
           WHERE schemaname = 'storage' 
           AND tablename = 'objects' 
           AND policyname = 'Allow_authenticated_users_to_delete_from_profile_bucket'
         ) THEN
           CREATE POLICY "Allow_authenticated_users_to_delete_from_profile_bucket" ON storage.objects
           FOR DELETE TO authenticated
           USING (bucket_id = 'profile' AND (storage.foldername(name))[1] = auth.uid()::text);
         END IF;
       END
       $$;`
    ];

    // Execute each SQL command individually using fetch
    for (const [index, sqlCommand] of sqlCommands.entries()) {
      console.log(`\nExecuting command ${index + 1}:`);
      console.log(sqlCommand.substring(0, 100) + (sqlCommand.length > 100 ? '...' : ''));

      try {
        // Using the Supabase RPC endpoint to execute raw SQL
        const response = await fetch(`${supabaseUrl}/rest/v1/rpc/execute_sql`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': supabaseKey,
            'Authorization': `Bearer ${supabaseKey}`
          },
          body: JSON.stringify({ sql: sqlCommand })
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.log(`❌ SQL Command Failed:`);
          console.log(`Error: ${errorText}`);
          console.log(`Status: ${response.status}`);
        } else {
          console.log(`✅ Command ${index + 1} executed successfully`);
        }
      } catch (err) {
        console.log(`❌ Error executing command:`, err.message);
      }
    }

    console.log('\n🎉 Storage policies setup completed!');
    console.log('The profile picture upload functionality should now work properly.');
    
  } catch (error) {
    console.error('❌ Setup failed:', error);
    process.exit(1);
  }
}

// Run the setup
runStoragePoliciesSetup();