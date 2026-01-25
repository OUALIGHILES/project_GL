'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from '@/hooks/use-session'

export default function PaymentSuccessPage() {
  const router = useRouter()
  const { user } = useSession()

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
    }
  }, [user, router])

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <span className="text-4xl">✓</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Payment Successful</h1>
          <p className="text-muted-foreground">
            Your payment has been processed successfully. Your rental is now confirmed.
          </p>
        </div>

        <div className="bg-card p-6 rounded-lg border border-border mb-6">
          <p className="text-sm text-muted-foreground mb-2">Reservation confirmed</p>
          <p className="text-lg font-semibold text-foreground">
            You will receive a confirmation email shortly
          </p>
        </div>

        <div className="space-y-3">
          <Link href="/dashboard/renter" className="block">
            <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
              Go to Dashboard
            </Button>
          </Link>
          <Link href="/" className="block">
            <Button variant="outline" className="w-full bg-transparent">
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
