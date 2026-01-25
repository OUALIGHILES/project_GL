import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// Get all listings or search
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const minPrice = searchParams.get('minPrice')
    const maxPrice = searchParams.get('maxPrice')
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
        users:owner_id(id, name, avatar_url),
        listing_images(url, order),
        reservations(id, status)
      `)

    if (category) {
      query = query.eq('category_id', category)
    }

    if (minPrice) {
      query = query.gte('price_per_day', parseFloat(minPrice))
    }

    if (maxPrice) {
      query = query.lte('price_per_day', parseFloat(maxPrice))
    }

    const { data: listings, error, count } = await query
      .range(parseInt(offset), parseInt(offset) + parseInt(limit) - 1)
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({
      listings: listings || [],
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
    const userId = request.cookies.get('user_id')?.value

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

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

    const { data: listing, error } = await supabase
      .from('listings')
      .insert([
        {
          owner_id: userId,
          title,
          description,
          category_id,
          price_per_day: parseFloat(price_per_day.toString()),
          deposit_amount: deposit_amount ? parseFloat(deposit_amount.toString()) : 0,
        },
      ])
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ listing }, { status: 201 })
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to create listing' },
      { status: 500 }
    )
  }
}
