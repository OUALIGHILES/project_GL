'use client'

import { useSession } from '@/hooks/use-session'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function DashboardPage() {
  const { user, isLoading } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (isLoading) return

    if (!user) {
      router.push('/auth/login')
    } else if (user.user_type === 'owner') {
      router.push('/dashboard/owner')
    } else {
      router.push('/dashboard/renter')
    }
  }, [user, isLoading, router])

  return <div>Loading...</div>
}
