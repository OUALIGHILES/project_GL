'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from '@/hooks/use-session'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { Upload, AlertCircle } from 'lucide-react'

export default function CreateListingPage() {
  const router = useRouter()
  const { user, isLoading: sessionLoading } = useSession()
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category_id: '',
    price_per_day: '',
    deposit_amount: '',
    address: '',
    city: '',
    country: '',
  })
  const [images, setImages] = useState<File[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Categories for selection
  const categories = [
    { id: 'electronics', name: 'Electronics' },
    { id: 'furniture', name: 'Furniture' },
    { id: 'vehicles', name: 'Vehicles' },
    { id: 'clothing', name: 'Clothing' },
    { id: 'sports', name: 'Sports Equipment' },
    { id: 'books', name: 'Books' },
    { id: 'other', name: 'Other' },
  ]

  // Redirect to login if user is not authenticated
  useEffect(() => {
    if (!sessionLoading && !user) {
      router.push('/auth/login')
    }
  }, [user, sessionLoading, router])

  if (sessionLoading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <p>Loading...</p>
        </div>
        <Footer />
      </>
    )
  }

  // Show nothing while redirecting
  if (!user && !sessionLoading) {
    return null
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files)
      setImages(filesArray)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      // Validate form data
      if (!formData.title || !formData.description || !formData.category_id || !formData.price_per_day) {
        throw new Error('Please fill in all required fields')
      }

      // Prepare form data (don't include owner_id - it will be set by the API from the authenticated user)
      const listingData = {
        ...formData,
        price_per_day: parseFloat(formData.price_per_day),
        deposit_amount: formData.deposit_amount ? parseFloat(formData.deposit_amount) : 0,
      }

      // Submit to API
      const response = await fetch('/api/listings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(listingData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to create listing')
      }

      const result = await response.json()
      
      // Handle image uploads after listing creation
      if (images.length > 0 && result.listing?.id) {
        const formData = new FormData();

        // Append each image to the form data
        images.forEach((image, index) => {
          formData.append(`image_${index}`, image);
        });

        try {
          // Upload images to the newly created listing
          const imageResponse = await fetch(`/api/listings/${result.listing.id}/images`, {
            method: 'POST',
            body: formData,
          });

          if (!imageResponse.ok) {
            const imageErrorData = await imageResponse.json();
            console.error('Image upload error:', imageErrorData.error);
            // Don't fail the whole process if image upload fails, just log it
          }
        } catch (imageErr) {
          console.error('Error uploading images:', imageErr);
          // Don't fail the whole process if image upload fails, just log it
        }
      }

      // Redirect to the newly created listing or my listings page
      router.push('/mylistings')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background py-8">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card>
            <CardHeader>
              <CardTitle>Create New Listing</CardTitle>
              <CardDescription>Add details about your rental item</CardDescription>
            </CardHeader>
            <CardContent>
              {error && (
                <div className="mb-6 p-3 bg-destructive/10 border border-destructive rounded-lg flex items-center gap-2 text-destructive">
                  <AlertCircle className="h-4 w-4" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Title */}
                <div className="space-y-2">
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="Enter a title for your listing"
                    required
                  />
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Describe your rental item in detail"
                    rows={4}
                    required
                  />
                </div>

                {/* Category */}
                <div className="space-y-2">
                  <Label htmlFor="category_id">Category *</Label>
                  <Select name="category_id" value={formData.category_id} onValueChange={(value) => setFormData(prev => ({ ...prev, category_id: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(category => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Pricing */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="price_per_day">Price per Day (DA) *</Label>
                    <Input
                      id="price_per_day"
                      name="price_per_day"
                      type="number"
                      value={formData.price_per_day}
                      onChange={handleChange}
                      placeholder="0.00"
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="deposit_amount">Deposit Amount (DA)</Label>
                    <Input
                      id="deposit_amount"
                      name="deposit_amount"
                      type="number"
                      value={formData.deposit_amount}
                      onChange={handleChange}
                      placeholder="0.00"
                      min="0"
                      step="0.01"
                    />
                  </div>
                </div>

                {/* Location */}
                <div className="space-y-2">
                  <Label htmlFor="address">Address *</Label>
                  <Input
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Enter the address where the item is located"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="city">City *</Label>
                    <Input
                      id="city"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="City"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="country">Country *</Label>
                    <Input
                      id="country"
                      name="country"
                      value={formData.country}
                      onChange={handleChange}
                      placeholder="Country"
                      required
                    />
                  </div>
                </div>

                {/* Image Upload */}
                <div className="space-y-2">
                  <Label>Images</Label>
                  <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                    <Upload className="mx-auto h-10 w-10 text-muted-foreground" />
                    <p className="mt-2 text-sm text-muted-foreground">
                      Upload images of your rental item
                    </p>
                    <p className="text-xs text-muted-foreground">
                      You can select multiple images
                    </p>
                    <Input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                      id="images-upload"
                    />
                    <Label
                      htmlFor="images-upload"
                      className="mt-4 inline-flex items-center px-4 py-2 bg-primary text-primary-foreground rounded-md cursor-pointer"
                    >
                      Select Images
                    </Label>
                    {images.length > 0 && (
                      <p className="mt-2 text-sm text-muted-foreground">
                        {images.length} image(s) selected
                      </p>
                    )}
                  </div>
                </div>

                {/* Submit Buttons */}
                <div className="flex justify-end gap-4 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.back()}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {loading ? 'Creating...' : 'Create Listing'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </>
  )
}