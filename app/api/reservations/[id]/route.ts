import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// Get single reservation
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = request.cookies.get('user_id')?.value
    const { id } = await params

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { data: reservation, error } = await supabase
      .from('reservations')
      .select(`
        *,
        listing:listings(id, title, images, price_per_day),
        renter:users(id, full_name, email, avatar_url)
      `)
      .eq('id', id)
      .single()

    if (error) {
      return NextResponse.json(
        { error: 'Reservation not found' },
        { status: 404 }
      )
    }

    // Verify access (user is renter or owner of item)
    const isRenter = reservation.renter_id === userId
    const { data: listingOwner } = await supabase
      .from('listings')
      .select('owner_id')
      .eq('id', reservation.listing_id)
      .single()

    const isOwner = listingOwner?.owner_id === userId

    if (!isRenter && !isOwner) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    return NextResponse.json({ reservation })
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
    const userId = request.cookies.get('user_id')?.value
    const { id } = await params

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { status } = body

    // Get reservation
    const { data: reservation } = await supabase
      .from('reservations')
      .select('renter_id, listing_id, status')
      .eq('id', id)
      .single()

    if (!reservation) {
      return NextResponse.json(
        { error: 'Reservation not found' },
        { status: 404 }
      )
    }

    // Verify authorization - only owner can approve/reject
    const { data: listing } = await supabase
      .from('listings')
      .select('owner_id')
      .eq('id', reservation.listing_id)
      .single()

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

    const { data: updatedReservation, error } = await supabase
      .from('reservations')
      .update({
        status,
        updated_at: new Date(),
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ reservation: updatedReservation })
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to update reservation' },
      { status: 500 }
    )
  }
}
