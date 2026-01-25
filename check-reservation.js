const { createClient } = require('@supabase/supabase-js');

// Initialize Supabase client with your credentials
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, serviceRoleKey); // Using service role for full access

async function checkReservationExists() {
  console.log('Checking if reservation exists...\n');

  try {
    const reservationId = 'a020cbff-29d3-4bb2-88ae-18b72544cc67';
    
    console.log(`Looking for reservation with ID: ${reservationId}`);
    
    const { data: reservation, error } = await supabase
      .from('reservations')
      .select(`
        *,
        listing:listings(id, title, images, price_per_day),
        renter:users(id, full_name, email, avatar_url)
      `)
      .eq('id', reservationId)
      .single();

    if (error) {
      console.log('❌ Reservation not found or error occurred:');
      console.log('Error details:', error);
    } else {
      console.log('✅ Reservation found:');
      console.log(JSON.stringify(reservation, null, 2));
    }

    // Also check if the associated listing exists
    if (reservation && reservation.listing_id) {
      console.log(`\nChecking associated listing with ID: ${reservation.listing_id}`);
      
      const { data: listing, error: listingError } = await supabase
        .from('listings')
        .select('*')
        .eq('id', reservation.listing_id)
        .single();

      if (listingError) {
        console.log('❌ Associated listing not found:');
        console.log('Listing error:', listingError);
      } else {
        console.log('✅ Associated listing found');
      }
    }

    // Check if the associated user exists
    if (reservation && reservation.renter_id) {
      console.log(`\nChecking associated user with ID: ${reservation.renter_id}`);
      
      const { data: user, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', reservation.renter_id)
        .single();

      if (userError) {
        console.log('❌ Associated user not found:');
        console.log('User error:', userError);
      } else {
        console.log('✅ Associated user found');
      }
    }

    console.log('\n✅ Check completed');
    
  } catch (error) {
    console.error('❌ Check failed:', error);
  }
}

checkReservationExists();