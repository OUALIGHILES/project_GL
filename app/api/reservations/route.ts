import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// Get user's reservations
export async function GET(request: NextRequest) {
  try {
    const userId = request.cookies.get('user_id')?.value
    const { searchParams } = new URL(request.url)
    const userType = searchParams.get('userType') // 'renter' or 'owner'

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    let query

    if (userType === 'owner') {
      // Get all reservations for items owned by user
      query = supabase
        .from('reservations')
        .select(`
          *,
          listing:listings(id, title, images),
          renter:users(id, full_name, avatar_url)
        `)
        .eq('listings.owner_id', userId)
    } else {
      // Get reservations made by user
      query = supabase
        .from('reservations')
        .select(`
          *,
          listing:listings(id, title, images, owner:users(id, full_name)),
          renter:users(id, full_name, avatar_url)
        `)
        .eq('renter_id', userId)
    }

    const { data: reservations, error } = await query.order('rental_start_date', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ reservations: reservations || [] })
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to fetch reservations' },
      { status: 500 }
    )
  }
}

// Create new reservation with conflict detection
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
    const {
      listing_id,
      rental_start_date,
      rental_end_date,
      total_price,
      insurance_option,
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

    // Check for conflicts - get all confirmed/pending reservations
    const { data: conflicts } = await supabase
      .from('reservations')
      .select('id')
      .eq('listing_id', listing_id)
      .in('status', ['confirmed', 'pending'])
      .or(
        `and(rental_start_date.lt.${endDate.toISOString()},rental_end_date.gt.${startDate.toISOString()})`
      )

    if (conflicts && conflicts.length > 0) {
      return NextResponse.json(
        { error: 'Item is not available for selected dates' },
        { status: 409 }
      )
    }

    // Create reservation
    const { data: reservation, error } = await supabase
      .from('reservations')
      .insert([
        {
          listing_id,
          renter_id: userId,
          rental_start_date: startDate.toISOString(),
          rental_end_date: endDate.toISOString(),
          total_price,
          insurance_option,
          status: 'pending',
          created_at: new Date(),
          updated_at: new Date(),
        },
      ])
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ reservation }, { status: 201 })
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to create reservation' },
      { status: 500 }
    )
  }
}
