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
  const { data, isLoading, error } = useSWR(
    '/api/auth/session',
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 60000, // 1 minute
    }
  )

  return {
    user: data?.user || null,
    isLoading,
    isAuthenticated: !!data?.user && !error,
  }
}
