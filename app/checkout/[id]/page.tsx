'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from '@/hooks/use-session'
import Image from 'next/image'

interface Reservation {
  id: string
  total_price: number
  rental_start_date: string
  rental_end_date: string
  insurance_option: boolean
  status: string
  listing: {
    id: string
    title: string
    images: string[]
    price_per_day: number
  }
  renter?: {
    id: string
    full_name: string
    email: string
  }
}

export default function CheckoutPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const { user } = useSession()
  const [reservation, setReservation] = useState<Reservation | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState('')
  const [id, setId] = useState<string | null>(null)

  useEffect(() => {
    params.then(({ id: paramId }) => {
      setId(paramId)
      fetchReservation(paramId)
    })
  }, [params])

  const fetchReservation = async (reservationId: string) => {
    try {
      const response = await fetch(`/api/reservations/${reservationId}`)
      const data = await response.json()

      if (!response.ok) {
        if (response.status === 404) {
          setError('Reservation not found. It may have been deleted or the link may be incorrect.')
        } else {
          setError(data.error || 'Failed to load reservation')
        }
        return
      }

      setReservation(data.reservation)
    } catch (err) {
      console.log('[v0] Error fetching reservation:', err)
      setError('An error occurred while loading the reservation.')
    } finally {
      setIsLoading(false)
    }
  }

  const handlePayment = async (isTestPayment = false) => {
    setError('')
    setIsProcessing(true)

    try {
      const response = await fetch('/api/payment/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reservation_id: id,
          amount: reservation!.total_price,
          customer_name: reservation!.renter.full_name,
          customer_email: reservation!.renter.email,
          test_payment: isTestPayment,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Payment creation failed')
        return
      }

      if (isTestPayment) {
        // Handle test payment success
        if (data.success) {
          alert(data.message || 'Test payment completed successfully!');
          // Optionally redirect to a success page or dashboard
          router.push('/dashboard/renter');
        } else {
          setError(data.error || 'Test payment failed');
        }
      } else {
        // Handle real payment redirect
        if (data.checkout_url) {
          window.location.href = data.checkout_url
        } else {
          setError('Failed to create checkout session')
        }
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleTestPayment = async () => {
    if (!reservation) return;
    await handlePayment(true);
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  if (!reservation) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <h1 className="text-2xl font-bold text-foreground mb-4">Reservation not found</h1>
        <Link href="/">
          <Button className="bg-primary hover:bg-primary/90">Back to Home</Button>
        </Link>
      </div>
    )
  }

  const numberOfDays = Math.ceil(
    (new Date(reservation.rental_end_date).getTime() -
      new Date(reservation.rental_start_date).getTime()) /
      (1000 * 3600 * 24)
  )

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-background">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold text-primary">
            DZ Rentit
          </Link>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Order Summary */}
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-6">Order Summary</h2>

            <div className="bg-card p-6 rounded-lg border border-border mb-6">
              <div className="flex gap-4 mb-6">
                {reservation.listing.images && reservation.listing.images[0] && (
                  <Image
                    src={reservation.listing.images[0] || "/placeholder.svg"}
                    alt={reservation.listing.title}
                    width={100}
                    height={100}
                    className="rounded-lg object-cover"
                  />
                )}
                <div>
                  <h3 className="font-semibold text-foreground mb-2">
                    {reservation.listing.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {new Date(reservation.rental_start_date).toLocaleDateString()} -{' '}
                    {new Date(reservation.rental_end_date).toLocaleDateString()}
                  </p>
                  <p className="text-sm text-muted-foreground">{numberOfDays} days</p>
                </div>
              </div>

              <div className="space-y-3 border-t border-border pt-4">
                <div className="flex justify-between text-muted-foreground">
                  <span>
                    {numberOfDays} days × {reservation.listing.price_per_day}DA
                  </span>
                  <span>{numberOfDays * reservation.listing.price_per_day}DA</span>
                </div>

                {reservation.insurance_option && (
                  <div className="flex justify-between text-muted-foreground">
                    <span>Insurance (10%)</span>
                    <span>
                      {(
                        (numberOfDays * reservation.listing.price_per_day * 0.1) /
                        1.19
                      ).toFixed(2)}
                      DA
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-muted-foreground">
                  <span>Tax (19%)</span>
                  <span>{(reservation.total_price * 0.19).toFixed(2)}DA</span>
                </div>

                <div className="flex justify-between font-bold text-lg text-foreground border-t border-border pt-3">
                  <span>Total</span>
                  <span className="text-primary">{reservation.total_price}DA</span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Form */}
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-6">Payment</h2>

            <div className="bg-card p-6 rounded-lg border border-border">
              {error && (
                <div className="mb-4 p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
                  {error}
                </div>
              )}

              <div className="space-y-4 mb-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-foreground mb-2">
                    Full Name
                  </label>
                  <input
                    id="name"
                    type="text"
                    value={reservation.renter?.full_name || ''}
                    readOnly
                    className="w-full border border-border rounded-lg p-3 bg-muted text-foreground"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-foreground mb-2">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={reservation.renter?.email || ''}
                    readOnly
                    className="w-full border border-border rounded-lg p-3 bg-muted text-foreground"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Payment Method
                  </label>
                  <div className="p-4 bg-muted rounded-lg border border-border">
                    <p className="text-sm text-muted-foreground">
                      You will be redirected to Chargily to complete your payment securely
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <Button
                  onClick={handlePayment}
                  disabled={isProcessing}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-3 text-lg"
                >
                  {isProcessing ? 'Processing...' : `Pay ${reservation.total_price}DA`}
                </Button>

                <Button
                  onClick={handleTestPayment}
                  disabled={isProcessing}
                  variant="outline"
                  className="w-full py-3 text-lg"
                >
                  {isProcessing ? 'Processing...' : 'Test Payment (Simulate Success)'}
                </Button>
              </div>

              <p className="text-xs text-muted-foreground text-center mt-4">
                By clicking pay, you agree to our terms and conditions
              </p>
            </div>

            <div className="mt-6 p-4 bg-muted rounded-lg border border-border">
              <p className="text-sm text-muted-foreground">
                🔒 Your payment information is secured by Chargily
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
