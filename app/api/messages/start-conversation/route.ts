import { NextRequest } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

export async function POST(request: NextRequest) {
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
    const { recipient_id, content } = await request.json()

    if (!recipient_id || !content) {
      return Response.json({ error: 'Missing recipient ID or content' }, { status: 400 })
    }

    if (recipient_id === userId) {
      return Response.json({ error: 'Cannot start conversation with yourself' }, { status: 400 })
    }

    // Check if a conversation already exists between these two users
    let { data: existingConversation, error: convError } = await supabase
      .from('conversations')
      .select('id')
      .or(
        `and(participant1_id.eq.${userId},participant2_id.eq.${recipient_id}),` +
        `and(participant1_id.eq.${recipient_id},participant2_id.eq.${userId})`
      )
      .single()

    let conversationId: string

    if (existingConversation) {
      // Conversation already exists
      conversationId = existingConversation.id
      console.log('Using existing conversation ID:', conversationId)
    } else {
      // Create a new conversation
      const { data: newConversation, error: createError } = await supabase
        .from('conversations')
        .insert([
          {
            participant1_id: userId < recipient_id ? userId : recipient_id,
            participant2_id: userId < recipient_id ? recipient_id : userId,
          }
        ])
        .select('id')
        .single()

      if (createError) {
        console.error('Error creating conversation:', createError)
        return Response.json({ error: 'Failed to create conversation' }, { status: 500 })
      }

      if (!newConversation) {
        console.error('No new conversation returned')
        return Response.json({ error: 'Failed to create conversation' }, { status: 500 })
      }

      conversationId = newConversation.id
      console.log('Created new conversation ID:', conversationId)
    }

    // Insert the first message
    const { data: newMessage, error: messageError } = await supabase
      .from('messages')
      .insert({
        conversation_id: conversationId,
        sender_id: userId,
        recipient_id,
        content,
      })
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
      .single()

    if (messageError) {
      console.error('Error sending first message:', messageError)
      return Response.json({ error: 'Failed to send message' }, { status: 500 })
    }

    // Update the conversation's last message info
    await supabase
      .from('conversations')
      .update({
        last_message_at: new Date().toISOString(),
        last_message_content: content,
      })
      .eq('id', conversationId)

    console.log('Message inserted successfully:', newMessage.id)

    return Response.json({ 
      conversation_id: conversationId,
      message: newMessage 
    })
  } catch (error) {
    console.error('Unexpected error in POST /api/messages/start-conversation:', error)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}