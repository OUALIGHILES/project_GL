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
    const { email, password } = body

    // Validation
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    // Use Supabase's built-in authentication
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 401 }
      )
    }

    // Check if user exists in the custom users table, and create if not
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (supabaseUrl && serviceRoleKey) {
      const supabaseService = createClient(supabaseUrl, serviceRoleKey);

      // Check if user exists in the public.users table
      const { data: existingUser, error: fetchError } = await supabaseService
        .from('users')
        .select('id')
        .eq('id', data.user.id)
        .single();

      if (fetchError?.code === 'PGRST116') { // Record not found
        // Create user profile in the public.users table
        const { error: createUserError } = await supabaseService
          .from('users')
          .insert({
            id: data.user.id,
            email: data.user.email,
            name: data.user.user_metadata?.full_name || '',
            full_name: data.user.user_metadata?.full_name || '',
            password_hash: '', // Empty string to satisfy not-null constraint
            user_type: data.user.user_metadata?.user_type || 'renter', // Use user type from metadata or default to renter
            avatar_url: data.user.user_metadata?.avatar_url || null,
            bio: data.user.user_metadata?.bio || null,
            rating_avg: 0,
            total_ratings: 0,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });

        if (createUserError && createUserError.code !== '23505') { // 23505 is unique violation
          console.error('Error creating user profile in public table:', createUserError);
        }
      }
    }

    // Create response with user data
    const response = NextResponse.json({
      success: true,
      user: {
        id: data.user.id,
        email: data.user.email,
        full_name: data.user.user_metadata.full_name,
        user_type: data.user.user_metadata.user_type,
      }
    })

    // Set the session cookies that Supabase expects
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
