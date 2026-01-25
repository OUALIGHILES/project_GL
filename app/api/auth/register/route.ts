import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

async function getSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase environment variables')
  }

  return createClient(supabaseUrl, supabaseAnonKey)
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await getSupabaseClient();

    const body = await request.json()
    const { email, password, fullName, userType } = body

    // Validation
    if (!email || !password || !fullName || !userType) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    if (!['renter', 'owner'].includes(userType)) {
      return NextResponse.json(
        { error: 'Invalid user type' },
        { status: 400 }
      )
    }

    // Use Supabase's built-in authentication to create user
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          user_type: userType,
        },
        // Ensure email confirmation is not required for immediate login
        emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
      }
    })

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      )
    }

    // After successful auth creation, also create the user in the public.users table
    // This requires using the service role key to bypass RLS policies
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      console.error('Missing Supabase environment variables');
      // Continue with the registration but log the issue
      console.warn('Supabase service role configuration missing - user profile may not be created in public table');
    } else {
      const supabaseService = createClient(supabaseUrl, serviceRoleKey);

      // Create user profile in the public.users table
      const { error: createUserError } = await supabaseService
        .from('users')
        .insert({
          id: data.user?.id,
          email: data.user?.email || email,
          name: fullName,
          full_name: fullName,
          password_hash: '', // Empty string to satisfy not-null constraint
          user_type: userType, // Use the user type from registration
          avatar_url: null,
          bio: null,
          rating_avg: 0,
          total_ratings: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })

      if (createUserError && createUserError.code !== '23505') { // 23505 is unique violation, meaning user already exists
        console.error('Error creating user profile in public table:', createUserError);
        // Don't return an error here as the auth registration succeeded, just log it
        console.warn('Failed to create user profile in public table:', createUserError.message);
      }
    }

    // Create response with user data
    const response = NextResponse.json({
      success: true,
      user: {
        id: data.user?.id,
        email: data.user?.email,
        full_name: data.user?.user_metadata?.full_name,
        user_type: data.user?.user_metadata?.user_type,
      }
    })

    // Set the session cookies that Supabase expects if user is confirmed
    if (data.session) {
      response.cookies.set('sb-access-token', data.session.access_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: data.session.expires_in, // Use the expiration from Supabase
      })

      response.cookies.set('sb-refresh-token', data.session.refresh_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 14 * 24 * 60 * 60, // Refresh token typically lasts longer (14 days)
      })
    }

    return response
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
