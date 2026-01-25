import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// Get reviews for a specific listing
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: listingId } = await params;

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    if (!uuidRegex.test(listingId)) {
      return NextResponse.json(
        { error: 'Invalid listing ID format' },
        { status: 400 }
      )
    }

    // First, get all reservations for the listing
    const { data: reservations, error: reservationError } = await supabase
      .from('reservations')
      .select('id')
      .eq('listing_id', listingId)

    if (reservationError) {
      console.error('Error fetching reservations:', reservationError);
      return NextResponse.json({ error: reservationError.message }, { status: 500 })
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
        reviewer:users(id, full_name, avatar_url)
      `)
      .in('reservation_id', reservationIds)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching reviews:', error);
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ reviews: reviews || [] })
  } catch (err) {
    console.error('Unexpected error in GET /api/reviews/listing/[id]:', err);
    return NextResponse.json(
      { error: 'Failed to fetch reviews' },
      { status: 500 }
    )
  }
}