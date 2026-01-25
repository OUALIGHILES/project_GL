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
  listing?: { id: string; title: string; images: string[] }
  renter: { id: string; full_name: string; avatar_url: string }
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
  }, [user, isLoading]) // Removed router from dependency array to prevent infinite loop

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch reservations
        const reservationsRes = await fetch('/api/reservations?userType=owner')
        const reservationsData = await reservationsRes.json()
        let reservationsWithListings = reservationsData.reservations || []

        // Fetch listing data for each reservation
        reservationsWithListings = await Promise.all(
          reservationsWithListings.map(async (reservation: Reservation) => {
            if (reservation.listing_id) {
              try {
                const listingRes = await fetch(`/api/listings/${reservation.listing_id}`)
                const listingData = await listingRes.json()
                return {
                  ...reservation,
                  listing: {
                    id: listingData.id,
                    title: listingData.title,
                    images: listingData.images || []
                  }
                }
              } catch (err) {
                console.error('Error fetching listing data:', err)
                return {
                  ...reservation,
                  listing: {
                    id: reservation.listing_id,
                    title: 'Unknown Listing',
                    images: []
                  }
                }
              }
            }
            return reservation
          })
        )

        setReservations(reservationsWithListings)

        // Calculate stats
        const pendingCount = reservationsWithListings.filter(
          (r: Reservation) => r.status === 'pending'
        ).length
        const totalEarnings = reservationsWithListings
          .filter((r: Reservation) => r.status === 'completed')
          .reduce((sum: number, r: Reservation) => sum + r.total_price, 0)

        setStats({
          activeListings: 10, // This would come from API in production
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
  }, [])

  const handleStatusChange = async (reservationId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/reservations/${reservationId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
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

        {/* Reservations */}
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-6">Rental Requests</h2>

          {reservations.length === 0 ? (
            <div className="text-center py-12 bg-card rounded-lg border border-border">
              <p className="text-muted-foreground">No rental requests yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {reservations.map((reservation) => (
                <div
                  key={reservation.id}
                  className="bg-card p-6 rounded-lg border border-border flex items-center justify-between"
                >
                  <div className="flex items-center gap-4 flex-1">
                    {reservation.listing && reservation.listing.images && reservation.listing.images[0] && (
                      <Image
                        src={reservation.listing.images[0] || "/placeholder.svg"}
                        alt={reservation.listing.title || "Listing image"}
                        width={80}
                        height={80}
                        className="rounded-lg object-cover"
                      />
                    )}
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground mb-1">
                        {reservation.listing.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-2">
                        Renter: {reservation.renter.full_name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(reservation.rental_start_date).toLocaleDateString()} -{' '}
                        {new Date(reservation.rental_end_date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="text-right mr-6">
                    <p className="text-lg font-bold text-primary mb-2">
                      {reservation.total_price}DA
                    </p>
                    <p className={`text-sm font-semibold ${
                      reservation.status === 'pending'
                        ? 'text-yellow-600'
                        : reservation.status === 'confirmed'
                          ? 'text-green-600'
                          : 'text-muted-foreground'
                    }`}>
                      {reservation.status.charAt(0).toUpperCase() + reservation.status.slice(1)}
                    </p>
                  </div>

                  {reservation.status === 'pending' && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleStatusChange(reservation.id, 'confirmed')}
                        className="bg-primary hover:bg-primary/90"
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleStatusChange(reservation.id, 'rejected')}
                        variant="outline"
                      >
                        Reject
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
