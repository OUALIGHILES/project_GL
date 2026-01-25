const { createClient } = require('@supabase/supabase-js');

// Initialize Supabase client with your credentials
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, serviceRoleKey); // Using service role for full access

async function testUserCreation() {
  console.log('Testing user creation...\n');

  try {
    // Try to query the users table structure in a different way
    console.log('🔍 Attempting to query users table directly...');
    
    // Try to get a sample of users to see the structure
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('*')
      .limit(1);

    if (userError) {
      console.log('❌ Error querying users table:', userError.message);
      console.log('Error details:', userError);
    } else {
      if (userData && userData.length > 0) {
        console.log('✅ Sample user data retrieved:');
        console.log(JSON.stringify(userData[0], null, 2));
      } else {
        console.log('ℹ️  No users found in the table');
      }
    }

    // Try to insert a user with a proper UUID
    console.log('\n🔍 Testing user creation with proper UUID...');
    const testUserId = '11111111-1111-1111-1111-111111111111'; // Valid UUID format
    
    const { error: insertError } = await supabase
      .from('users')
      .insert({
        id: testUserId,
        email: `test${Date.now()}@example.com`,
        name: 'Test User',
        full_name: 'Test User Full Name'
      });

    if (insertError) {
      console.log('❌ User creation failed:', insertError.message);
      console.log('Error details:', insertError);
    } else {
      console.log('✅ User creation successful');
      
      // Clean up the test record
      await supabase
        .from('users')
        .delete()
        .eq('id', testUserId);
        
      console.log('   (Test record cleaned up)');
    }

    console.log('\n✅ Test completed');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testUserCreation();