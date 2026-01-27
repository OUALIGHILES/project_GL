import { NextRequest } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseAnonKey) {
      console.error('Missing Supabase environment variables')
      return Response.json({ error: 'Internal server error' }, { status: 500 })
    }

    // Get the session tokens from cookies
    const cookieStore = await cookies()
    const accessToken = cookieStore.get('sb-access-token')?.value

    if (!accessToken) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Create a Supabase client with the anon key and access token
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    })

    // Get the current user session using the access token
    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = user.id
    const conversationId = params.id

    // First, verify that the user is part of this conversation
    const { data: conversation, error: convError } = await supabase
      .from('conversations')
      .select('id')
      .eq('id', conversationId)
      .or(`participant1_id.eq.${userId},participant2_id.eq.${userId}`)
      .single()

    if (convError || !conversation) {
      return Response.json({ error: 'Conversation not found or unauthorized' }, { status: 404 })
    }

    // Fetch messages in the conversation
    const { data: messages, error } = await supabase
      .from('messages')
      .select(`
        id,
        created_at,
        conversation_id,
        sender_id,
        recipient_id,
        content,
        is_read,
        read_at,
        sender:user_id (
          id,
          full_name,
          avatar_url
        )
      `)
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true })

    if (error) {
      console.error('Error fetching messages:', error)
      return Response.json({ error: 'Failed to fetch messages' }, { status: 500 })
    }

    return Response.json({ messages })
  } catch (error) {
    console.error('Unexpected error in GET /api/conversations/[id]/messages:', error)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}