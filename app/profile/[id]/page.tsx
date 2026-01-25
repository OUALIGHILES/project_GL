'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import StarRating from '@/components/StarRating'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import Link from 'next/link'
import { MapPinIcon, CheckCheckIcon, ClockIcon } from 'lucide-react'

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
  listing: {
    id: string
    title: string
    images: string[]
  }
}

export default function PublicProfilePage() {
  const params = useParams<{ id: string }>()
  const [user, setUser] = useState<User | null>(null)
  const [listings, setListings] = useState<Listing[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        setLoading(true)
        
        // Fetch user info
        const userResponse = await fetch(`/api/users/${params.id}`)
        if (!userResponse.ok) {
          throw new Error('Failed to fetch user')
        }
        const userData = await userResponse.json()
        setUser(userData.user || userData)

        // Fetch user's listings
        const listingsResponse = await fetch(`/api/listings?owner_id=${params.id}`)
        if (listingsResponse.ok) {
          const listingsData = await listingsResponse.json()
          setListings(listingsData.listings || listingsData)
        }

        // Fetch reviews about this user
        const reviewsResponse = await fetch(`/api/reviews/user/${params.id}`)
        if (reviewsResponse.ok) {
          const reviewsData = await reviewsResponse.json()
          setReviews(reviewsData.reviews || reviewsData)
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred')
      } finally {
        setLoading(false)
      }
    }

    if (params.id) {
      fetchUserProfile()
    }
  }, [params.id])

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <p>Loading profile...</p>
        </div>
        <Footer />
      </>
    )
  }

  if (error || !user) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
          <h1 className="text-2xl font-bold text-red-500 mb-4">Error Loading Profile</h1>
          <p className="text-gray-600 mb-6">{error || 'User not found'}</p>
          <Button onClick={() => window.history.back()}>Go Back</Button>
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
          {/* Profile Header */}
          <Card className="mb-8">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                <Avatar className="h-24 w-24">
                  {user.avatar_url ? (
                    <AvatarImage src={user.avatar_url} alt={user.full_name} />
                  ) : (
                    <AvatarFallback>
                      {user.full_name
                        .split(' ')
                        .map(n => n[0])
                        .join('')
                        .toUpperCase()}
                    </AvatarFallback>
                  )}
                </Avatar>
                
                <div className="text-center md:text-left flex-1">
                  <h1 className="text-3xl font-bold text-foreground">{user.full_name}</h1>
                  
                  <div className="flex items-center justify-center md:justify-start gap-1 my-2">
                    <StarRating
                      rating={user.rating || 0}
                      onRatingChange={() => {}}
                      readonly={true}
                      interactive={false}
                      size="md"
                    />
                    <span className="ml-2">
                      {user.rating ? user.rating.toFixed(1) : 'New'} ({user.review_count || 0} reviews)
                    </span>
                  </div>

                  <div className="flex flex-wrap justify-center md:justify-start gap-4 my-4">
                    {user.is_verified && (
                      <div className="flex items-center gap-1 text-green-600">
                        <CheckCheckIcon className="h-4 w-4" />
                        <span className="text-sm">Verified</span>
                      </div>
                    )}

                    {user.response_time && (
                      <div className="flex items-center gap-1">
                        <ClockIcon className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{user.response_time}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-center md:justify-start gap-1 text-muted-foreground mb-4">
                    <MapPinIcon className="h-4 w-4" />
                    <span className="text-sm">{user.address || 'Location not specified'}</span>
                  </div>

                  <p className="text-muted-foreground max-w-2xl">
                    {user.bio || 'No bio provided.'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Listings Section */}
            <Card>
              <CardHeader>
                <CardTitle>Listings ({listings.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {listings.length > 0 ? (
                  <div className="space-y-4">
                    {listings.map((listing) => (
                      <div key={listing.id} className="border rounded-lg p-4">
                        <Link href={`/listing/${listing.id}`} className="font-semibold text-foreground hover:underline">
                          {listing.title}
                        </Link>
                        <p className="text-sm text-muted-foreground mt-1">
                          {listing.description.substring(0, 100)}...
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-primary font-semibold">
                            {listing.price_per_day} DA / day
                          </span>
                          <div className="flex items-center gap-1">
                            <Link href={`/listing/${listing.id}`} className="flex items-center">
                              <StarRating
                                rating={listing.rating || 0}
                                onRatingChange={() => {}}
                                readonly={true}
                                interactive={false}
                                size="sm"
                              />
                              <span>({listing.review_count || 0})</span>
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">No listings yet.</p>
                )}
              </CardContent>
            </Card>

            {/* Reviews Section */}
            <Card>
              <CardHeader>
                <CardTitle>Reviews ({reviews.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {reviews.length > 0 ? (
                  <div className="space-y-6">
                    {reviews.map((review) => (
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
                              <StarRating
                                rating={review.rating}
                                onRatingChange={() => {}}
                                readonly={true}
                                interactive={false}
                                size="sm"
                              />
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">
                              {new Date(review.created_at).toLocaleDateString()}
                            </p>
                            <p className="mt-2">{review.comment}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">No reviews yet.</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}