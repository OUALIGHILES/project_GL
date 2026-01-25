'use client'

import { useSession } from '@/hooks/use-session'
import { useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'

export default function DashboardPage() {
  const { user, isLoading } = useSession()
  const router = useRouter()
  const hasRedirected = useRef(false) // Prevent multiple redirects

  useEffect(() => {
    if (isLoading || hasRedirected.current) return

    if (!user) {
      hasRedirected.current = true
      router.push('/auth/login')
    } else if (user.user_type === 'owner') {
      hasRedirected.current = true
      router.push('/dashboard/owner')
    } else {
      hasRedirected.current = true
      router.push('/dashboard/renter')
    }
  }, [user, isLoading, router])

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <p className="text-muted-foreground">Loading dashboard...</p>
    </div>
  )
}
