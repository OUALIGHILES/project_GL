'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useSession } from '@/hooks/use-session'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { useRouter } from 'next/navigation'
import { Plus, Edit, Eye, Calendar, MapPin, Star } from 'lucide-react'
import Image from 'next/image'

interface Listing {
  id: string
  title: string
  description: string
  price_per_day: number
  deposit_amount: number
  category_id?: string
  owner_id: string
  created_at: string
  updated_at: string
  users?: {
    id: string
    full_name: string
    email: string
    avatar_url: string | null
  }
  listing_images?: Array<{
    id: string
    url: string
    order: number
  }>
  reservations?: Array<{
    id: string
    status: string
  }>
}

export default function MyListingsPage() {
  const { user, isLoading: sessionLoading } = useSession()
  const router = useRouter()
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!sessionLoading && !user) {
      router.push('/auth/login')
      return
    }

    if (user) {
      fetchListings()
    }
  }, [user, sessionLoading, router])

  const fetchListings = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/listings?userId=${user?.id}`)
      if (!response.ok) {
        throw new Error('Failed to fetch listings')
      }
      const data = await response.json()
      setListings(data.listings || [])
    } catch (err) {
      setError('Failed to load your listings. Please try again later.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteListing = async (id: string) => {
    if (!confirm('Are you sure you want to delete this listing? This action cannot be undone.')) {
      return
    }

    try {
      const response = await fetch(`/api/listings/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setListings(listings.filter(listing => listing.id !== id))
      } else {
        alert('Failed to delete listing. Please try again.')
      }
    } catch (err) {
      console.error('Error deleting listing:', err)
      alert('An error occurred while deleting the listing.')
    }
  }

  if (sessionLoading || loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">My Listings</h1>
            <p className="text-muted-foreground mt-2">Manage your rental items</p>
          </div>
          <Button asChild>
            <Link href="/listing/create">
              <Plus className="mr-2 h-4 w-4" />
              Create New Listing
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, index) => (
            <Card key={index} className="overflow-hidden">
              <Skeleton className="h-48 w-full" />
              <CardContent className="p-4">
                <Skeleton className="h-5 w-3/4 mb-2" />
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-2/3 mb-4" />
                <div className="flex justify-between items-center">
                  <Skeleton className="h-6 w-20" />
                  <Skeleton className="h-8 w-20" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">My Listings</h1>
          <p className="text-muted-foreground mt-2">Manage your rental items</p>
        </div>
        <Button asChild>
          <Link href="/listing/create">
            <Plus className="mr-2 h-4 w-4" />
            Create New Listing
          </Link>
        </Button>
      </div>

      {error && (
        <div className="bg-destructive/10 border border-destructive text-destructive p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      {listings.length === 0 ? (
        <div className="text-center py-16">
          <div className="mx-auto w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-6">
            <Edit className="h-12 w-12 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-semibold text-foreground mb-2">No listings yet</h3>
          <p className="text-muted-foreground mb-6">
            You haven't created any rental listings yet. Start by creating your first item to rent.
          </p>
          <Button asChild>
            <Link href="/listing/create">
              <Plus className="mr-2 h-4 w-4" />
              Create Your First Listing
            </Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map((listing) => (
            <Card key={listing.id} className="overflow-hidden flex flex-col h-full">
              <div className="relative h-48">
                {listing.listing_images && listing.listing_images.length > 0 ? (
                  <Image
                    src={listing.listing_images[0].url}
                    alt={listing.title}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-muted flex items-center justify-center">
                    <span className="text-muted-foreground">No image</span>
                  </div>
                )}
              </div>

              <CardHeader className="pb-3">
                <CardTitle className="line-clamp-1">{listing.title}</CardTitle>
                <div className="flex items-center justify-between">
                  <Badge variant="default">
                    Active
                  </Badge>
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-primary text-primary" />
                    <span className="text-sm">4.8</span>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="flex-grow pb-0">
                <p className="text-muted-foreground text-sm line-clamp-2 mb-4">
                  {listing.description}
                </p>

                <div className="flex items-center text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4 mr-1" />
                  <span>Created {new Date(listing.created_at).toLocaleDateString()}</span>
                </div>
              </CardContent>

              <CardFooter className="flex justify-between pt-4">
                <div className="flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={listing.users?.avatar_url || ""} alt={listing.users?.full_name || "User"} />
                    <AvatarFallback>
                      {listing.users?.full_name?.charAt(0) || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium">{listing.users?.full_name}</span>
                </div>

                <div className="text-right">
                  <p className="text-lg font-bold text-primary">
                    {listing.price_per_day}DA <span className="text-sm font-normal">/ day</span>
                  </p>
                </div>
              </CardFooter>

              <CardFooter className="justify-end p-4 border-t border-border gap-2">
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/listing/${listing.id}`}>
                    <Eye className="h-4 w-4 mr-2" />
                    View
                  </Link>
                </Button>
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/listing/edit/${listing.id}`}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </Link>
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDeleteListing(listing.id)}
                >
                  Delete
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}