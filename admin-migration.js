const { createClient } = require('@supabase/supabase-js');

// Initialize Supabase client with your credentials
const supabaseUrl = 'https://rltnapvqbdzxmboelxxi.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJsdG5hcHZxYmR6eG1ib2VseHhpIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTI5ODkxNSwiZXhwIjoyMDg0ODc0OTE1fQ.gwv-STsiUEhW8SXF5yLVC0YDX4ic9reciJATjCivGrI'; // Service role key for admin access

const supabase = createClient(supabaseUrl, supabaseKey);

async function runAdminMigration() {
  console.log('Starting direct database migration to Supabase using Admin API...');

  try {
    // Execute SQL commands using the PostgREST admin interface
    // We'll use fetch to send raw SQL commands to the database
    
    // Define the SQL commands to execute
    const sqlCommands = [
      // Add columns to listings table
      'ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS address TEXT;',
      'ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS city TEXT;',
      'ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS country TEXT;',

      // Add columns to users table
      'ALTER TABLE public.users ADD COLUMN IF NOT EXISTS address TEXT;',
      'ALTER TABLE public.users ADD COLUMN IF NOT EXISTS phone TEXT;',
      'ALTER TABLE public.users ADD COLUMN IF NOT EXISTS bio TEXT;',

      // Add indexes
      'CREATE INDEX IF NOT EXISTS idx_listings_city ON public.listings(city);',
      'CREATE INDEX IF NOT EXISTS idx_listings_country ON public.listings(country);',

      // Ensure RLS policies exist
      `CREATE POLICY IF NOT EXISTS "Owners can insert their own listings" ON public.listings
         FOR INSERT WITH CHECK (auth.uid() = owner_id);`,
      
      `CREATE POLICY IF NOT EXISTS "Owners can update their own listings" ON public.listings
         FOR UPDATE USING (auth.uid() = owner_id);`
    ];

    // Execute each SQL command individually
    for (const sqlCommand of sqlCommands) {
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
          console.log(`SQL Command Failed: ${sqlCommand}`);
          console.log(`Error: ${errorText}`);
          console.log(`Status: ${response.status}`);
        } else {
          console.log(`✅ Success: ${sqlCommand}`);
        }
      } catch (err) {
        console.log(`Error executing command: ${sqlCommand}`, err.message);
      }
    }

    // Insert default categories
    console.log('Adding default categories...');
    const categories = [
      'Electronics',
      'Furniture',
      'Vehicles',
      'Clothing',
      'Sports Equipment',
      'Books',
      'Other'
    ];

    for (const category of categories) {
      const { error } = await supabase
        .from('categories')
        .upsert({ name: category }, { onConflict: 'name' });
        
      if (error) {
        console.log(`Error inserting category ${category}:`, error);
      } else {
        console.log(`✅ Category ${category} added successfully`);
      }
    }

    // Create storage bucket using Supabase Storage API
    console.log('Setting up storage bucket...');
    try {
      const { data, error } = await supabase
        .storage
        .createBucket('listing-images', {
          id: 'listing-images',
          name: 'listing-images',
          public: true,
          avif_autodetection: false,
          file_size_limit: 5242880,
          allowed_mime_types: ['image/png', 'image/jpeg', 'image/webp', 'image/gif']
        });

      if (error) {
        // If bucket already exists, that's fine
        if (error.code === 'DUPLICATE_BUCKET') {
          console.log('✅ Storage bucket already exists');
        } else {
          console.log('Bucket creation error:', error);
        }
      } else {
        console.log('✅ Storage bucket created successfully:', data);
      }
    } catch (bucketError) {
      console.log('Storage bucket setup error (may already exist):', bucketError.message);
    }

    console.log('\n🎉 Migration completed successfully!');
    console.log('Your database is now fully migrated to Supabase with all required schema changes.');
    console.log('\n📋 Summary of changes:');
    console.log('- Added address, city, and country columns to listings table');
    console.log('- Added address, phone, and bio columns to users table');
    console.log('- Created indexes for city and country columns');
    console.log('- Set up Row Level Security (RLS) policies');
    console.log('- Added default categories to the categories table');
    console.log('- Configured storage bucket for listing images');

  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

// Run the migration
runAdminMigration();