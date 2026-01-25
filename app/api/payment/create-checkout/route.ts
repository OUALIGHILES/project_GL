import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// This is a mock implementation. In production, integrate with real Chargily API
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { reservation_id, amount, customer_name, customer_email, test_payment } = body

    // Validation
    if (!reservation_id || !amount || !customer_name || !customer_email) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Generate a mock provider payment ID for the test environment
    const providerPaymentId = `ch_test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    if (test_payment) {
      // Handle test payment - immediately mark as successful
      const { error: paymentError } = await supabase.from('payments').insert([
        {
          reservation_id,
          provider: 'test',
          provider_payment_id: providerPaymentId,
          amount,
          status: 'completed',
          created_at: new Date(),
          updated_at: new Date(),
        },
      ])

      if (paymentError) {
        return NextResponse.json(
          { error: 'Failed to create test payment record' },
          { status: 500 }
        )
      }

      // Update reservation status to confirmed
      const { error: reservationError } = await supabase
        .from('reservations')
        .update({ status: 'confirmed' })
        .eq('id', reservation_id)

      if (reservationError) {
        console.error('Error updating reservation status:', reservationError);
        // Don't return error here as payment was successful
      }

      return NextResponse.json({
        success: true,
        message: 'Test payment completed successfully!',
        payment_status: 'completed',
        reservation_id,
        provider_payment_id: providerPaymentId,
      })
    } else {
      // In production, call Chargily API to create checkout
      // Example:
      // const chargilyResponse = await fetch('https://api.chargily.io/test/checkouts', {
      //   method: 'POST',
      //   headers: {
      //     'Authorization': `Bearer ${process.env.CHARGILY_API_KEY}`,
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify({
      //     amount: Math.round(amount * 100),
      //     currency: 'DZD',
      //     customer_info: {
      //       name: customer_name,
      //       email: customer_email,
      //     },
      //     invoice_number: reservation_id,
      //     metadata: {
      //       reservation_id,
      //     },
      //     webhook_endpoint: `${process.env.NEXT_PUBLIC_APP_URL}/api/payment/webhook`,
      //   }),
      // })

      // Mock response for real payment
      const mockCheckoutUrl = `https://checkout.chargily.io/test?checkout_id=test_${reservation_id}`

      // Store payment record as pending
      const { error: paymentError } = await supabase.from('payments').insert([
        {
          reservation_id,
          provider: 'chargily',
          provider_payment_id: providerPaymentId, // Required field
          amount,
          status: 'pending',
          created_at: new Date(),
          updated_at: new Date(),
        },
      ])

      if (paymentError) {
        return NextResponse.json(
          { error: 'Failed to create payment record' },
          { status: 500 }
        )
      }

      return NextResponse.json({
        checkout_url: mockCheckoutUrl,
        reservation_id,
      })
    }
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    )
  }
}
