import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

async function getSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('Missing Supabase environment variables')
  }

  return createClient(supabaseUrl, serviceRoleKey)
}

// Get single reservation
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Get the session tokens from cookies
    const cookieStore = request.cookies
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
    const { id } = await params

    // Create a Supabase client with service role key for full access
    const serviceRoleSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data: reservation, error } = await serviceRoleSupabase
      .from('reservations')
      .select(`
        *,
        listing:listings(id, title, images, price_per_day),
        renter:users(id, full_name, email, avatar_url)
      `)
      .eq('id', id)
      .single()

    if (error) {
      console.error('Supabase error fetching reservation:', error);
      // If the error is due to no rows found, return 404
      if (error.code === 'PGRST116' || error.message.includes('0 rows')) {
        return NextResponse.json(
          { error: 'Reservation not found' },
          { status: 404 }
        )
      }
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    // Verify access (user is renter or owner of item)
    const isRenter = reservation.renter_id === userId

    // Check if the reservation exists and user has access
    if (!isRenter) {
      // If user is not the renter, check if they're the owner
      const { data: listingOwner, error: ownerError } = await serviceRoleSupabase
        .from('listings')
        .select('owner_id')
        .eq('id', reservation.listing_id)
        .single()

      if (ownerError) {
        console.error('Error fetching listing owner:', ownerError);
        return NextResponse.json(
          { error: 'Access verification failed' },
          { status: 401 }
        )
      }

      const isOwner = listingOwner?.owner_id === userId

      if (!isOwner) {
        return NextResponse.json(
          { error: 'Unauthorized' },
          { status: 401 }
        )
      }
    }

    // Map the database field names to the expected frontend field names
    const mappedReservation = {
      ...reservation,
      rental_start_date: reservation.start_date,
      rental_end_date: reservation.end_date
    };

    return NextResponse.json({ reservation: mappedReservation })
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to fetch reservation' },
      { status: 500 }
    )
  }
}

// Update reservation status
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Get the session tokens from cookies
    const cookieStore = request.cookies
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
    const { id } = await params

    const body = await request.json()
    const { status } = body

    // Create a Supabase client with service role key for full access
    const serviceRoleSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Get reservation
    const { data: reservation, error: reservationError } = await serviceRoleSupabase
      .from('reservations')
      .select('renter_id, listing_id, status')
      .eq('id', id)
      .single()

    if (reservationError) {
      console.error('Reservation fetch error:', reservationError);
      // If the error is due to no rows found, return 404
      if (reservationError.code === 'PGRST116' || reservationError.message.includes('0 rows')) {
        return NextResponse.json(
          { error: 'Reservation not found' },
          { status: 404 }
        )
      }
      return NextResponse.json({ error: reservationError.message }, { status: 400 })
    }

    // Verify authorization - only owner can approve/reject
    const { data: listing, error: listingError } = await serviceRoleSupabase
      .from('listings')
      .select('owner_id')
      .eq('id', reservation.listing_id)
      .single()

    if (listingError) {
      console.error('Error fetching listing owner:', listingError);
      return NextResponse.json(
        { error: 'Access verification failed' },
        { status: 401 }
      )
    }

    if (listing?.owner_id !== userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Validate status change
    const validStatuses = {
      pending: ['confirmed', 'rejected'],
      confirmed: ['completed', 'cancelled'],
      rejected: [],
      completed: [],
      cancelled: [],
    }

    if (!(status in validStatuses) || !validStatuses[status as keyof typeof validStatuses].includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status transition' },
        { status: 400 }
      )
    }

    const { data: updatedReservation, error } = await serviceRoleSupabase
      .from('reservations')
      .update({
        status,
        updated_at: new Date(),
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Reservation update error:', error);
      // If the error is due to no rows found, return 404
      if (error.code === 'PGRST116' || error.message.includes('0 rows')) {
        return NextResponse.json(
          { error: 'Reservation not found' },
          { status: 404 }
        )
      }
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    // Map the database field names to the expected frontend field names
    const mappedReservation = {
      ...updatedReservation,
      rental_start_date: updatedReservation.start_date,
      rental_end_date: updatedReservation.end_date
    };

    return NextResponse.json({ reservation: mappedReservation })
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to update reservation' },
      { status: 500 }
    )
  }
}
