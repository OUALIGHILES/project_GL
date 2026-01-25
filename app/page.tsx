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
        <section className="relative bg-gradient-to-br from-muted to-background py-16 md:py-24 lg:py-32 overflow-hidden">
          {/* Decorative Elements */}
          <div className="absolute top-10 left-10 w-32 h-32 rounded-full bg-primary/10 blur-xl animate-pulse"></div>
          <div className="absolute bottom-10 right-10 w-40 h-40 rounded-full bg-secondary/10 blur-xl animate-pulse animation-delay-1000"></div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="flex flex-col items-center text-center">
              <div className="mb-8 animate-fade-in-up">
                <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-foreground mb-4 leading-tight tracking-tight">
                  Rent <span className="inline-block relative">
                    <span className="relative z-10 text-primary font-extrabold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">something</span>
                    <span className="absolute -bottom-1 left-0 w-full h-1 bg-gradient-to-r from-primary to-secondary opacity-30 transform -skew-x-12"></span>
                  </span>
                </h1>
                <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-foreground leading-tight tracking-tight">
                  and <span className="inline-block relative">
                    <span className="relative z-10 text-primary font-extrabold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">save your money</span>
                    <span className="absolute -bottom-1 left-0 w-full h-1 bg-gradient-to-r from-primary to-secondary opacity-30 transform -skew-x-12"></span>
                  </span>
                </h2>
              </div>

              {/* Subtitle */}
              <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto animate-fade-in-up animation-delay-200">
                Discover affordable rentals in your community and make extra income by sharing your items
              </p>

              {/* Search Bar */}
              <form onSubmit={handleSearch} className="w-full max-w-2xl animate-fade-in-up animation-delay-300">
                <div className="relative group">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-primary" size={24} />
                  <Input
                    type="text"
                    placeholder="Search for an item to rent..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-14 pr-32 py-4 bg-white border border-border rounded-xl w-full shadow-lg focus:shadow-xl transition-all duration-300 text-lg group-hover:shadow-xl"
                  />
                  <Button type="submit" className="absolute right-2 top-1/2 transform -translate-y-1/2 h-10 px-6 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white rounded-lg transition-all duration-300 shadow-md hover:shadow-lg">
                    Search
                  </Button>
                </div>
              </form>

              {/* Stats */}
              <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6 w-full max-w-2xl animate-fade-in-up animation-delay-500">
                <div className="bg-card p-5 rounded-xl border border-border shadow-sm hover:shadow-md transition-shadow duration-300">
                  <div className="text-2xl font-bold text-primary">10k+</div>
                  <div className="text-sm text-muted-foreground">Items Available</div>
                </div>
                <div className="bg-card p-5 rounded-xl border border-border shadow-sm hover:shadow-md transition-shadow duration-300">
                  <div className="text-2xl font-bold text-primary">5k+</div>
                  <div className="text-sm text-muted-foreground">Happy Renters</div>
                </div>
                <div className="bg-card p-5 rounded-xl border border-border shadow-sm hover:shadow-md transition-shadow duration-300">
                  <div className="text-2xl font-bold text-primary">24/7</div>
                  <div className="text-sm text-muted-foreground">Support</div>
                </div>
              </div>

              {/* Call to Action */}
              <div className="mt-10 flex flex-col sm:flex-row gap-4 animate-fade-in-up animation-delay-700">
                <Link href="/auth/signup">
                  <Button size="lg" className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white px-8 py-6 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
                    Start Renting Now
                  </Button>
                </Link>
                <Link href="/search">
                  <Button size="lg" variant="outline" className="border-primary text-primary hover:bg-primary/5 px-8 py-6 text-lg rounded-xl shadow-md hover:shadow-lg transition-all duration-300">
                    Browse Items
                  </Button>
                </Link>
              </div>
            </div>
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
