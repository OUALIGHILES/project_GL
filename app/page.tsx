'use client'

import React from "react"

import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useState, useEffect } from 'react'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { ChevronLeft, ChevronRight, Search, Camera, Projector, Monitor, Headphones, Car, Bike, Star, Shield, Users, DollarSign } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'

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
  const { t } = useLanguage()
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

  // Sample categories for featured items
  const categories = [
    { name: 'Cameras', icon: Camera, count: '2.5k+' },
    { name: 'Projectors', icon: Projector, count: '1.8k+' },
    { name: 'Electronics', icon: Monitor, count: '3.2k+' },
    { name: 'Audio', icon: Headphones, count: '1.5k+' },
    { name: 'Vehicles', icon: Car, count: '800+' },
    { name: 'Sports', icon: Bike, count: '1.2k+' },
  ]

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gradient-to-b from-background to-muted">
        {/* Hero Section */}
        <section className="relative bg-gradient-to-br from-primary/5 via-secondary/5 to-background py-16 md:py-24 lg:py-32 overflow-hidden">
          {/* Animated background elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/10 rounded-full mix-blend-soft-light filter blur-3xl animate-blob"></div>
            <div className="absolute top-1/3 right-1/4 w-72 h-72 bg-secondary/10 rounded-full mix-blend-soft-light filter blur-3xl animate-blob animation-delay-2000"></div>
            <div className="absolute bottom-1/4 left-1/2 w-80 h-80 bg-accent/10 rounded-full mix-blend-soft-light filter blur-3xl animate-blob animation-delay-4000"></div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="flex flex-col items-center text-center">
              {/* Branding */}
              <div className="mb-6 animate-fade-in-up">
                <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium">
                  <Star className="w-4 h-4" />
                  <span>{t('trustedPlatform')}</span>
                </div>
              </div>

              {/* Main heading */}
              <div className="mb-6 animate-fade-in-up">
                <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary leading-tight tracking-tight">
                  {t('rentSomething')}
                </h1>
              </div>

              {/* Subtitle */}
              <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto animate-fade-in-up animation-delay-200">
                {t('peerToPeer')}
              </p>

              {/* Search Bar */}
              <form onSubmit={handleSearch} className="w-full max-w-2xl animate-fade-in-up animation-delay-300">
                <div className="relative group">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-primary" size={24} />
                  <Input
                    type="text"
                    placeholder={t('searchPlaceholder')}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-14 pr-32 py-5 bg-white/80 backdrop-blur-sm border border-border rounded-xl w-full shadow-lg focus:shadow-xl transition-all duration-300 text-lg group-hover:shadow-xl"
                  />
                  <Button type="submit" className="absolute right-2 top-1/2 transform -translate-y-1/2 h-12 px-8 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl">
                    {t('search')}
                  </Button>
                </div>
              </form>

              {/* Stats */}
              <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6 w-full max-w-3xl animate-fade-in-up animation-delay-500">
                <div className="bg-card/80 backdrop-blur-sm p-5 rounded-xl border border-border shadow-sm hover:shadow-md transition-all duration-300 group">
                  <div className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">10k+</div>
                  <div className="text-sm text-muted-foreground mt-1">{t('itemsAvailable')}</div>
                </div>
                <div className="bg-card/80 backdrop-blur-sm p-5 rounded-xl border border-border shadow-sm hover:shadow-md transition-all duration-300 group">
                  <div className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">5k+</div>
                  <div className="text-sm text-muted-foreground mt-1">{t('happyRenters')}</div>
                </div>
                <div className="bg-card/80 backdrop-blur-sm p-5 rounded-xl border border-border shadow-sm hover:shadow-md transition-all duration-300 group">
                  <div className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">24/7</div>
                  <div className="text-sm text-muted-foreground mt-1">{t('support')}</div>
                </div>
              </div>

              {/* Call to Action */}
              <div className="mt-10 flex flex-col sm:flex-row gap-4 animate-fade-in-up animation-delay-700">
                <Link href="/auth/signup">
                  <Button size="lg" className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white px-8 py-6 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 min-w-[200px]">
                    {t('startRentingNow')}
                  </Button>
                </Link>
                <Link href="/search">
                  <Button size="lg" variant="outline" className="border-primary text-primary hover:bg-primary/5 px-8 py-6 text-lg rounded-xl shadow-md hover:shadow-lg transition-all duration-300 min-w-[200px]">
                    {t('browse')}
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Categories */}
        <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">{t('featuredCategories')}</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {t('exploreTopCategories')}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-6">
            {categories.map((category, index) => (
              <Link
                key={index}
                href={`/search?category=${category.name.toLowerCase()}`}
                className="group flex flex-col items-center p-6 bg-card rounded-xl border border-border hover:border-primary transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
              >
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <category.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-1">{category.name}</h3>
                <p className="text-sm text-muted-foreground">{category.count} {t('items')}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* Popular Items Section */}
        <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-foreground">{t('popularItems')}</h2>
            <Link href="/search" className="text-primary hover:underline">
              {t('viewAll')}
            </Link>
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
          ) : listings.length > 0 ? (
            <div className="relative">
              {/* Carousel Controls */}
              <div className="absolute -left-4 -right-4 top-1/2 transform -translate-y-1/2 flex justify-between pointer-events-none z-10">
                <button
                  onClick={prevSlide}
                  className="pointer-events-auto w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors shadow-md"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  onClick={nextSlide}
                  className="pointer-events-auto w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors shadow-md"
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
                    <div className="bg-card rounded-xl border border-border hover:border-primary transition-all duration-300 overflow-hidden h-full shadow-sm hover:shadow-xl">
                      {/* Image */}
                      <div className="relative w-full h-56 bg-muted overflow-hidden">
                        {listing.listing_images?.length ? (
                          <Image
                            src={listing.listing_images[0].url || "/placeholder.svg"}
                            alt={listing.title}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-muted/50">
                            <span className="text-muted-foreground text-lg">{t('noImage')}</span>
                          </div>
                        )}
                        <div className="absolute top-3 right-3 bg-primary text-primary-foreground text-xs font-medium px-2 py-1 rounded-full">
                          {listing.price_per_day}DA/{t('day')}
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-5">
                        <h4 className="font-bold text-lg text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                          {listing.title}
                        </h4>
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                              <span className="text-xs font-medium">
                                {listing.users?.name?.charAt(0)?.toUpperCase() || '?'}
                              </span>
                            </div>
                            <span className="text-sm text-muted-foreground">
                              {listing.users?.name || t('unknown')}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-yellow-500 fill-current" />
                            <span className="text-sm font-medium">4.8</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">
                            {t('available')}
                          </span>
                          <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs">
                            {t('rentNow')}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-lg">{t('noListingsAvailable')}</p>
            </div>
          )}
        </section>

        {/* Features Section */}
        <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-foreground mb-4">{t('whyChooseUs')}</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {t('ourPlatformBenefits')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Feature 1 */}
            <div className="bg-card p-6 rounded-xl border border-border hover:shadow-lg transition-all duration-300 group">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">{t('secureTransactions')}</h3>
              <p className="text-muted-foreground">
                {t('secureTransactionsDescription')}
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-card p-6 rounded-xl border border-border hover:shadow-lg transition-all duration-300 group">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <DollarSign className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">{t('saveMoney')}</h3>
              <p className="text-muted-foreground">
                {t('saveMoneyDescription')}
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-card p-6 rounded-xl border border-border hover:shadow-lg transition-all duration-300 group">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">{t('trustedCommunity')}</h3>
              <p className="text-muted-foreground">
                {t('trustedCommunityDescription')}
              </p>
            </div>

            {/* Feature 4 */}
            <div className="bg-card p-6 rounded-xl border border-border hover:shadow-lg transition-all duration-300 group">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <Star className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">{t('qualityGuaranteed')}</h3>
              <p className="text-muted-foreground">
                {t('qualityGuaranteedDescription')}
              </p>
            </div>
          </div>
        </section>

        {/* Reviews Section */}
        <section className="py-16 bg-muted">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-foreground mb-4">{t('reviewsFromOurCommunity')}</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                {t('hearWhatOurUsersSay')}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-card rounded-xl p-6 border border-border shadow-sm hover:shadow-md transition-all duration-300">
                  <div className="flex items-center gap-1 mb-4">
                    {[...Array(5)].map((_, j) => (
                      <Star key={j} className="w-5 h-5 text-yellow-500 fill-current" />
                    ))}
                  </div>
                  <p className="text-foreground mb-6 italic">
                    "{t('reviewText')}"
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-primary font-medium">U{i}</span>
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{t('customer')} {i}</p>
                      <p className="text-sm text-muted-foreground">{t('verifiedRenter')}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
              {t('readyToStart')}
            </h2>
            <p className="text-lg text-muted-foreground mb-10 max-w-2xl mx-auto">
              {t('joinThousandsOfAlgerians')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/search">
                <Button size="lg" className="px-8 py-6 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 min-w-[200px]">
                  {t('browse')}
                </Button>
              </Link>
              <Link href="/auth/signup">
                <Button variant="outline" size="lg" className="border-primary text-primary hover:bg-primary/5 px-8 py-6 text-lg rounded-xl shadow-md hover:shadow-lg transition-all duration-300 min-w-[200px]">
                  {t('startRenting')}
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
