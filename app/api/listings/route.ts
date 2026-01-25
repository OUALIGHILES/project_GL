import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

// Get all listings or search
export async function GET(request: NextRequest) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

    // Get the session token from cookies (optional for GET requests)
    const cookieStore = await cookies()
    const token = cookieStore.get('sb-access-token')?.value

    // Create a Supabase client with anon key
    let supabase = createClient(supabaseUrl, supabaseAnonKey!)

    // If there's a token, set it in the authorization header
    if (token) {
      supabase = createClient(supabaseUrl, supabaseAnonKey!, {
        global: {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      })
    }

    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const minPrice = searchParams.get('minPrice')
    const maxPrice = searchParams.get('maxPrice')
    const userId = searchParams.get('userId') // Add userId parameter
    const searchQuery = searchParams.get('q') // Add search query parameter
    const limit = searchParams.get('limit') || '10'
    const offset = searchParams.get('offset') || '0'

    let query = supabase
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
        users (
          id,
          name,
          avatar_url
        ),
        listing_images (
          id,
          url,
          order
        ),
        categories (
          name
        )
      `, { count: 'exact' })

    // If category is provided as a name, we need to get the corresponding UUID
    if (category) {
      // First, try to see if the category parameter is already a UUID
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(category);

      if (isUUID) {
        // If it's already a UUID, use it directly
        query = query.eq('category_id', category)
      } else {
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
        const categoryName = categoryMap[category.toLowerCase()] || category;

        // Look up the UUID by the mapped category name
        const { data: categoryRecord, error: categoryError } = await supabase
          .from('categories')
          .select('id')
          .ilike('name', categoryName) // Using ilike for case-insensitive matching
          .single();

        if (categoryError || !categoryRecord) {
          console.error('Category lookup error:', categoryError || 'Category not found');
          // If category doesn't exist, return empty results
          return NextResponse.json({
            listings: [],
            total: 0,
          });
        }

        if (categoryRecord) {
          query = query.eq('category_id', categoryRecord.id)
        }
      }
    }

    if (minPrice) {
      query = query.gte('price_per_day', parseFloat(minPrice))
    }

    if (maxPrice) {
      query = query.lte('price_per_day', parseFloat(maxPrice))
    }

    // Filter by user ID if provided
    if (userId) {
      query = query.eq('owner_id', userId)
    }

    // Add search functionality if searchQuery is provided
    if (searchQuery) {
      // Search in both title and description
      query = query.or(`title.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%`) // Case-insensitive search in title and description
    }

    // Parse pagination parameters safely
    const parsedOffset = Math.max(0, parseInt(offset) || 0)
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit) || 10)) // Limit to 1-100 range

    const { data: rawListings, error, count } = await query
      .range(parsedOffset, parsedOffset + parsedLimit - 1)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Supabase error:', error) // Log the error for debugging
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    // Format the listings to match what the frontend expects
    const formattedListings = rawListings?.map(listing => ({
      id: listing.id,
      title: listing.title,
      price_per_day: listing.price_per_day,
      category_id: listing.category_id,
      owner_id: listing.owner_id,
      users: listing.users,
      listing_images: listing.listing_images,
      reservations: [], // Reservations will be added if needed
      // For search page compatibility
      images: listing.listing_images?.map((img: any) => img.url) || [],
      reviews: [], // Reviews will be handled separately if needed
      category: listing.categories?.name || ''
    })) || []

    return NextResponse.json({
      listings: formattedListings,
      total: count || 0,
    })
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to fetch listings' },
      { status: 500 }
    )
  }
}

// Create new listing
export async function POST(request: NextRequest) {
  try {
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
      address,
      city,
      country,
    } = body

    // Validation
    if (!title || !description || !category_id || !price_per_day) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if the user exists in the users table
    const { data: existingUser, error: userLookupError } = await supabase
      .from('users')
      .select('id')
      .eq('id', user.id)
      .single()

    if (userLookupError || !existingUser) {
      // If user doesn't exist in the public.users table, we need to create them
      // This could happen if the user was created via Supabase Auth but not in public.users

      // Get user info from auth to populate the public.users table
      const { data: { user: authUser }, error: getUserError } = await authClient.auth.getUser(token)

      if (getUserError || !authUser) {
        return NextResponse.json(
          { error: 'Unable to retrieve user information' },
          { status: 401 }
        )
      }

      // Create user profile in the public.users table using a service role client
      // to bypass RLS policies for this specific operation
      const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
      if (!serviceRoleKey) {
        console.error('Missing SUPABASE_SERVICE_ROLE_KEY');
        return NextResponse.json(
          { error: 'Server configuration error' },
          { status: 500 }
        );
      }

      const supabaseService = createClient(supabaseUrl, serviceRoleKey);

      const { error: createUserError } = await supabaseService
        .from('users')
        .insert({
          id: authUser.id,
          email: authUser.email || '',
          name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'New User',
          full_name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'New User',
          password_hash: '', // Empty string to satisfy not-null constraint
          user_type: 'owner', // Default to 'owner' when creating a listing
          avatar_url: authUser.user_metadata?.avatar_url || null,
          bio: authUser.user_metadata?.bio || null,
          rating_avg: 0,
          total_ratings: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })

      if (createUserError && createUserError.code !== '23505') { // 23505 is unique violation, meaning user already exists
        console.error('Error creating user profile:', createUserError);
        return NextResponse.json(
          { error: 'Failed to create user profile' },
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

    // Prepare the listing data
    const listingData = {
      owner_id: user.id, // Set owner_id to the authenticated user's ID to satisfy RLS policy
      title,
      description,
      category_id: actualCategoryId,
      price_per_day: parseFloat(price_per_day.toString()),
      deposit_amount: deposit_amount ? parseFloat(deposit_amount.toString()) : 0,
      // Include location fields if they exist in the request and the table schema
      ...(address && { address }),
      ...(city && { city }),
      ...(country && { country }),
    };

    // Insert the listing using Supabase client with proper authentication
    const { data: listing, error } = await supabase
      .from('listings')
      .insert([listingData])
      .select()
      .single()

    if (error) {
      console.error('Listing creation error:', error); // Log the error for debugging
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ listing }, { status: 201 })
  } catch (err) {
    console.error('Unexpected error:', err); // Log unexpected errors
    return NextResponse.json(
      { error: 'Failed to create listing' },
      { status: 500 }
    )
  }
}
