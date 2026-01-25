import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// Webhook handler for Chargily payment confirmations
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Verify webhook signature (implement in production)
    // const signature = request.headers.get('x-chargily-signature')
    // if (!verifySignature(body, signature)) {
    //   return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
    // }

    const { metadata, status, payment_id } = body

    if (!metadata?.reservation_id) {
      return NextResponse.json(
        { error: 'Missing reservation_id in metadata' },
        { status: 400 }
      )
    }

    const reservationId = metadata.reservation_id

    if (status === 'success' || status === 'completed') {
      // Payment successful - update payment and reservation status
      const { error: paymentError } = await supabase
        .from('payments')
        .update({
          status: 'completed',
          payment_id,
          updated_at: new Date(),
        })
        .eq('reservation_id', reservationId)

      if (paymentError) {
        console.error('Error updating payment:', paymentError)
        return NextResponse.json({ error: 'Failed to update payment' }, { status: 500 })
      }

      // Update reservation status to confirmed
      const { error: reservationError } = await supabase
        .from('reservations')
        .update({
          status: 'confirmed',
          updated_at: new Date(),
        })
        .eq('id', reservationId)

      if (reservationError) {
        console.error('Error updating reservation:', reservationError)
        return NextResponse.json({ error: 'Failed to update reservation' }, { status: 500 })
      }

      return NextResponse.json({ success: true })
    } else if (status === 'failed' || status === 'cancelled') {
      // Payment failed - update payment status
      const { error: paymentError } = await supabase
        .from('payments')
        .update({
          status: 'failed',
          updated_at: new Date(),
        })
        .eq('reservation_id', reservationId)

      if (paymentError) {
        console.error('Error updating payment:', paymentError)
        return NextResponse.json({ error: 'Failed to update payment' }, { status: 500 })
      }

      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('Webhook error:', err)
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}
