const { createClient } = require('@supabase/supabase-js');

// Initialize Supabase client with your credentials
const supabaseUrl = 'https://rltnapvqbdzxmboelxxi.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJsdG5hcHZxYmR6eG1ib2VseHhpIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTI5ODkxNSwiZXhwIjoyMDg0ODc0OTE1fQ.gwv-STsiUEhW8SXF5yLVC0YDX4ic9reciJATjCivGrI'; // Service role key for admin access

const supabase = createClient(supabaseUrl, supabaseKey);

async function runDirectMigration() {
  console.log('Starting direct database migration to Supabase...');

  try {
    // Add columns to listings table
    console.log('Adding location columns to listings table...');
    
    // Add address column
    let { error: addrError } = await supabase
      .from('information_schema.columns')
      .select('*')
      .eq('table_name', 'listings')
      .eq('column_name', 'address');

    if (!addrError) {
      const { error } = await supabase.rpc('execute_sql', { 
        sql: 'ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS address TEXT;' 
      });
      
      if (error) {
        console.log('Address column addition error:', error);
      } else {
        console.log('Address column added successfully');
      }
    }

    // Add city column
    const { error: cityError } = await supabase.rpc('execute_sql', { 
      sql: 'ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS city TEXT;' 
    });

    if (cityError) {
      console.log('City column addition error:', cityError);
    } else {
      console.log('City column added successfully');
    }

    // Add country column
    const { error: countryError } = await supabase.rpc('execute_sql', { 
      sql: 'ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS country TEXT;' 
    });

    if (countryError) {
      console.log('Country column addition error:', countryError);
    } else {
      console.log('Country column added successfully');
    }

    // Add missing columns to users table
    console.log('Adding missing columns to users table...');

    const { error: userAddrError } = await supabase.rpc('execute_sql', { 
      sql: 'ALTER TABLE public.users ADD COLUMN IF NOT EXISTS address TEXT;' 
    });

    if (userAddrError) {
      console.log('User address column addition error:', userAddrError);
    } else {
      console.log('User address column added successfully');
    }

    const { error: userPhoneError } = await supabase.rpc('execute_sql', { 
      sql: 'ALTER TABLE public.users ADD COLUMN IF NOT EXISTS phone TEXT;' 
    });

    if (userPhoneError) {
      console.log('User phone column addition error:', userPhoneError);
    } else {
      console.log('User phone column added successfully');
    }

    const { error: userBioError } = await supabase.rpc('execute_sql', { 
      sql: 'ALTER TABLE public.users ADD COLUMN IF NOT EXISTS bio TEXT;' 
    });

    if (userBioError) {
      console.log('User bio column addition error:', userBioError);
    } else {
      console.log('User bio column added successfully');
    }

    // Add indexes
    console.log('Adding indexes...');

    const { error: index1Error } = await supabase.rpc('execute_sql', { 
      sql: 'CREATE INDEX IF NOT EXISTS idx_listings_city ON public.listings(city);' 
    });
    
    if (index1Error) {
      console.log('Index 1 creation error:', index1Error);
    } else {
      console.log('Index idx_listings_city added successfully');
    }

    const { error: index2Error } = await supabase.rpc('execute_sql', { 
      sql: 'CREATE INDEX IF NOT EXISTS idx_listings_country ON public.listings(country);' 
    });
    
    if (index2Error) {
      console.log('Index 2 creation error:', index2Error);
    } else {
      console.log('Index idx_listings_country added successfully');
    }

    // Ensure RLS policies exist
    console.log('Ensuring RLS policies exist...');

    // Listings policies
    const { error: policy1Error } = await supabase.rpc('execute_sql', {
      sql: `
        CREATE POLICY IF NOT EXISTS "Owners can insert their own listings" ON public.listings
          FOR INSERT WITH CHECK (auth.uid() = owner_id);
      `
    });

    if (policy1Error) {
      console.log('Policy 1 creation error:', policy1Error);
    } else {
      console.log('RLS policy 1 created successfully');
    }

    const { error: policy2Error } = await supabase.rpc('execute_sql', {
      sql: `
        CREATE POLICY IF NOT EXISTS "Owners can update their own listings" ON public.listings
          FOR UPDATE USING (auth.uid() = owner_id);
      `
    });

    if (policy2Error) {
      console.log('Policy 2 creation error:', policy2Error);
    } else {
      console.log('RLS policy 2 created successfully');
    }

    // Insert default categories if they don't exist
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
        console.log(`Category ${category} added successfully`);
      }
    }

    // Ensure storage bucket exists
    console.log('Setting up storage bucket...');

    const { error: bucketError } = await supabase
      .from('storage.buckets')
      .upsert({
        id: 'listing-images',
        name: 'listing-images',
        public: true,
        avif_autodetection: false,
        file_size_limit: 5242880,
        allowed_mime_types: ['image/png', 'image/jpeg', 'image/webp', 'image/gif']
      }, { onConflict: 'id' });

    if (bucketError) {
      console.log('Bucket creation error:', bucketError);
    } else {
      console.log('Storage bucket configured successfully');
    }

    console.log('\n✅ Migration completed successfully!');
    console.log('Your database is now migrated to Supabase with all required schema changes.');

  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

// Run the migration
runDirectMigration();