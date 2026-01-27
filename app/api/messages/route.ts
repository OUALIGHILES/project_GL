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
    const { conversation_id, recipient_id, content } = await request.json()

    if (!conversation_id || !recipient_id || !content) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 })
    }

    console.log('Checking conversation access for user:', userId, 'and conversation:', conversation_id)
    // Verify that the user is part of this conversation
    const { data: conversation, error: convError } = await supabase
      .from('conversations')
      .select('id')
      .eq('id', conversation_id)
      .or(`participant1_id.eq.${userId},participant2_id.eq.${userId}`)
      .single()

    if (convError || !conversation) {
      console.error('Conversation verification error:', convError, 'Conversation:', conversation)
      return Response.json({ error: 'Conversation not found or unauthorized' }, { status: 404 })
    }
    console.log('User has access to conversation:', conversation_id)

    // Verify that the recipient is part of this conversation
    const { data: convDetails, error: detailsError } = await supabase
      .from('conversations')
      .select('participant1_id, participant2_id')
      .eq('id', conversation_id)
      .single()

    if (detailsError || !convDetails) {
      console.error('Conversation details error:', detailsError)
      return Response.json({ error: 'Conversation details not found' }, { status: 404 })
    }

    if (recipient_id !== convDetails.participant1_id && recipient_id !== convDetails.participant2_id) {
      return Response.json({ error: 'Recipient is not part of this conversation' }, { status: 400 })
    }

    if (recipient_id === userId) {
      return Response.json({ error: 'Cannot send message to yourself' }, { status: 400 })
    }

    console.log('Inserting message into conversation:', conversation_id, 'from user:', userId, 'to user:', recipient_id)
    // Insert the new message
    const { data: newMessage, error: messageError } = await supabase
      .from('messages')
      .insert({
        conversation_id,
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
      console.error('Error sending message:', messageError)
      return Response.json({ error: 'Failed to send message' }, { status: 500 })
    }
    console.log('Message inserted successfully:', newMessage.id)

    // Update the conversation's last message info
    await supabase
      .from('conversations')
      .update({
        last_message_at: new Date().toISOString(),
        last_message_content: content,
      })
      .eq('id', conversation_id)

    return Response.json({ message: newMessage })
  } catch (error) {
    console.error('Unexpected error in POST /api/messages:', error)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}