import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function GET() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseAnonKey) {
      console.error('Missing Supabase environment variables')
      return NextResponse.json({ user: null }, { status: 500 })
    }

    // Get the session tokens from cookies
    const cookieStore = await cookies()
    const accessToken = cookieStore.get('sb-access-token')?.value

    if (!accessToken) {
      return NextResponse.json({ user: null })
    }

    // Create a Supabase client with the anon key first
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    })

    // Attempt to get user data using the access token
    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      console.error('Get user error:', userError)
      return NextResponse.json({ user: null })
    }

    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!serviceRoleKey) {
      console.error('Missing SUPABASE_SERVICE_ROLE_KEY');
      return NextResponse.json({ user: null }, { status: 500 });
    }

    // Create a service role client to access user data (bypassing RLS)
    const supabaseService = createClient(supabaseUrl, serviceRoleKey);

    // Return user info from the database
    const { data: userData, error: dbError } = await supabaseService
      .from('users')
      .select('id, email, full_name, user_type')
      .eq('id', user.id)
      .maybeSingle() // Use maybeSingle() to handle cases where user doesn't exist in custom table

    if (dbError) {
      console.error('Database error:', dbError)
      return NextResponse.json({ user: null })
    }

    // If user exists in auth but not in custom table, return minimal user info from auth
    if (!userData) {
      return NextResponse.json({
        user: {
          id: user.id,
          email: user.email,
          full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Unknown User', // Use email prefix as name if not set
          user_type: user.user_metadata?.user_type || 'renter' // Default to renter if not set
        }
      })
    }

    return NextResponse.json({ user: userData })
  } catch (err) {
    console.error('Session API error:', err)
    return NextResponse.json({ user: null }, { status: 500 })
  }
}
