import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

    // Get the session token from cookies
    const cookieStore = await cookies()
    const token = cookieStore.get('sb-access-token')?.value

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // First, verify the user's identity using a client with anon key
    const authClient = createClient(supabaseUrl, supabaseAnonKey!)
    const { data: { user }, error: authError } = await authClient.auth.getUser(token)

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Create a Supabase client with anon key and set the user's session
    const supabase = createClient(supabaseUrl, supabaseAnonKey!, {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    })

    // Validate that the listing exists and belongs to the user
    const { data: listing, error: listingError } = await supabase
      .from('listings')
      .select('id, owner_id')
      .eq('id', id)
      .eq('owner_id', user.id)
      .single()

    if (listingError || !listing) {
      return NextResponse.json(
        { error: 'Listing not found or unauthorized' },
        { status: 404 }
      )
    }

    // Process the uploaded images
    const formData = await request.formData()
    
    // Extract image files from form data
    const imageFiles: File[] = []
    for (const [key, value] of formData.entries()) {
      if (value instanceof File) {
        imageFiles.push(value)
      }
    }

    if (imageFiles.length === 0) {
      return NextResponse.json(
        { error: 'No images provided' },
        { status: 400 }
      )
    }

    // Upload images to Supabase Storage
    const uploadedUrls: string[] = []
    
    for (let i = 0; i < imageFiles.length; i++) {
      const file = imageFiles[i]
      const fileName = `${user.id}/${id}/${Date.now()}_${file.name}`
      
      const { data: uploadData, error: uploadError } = await supabase
        .storage
        .from('listing-images') // Using the bucket created in the migration
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        })

      if (uploadError) {
        console.error('Upload error:', uploadError)
        return NextResponse.json(
          { error: `Failed to upload image: ${uploadError.message}` },
          { status: 500 }
        )
      }

      // Get the public URL for the uploaded image
      const { data: { publicUrl } } = supabase
        .storage
        .from('listing-images')
        .getPublicUrl(uploadData.path)

      uploadedUrls.push(publicUrl)

      // Store image reference in the database
      const { error: dbError } = await supabase
        .from('listing_images')
        .insert({
          listing_id: id,
          url: publicUrl,
          order: i
        })

      if (dbError) {
        console.error('Database error inserting image:', dbError)
        // Clean up the uploaded file if DB insertion fails
        await supabase.storage.from('listing-images').remove([uploadData.path])
        return NextResponse.json(
          { error: `Failed to save image reference: ${dbError.message}` },
          { status: 500 }
        )
      }
    }

    return NextResponse.json({
      message: 'Images uploaded successfully',
      urls: uploadedUrls
    })
  } catch (err) {
    console.error('Unexpected error in image upload:', err)
    return NextResponse.json(
      { error: 'Failed to upload images' },
      { status: 500 }
    )
  }
}

// Get images for a specific listing
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

    // Create a Supabase client with anon key
    const supabase = createClient(supabaseUrl, supabaseAnonKey!)

    // Get images for the listing
    const { data: images, error } = await supabase
      .from('listing_images')
      .select('id, url, order')
      .eq('listing_id', id)
      .order('order', { ascending: true })

    if (error) {
      console.error('Error fetching images:', error)
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ images })
  } catch (err) {
    console.error('Unexpected error in GET images:', err)
    return NextResponse.json(
      { error: 'Failed to fetch images' },
      { status: 500 }
    )
  }
}