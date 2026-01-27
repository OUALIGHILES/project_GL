import { NextRequest } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

export async function GET(request: NextRequest) {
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

    // Fetch conversations where the user is either participant1 or participant2
    const { data: conversations, error } = await supabase
      .from('conversations')
      .select(`
        id,
        created_at,
        updated_at,
        participant1_id,
        participant2_id,
        last_message_at,
        last_message_content,
        is_active,
        participant1:user_id (
          id,
          full_name,
          avatar_url
        ),
        participant2:user_id (
          id,
          full_name,
          avatar_url
        )
      `)
      .or(`participant1_id.eq.${userId},participant2_id.eq.${userId}`)
      .order('last_message_at', { ascending: false })

    if (error) {
      console.error('Error fetching conversations:', error)
      return Response.json({ error: 'Failed to fetch conversations' }, { status: 500 })
    }

    // Format the conversations to have a consistent structure with the other user
    const formattedConversations = conversations.map(conv => {
      const otherUser = conv.participant1_id === userId ? conv.participant2 : conv.participant1
      return {
        id: conv.id,
        created_at: conv.created_at,
        updated_at: conv.updated_at,
        participant1_id: conv.participant1_id,
        participant2_id: conv.participant2_id,
        last_message_at: conv.last_message_at,
        last_message_content: conv.last_message_content,
        is_active: conv.is_active,
        other_user: otherUser
      }
    })

    return Response.json({ conversations: formattedConversations })
  } catch (error) {
    console.error('Unexpected error in GET /api/conversations:', error)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}