'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'

export default function PaymentFailurePage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-destructive/10 mb-4">
            <span className="text-4xl">✕</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Payment Failed</h1>
          <p className="text-muted-foreground">
            There was an issue processing your payment. Please try again.
          </p>
        </div>

        <div className="bg-card p-6 rounded-lg border border-border mb-6">
          <p className="text-sm text-muted-foreground mb-2">What to do next:</p>
          <ul className="text-left text-sm space-y-2 text-muted-foreground">
            <li>• Check your payment information</li>
            <li>• Ensure you have sufficient funds</li>
            <li>• Try a different payment method</li>
            <li>• Contact support if the problem persists</li>
          </ul>
        </div>

        <div className="space-y-3">
          <Button
            onClick={() => router.back()}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            Try Again
          </Button>
          <Link href="/dashboard/renter" className="block">
            <Button variant="outline" className="w-full bg-transparent">
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
