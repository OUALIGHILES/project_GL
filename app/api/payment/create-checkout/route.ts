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
    const { reservation_id, amount, customer_name, customer_email } = body

    // Validation
    if (!reservation_id || !amount || !customer_name || !customer_email) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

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

    // Mock response
    const mockCheckoutUrl = `https://checkout.chargily.io/test?checkout_id=test_${reservation_id}`

    // Generate a mock provider payment ID for the test environment
    const providerPaymentId = `ch_test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Store payment record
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
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    )
  }
}
