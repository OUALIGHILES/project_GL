'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from '@/hooks/use-session'
import Image from 'next/image'

interface Reservation {
  id: string
  status: string
  rental_start_date: string
  rental_end_date: string
  total_price: number
  listing_id: string
  title?: string  // Add title as a direct property as fallback
  renter?: { id: string; full_name: string; name: string; avatar_url: string }
  listing?: { id: string; title: string; images: string[] }
  created_at?: string
}

export default function OwnerDashboard() {
  const router = useRouter()
  const { user, isLoading } = useSession()
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [stats, setStats] = useState({ activeListings: 0, totalEarnings: 0, pendingRequests: 0 })
  const [isLoadingData, setIsLoadingData] = useState(true)

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/auth/login')
    }
  }, [user, isLoading, router]) // Include router in dependency array

  useEffect(() => {
    if (!isLoading && user) {
      const fetchData = async () => {
        try {
          // Fetch reservations with credentials included
          const reservationsRes = await fetch('/api/reservations?userType=owner', {
            credentials: 'include'
          })
          const reservationsData = await reservationsRes.json()

          if (!reservationsRes.ok) {
            console.error('[v0] Error fetching reservations:', reservationsData.error)
            return
          }

          const reservationsWithListings = reservationsData.reservations || []

          setReservations(reservationsWithListings)

          // Calculate stats from the fetched reservations
          const pendingCount = reservationsWithListings.filter(
            (r: Reservation) => r.status === 'pending'
          ).length

          const totalEarnings = reservationsWithListings
            .filter((r: Reservation) => r.status === 'completed')
            .reduce((sum: number, r: Reservation) => sum + r.total_price, 0)

          // Fetch active listings count for the current user
          const listingsRes = await fetch(`/api/listings?userId=${user.id}`, {
            credentials: 'include'
          })
          const listingsData = await listingsRes.json()

          if (!listingsRes.ok) {
            console.error('[v0] Error fetching listings:', listingsData.error)
            return
          }

          const activeListingsCount = listingsData.listings ? listingsData.listings.length : 0

          setStats({
            activeListings: activeListingsCount,
            totalEarnings,
            pendingRequests: pendingCount,
          })
        } catch (err) {
          console.log('[v0] Error fetching dashboard data:', err)
        } finally {
          setIsLoadingData(false)
        }
      }

      fetchData()
    }
  }, [user, isLoading]) // Only fetch data when user or loading state changes

  const handleStatusChange = async (reservationId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/reservations/${reservationId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
        credentials: 'include'
      })

      if (response.ok) {
        // Update local state
        setReservations(
          reservations.map((r) =>
            r.id === reservationId ? { ...r, status: newStatus } : r
          )
        )
      }
    } catch (err) {
      console.log('[v0] Error updating reservation:', err)
    }
  }

  if (isLoading || isLoadingData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading dashboard...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-background">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold text-primary">
            DZ Rentit
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-foreground">Owner Dashboard</span>
            <Button
              onClick={() => {
                fetch('/api/auth/logout', { method: 'POST' })
                router.push('/')
                router.refresh()
              }}
              variant="outline"
            >
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-card p-6 rounded-lg border border-border">
            <p className="text-muted-foreground text-sm mb-2">Active Listings</p>
            <p className="text-3xl font-bold text-foreground">{stats.activeListings}</p>
          </div>
          <div className="bg-card p-6 rounded-lg border border-border">
            <p className="text-muted-foreground text-sm mb-2">Total Earnings</p>
            <p className="text-3xl font-bold text-primary">{stats.totalEarnings.toFixed(2)}DA</p>
          </div>
          <div className="bg-card p-6 rounded-lg border border-border">
            <p className="text-muted-foreground text-sm mb-2">Pending Requests</p>
            <p className="text-3xl font-bold text-foreground">{stats.pendingRequests}</p>
          </div>
        </div>

        {/* Manage Listings */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-foreground">My Listings</h2>
            <Link href="/listing/create">
              <Button className="bg-primary hover:bg-primary/90">Create New Listing</Button>
            </Link>
          </div>
          <p className="text-muted-foreground">Manage your rental items</p>
        </div>

        {/* Incoming Requests Table */}
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-6">Incoming Requests</h2>

          {reservations.length === 0 ? (
            <div className="text-center py-12 bg-card rounded-lg border border-border">
              <p className="text-muted-foreground">No rental requests yet</p>
            </div>
          ) : (
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Item
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Request From
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Rental Start Date
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Return Date
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Request Date
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Decision
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {reservations.map((reservation) => (
                      <tr key={reservation.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {reservation.listing && reservation.listing.images && reservation.listing.images[0] && (
                              <div className="flex-shrink-0 h-10 w-10 mr-3">
                                <Image
                                  className="h-10 w-10 rounded-md object-cover"
                                  src={reservation.listing.images[0] || "/placeholder.svg"}
                                  alt={reservation.listing.title || "Listing image"}
                                  width={40}
                                  height={40}
                                />
                              </div>
                            )}
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {reservation.listing?.title ||
                                 reservation.title ||
                                 `Listing #${reservation.listing_id.substring(0, 8)}`}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {reservation.renter?.avatar_url ? (
                              <img
                                className="h-8 w-8 rounded-full object-cover mr-3"
                                src={reservation.renter.avatar_url}
                                alt={`${reservation.renter.full_name}'s avatar`}
                              />
                            ) : (
                              <div className="bg-gray-200 border-2 border-dashed rounded-xl w-8 h-8 mr-3" />
                            )}
                            <div className="text-sm text-gray-900">{reservation.renter?.full_name || reservation.renter?.name || 'Unknown'}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(reservation.rental_start_date).toISOString().split('T')[0]}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-red-500 font-medium">
                          {new Date(reservation.rental_end_date).toISOString().split('T')[0]}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(reservation.created_at || reservation.rental_start_date).toISOString().split('T')[0]}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          {reservation.status === 'pending' ? (
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleStatusChange(reservation.id, 'confirmed')}
                                className="bg-green-500 hover:bg-green-600 text-white font-medium py-2 px-4 rounded-md transition duration-150 ease-in-out transform hover:scale-[1.02] active:scale-[0.98] border border-green-600"
                              >
                                ✓ Accept
                              </button>
                              <button
                                onClick={() => handleStatusChange(reservation.id, 'rejected')}
                                className="bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded-md transition duration-150 ease-in-out transform hover:scale-[1.02] active:scale-[0.98] border border-red-600"
                              >
                                ✗ Reject
                              </button>
                            </div>
                          ) : (
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              reservation.status === 'confirmed'
                                ? 'bg-green-100 text-green-800'
                                : reservation.status === 'rejected'
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-gray-100 text-gray-800'
                            }`}>
                              {reservation.status.charAt(0).toUpperCase() + reservation.status.slice(1)}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
