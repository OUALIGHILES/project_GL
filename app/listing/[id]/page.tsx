'use client'

import React, { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from '@/hooks/use-session'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  StarIcon,
  MapPinIcon,
  CalendarIcon,
  UserIcon,
  MessageCircleIcon,
  ClockIcon,
  CheckCheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon
} from 'lucide-react'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import Image from 'next/image'
import Link from 'next/link'
import { format, isWithinInterval, eachDayOfInterval, isBefore, isAfter, isEqual } from 'date-fns'
import { fr } from 'date-fns/locale'
import { DateRange } from 'react-day-picker'
import { Calendar } from '@/components/ui/calendar'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import LoginRegisterModal from '@/components/LoginRegisterModal'
import StarRating from '@/components/StarRating'

interface Listing {
  id: string
  title: string
  description: string
  category_id: string
  price_per_day: number
  deposit_amount: number
  address: string
  city: string
  country: string
  images: string[]
  owner_id?: string
  created_at?: string
  updated_at?: string
  rating?: number
  review_count?: number
  condition?: string
  rental_notes?: string
}

interface User {
  id: string
  full_name: string
  email: string
  phone?: string
  address?: string
  bio?: string
  avatar_url?: string
  user_type?: string
  created_at?: string
  updated_at?: string
  rating?: number
  response_time?: string
  is_verified?: boolean
}

interface Review {
  id: string
  user_id: string
  listing_id: string
  rating: number
  comment: string
  created_at: string
  user: {
    full_name: string
    avatar_url?: string
  }
}

