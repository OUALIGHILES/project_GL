import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

// Helper function to validate UUID format
function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

// Using the newer Next.js 13+ app directory API route format
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: userId } = await params;

    // Validate the userId
    if (!userId || userId === 'undefined' || !isValidUUID(userId)) {
      return Response.json(
        { error: 'Invalid user ID provided' },
        { status: 400 }
      );
    }
    const body = await request.json()
    const { full_name, email, phone, address, bio, avatar_url } = body

    // Initialize Supabase client
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Prepare update object - only include fields that are provided
    const updateObject: any = {}
    if (full_name !== undefined && full_name !== null) updateObject.full_name = full_name
    if (email !== undefined && email !== null) updateObject.email = email
    if (phone !== undefined && phone !== null) updateObject.phone = phone
    if (address !== undefined && address !== null) updateObject.address = address
    if (bio !== undefined && bio !== null) updateObject.bio = bio
    if (avatar_url !== undefined && avatar_url !== null) updateObject.avatar_url = avatar_url
    updateObject.updated_at = new Date().toISOString()

    // Update user profile in the database
    const { data, error } = await supabase
      .from('users')
      .update(updateObject)
      .eq('id', userId)
      .select('id, email, full_name, phone, address, bio, user_type, avatar_url, created_at, updated_at')
      .single()

    if (error) {
      console.error('Error updating user profile:', error)
      // If the error is due to no rows found, return 404
      if (error.code === 'PGRST116' || error.message.includes('0 rows')) {
        return Response.json(
          { error: 'User not found' },
          { status: 404 }
        )
      }
      // Return more specific error info for debugging
      return Response.json(
        {
          error: `Failed to update profile: ${error.message}`,
          details: error
        },
        { status: 500 }
      )
    }

    return Response.json({
      message: 'Profile updated successfully',
      user: data
    })
  } catch (error: any) {
    console.error('Unexpected error updating profile:', error)
    return Response.json(
      { error: `Internal server error: ${error.message}` },
      { status: 500 }
    )
  }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: userId } = await params;

    // Validate the userId
    if (!userId || userId === 'undefined' || !isValidUUID(userId)) {
      return Response.json(
        { error: 'Invalid user ID provided' },
        { status: 400 }
      );
    }

    // Initialize Supabase client
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Fetch user profile from the database
    const { data, error } = await supabase
      .from('users')
      .select('id, email, full_name, phone, address, bio, user_type, avatar_url, created_at, updated_at')
      .eq('id', userId)
      .single()

    if (error) {
      console.error('Error fetching user profile:', error)
      // If the error is due to no rows found, return 404
      if (error.code === 'PGRST116' || error.message.includes('0 rows')) {
        return Response.json(
          { error: 'User not found' },
          { status: 404 }
        )
      }
      return Response.json(
        { error: `Failed to fetch profile: ${error.message}` },
        { status: 500 }
      )
    }

    return Response.json({ user: data })
  } catch (error: any) {
    console.error('Unexpected error fetching profile:', error)
    return Response.json(
      { error: `Internal server error: ${error.message}` },
      { status: 500 }
    )
  }
}