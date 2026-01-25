'use client'

import React from "react"

import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from '@/hooks/use-session'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { ChevronLeft, ChevronRight, MessageCircle } from 'lucide-react'
import { calculatePricing } from '@/lib/pricing'

interface Listing {
  id: string
  title: string
  description?: string
  price_per_day: number
  deposit_amount?: number
  owner_id: string
  users?: {
    id: string
    name: string
    avatar_url: string | null
  }
  listing_images?: Array<{
    url: string
    order: number
  }>
  reservations?: Array<{
    id: string
    status: string
  }>
}

export default function ListingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const { user } = useSession()
  const [listing, setListing] = useState<Listing | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [selectedStartDate, setSelectedStartDate] = useState('')
  const [selectedEndDate, setSelectedEndDate] = useState('')
  const [insuranceOption, setInsuranceOption] = useState(false)
  const [isBooking, setIsBooking] = useState(false)
  const [error, setError] = useState('')
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [id, setId] = useState<string | null>(null)

  useEffect(() => {
    params.then(({ id: paramId }) => {
      setId(paramId)
      fetchListing(paramId)
    })
  }, [params])

  const fetchListing = async (listingId: string) => {
    try {
      setIsLoading(true)
      const response = await fetch(`/api/listings/${listingId}`)
      const data = await response.json()
      setListing(data.listing)
    } catch (err) {
      setError('Failed to load listing')
    } finally {
      setIsLoading(false)
    }
  }

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!user) {
      router.push('/auth/login')
      return
    }

    if (!selectedStartDate || !selectedEndDate) {
      setError('Please select both start and end dates')
      return
    }

    if (!listing) return

    try {
      setIsBooking(true)
      const days = Math.ceil((new Date(selectedEndDate).getTime() - new Date(selectedStartDate).getTime()) / (1000 * 60 * 60 * 24))
      
      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          listing_id: listing.id,
          renter_id: user.id,
          start_date: selectedStartDate,
          end_date: selectedEndDate,
          daily_price: listing.price_per_day,
          number_of_days: days,
          insurance_option: insuranceOption,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to create reservation')
      }

      const data = await response.json()
      router.push(`/checkout/${data.reservation.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create reservation')
    } finally {
      setIsBooking(false)
    }
  }

  const days = selectedStartDate && selectedEndDate
    ? Math.ceil((new Date(selectedEndDate).getTime() - new Date(selectedStartDate).getTime()) / (1000 * 60 * 60 * 24))
    : 1

  const { basePrice, discountPercent, discountAmount, insurance, tax, total } = calculatePricing(
    listing?.price_per_day || 0,
    days,
    insuranceOption
  )

  if (isLoading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-muted-foreground">Loading listing...</p>
        </div>
        <Footer />
      </>
    )
  }

  if (!listing) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-muted-foreground">Listing not found</p>
        </div>
        <Footer />
      </>
    )
  }

  const images = listing.listing_images || []

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Images and Details */}
            <div className="lg:col-span-2">
              {/* Main Image */}
              <div className="relative w-full h-80 bg-muted rounded-lg overflow-hidden mb-4">
                {images.length > 0 ? (
                  <>
                    <Image
                      src={images[currentImageIndex]?.url || '/placeholder.svg'}
                      alt={listing.title}
                      fill
                      className="object-cover"
                    />
                    {images.length > 1 && (
                      <>
                        <button
                          onClick={() => setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length)}
                          className="absolute left-4 top-1/2 transform -translate-y-1/2 w-10 h-10 bg-primary/80 hover:bg-primary rounded-full flex items-center justify-center text-primary-foreground"
                        >
                          <ChevronLeft size={20} />
                        </button>
                        <button
                          onClick={() => setCurrentImageIndex((prev) => (prev + 1) % images.length)}
                          className="absolute right-4 top-1/2 transform -translate-y-1/2 w-10 h-10 bg-primary/80 hover:bg-primary rounded-full flex items-center justify-center text-primary-foreground"
                        >
                          <ChevronRight size={20} />
                        </button>
                      </>
                    )}
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-muted-foreground">No image available</span>
                  </div>
                )}
              </div>

              {/* Thumbnail Gallery */}
              {images.length > 1 && (
                <div className="flex gap-2 mb-8 overflow-x-auto">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentImageIndex(idx)}
                      className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                        idx === currentImageIndex ? 'border-primary' : 'border-border'
                      }`}
                    >
                      <Image
                        src={img.url || "/placeholder.svg"}
                        alt={`Thumbnail ${idx}`}
                        width={80}
                        height={80}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Description */}
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-foreground mb-4">Description</h2>
                <p className="text-foreground text-base leading-relaxed">
                  {listing.description || 'No description available'}
                </p>
              </div>

              {/* Reviews Section */}
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-foreground mb-4">Reviews</h2>
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="border-b border-border pb-4">
                      <div className="flex items-center gap-3 mb-4">
                        {[...Array(5)].map((_, j) => (
                          <span key={j} className="text-yellow-500">★</span>
                        ))}
                      </div>
                      <p className="text-sm text-muted-foreground mb-1">1 month ago</p>
                      <p className="text-foreground">Very helpful and has good durability set</p>
                    </div>
                  ))}
                </div>
                <Button variant="outline" className="mt-4 bg-transparent">
                  Show more
                </Button>
              </div>
            </div>

            {/* Right Column - Booking Card */}
            <div className="lg:col-span-1">
              {/* Owner Card */}
              <div className="border border-border rounded-lg p-6 mb-6">
                <div className="flex items-center gap-3 mb-4">
                  {listing.users?.avatar_url ? (
                    <Image
                      src={listing.users.avatar_url || "/placeholder.svg"}
                      alt={listing.users.name}
                      width={56}
                      height={56}
                      className="w-14 h-14 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold">
                      {listing.users?.name?.[0] || 'O'}
                    </div>
                  )}
                  <div>
                    <h3 className="font-semibold text-foreground">{listing.users?.name || 'Unknown'}</h3>
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <span key={i} className="text-yellow-500 text-sm">★</span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="space-y-2 text-sm text-muted-foreground mb-4">
                  <p>✓ Verified</p>
                  <p>✓ Responds usually within 1h</p>
                  <p>✓ Location: Algiers</p>
                </div>
                <Button variant="outline" className="w-full gap-2 bg-transparent">
                  <MessageCircle size={16} />
                  Contact
                </Button>
              </div>

              {/* Booking Card */}
              <div className="border border-border rounded-lg p-6 bg-white sticky top-20">
                <h3 className="text-xl font-bold text-foreground mb-4">{listing.price_per_day}DA / day</h3>

                <form onSubmit={handleBooking} className="space-y-4">
                  {/* Date Selection */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Rental Period</label>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs text-muted-foreground mb-1">From</label>
                        <input
                          type="date"
                          value={selectedStartDate}
                          onChange={(e) => setSelectedStartDate(e.target.value)}
                          className="w-full px-3 py-2 border border-border rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-muted-foreground mb-1">To</label>
                        <input
                          type="date"
                          value={selectedEndDate}
                          onChange={(e) => setSelectedEndDate(e.target.value)}
                          className="w-full px-3 py-2 border border-border rounded-lg text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Insurance */}
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="insurance"
                      checked={insuranceOption}
                      onChange={(e) => setInsuranceOption(e.target.checked)}
                      className="w-4 h-4"
                    />
                    <label htmlFor="insurance" className="text-sm text-foreground cursor-pointer">
                      Add insurance protection
                    </label>
                  </div>

                  {/* Pricing Breakdown */}
                  <div className="border-t border-border pt-4 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Rental ({days} days)</span>
                      <span className="text-foreground font-medium">{basePrice}DA</span>
                    </div>
                    {discountPercent > 0 && (
                      <div className="flex justify-between text-green-600">
                        <span>Discount ({discountPercent}%)</span>
                        <span>-{discountAmount}DA</span>
                      </div>
                    )}
                    {insuranceOption && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Insurance</span>
                        <span className="text-foreground">{insurance}DA</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Tax</span>
                      <span className="text-foreground">{tax}DA</span>
                    </div>
                    <div className="border-t border-border pt-2 flex justify-between">
                      <span className="font-bold text-foreground">Total</span>
                      <span className="font-bold text-lg text-primary">{total}DA</span>
                    </div>
                  </div>

                  {/* Pricing Tiers */}
                  <div className="bg-muted rounded-lg p-3 space-y-2">
                    <p className="text-xs font-medium text-foreground">Prices for all periods:</p>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className="border border-border rounded px-2 py-1 text-center">
                        <p className="font-medium">1 day</p>
                        <p className="text-muted-foreground">{listing.price_per_day}DA</p>
                      </div>
                      <div className="border border-primary rounded px-2 py-1 text-center bg-primary/5">
                        <p className="font-medium">7-30 days</p>
                        <p className="text-green-600">-5%</p>
                      </div>
                      <div className="border border-primary rounded px-2 py-1 text-center bg-primary/5">
                        <p className="font-medium">&gt;30 days</p>
                        <p className="text-green-600">-15%</p>
                      </div>
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    disabled={isBooking || !selectedStartDate || !selectedEndDate}
                    className="w-full"
                  >
                    {isBooking ? 'Processing...' : 'Send'}
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
