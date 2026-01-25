import { useState, useEffect } from 'react'
import useSWR from 'swr'

interface User {
  id: string
  email: string
  full_name: string
  user_type: 'renter' | 'owner'
}

interface Session {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
}

const fetcher = async (url: string) => {
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error('Failed to fetch session')
  }
  return res.json()
}

export function useSession(): Session {
  const { data, isLoading: swrIsLoading, error } = useSWR(
    '/api/auth/session',
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 60000, // 1 minute
      // Don't revalidate immediately on mount to prevent flickering
      revalidateOnMount: false,
    }
  )

  // Track initial loading state separately to prevent flickering
  const [initialLoadComplete, setInitialLoadComplete] = useState(false)

  useEffect(() => {
    // Mark initial load as complete after first data is received
    if (data !== undefined || error) {
      setInitialLoadComplete(true)
    }
  }, [data, error])

  return {
    user: data?.user || null,
    isLoading: !initialLoadComplete || swrIsLoading,
    isAuthenticated: !!data?.user && !error,
  }
}
