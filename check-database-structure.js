const { createClient } = require('@supabase/supabase-js');

// Initialize Supabase client with your credentials
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, serviceRoleKey); // Using service role for full access

async function checkDatabaseSchema() {
  console.log('Checking database schema...\n');

  try {
    // Check users table columns
    console.log('🔍 Checking users table structure...');
    const { data: usersColumns, error: usersError } = await supabase
      .from('information_schema.columns')
      .select('column_name, data_type')
      .eq('table_schema', 'public')
      .eq('table_name', 'users');

    if (usersError) {
      console.log('❌ Error checking users table:', usersError.message);
      console.log('This might be due to RLS policies or missing permissions');
    } else {
      console.log('✅ Users table columns:');
      usersColumns.forEach(col => {
        console.log(`  - ${col.column_name}: ${col.data_type}`);
      });
      
      const columnNames = usersColumns.map(col => col.column_name);
      const requiredColumns = ['id', 'email', 'name', 'full_name'];
      const missingColumns = requiredColumns.filter(col => !columnNames.includes(col));
      
      if (missingColumns.length > 0) {
        console.log('\n⚠️  Missing required columns:', missingColumns.join(', '));
      } else {
        console.log('\n✅ All required columns exist in users table');
      }
    }

    // Check listings table columns
    console.log('\n🔍 Checking listings table structure...');
    const { data: listingsColumns, error: listingsError } = await supabase
      .from('information_schema.columns')
      .select('column_name, data_type')
      .eq('table_schema', 'public')
      .eq('table_name', 'listings');

    if (listingsError) {
      console.log('❌ Error checking listings table:', listingsError.message);
    } else {
      console.log('✅ Listings table columns:');
      const locationColumns = ['address', 'city', 'country'];
      const foundLocationCols = [];
      
      listingsColumns.forEach(col => {
        console.log(`  - ${col.column_name}: ${col.data_type}`);
        if (locationColumns.includes(col.column_name)) {
          foundLocationCols.push(col.column_name);
        }
      });
      
      if (foundLocationCols.length === locationColumns.length) {
        console.log('\n✅ All location columns exist in listings table');
      } else {
        console.log('\n⚠️  Missing location columns:', 
          locationColumns.filter(col => !foundLocationCols.includes(col)).join(', '));
      }
    }

    // Check if we can insert a user record directly with service role
    console.log('\n🔍 Testing user creation with service role...');
    try {
      const testUserId = 'test-user-' + Date.now();
      const { error: insertError } = await supabase
        .from('users')
        .insert({
          id: testUserId,
          email: `test${Date.now()}@example.com`,
          name: 'Test User',
          full_name: 'Test User Full Name'
        });

      if (insertError) {
        console.log('❌ Service role user creation failed:', insertError.message);
      } else {
        console.log('✅ Service role user creation successful');
        
        // Clean up the test record
        await supabase
          .from('users')
          .delete()
          .eq('id', testUserId);
          
        console.log('   (Test record cleaned up)');
      }
    } catch (insertErr) {
      console.log('❌ Service role user creation failed:', insertErr.message);
    }

    console.log('\n✅ Database schema check completed');
    
  } catch (error) {
    console.error('❌ Database check failed:', error);
  }
}

checkDatabaseSchema();