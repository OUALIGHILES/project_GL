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
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function runSQLCommands() {
  try {
    console.log('Running SQL commands to set up storage policies...');

    // Define the SQL commands to run
    const sqlCommands = [
      // Enable row level security on storage.objects if not already enabled
      `ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;`,
      
      // Allow authenticated users to upload to profile bucket
      `CREATE POLICY "Allow_authenticated_users_to_upload_to_profile_bucket" ON storage.objects
       FOR INSERT TO authenticated
       WITH CHECK (bucket_id = 'profile' AND (storage.foldername(name))[1] = auth.uid()::text);`,
       
      // Allow authenticated users to update objects in profile bucket
      `CREATE POLICY "Allow_authenticated_users_to_update_profile_images" ON storage.objects
       FOR UPDATE TO authenticated
       USING (bucket_id = 'profile' AND (storage.foldername(name))[1] = auth.uid()::text);`,
       
      // Allow public read access to profile bucket
      `CREATE POLICY "Allow_public_read_access_to_profile_bucket" ON storage.objects
       FOR SELECT TO public
       USING (bucket_id = 'profile');`,
       
      // Allow authenticated users to delete from profile bucket
      `CREATE POLICY "Allow_authenticated_users_to_delete_from_profile_bucket" ON storage.objects
       FOR DELETE TO authenticated
       USING (bucket_id = 'profile' AND (storage.foldername(name))[1] = auth.uid()::text);`
    ];

    // Execute each SQL command using the RPC endpoint
    for (let i = 0; i < sqlCommands.length; i++) {
      console.log(`Executing command ${i + 1}: ${sqlCommands[i].substring(0, 50)}...`);
      
      const { data, error } = await supabase.rpc('execute_sql', {
        sql: sqlCommands[i]
      });

      if (error) {
        console.error(`Error executing command ${i + 1}:`, error);
      } else {
        console.log(`Command ${i + 1} executed successfully`);
      }
    }

    console.log('All SQL commands executed. Storage policies should now be set up.');
  } catch (error) {
    console.error('Unexpected error:', error);
  }
}

// Run the function
runSQLCommands();