import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

// Get a specific listing by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    if (!uuidRegex.test(id)) {
      return NextResponse.json(
        { error: 'Invalid listing ID format' },
        { status: 400 }
      )
    }

    // Initialize Supabase client
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const supabase = createClient(supabaseUrl, supabaseAnonKey!);

    // First, get the listing
    const { data: listing, error } = await supabase
      .from('listings')
      .select(`
        id,
        owner_id,
        title,
        description,
        price_per_day,
        deposit_amount,
        category_id,
        created_at,
        updated_at,
        users:owner_id(id, full_name, avatar_url),
        listing_images(url, order)
      `)
      .eq('id', id)
      .single()

    if (error) {
      console.error('Supabase error fetching listing:', error)
      console.error('Error details:', {
        message: error.message,
        code: error.code,
        hint: error.hint,
        details: error.details
      });

      // If the error is due to no rows found, return 404
      if (error.code === 'PGRST116' || error.message.includes('0 rows')) {
        return NextResponse.json(
          { error: 'Listing not found' },
          { status: 404 }
        )
      }

      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    // Then, get reservations for this listing separately to avoid potential RLS issues
    // Try to use authenticated client if available, otherwise use anon client
    const cookieStore = await cookies()
    const token = cookieStore.get('sb-access-token')?.value

    let reservationsClient = supabase; // Use anon client by default

    if (token) {
      // Create authenticated client
      reservationsClient = createClient(supabaseUrl, supabaseAnonKey!, {
        global: {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      });
    }

    const { data: reservations, error: reservationsError } = await reservationsClient
      .from('reservations')
      .select('id, status')
      .eq('listing_id', id)

    if (reservationsError) {
      console.error('Supabase error fetching reservations:', reservationsError)
      // Don't fail the entire request if reservations fail to load
      // Just return the listing without reservations
      return NextResponse.json({
        ...listing,
        reservations: []
      })
    }

    // Combine listing and reservations data
    const listingWithReservations = {
      ...listing,
      reservations: reservations || []
    }

    // If the listing has a category_id, get the category name
    let listingWithCategoryAndReservations = {
      ...listingWithReservations,
      category_name: null
    };

    if (listing.category_id) {
      const { data: category, error: categoryError } = await supabase
        .from('categories')
        .select('name')
        .eq('id', listing.category_id)
        .single();

      if (!categoryError && category) {
        // Add the category name to the listing object
        listingWithCategoryAndReservations = {
          ...listingWithReservations,
          category_name: category.name
        };
      } else {
        // If there's an error getting the category, still return the listing but without category name
        listingWithCategoryAndReservations = {
          ...listingWithReservations,
          category_name: null
        };
      }
    }

    return NextResponse.json(listingWithCategoryAndReservations)
  } catch (err) {
    console.error('Unexpected error in GET /api/listings/[id]:', err);
    return NextResponse.json(
      { error: 'Failed to fetch listing' },
      { status: 500 }
    )
  }
}

