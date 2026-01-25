const { createClient } = require('@supabase/supabase-js');

// Initialize Supabase client with your credentials
const supabaseUrl = 'https://rltnapvqbdzxmboelxxi.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJsdG5hcHZxYmR6eG1ib2VseHhpIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTI5ODkxNSwiZXhwIjoyMDg0ODc0OTE1fQ.gwv-STsiUEhW8SXF5yLVC0YDX4ic9reciJATjCivGrI';

const supabase = createClient(supabaseUrl, supabaseKey);

async function verifyMigration() {
  console.log('Verifying database migration...\n');

  try {
    // Check if new columns exist in listings table
    console.log('🔍 Checking listings table columns...');
    const { data: listingsColumns, error: listingsError } = await supabase
      .from('information_schema.columns')
      .select('column_name')
      .eq('table_name', 'listings')
      .in('column_name', ['address', 'city', 'country']);

    if (listingsError) {
      console.error('❌ Error checking listings columns:', listingsError);
    } else {
      const foundColumns = listingsColumns.map(col => col.column_name);
      const expectedColumns = ['address', 'city', 'country'];
      const missingColumns = expectedColumns.filter(col => !foundColumns.includes(col));
      
      if (missingColumns.length === 0) {
        console.log('✅ All expected columns exist in listings table:', foundColumns.join(', '));
      } else {
        console.log('⚠️  Missing columns in listings table:', missingColumns.join(', '));
      }
    }

    // Check if new columns exist in users table
    console.log('\n🔍 Checking users table columns...');
    const { data: usersColumns, error: usersError } = await supabase
      .from('information_schema.columns')
      .select('column_name')
      .eq('table_name', 'users')
      .in('column_name', ['address', 'phone', 'bio']);

    if (usersError) {
      console.error('❌ Error checking users columns:', usersError);
    } else {
      const foundColumns = usersColumns.map(col => col.column_name);
      const expectedColumns = ['address', 'phone', 'bio'];
      const missingColumns = expectedColumns.filter(col => !foundColumns.includes(col));
      
      if (missingColumns.length === 0) {
        console.log('✅ All expected columns exist in users table:', foundColumns.join(', '));
      } else {
        console.log('⚠️  Missing columns in users table:', missingColumns.join(', '));
      }
    }

    // Check if categories exist
    console.log('\n🔍 Checking categories...');
    const { data: categories, error: categoriesError } = await supabase
      .from('categories')
      .select('name');

    if (categoriesError) {
      console.error('❌ Error checking categories:', categoriesError);
    } else {
      const categoryNames = categories.map(cat => cat.name);
      const expectedCategories = ['Electronics', 'Furniture', 'Vehicles', 'Clothing', 'Sports Equipment', 'Books', 'Other'];
      const missingCategories = expectedCategories.filter(cat => !categoryNames.includes(cat));
      
      if (missingCategories.length === 0) {
        console.log('✅ All expected categories exist:', categoryNames.join(', '));
      } else {
        console.log('⚠️  Missing categories:', missingCategories.join(', '));
      }
    }

    // Check storage bucket
    console.log('\n🔍 Checking storage bucket...');
    try {
      const { data, error } = await supabase.storage.listBuckets();
      
      if (error) {
        console.log('⚠️  Could not check storage buckets:', error.message);
      } else {
        const bucketNames = data.map(bucket => bucket.name);
        if (bucketNames.includes('listing-images')) {
          console.log('✅ Storage bucket "listing-images" exists');
        } else {
          console.log('⚠️  Storage bucket "listing-images" does not exist');
        }
      }
    } catch (storageError) {
      console.log('⚠️  Could not check storage buckets:', storageError.message);
    }

    console.log('\n✅ Verification complete!');
    
  } catch (error) {
    console.error('❌ Verification failed:', error);
  }
}

verifyMigration();