'use client'

import React from "react"

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from '@/hooks/use-session'

interface Listing {
  id: string
  title: string
  images: string[]
}

export default function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const { user } = useSession()
  const [listing, setListing] = useState<Listing | null>(null)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [id, setId] = useState<string | null>(null)

  useEffect(() => {
    params.then(({ id: paramId }) => {
      setId(paramId)
      fetchListing(paramId)
    })
  }, [params])

  const fetchListing = async (listingId: string) => {
    try {
      const response = await fetch(`/api/listings/${listingId}`)
      const data = await response.json()
      setListing(data.listing)
    } catch (err) {
      console.log('[v0] Error fetching listing:', err)
      setError('Failed to load listing')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!user) {
      router.push('/auth/login')
      return
    }

    if (!comment.trim()) {
      setError('Please write a comment')
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          listing_id: id,
          rating,
          comment,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Failed to submit review')
        return
      }

      setSuccess('Review submitted successfully!')
      setRating(5)
      setComment('')

      setTimeout(() => {
        router.push('/dashboard/renter')
      }, 2000)
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  if (!listing) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <h1 className="text-2xl font-bold text-foreground mb-4">Listing not found</h1>
        <Link href="/dashboard/renter">
          <Button className="bg-primary hover:bg-primary/90">Back to Dashboard</Button>
        </Link>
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
          <Link href="/dashboard/renter">
            <Button variant="outline">Back to Dashboard</Button>
          </Link>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-card p-8 rounded-lg border border-border">
          <h1 className="text-3xl font-bold text-foreground mb-2">Leave a Review</h1>
          <p className="text-muted-foreground mb-6">Share your experience with this item</p>

          {error && (
            <div className="mb-4 p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 bg-primary/10 text-primary rounded-lg text-sm">
              {success}
            </div>
          )}

          <div className="bg-muted p-4 rounded-lg mb-6">
            <h3 className="font-semibold text-foreground">{listing.title}</h3>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Rating */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-3">
                Rating
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`text-3xl transition-colors ${
                      star <= rating ? 'text-yellow-500' : 'text-muted-foreground'
                    }`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            {/* Comment */}
            <div>
              <label htmlFor="comment" className="block text-sm font-medium text-foreground mb-2">
                Comment
              </label>
              <textarea
                id="comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience..."
                className="w-full border border-border rounded-lg p-3 bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                rows={5}
                disabled={isSubmitting}
              />
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Review'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
