'use client'

import React from "react"

import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useState, useEffect } from 'react'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { ChevronLeft, ChevronRight, Search } from 'lucide-react'

interface Listing {
  id: string
  title: string
  price_per_day: number
  category_id?: string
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

export default function Home() {
  const [listings, setListings] = useState<Listing[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [carouselIndex, setCarouselIndex] = useState(0)

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const response = await fetch('/api/listings?limit=6')
        const data = await response.json()
        setListings(data?.listings || [])
      } catch (err) {
        setListings([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchListings()
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      window.location.href = `/search?q=${encodeURIComponent(searchQuery)}`
    }
  }

  const nextSlide = () => {
    setCarouselIndex((prev) => (prev + 1) % Math.max(1, listings.length - 2))
  }

  const prevSlide = () => {
    setCarouselIndex((prev) => (prev - 1 + Math.max(1, listings.length - 2)) % Math.max(1, listings.length - 2))
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background">
        {/* Hero Section */}
        <section className="bg-muted py-12 md:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8">
              <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
                Rent <span className="text-primary">something</span>
              </h1>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground">
                and <span className="text-primary">save your money</span>
              </h2>
            </div>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={20} />
                <Input
                  type="text"
                  placeholder="Search for an item to rent..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 pr-4 py-3 bg-white border border-border rounded-lg w-full"
                />
              </div>
            </form>
          </div>
        </section>

        {/* Popular Items Section */}
        <section className="py-12 md:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-2xl font-bold text-foreground mb-8">Popular Items</h3>

          {isLoading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading listings...</p>
            </div>
          ) : listings.length > 0 ? (
            <div className="relative">
              {/* Carousel Controls */}
              <div className="absolute -left-4 -right-4 top-1/2 transform -translate-y-1/2 flex justify-between pointer-events-none z-10">
                <button
                  onClick={prevSlide}
                  className="pointer-events-auto w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  onClick={nextSlide}
                  className="pointer-events-auto w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors"
                >
                  <ChevronRight size={20} />
                </button>
              </div>

              {/* Carousel */}
              <div className="flex gap-6 overflow-hidden">
                {listings.slice(carouselIndex, carouselIndex + 3).map((listing) => (
                  <Link
                    key={listing.id}
                    href={`/listing/${listing.id}`}
                    className="flex-1 min-w-0 group"
                  >
                    <div className="bg-white rounded-lg border border-border hover:border-primary transition-colors overflow-hidden h-full">
                      {/* Image */}
                      <div className="relative w-full h-48 bg-muted overflow-hidden">
                        {listing.listing_images?.length ? (
                          <Image
                            src={listing.listing_images[0].url || "/placeholder.svg"}
                            alt={listing.title}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <span className="text-muted-foreground">No image</span>
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="p-4">
                        <h4 className="font-semibold text-foreground mb-2 line-clamp-2">
                          {listing.title}
                        </h4>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-muted-foreground">
                            {listing.users?.name || 'Unknown'}
                          </span>
                          <span className="text-sm text-yellow-500">★★★★★</span>
                        </div>
                        <div className="text-lg font-bold text-primary">
                          {listing.price_per_day}DA / day
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-lg">No listings available</p>
            </div>
          )}
        </section>

        {/* About Section */}
        <section id="about" className="bg-muted py-12 md:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h3 className="text-2xl font-bold text-foreground mb-8">About DZ-Rentit</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <p className="text-foreground mb-4">
                  DZ-Rentit is the trusted platform in Algeria for renting personal items between community members. Whether you want to earn extra income or rent affordable items, we provide the perfect solution.
                </p>
                <p className="text-foreground">
                  Our mission is to enable sustainable consumption by making rental accessible and trustworthy for everyone.
                </p>
              </div>
              <div className="rounded-lg overflow-hidden h-64 md:h-auto">
                <Image
                  src="/placeholder.svg"
                  alt="About DZ-Rentit"
                  width={400}
                  height={300}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-12 md:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-2xl font-bold text-foreground mb-12">Features</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Security */}
            <div className="text-center">
              <div className="w-16 h-16 rounded-lg bg-primary flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🔒</span>
              </div>
              <h4 className="text-lg font-semibold text-foreground mb-2">Security</h4>
              <p className="text-muted-foreground">Every transaction is protected and secured with our verification system.</p>
            </div>

            {/* Share Items */}
            <div className="text-center">
              <div className="w-16 h-16 rounded-lg bg-primary flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🤝</span>
              </div>
              <h4 className="text-lg font-semibold text-foreground mb-2">Share Your Items</h4>
              <p className="text-muted-foreground">Share your items and earn money while they're sitting unused.</p>
            </div>

            {/* Save Money */}
            <div className="text-center">
              <div className="w-16 h-16 rounded-lg bg-primary flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">💰</span>
              </div>
              <h4 className="text-lg font-semibold text-foreground mb-2">Save Money</h4>
              <p className="text-muted-foreground">Rent instead of buying. Save 70% compared to purchase price.</p>
            </div>

            {/* Local Community */}
            <div className="text-center">
              <div className="w-16 h-16 rounded-lg bg-primary flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🌍</span>
              </div>
              <h4 className="text-lg font-semibold text-foreground mb-2">Local Community</h4>
              <p className="text-muted-foreground">Connect with people in your area and support local sharing economy.</p>
            </div>
          </div>
        </section>

        {/* Reviews Section */}
        <section className="bg-muted py-12 md:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h3 className="text-2xl font-bold text-foreground mb-12 text-center">Reviews from Our Community</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-lg p-6 border border-border">
                  <div className="flex items-center gap-2 mb-3">
                    {[...Array(5)].map((_, j) => (
                      <span key={j} className="text-yellow-500">★</span>
                    ))}
                  </div>
                  <p className="text-foreground mb-4">
                    "Great platform! Found exactly what I needed at a fraction of the cost."
                  </p>
                  <p className="text-sm text-muted-foreground">- Customer {i}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-12 md:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="text-3xl font-bold text-foreground mb-4">Ready to Start?</h3>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands of Algerians who are renting smarter and earning more.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/search">
              <Button size="lg">Browse Items</Button>
            </Link>
            <Link href="/auth/signup">
              <Button variant="outline" size="lg">Start Renting</Button>
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