// Update a listing by ID
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const userId = request.cookies.get('user_id')?.value

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    if (!uuidRegex.test(id)) {
      return NextResponse.json(
        { error: 'Invalid listing ID format' },
        { status: 400 }
      )
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

    // Get the session token from cookies
    const cookieStore = await cookies()
    const token = cookieStore.get('sb-access-token')?.value

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // First, verify the user's identity using a client with anon key
    const authClient = createClient(supabaseUrl, supabaseAnonKey!)
    const { data: { user }, error: authError } = await authClient.auth.getUser(token)

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Create a Supabase client with anon key and set the user's session
    const supabase = createClient(supabaseUrl, supabaseAnonKey!, {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    })

    const body = await request.json()
    const {
      title,
      description,
      category_id,
      price_per_day,
      deposit_amount,
    } = body

    // Validation
    if (!title || !description || !category_id || !price_per_day) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if the user exists in the users table, if not create them
    const { data: existingUser, error: userLookupError } = await supabase
      .from('users')
      .select('id')
      .eq('id', user.id)
      .single()

    if (userLookupError) {
      // If user doesn't exist in the users table, create them first
      if (userLookupError.code === 'PGRST116' || userLookupError.message.includes('0 rows')) {
        // Get user info from auth
        const { data: { user: authUser }, error: getUserError } = await authClient.auth.getUser(token)

        if (getUserError || !authUser) {
          return NextResponse.json(
            { error: 'Unable to retrieve user information' },
            { status: 401 }
          )
        }

        // Create user profile in the users table
        const { error: createUserError } = await supabase
          .from('users')
          .insert({
            id: authUser.id,
            email: authUser.email || '',
            password_hash: '', // Not storing password hash here as it's handled by Supabase Auth
            name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'New User',
            full_name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'New User',
            user_type: 'owner', // Default to owner when creating listing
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

    // Check if category_id is a name instead of a UUID
    let actualCategoryId = category_id;
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(category_id);

    if (!isUUID) {
      // Map the frontend category IDs to actual category names
      const categoryMap: Record<string, string> = {
        'electronics': 'Electronics',
        'furniture': 'Furniture',
        'vehicles': 'Vehicles',
        'clothing': 'Clothing',
        'sports': 'Sports Equipment',
        'books': 'Books',
        'other': 'Other',
      };

      // Get the actual category name from the map
      const categoryName = categoryMap[category_id.toLowerCase()] || category_id;

      // If it's a category name, look up the UUID
      const { data: categoryRecord, error: categoryError } = await supabase
        .from('categories')
        .select('id')
        .ilike('name', categoryName) // Using ilike for case-insensitive matching
        .single();

      if (categoryError || !categoryRecord) {
        return NextResponse.json(
          { error: 'Invalid category' },
          { status: 400 }
        );
      }

      actualCategoryId = categoryRecord.id;
    }

    const { data: listing, error } = await supabase
      .from('listings')
      .update({
        title,
        description,
        category_id: actualCategoryId,
        price_per_day: parseFloat(price_per_day.toString()),
        deposit_amount: deposit_amount ? parseFloat(deposit_amount.toString()) : 0,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('owner_id', user.id) // Ensure user owns the listing
      .select(`
        id,
        owner_id,
        title,
        description,
        price_per_day,
        deposit_amount,
        category_id,
        created_at,
        updated_at,
        users:owner_id(id, full_name, avatar_url),
        listing_images(url, order)
      `)
      .single()

    if (error) {
      console.error('Update error:', error);

      // If the error is due to no rows found (listing doesn't exist or user doesn't own it), return 404
      if (error.code === 'PGRST116' || error.message.includes('0 rows')) {
        return NextResponse.json(
          { error: 'Listing not found or unauthorized' },
          { status: 404 }
        )
      }

      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    // Get reservations for this listing separately to maintain consistency
    // Use the authenticated client for this query too
    const { data: reservations, error: reservationsError } = await supabase
      .from('reservations')
      .select('id, status')
      .eq('listing_id', id)

    if (reservationsError) {
      console.error('Supabase error fetching reservations after update:', reservationsError)
      // Don't fail the update if reservations fail to load
      return NextResponse.json({
        listing: {
          ...listing,
          reservations: []
        }
      })
    }

    // Return updated listing with reservations
    return NextResponse.json({
      listing: {
        ...listing,
        reservations: reservations || []
      }
    })
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to update listing' },
      { status: 500 }
    )
  }
}

// Delete a listing by ID
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

    const { id } = await params;

    // Get the session token from cookies
    const cookieStore = await cookies()
    const token = cookieStore.get('sb-access-token')?.value

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // First, verify the user's identity using a client with anon key
    const authClient = createClient(supabaseUrl, supabaseAnonKey!)
    const { data: { user }, error: authError } = await authClient.auth.getUser(token)

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey!, {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    })

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    if (!uuidRegex.test(id)) {
      return NextResponse.json(
        { error: 'Invalid listing ID format' },
        { status: 400 }
      )
    }

    const { error } = await supabase
      .from('listings')
      .delete()
      .eq('id', id)
      .eq('owner_id', user.id) // Ensure user owns the listing

    if (error) {
      console.error('Delete error:', error);
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ message: 'Listing deleted successfully' })
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to delete listing' },
      { status: 500 }
    )
  }
}