import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function POST(request: NextRequest) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseAnonKey) {
      console.error('Missing Supabase environment variables')
      // Still clear cookies even if env vars are missing
    } else {
      // Get the session tokens from cookies
      const cookieStore = await cookies()
      const accessToken = cookieStore.get('sb-access-token')?.value

      if (accessToken) {
        // Create a Supabase client with the access token to properly sign out
        const supabase = createClient(supabaseUrl, supabaseAnonKey, {
          global: {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
        })

        // Sign out from Supabase
        const { error } = await supabase.auth.signOut()
        if (error) {
          console.error('Error signing out from Supabase:', error)
          // Continue with clearing cookies even if Supabase sign out fails
        }
      }
    }

    // Clear the session cookies
    const response = NextResponse.json({ success: true })
    response.cookies.set('sb-access-token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      expires: new Date(0),
    })
    response.cookies.set('sb-refresh-token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      expires: new Date(0),
    })

    // Clear the session cache from localStorage
    response.headers.set('Clear-Site-Data', '"cache", "storage"')

    return response
  } catch (error) {
    console.error('Logout error:', error)
    return NextResponse.json(
      { error: 'Logout failed' },
      { status: 500 }
    )
  }
}
