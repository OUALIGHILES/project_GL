const { createClient } = require('@supabase/supabase-js');

// Initialize Supabase client with your credentials
const supabaseUrl = 'https://rltnapvqbdzxmboelxxi.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJsdG5hcHZxYmR6eG1ib2VseHhpIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTI5ODkxNSwiZXhwIjoyMDg0ODc0OTE1fQ.gwv-STsiUEhW8SXF5yLVC0YDX4ic9reciJATjCivGrI'; // Service role key for admin access

const supabase = createClient(supabaseUrl, supabaseKey);

async function runMigration() {
  console.log('Starting database migration...');
  
  try {
    // Add missing columns to listings table
    console.log('Adding location columns to listings table...');
    
    // Add address column
    let { error: addrError } = await supabase.rpc('column_exists', {
      table_name: 'listings',
      column_name: 'address'
    });
    
    if (addrError) {
      // If the function doesn't exist, we'll try to add the column directly
      const { error } = await supabase
        .from('information_schema.columns')
        .select('*')
        .eq('table_name', 'listings')
        .eq('column_name', 'address');
        
      if (!error) {
        const { error: alterError } = await supabase
        .rpc('execute_sql', { sql: 'ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS address TEXT;' });
        
        if (alterError) {
          console.log('Address column addition result:', alterError);
        } else {
          console.log('Address column added successfully');
        }
      }
    }
    
    // Add city column
    const { error: cityError } = await supabase
    .rpc('execute_sql', { sql: 'ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS city TEXT;' });
    
    if (!cityError) {
      console.log('City column added successfully');
    } else {
      console.log('City column addition result:', cityError);
    }
    
    // Add country column
    const { error: countryError } = await supabase
    .rpc('execute_sql', { sql: 'ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS country TEXT;' });
    
    if (!countryError) {
      console.log('Country column added successfully');
    } else {
      console.log('Country column addition result:', countryError);
    }
    
    // Add missing columns to users table
    console.log('Adding missing columns to users table...');
    
    const { error: userAddrError } = await supabase
    .rpc('execute_sql', { sql: 'ALTER TABLE public.users ADD COLUMN IF NOT EXISTS address TEXT;' });
    
    if (!userAddrError) {
      console.log('User address column added successfully');
    }
    
    const { error: userPhoneError } = await supabase
    .rpc('execute_sql', { sql: 'ALTER TABLE public.users ADD COLUMN IF NOT EXISTS phone TEXT;' });
    
    if (!userPhoneError) {
      console.log('User phone column added successfully');
    }
    
    const { error: userBioError } = await supabase
    .rpc('execute_sql', { sql: 'ALTER TABLE public.users ADD COLUMN IF NOT EXISTS bio TEXT;' });
    
    if (!userBioError) {
      console.log('User bio column added successfully');
    }
    
    // Add indexes
    console.log('Adding indexes...');
    
    await supabase
    .rpc('execute_sql', { sql: 'CREATE INDEX IF NOT EXISTS idx_listings_city ON public.listings(city);' });
    
    await supabase
    .rpc('execute_sql', { sql: 'CREATE INDEX IF NOT EXISTS idx_listings_country ON public.listings(country);' });
    
    // Ensure RLS policies exist
    console.log('Ensuring RLS policies exist...');
    
    // Listings policies
    await supabase
    .rpc('execute_sql', { 
      sql: `
        CREATE POLICY IF NOT EXISTS "Owners can insert their own listings" ON public.listings
          FOR INSERT WITH CHECK (auth.uid() = owner_id);
      ` 
    });
    
    await supabase
    .rpc('execute_sql', { 
      sql: `
        CREATE POLICY IF NOT EXISTS "Owners can update their own listings" ON public.listings
          FOR UPDATE USING (auth.uid() = owner_id);
      ` 
    });
    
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
      await supabase
        .from('categories')
        .upsert({ name: category }, { onConflict: 'name' });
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
      console.log('Storage bucket configured');
    }
    
    console.log('Migration completed successfully!');
    
  } catch (error) {
    console.error('Migration failed:', error);
  }
}

// Alternative approach using raw SQL
async function runRawMigration() {
  console.log('Running raw SQL migration...');
  
  const queries = [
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
       FOR UPDATE USING (auth.uid() = owner_id);`,
       
    // Insert default categories
    `INSERT INTO public.categories (name) VALUES
      ('Electronics'),
      ('Furniture'),
      ('Vehicles'),
      ('Clothing'),
      ('Sports Equipment'),
      ('Books'),
      ('Other')
    ON CONFLICT (name) DO NOTHING;`,
    
    // Create storage bucket
    `INSERT INTO storage.buckets (id, name, public, avif_autodetection, file_size_limit, allowed_mime_types)
     VALUES ('listing-images', 'listing-images', true, false, 5242880, '{image/png,image/jpeg,image/webp,image/gif}')
     ON CONFLICT (id) DO NOTHING;`
  ];
  
  for (const query of queries) {
    try {
      // Since we can't execute raw SQL directly through the JS client for DDL operations,
      // we'll need to use the SQL editor or CLI
      console.log('Query to run:', query);
    } catch (error) {
      console.error('Error with query:', query, error);
    }
  }
  
  console.log('See individual queries above to run in SQL editor');
}

// Run the migration
runRawMigration().then(() => {
  console.log('Check the queries above to run in your Supabase SQL editor');
});