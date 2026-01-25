'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Image from 'next/image'

interface Listing {
  id: string
  title: string
  category: string
  price_per_day: number
  images: string[]
  reviews: { rating: number }[]
}

// Heart Icon Component
const HeartIcon = ({ filled }: { filled: boolean }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className={`h-5 w-5 ${filled ? 'text-red-500 fill-current' : 'text-gray-300 stroke-current'}`}
    viewBox="0 0 24 24"
    fill={filled ? 'currentColor' : 'none'}
    strokeWidth={filled ? undefined : '1.5'}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
    />
  </svg>
);

export default function SearchPage() {
  const searchParams = useSearchParams()
  const [listings, setListings] = useState<Listing[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filters, setFilters] = useState({
    category: '',
    minPrice: '',
    maxPrice: '',
    city: '',
  })
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '')

  useEffect(() => {
    const fetchListings = async () => {
      setIsLoading(true)
      try {
        const params = new URLSearchParams()
        if (searchQuery) params.append('q', searchQuery)
        if (filters.category) params.append('category', filters.category)
        if (filters.minPrice) params.append('minPrice', filters.minPrice)
        if (filters.maxPrice) params.append('maxPrice', filters.maxPrice)
        if (filters.city) params.append('city', filters.city)

        const response = await fetch(`/api/listings?${params.toString()}&limit=20`)
        const data = await response.json()
        setListings(data.listings || [])
      } catch (err) {
        console.log('[v0] Error fetching listings:', err)
      } finally {
        setIsLoading(false)
      }
    }

    fetchListings()
  }, [searchQuery, filters])

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  const getAverageRating = (reviews: { rating: number }[]) => {
    if (!reviews || reviews.length === 0) return 0
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0)
    return (sum / reviews.length).toFixed(1)
  }

  const categories = ['Camera', 'Projector', 'Tools', 'Electronics', 'Sports', 'Other']

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold text-blue-600">
            DZ Rentit
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="outline">Back to Home</Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="space-y-6">
            <div>
              <h3 className="font-semibold text-gray-800 mb-3">Search</h3>
              <Input
                type="text"
                placeholder="Search items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="rounded-full"
              />
            </div>

            <div>
              <h3 className="font-semibold text-gray-800 mb-3">Category</h3>
              <select
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-2 bg-white text-gray-800"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <h3 className="font-semibold text-gray-800 mb-3">Price Range</h3>
              <div className="space-y-2">
                <Input
                  type="number"
                  placeholder="Min price"
                  value={filters.minPrice}
                  onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                  className="border border-gray-300 rounded-lg p-2"
                />
                <Input
                  type="number"
                  placeholder="Max price"
                  value={filters.maxPrice}
                  onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                  className="border border-gray-300 rounded-lg p-2"
                />
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-gray-800 mb-3">City</h3>
              <Input
                type="text"
                placeholder="City"
                value={filters.city}
                onChange={(e) => handleFilterChange('city', e.target.value)}
                className="border border-gray-300 rounded-lg p-2"
              />
            </div>
          </div>

          {/* Search Results */}
          <div className="lg:col-span-3">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                {searchQuery ? `Search results for "${searchQuery}"` : 'All Items'}
              </h2>
              <p className="text-gray-600">
                Found {(listings && listings.length) || 0} item{(listings && listings.length) !== 1 ? 's' : ''}
              </p>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="bg-white rounded-xl shadow-md overflow-hidden animate-pulse">
                    <div className="w-full h-48 bg-gray-200 rounded-t-xl" />
                    <div className="p-4">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                      <div className="h-4 bg-gray-200 rounded w-1/2 mb-3" />
                      <div className="flex space-x-1">
                        {[...Array(5)].map((_, j) => (
                          <div key={j} className="h-5 w-5 bg-gray-200 rounded-full" />
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (listings && listings.length) > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {listings.map((listing) => (
                  <Link
                    key={listing.id}
                    href={`/listing/${listing.id}`}
                    className="group cursor-pointer"
                  >
                    <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
                      <div className="relative w-full h-48 bg-gray-100">
                        {listing.images && listing.images[0] && (
                          <Image
                            src={listing.images[0] || "/placeholder.svg"}
                            alt={listing.title}
                            fill
                            className="object-cover rounded-t-xl"
                          />
                        )}
                      </div>
                      <div className="p-4">
                        <h3 className="font-semibold text-gray-800 mb-2">{listing.title}</h3>

                        <div className="flex justify-between items-center mb-3">
                          <span className="text-xl font-bold text-blue-600">
                            {listing.price_per_day}DA / day
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex space-x-1">
                            {/* Display 5 heart icons, with some filled based on average rating */}
                            {[...Array(5)].map((_, i) => (
                              <HeartIcon key={i} filled={i < Math.round(getAverageRating(listing.reviews))} />
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-600 text-lg">No items found</p>
                <Link href="/">
                  <Button className="mt-4 bg-blue-600 hover:bg-blue-700">
                    Back to Home
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
