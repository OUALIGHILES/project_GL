import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// Get reviews for a listing
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const listingId = searchParams.get('listing_id')

    if (!listingId) {
      return NextResponse.json(
        { error: 'listing_id is required' },
        { status: 400 }
      )
    }

    // First, get all reservations for the listing
    const { data: reservations, error: reservationError } = await supabase
      .from('reservations')
      .select('id')
      .eq('listing_id', listingId)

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
        reviewer:users(id, full_name, avatar_url)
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

// Create new review
export async function POST(request: NextRequest) {
  try {
    const userId = request.cookies.get('user_id')?.value

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { listing_id, rating, comment } = body

    // Validation
    if (!listing_id || !rating || !comment) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'Rating must be between 1 and 5' },
        { status: 400 }
      )
    }

    // Check if user has completed a rental for this item
    const { data: completedRental, error: reservationError } = await supabase
      .from('reservations')
      .select('id')
      .eq('listing_id', listing_id)
      .eq('renter_id', userId)
      .eq('status', 'completed')
      .single()

    if (reservationError || !completedRental) {
      return NextResponse.json(
        { error: 'You can only review items you have rented' },
        { status: 403 }
      )
    }

    // Check if already reviewed this specific reservation
    const { data: existingReview } = await supabase
      .from('reviews')
      .select('id')
      .eq('reservation_id', completedRental.id)
      .eq('reviewer_id', userId)
      .single()

    if (existingReview) {
      return NextResponse.json(
        { error: 'You have already reviewed this rental' },
        { status: 409 }
      )
    }

    const { data: review, error } = await supabase
      .from('reviews')
      .insert([
        {
          reservation_id: completedRental.id, // Use reservation_id instead of listing_id
          reviewer_id: userId,
          rating,
          comment,
          created_at: new Date(),
        },
      ])
      .select()
      .single()

    if (error) {
      console.error('Error creating review:', error);
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ review }, { status: 201 })
  } catch (err) {
    console.error('Error in POST /api/reviews:', err);
    return NextResponse.json(
      { error: 'Failed to create review' },
      { status: 500 }
    )
  }
}
