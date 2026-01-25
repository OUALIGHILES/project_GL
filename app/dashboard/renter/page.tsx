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

export default function RenterDashboard() {
  const router = useRouter()
  const { user, isLoading } = useSession()
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [stats, setStats] = useState({ activeRentals: 0, totalSpent: 0, completedRentals: 0 })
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
        const reservationsRes = await fetch('/api/reservations?userType=renter')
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
        const active = reservationsWithListings.filter((r: Reservation) => {
          const today = new Date()
          const startDate = new Date(r.rental_start_date)
          const endDate = new Date(r.rental_end_date)
          return today >= startDate && today <= endDate && r.status === 'confirmed'
        }).length

        const completed = reservationsWithListings.filter(
          (r: Reservation) => r.status === 'completed'
        ).length

        const totalSpent = reservationsWithListings.reduce(
          (sum: number, r: Reservation) => sum + r.total_price,
          0
        )

        setStats({
          activeRentals: active,
          totalSpent,
          completedRentals: completed,
        })
      } catch (err) {
        console.log('[v0] Error fetching dashboard data:', err)
      } finally {
        setIsLoadingData(false)
      }
    }

    fetchData()
  }, [])

  const handleCancelReservation = async (reservationId: string) => {
    if (!confirm('Are you sure you want to cancel this reservation?')) return

    try {
      const response = await fetch(`/api/reservations/${reservationId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'cancelled' }),
      })

      if (response.ok) {
        setReservations(
          reservations.map((r) =>
            r.id === reservationId ? { ...r, status: 'cancelled' } : r
          )
        )
      }
    } catch (err) {
      console.log('[v0] Error canceling reservation:', err)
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
            <span className="text-foreground">Renter Dashboard</span>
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
            <p className="text-muted-foreground text-sm mb-2">Active Rentals</p>
            <p className="text-3xl font-bold text-foreground">{stats.activeRentals}</p>
          </div>
          <div className="bg-card p-6 rounded-lg border border-border">
            <p className="text-muted-foreground text-sm mb-2">Total Spent</p>
            <p className="text-3xl font-bold text-primary">{stats.totalSpent.toFixed(2)}DA</p>
          </div>
          <div className="bg-card p-6 rounded-lg border border-border">
            <p className="text-muted-foreground text-sm mb-2">Completed Rentals</p>
            <p className="text-3xl font-bold text-foreground">{stats.completedRentals}</p>
          </div>
        </div>

        {/* Browse Items */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-foreground">Browse Items</h2>
            <Link href="/search">
              <Button className="bg-primary hover:bg-primary/90">Find Items</Button>
            </Link>
          </div>
          <p className="text-muted-foreground">Explore and rent items from your community</p>
        </div>

        {/* My Reservations */}
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-6">My Reservations</h2>

          {reservations.length === 0 ? (
            <div className="text-center py-12 bg-card rounded-lg border border-border">
              <p className="text-muted-foreground mb-4">No reservations yet</p>
              <Link href="/search">
                <Button className="bg-primary hover:bg-primary/90">Start renting</Button>
              </Link>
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
                        Reservation ID: {reservation.id.slice(0, 8)}...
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
                          : reservation.status === 'completed'
                            ? 'text-primary'
                            : 'text-muted-foreground'
                    }`}>
                      {reservation.status.charAt(0).toUpperCase() + reservation.status.slice(1)}
                    </p>
                  </div>

                  {(reservation.status === 'pending' || reservation.status === 'confirmed') && (
                    <Button
                      size="sm"
                      onClick={() => handleCancelReservation(reservation.id)}
                      variant="outline"
                    >
                      Cancel
                    </Button>
                  )}

                  {reservation.status === 'completed' && (
                    <Link href={`/review/${reservation.listing.id}`}>
                      <Button size="sm" className="bg-primary hover:bg-primary/90">
                        Leave Review
                      </Button>
                    </Link>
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