export default function ListingDetailPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const { user, isLoading: sessionLoading } = useSession()
  const [listing, setListing] = useState<Listing | null>(null)
  const [owner, setOwner] = useState<User | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: undefined,
    to: undefined
  })
  const [unavailableDates, setUnavailableDates] = useState<Date[]>([])
  const [showAllReviews, setShowAllReviews] = useState(false)
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [authAction, setAuthAction] = useState<'rent' | 'contact' | 'review' | null>(null)

  useEffect(() => {
    const fetchListing = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/listings/${params.id}`)

        if (!response.ok) {
          throw new Error('Failed to fetch listing')
        }

        const data = await response.json()
        const listingData = data.listing || data;
        setListing(listingData)

        // Fetch owner info
        if (listingData && listingData.owner_id) {
          const ownerResponse = await fetch(`/api/users/${listingData.owner_id}`)
          if (ownerResponse.ok) {
            const ownerData = await ownerResponse.json()
            setOwner(ownerData.user || ownerData)
          }
        }

        // Fetch reviews
        const reviewsResponse = await fetch(`/api/reviews/listing/${params.id}`)
        if (reviewsResponse.ok) {
          const reviewsData = await reviewsResponse.json()
          setReviews(reviewsData.reviews || reviewsData)
        }

        // Fetch unavailable dates
        await fetchUnavailableDates(params.id);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred')
      } finally {
        setLoading(false)
      }
    }

    if (params.id) {
      fetchListing()
    }
  }, [params.id])

  const fetchUnavailableDates = async (listingId: string) => {
    try {
      const response = await fetch(`/api/reservations?listing_id=${listingId}&status=confirmed,pending`);
      if (response.ok) {
        const data = await response.json();
        const reservations = data.reservations || [];

        // Convert reservation dates to Date objects and collect all unavailable dates
        const allUnavailableDates: Date[] = [];
        reservations.forEach((reservation: any) => {
          const startDate = new Date(reservation.start_date);
          const endDate = new Date(reservation.end_date);

          // Add all dates between start and end date to unavailable dates
          const interval = { start: startDate, end: endDate };
          const datesInRange = eachDayOfInterval(interval);
          allUnavailableDates.push(...datesInRange);
        });

        setUnavailableDates(allUnavailableDates);
      }
    } catch (error) {
      console.error('Error fetching unavailable dates:', error);
    }
  };

  const handleRent = async () => {
    if (!user) {
      setAuthAction('rent');
      setShowAuthModal(true);
      return;
    }

    if (!dateRange?.from || !dateRange?.to) {
      alert('Please select dates for your rental period');
      return;
    }

    // Format dates to YYYY-MM-DD to avoid timezone issues
    const formatDate = (date: Date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    try {
      // Calculate total price based on selected dates
      const numberOfDays = Math.ceil(
        (dateRange.to.getTime() - dateRange.from.getTime()) / (1000 * 60 * 60 * 24)
      ) + 1;

      // Calculate discount based on duration
      let dailyRate = listing.price_per_day;
      if (numberOfDays >= 30) {
        dailyRate *= 0.8; // 20% discount
      } else if (numberOfDays >= 7) {
        dailyRate *= 0.9; // 10% discount
      }

      const totalPrice = dailyRate * numberOfDays;

      // Create reservation
      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          listing_id: params.id,
          rental_start_date: formatDate(dateRange.from),
          rental_end_date: formatDate(dateRange.to),
          total_price: totalPrice,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create reservation');
      }

      const data = await response.json();
      const reservationId = data.reservation.id;

      // Navigate to checkout page with reservation ID
      router.push(`/checkout/${reservationId}`);
    } catch (error) {
      console.error('Error creating reservation:', error);
      alert(error instanceof Error ? error.message : 'Failed to create reservation');
    }
  }

  const handleContactOwner = () => {
    if (!user) {
      setAuthAction('contact');
      setShowAuthModal(true);
      return;
    }

    // Navigate to messaging page
    router.push(`/messages/new?recipient=${owner?.id}`)
  }

  const handleReview = () => {
    if (!user) {
      setAuthAction('review');
      setShowAuthModal(true);
      return;
    }

    // Navigate to review page
    router.push(`/review/${params.id}`)
  }

  const handleImageSelect = (index: number) => {
    setSelectedImageIndex(index)
  }

  const handlePrevImage = () => {
    setSelectedImageIndex(prev => (prev === 0 ? (listing?.images.length || 1) - 1 : prev - 1))
  }

  const handleNextImage = () => {
    setSelectedImageIndex(prev => (prev === (listing?.images.length || 1) - 1 ? 0 : prev + 1))
  }

  const handleAuthSuccess = () => {
    setShowAuthModal(false);

    // Perform the action that was originally intended
    if (authAction === 'rent') {
      router.push(`/checkout/${params.id}`);
    } else if (authAction === 'contact' && owner?.id) {
      router.push(`/messages/new?recipient=${owner.id}`);
    } else if (authAction === 'review') {
      router.push(`/review/${params.id}`);
    }
  };

  const displayedReviews = showAllReviews ? reviews : reviews.slice(0, 3)

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <p>Loading listing...</p>
        </div>
        <Footer />
      </>
    )
  }

  if (error || !listing) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
          <h1 className="text-2xl font-bold text-red-500 mb-4">Error Loading Listing</h1>
          <p className="text-gray-600 mb-6">{error || 'Listing not found'}</p>
          <Button onClick={() => router.back()}>Go Back</Button>
        </div>
        <Footer />
      </>
    )
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Left Side - Item Details */}
            <div className="lg:w-2/3">
              {/* Image Gallery */}
              <div className="mb-8">
                {/* Main Image */}
                <div className="relative aspect-video bg-muted rounded-xl overflow-hidden mb-4">
                  {listing.images && listing.images.length > 0 ? (
                    <Image
                      src={listing.images[selectedImageIndex]}
                      alt={listing.title}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100">
                      <span className="text-gray-500">No image available</span>
                    </div>
                  )}

                  {/* Navigation Arrows */}
                  {listing.images && listing.images.length > 1 && (
                    <>
                      <button
                        onClick={handlePrevImage}
                        className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 shadow-md transition-all"
                        aria-label="Previous image"
                      >
                        <ChevronLeftIcon className="h-5 w-5 text-gray-800" />
                      </button>
                      <button
                        onClick={handleNextImage}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 shadow-md transition-all"
                        aria-label="Next image"
                      >
                        <ChevronRightIcon className="h-5 w-5 text-gray-800" />
                      </button>
                    </>
                  )}
                </div>

                {/* Thumbnails */}
                {listing.images && listing.images.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    {listing.images.map((image, index) => (
                      <button
                        key={index}
                        onClick={() => handleImageSelect(index)}
                        className={`flex-shrink-0 w-20 h-20 rounded-md overflow-hidden border-2 ${
                          selectedImageIndex === index ? 'border-primary' : 'border-transparent'
                        }`}
                        aria-label={`View image ${index + 1}`}
                      >
                        <Image
                          src={image}
                          alt={`${listing.title} thumbnail ${index + 1}`}
                          width={80}
                          height={80}
                          className="object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Item Title and Price */}
              <div className="mb-6">
                <h1 className="text-3xl font-bold text-foreground mb-2">{listing.title}</h1>
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center gap-1">
                    <Link href={`/profile/${listing.owner_id}`} className="flex items-center">
                      <StarRating
                        rating={listing.rating || 0}
                        onRatingChange={() => {}}
                        readonly={true}
                        interactive={false}
                        size="sm"
                      />
                      <span className="font-medium ml-2">
                        {listing.rating ? listing.rating.toFixed(1) : 'New'}
                        {listing.review_count ? ` (${listing.review_count})` : ''}
                      </span>
                    </Link>
                  </div>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <MapPinIcon className="h-5 w-5" />
                    <span>{listing.city || 'N/A'}, {listing.country || 'N/A'}</span>
                  </div>
                </div>
                <div className="text-3xl font-bold text-primary">
                  {listing.price_per_day || 0} DA <span className="text-base font-normal text-muted-foreground">/ day</span>
                </div>
              </div>

              {/* Description Section */}
              <Card className="mb-8">
                <CardHeader>
                  <CardTitle>Description</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">{listing.description}</p>

                  {listing.condition && (
                    <div className="mb-4">
                      <h4 className="font-semibold mb-2">Condition:</h4>
                      <p className="text-muted-foreground">{listing.condition}</p>
                    </div>
                  )}

                  {listing.rental_notes && (
                    <div>
                      <h4 className="font-semibold mb-2">Rental Notes:</h4>
                      <p className="text-muted-foreground">{listing.rental_notes}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Reviews Section */}
              <Card className="mb-8">
                <CardHeader>
                  <CardTitle>Reviews</CardTitle>
                </CardHeader>
                <CardContent>
                  {reviews.length > 0 ? (
                    <div className="space-y-6">
                      {displayedReviews.map((review) => (
                        <div key={review.id} className="border-b border-border pb-6 last:border-0 last:pb-0">
                          <div className="flex items-start gap-4">
                            <Avatar className="h-10 w-10">
                              {review.user.avatar_url ? (
                                <AvatarImage src={review.user.avatar_url} alt={review.user.full_name} />
                              ) : (
                                <AvatarFallback>
                                  {review.user.full_name
                                    .split(' ')
                                    .map(n => n[0])
                                    .join('')
                                    .toUpperCase()}
                                </AvatarFallback>
                              )}
                            </Avatar>
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <Link href={`/profile/${review.user_id}`} className="font-semibold text-primary hover:underline">
                                  {review.user.full_name}
                                </Link>
                                <Link href={`/profile/${review.user_id}`} className="flex items-center">
                                  <StarRating
                                    rating={review.rating}
                                    onRatingChange={() => {}}
                                    readonly={true}
                                    interactive={false}
                                    size="sm"
                                  />
                                </Link>
                              </div>
                              <p className="text-muted-foreground text-sm mt-1">
                                {format(new Date(review.created_at), 'MMM d, yyyy', { locale: fr })}
                              </p>
                              <p className="mt-2">{review.comment}</p>
                            </div>
                          </div>
                        </div>
                      ))}

                      {reviews.length > 3 && (
                        <Button
                          variant="outline"
                          className="w-full mt-4"
                          onClick={() => setShowAllReviews(!showAllReviews)}
                        >
                          {showAllReviews ? 'Show Less' : `Show All ${reviews.length} Reviews`}
                        </Button>
                      )}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No reviews yet. Be the first to review this item!</p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Right Side - Owner Info and Booking */}
            <div className="lg:w-1/3 space-y-6">
              {/* Owner Profile Card */}
              <Card>
                <CardHeader>
                  <CardTitle>Host Information</CardTitle>
                </CardHeader>
                <CardContent>
                  {owner ? (
                    <div className="flex flex-col items-center text-center">
                      <Avatar className="h-20 w-20 mb-4">
                        {owner.avatar_url ? (
                          <AvatarImage src={owner.avatar_url} alt={owner.full_name} />
                        ) : (
                          <AvatarFallback>
                            {owner.full_name
                              .split(' ')
                              .map(n => n[0])
                              .join('')
                              .toUpperCase()}
                          </AvatarFallback>
                        )}
                      </Avatar>
                      <Link href={`/profile/${owner.id}`} className="text-xl font-semibold text-primary hover:underline">
                        {owner.full_name}
                      </Link>

                      <div className="flex items-center gap-1 my-2">
                        <Link href={`/profile/${owner.id}`} className="flex items-center">
                          <StarRating
                            rating={owner.rating || 0}
                            onRatingChange={() => {}}
                            readonly={true}
                            interactive={false}
                            size="sm"
                          />
                          <span className="ml-1 text-sm">
                            {owner.rating ? owner.rating.toFixed(1) : 'New'} ({owner.review_count || 0})
                          </span>
                        </Link>
                      </div>

                      <div className="flex flex-wrap justify-center gap-4 my-4">
                        {owner.is_verified && (
                          <div className="flex items-center gap-1 text-green-600">
                            <CheckCheckIcon className="h-4 w-4" />
                            <span className="text-sm">Verified</span>
                          </div>
                        )}

                        {owner.response_time && (
                          <div className="flex items-center gap-1">
                            <ClockIcon className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">{owner.response_time}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-1 text-muted-foreground mb-4">
                        <MapPinIcon className="h-4 w-4" />
                        <span className="text-sm">{owner.address || `${listing.city}, ${listing.country}`}</span>
                      </div>

                      <Button
                        className="w-full"
                        onClick={handleContactOwner}
                      >
                        <MessageCircleIcon className="h-4 w-4 mr-2" />
                        Contact Host
                      </Button>
                    </div>
                  ) : (
                    <p className="text-muted-foreground">Owner information not available</p>
                  )}
                </CardContent>
              </Card>

              {/* Calendar and Booking */}
              <Card>
                <CardHeader>
                  <CardTitle>Select Dates</CardTitle>
                </CardHeader>
                <CardContent>
                  <Calendar
                    mode="range"
                    selected={dateRange}
                    onSelect={setDateRange}
                    className="w-full"
                    disabled={(date) =>
                      unavailableDates.some(unavailableDate =>
                        isEqual(date, unavailableDate) ||
                        isBefore(date, new Date()) // Disable past dates
                      )
                    }
                    modifiers={{
                      unavailable: unavailableDates
                    }}
                    modifiersClassNames={{
                      unavailable: "bg-red-200 text-red-800 opacity-50 cursor-not-allowed"
                    }}
                  />

                  {dateRange?.from && dateRange?.to && (
                    <div className="mt-4 p-4 bg-muted rounded-lg">
                      <div className="flex justify-between">
                        <span>From:</span>
                        <span>{format(dateRange.from, 'MMM d, yyyy')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>To:</span>
                        <span>{format(dateRange.to, 'MMM d, yyyy')}</span>
                      </div>
                      <div className="flex justify-between font-semibold mt-2 pt-2 border-t border-border">
                        <span>Total Days:</span>
                        <span>
                          {Math.ceil(
                            (dateRange.to.getTime() - dateRange.from.getTime()) / (1000 * 60 * 60 * 24)
                          ) + 1}
                        </span>
                      </div>
                    </div>
                  )}

                  <Button
                    className="w-full mt-6"
                    disabled={!dateRange?.from || !dateRange?.to}
                    onClick={handleRent}
                  >
                    Send Request
                  </Button>
                </CardContent>
              </Card>

              {/* Pricing Cards */}
              <Card>
                <CardHeader>
                  <CardTitle>Pricing Options</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 border rounded-lg bg-background">
                      <div className="flex justify-between items-center">
                        <span>1 Day</span>
                        <span>No discount</span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {listing.price_per_day} DA per day
                      </p>
                    </div>

                    <div className="p-4 border rounded-lg bg-background">
                      <div className="flex justify-between items-center">
                        <span>7-30 Days</span>
                        <Badge variant="secondary">10% discount</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {(listing.price_per_day * 0.9).toFixed(0)} DA per day
                      </p>
                    </div>

                    <div className="p-4 border rounded-lg bg-background">
                      <div className="flex justify-between items-center">
                        <span>30+ Days</span>
                        <Badge variant="secondary">20% discount</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {(listing.price_per_day * 0.8).toFixed(0)} DA per day
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />

      {/* Authentication Modal */}
      <LoginRegisterModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onLoginSuccess={handleAuthSuccess}
      />
    </>
  )
}