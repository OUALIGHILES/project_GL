import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// Get reviews for a user (reviews written about the user as an owner)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('user_id')

    if (!userId) {
      return NextResponse.json(
        { error: 'user_id is required' },
        { status: 400 }
      )
    }

    // Get all listings owned by this user
    const { data: listings, error: listingsError } = await supabase
      .from('listings')
      .select('id')
      .eq('owner_id', userId)

    if (listingsError) {
      return NextResponse.json({ error: listingsError.message }, { status: 400 })
    }

    if (!listings || listings.length === 0) {
      return NextResponse.json({ reviews: [] })
    }

    // Extract listing IDs
    const listingIds = listings.map(listing => listing.id)

    // Get all reservations for those listings
    const { data: reservations, error: reservationError } = await supabase
      .from('reservations')
      .select('id')
      .in('listing_id', listingIds)

    if (reservationError) {
      return NextResponse.json({ error: reservationError.message }, { status: 400 })
    }

    if (!reservations || reservations.length === 0) {
      return NextResponse.json({ reviews: [] })
    }

    // Extract reservation IDs
    const reservationIds = reservations.map(res => res.id)

    // Then get all reviews for those reservations
    const { data: reviews, error } = await supabase
      .from('reviews')
      .select(`
        *,
        reviewer:users(id, full_name, avatar_url),
        listing:listings(id, title, images)
      `)
      .in('reservation_id', reservationIds)
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ reviews: reviews || [] })
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to fetch reviews' },
      { status: 500 }
    )
  }
}