import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

// Helper function to get Supabase client with service role
function getServiceRoleSupabase() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceRoleKey) {
    console.error('Missing Supabase environment variables');
    throw new Error('Missing Supabase environment variables')
  }

  return createClient(supabaseUrl, serviceRoleKey)
}

// Get user's reservations or reservations for a specific listing
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const listingId = searchParams.get('listing_id');
    const statusParam = searchParams.get('status');
    const cookieStore = await cookies();
    const accessToken = cookieStore.get('sb-access-token')?.value;

    // If listing_id is provided, fetch reservations for that listing (public access)
    if (listingId) {
      const serviceRoleSupabase = getServiceRoleSupabase();

      let query = serviceRoleSupabase
        .from('reservations')
        .select('id, listing_id, start_date, end_date, status')
        .eq('listing_id', listingId);

      // If status is provided, filter by status
      if (statusParam) {
        const statuses = statusParam.split(',');
        query = query.in('status', statuses);
      }

      const { data: reservations, error } = await query;

      if (error) {
        console.error('Error fetching reservations for listing:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      return NextResponse.json({ reservations: reservations || [] });
    }

    // Otherwise, fetch user's reservations (requires authentication)
    if (!accessToken) {
      console.error('No access token found in cookies');
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Create a Supabase client with the access token
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      }
    );

    // Get the user session
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      console.error('Error getting user session:', userError);
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const userId = user.id;
    const userType = searchParams.get('userType'); // 'renter' or 'owner'

    // Validate userType parameter
    if (!userType || !['renter', 'owner'].includes(userType)) {
      console.error(`Invalid userType parameter: ${userType}`);
      return NextResponse.json(
        { error: 'Invalid userType parameter. Must be "renter" or "owner"' },
        { status: 400 }
      );
    }

    // Create a Supabase client with service role key for full access
    const serviceRoleSupabase = getServiceRoleSupabase();

    let query;

    if (userType === 'owner') {
      // First, get the listing IDs owned by the user
      const { data: userListings, error: listingsError } = await serviceRoleSupabase
        .from('listings')
        .select('id')
        .eq('owner_id', userId);

      if (listingsError) {
        console.error('Error fetching user listings:', listingsError);
        return NextResponse.json({ error: listingsError.message }, { status: 500 });
      }

      const listingIds = userListings?.map(listing => listing.id) || [];

      if (listingIds.length === 0) {
        // If the user has no listings, return empty array
        return NextResponse.json({ reservations: [] });
      }

      // Get all reservations for items owned by user
      query = serviceRoleSupabase
        .from('reservations')
        .select(`
          reservations.*,
          listings!inner(id, title, owner_id),
          users!inner(id, full_name, avatar_url)
        `)
        .in('listing_id', listingIds);
    } else {
      // Get reservations made by user
      query = serviceRoleSupabase
        .from('reservations')
        .select(`
          reservations.*,
          listings!inner(id, title, owner_id),
          users!inner(id, full_name, avatar_url)
        `)
        .eq('renter_id', userId);
    }

    const { data: reservations, error } = await query.order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching reservations:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Map the database field names to the expected frontend field names
    const mappedReservations = reservations?.map(res => ({
      ...res,
      rental_start_date: res.start_date,
      rental_end_date: res.end_date
    })) || [];

    return NextResponse.json({ reservations: mappedReservations });
  } catch (error: any) {
    console.error('Unexpected error in GET /api/reservations:', error);

    // Return generic error to prevent exposing internal details
    return NextResponse.json(
      { error: 'Failed to fetch reservations' },
      { status: 500 }
    );
  }
}

// Create new reservation with conflict detection
export async function POST(request: NextRequest) {
  try {
    // Get the session tokens from cookies
    const cookieStore = await cookies()
    const accessToken = cookieStore.get('sb-access-token')?.value

    if (!accessToken) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Create a Supabase client with the access token
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      }
    )

    // Get the user session
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const userId = user.id

    const body = await request.json()
    const {
      listing_id,
      rental_start_date,
      rental_end_date,
      total_price,
    } = body

    // Validation
    if (!listing_id || !rental_start_date || !rental_end_date) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const startDate = new Date(rental_start_date)
    const endDate = new Date(rental_end_date)

    if (startDate >= endDate) {
      return NextResponse.json(
        { error: 'Invalid dates' },
        { status: 400 }
      )
    }

    // Create a Supabase client with service role key for full access
    const serviceRoleSupabase = getServiceRoleSupabase()

    // Check for conflicts - get all confirmed/pending reservations
    // Format dates to YYYY-MM-DD to ensure consistency
    const newStartDateStr = startDate.toISOString().split('T')[0];
    const newEndDateStr = endDate.toISOString().split('T')[0];

    const { data: conflicts } = await serviceRoleSupabase
      .from('reservations')
      .select('id')
      .eq('listing_id', listing_id)
      .in('status', ['confirmed', 'pending'])
      .lt('start_date', newEndDateStr) // existing start < new end
      .gt('end_date', newStartDateStr) // existing end > new start

    if (conflicts && conflicts.length > 0) {
      return NextResponse.json(
        { error: 'Item is not available for selected dates' },
        { status: 409 }
      )
    }

    // Check if the user exists in the users table, if not create them
    const { data: existingUser, error: userLookupError } = await serviceRoleSupabase
      .from('users')
      .select('id')
      .eq('id', userId)
      .single()

    if (userLookupError) {
      // If user doesn't exist in the users table, create them first
      if (userLookupError.code === 'PGRST116' || userLookupError.message.includes('0 rows')) {
        // Get user info from auth
        const { data: { user: authUser }, error: getUserError } = await supabase.auth.getUser()

        if (getUserError || !authUser) {
          return NextResponse.json(
            { error: 'Unable to retrieve user information' },
            { status: 401 }
          )
        }

        // Create user profile in the users table
        const { error: createUserError } = await serviceRoleSupabase
          .from('users')
          .insert({
            id: authUser.id,
            email: authUser.email || '',
            password_hash: '', // Not storing password hash here as it's handled by Supabase Auth
            name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'New User',
            full_name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'New User',
            user_type: 'renter', // Default to renter when creating reservation
            avatar_url: authUser.user_metadata?.avatar_url || null,
            bio: authUser.user_metadata?.bio || null,
            rating_avg: 0,
            total_ratings: 0,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })

        if (createUserError) {
          console.error('Error creating user profile:', createUserError);
          return NextResponse.json(
            { error: 'Failed to create user profile' },
            { status: 500 }
          )
        }
      } else {
        console.error('Error looking up user:', userLookupError);
        return NextResponse.json(
          { error: 'Failed to verify user' },
          { status: 500 }
        )
      }
    }

    // Create reservation
    const { data: reservation, error } = await serviceRoleSupabase
      .from('reservations')
      .insert([
        {
          listing_id,
          renter_id: userId,
          start_date: newStartDateStr, // Store as date string
          end_date: newEndDateStr, // Store as date string
          total_price,
          insurance_option: body.insurance_option || false,
          status: 'pending',
          created_at: new Date(),
          updated_at: new Date(),
        },
      ])
      .select()
      .single()

    if (error) {
      console.error('Error creating reservation:', error);
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ reservation }, { status: 201 })
  } catch (error: any) {
    console.error('Unexpected error in POST /api/reservations:', error);

    return NextResponse.json(
      { error: 'Failed to create reservation' },
      { status: 500 }
    )
  }
}
