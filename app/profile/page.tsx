'use client'

import { useSession } from '@/hooks/use-session'
import { useRouter } from 'next/navigation'
import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { uploadProfilePicture } from '@/lib/profile-picture'

export default function ProfilePage() {
  const { user: sessionUser, isLoading: sessionLoading } = useSession()
  const router = useRouter()
  const [profileData, setProfileData] = useState({
    full_name: '',
    email: '',
    phone: '',
    address: '',
    bio: '',
    avatar_url: '',
  })
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const fetchProfile = async () => {
      // Wait for session to be fully loaded
      if (!sessionLoading && sessionUser?.id) {
        // Validate UUID format before making API call
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(sessionUser.id)) {
          setMessage('Invalid user ID format');
          console.error('Invalid user ID format:', sessionUser.id);
          setIsLoading(false);
          return;
        }

        try {
          const response = await fetch(`/api/users/${sessionUser.id}`)
          if (response.ok) {
            const data = await response.json()
            setProfileData({
              full_name: data.user.full_name || '',
              email: data.user.email || '',
              phone: data.user.phone || '',
              address: data.user.address || '',
              bio: data.user.bio || '',
              avatar_url: data.user.avatar_url || '',
            })
          } else {
            let errorData;
            try {
              errorData = await response.json();
              setMessage(errorData.error || 'Failed to load profile data')
            } catch (jsonError) {
              // Handle case where response is not valid JSON
              setMessage('Failed to load profile data')
              console.error('Error parsing response JSON:', jsonError);
            }
            console.error('Error response:', errorData || 'Response not in JSON format');
          }
        } catch (error) {
          setMessage('Error loading profile data')
          console.error('Error fetching profile:', error)
        } finally {
          setIsLoading(false)
        }
      } else if (!sessionLoading) {
        // Session is loaded but user is not authenticated
        setIsLoading(false)
      }
      // If session is still loading, we don't do anything yet
    }

    fetchProfile()
  }, [sessionUser, sessionLoading])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setProfileData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSave = async () => {
    // Check if session is still loading or user is not authenticated
    if (sessionLoading || !sessionUser?.id) {
      setMessage('User not authenticated or still loading');
      return;
    }

    // Validate UUID format before making API call
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(sessionUser.id)) {
      setMessage('Invalid user ID format');
      console.error('Invalid user ID format:', sessionUser.id);
      return;
    }

    setIsSaving(true)
    setMessage('')

    try {
      const response = await fetch(`/api/users/${sessionUser.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(profileData),
      })

      if (response.ok) {
        setMessage('Profile updated successfully!')
        setIsEditing(false)
      } else {
        let data;
        try {
          data = await response.json()
          setMessage(data.error || 'Failed to update profile')
        } catch (jsonError) {
          // Handle case where response is not valid JSON
          setMessage('Failed to update profile')
          console.error('Error parsing response JSON:', jsonError);
        }
      }
    } catch (error) {
      setMessage('An error occurred while updating profile')
    } finally {
      setIsSaving(false)
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!sessionUser?.id) {
      setMessage('User not authenticated');
      return;
    }

    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setMessage('');

    try {
      const imageUrl = await uploadProfilePicture(file, sessionUser.id);

      if (imageUrl) {
        // Update the profile data with the new avatar URL
        setProfileData(prev => ({
          ...prev,
          avatar_url: imageUrl
        }));

        setMessage('Profile picture uploaded successfully!');
      } else {
        setMessage('Failed to upload profile picture');
      }
    } catch (error: any) {
      console.error('Error uploading profile picture:', error);
      setMessage(error.message || 'An error occurred while uploading the profile picture');
    } finally {
      setIsUploading(false);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  if (sessionLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading profile...</p>
      </div>
    )
  }

  if (!sessionUser) {
    router.push('/auth/login')
    return null
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-background pt-16"> {/* Added padding-top to account for fixed navbar */}
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Profile</h1>
            <p className="text-muted-foreground">Manage your account information</p>
          </div>

        {message && (
          <div className={`mb-6 p-4 rounded-lg ${
            message.includes('successfully')
              ? 'bg-green-100 text-green-800 border border-green-200'
              : 'bg-red-100 text-red-800 border border-red-200'
          }`}>
            {message}
          </div>
        )}

        <Card className="border border-border">
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Profile Picture Section */}
            <div className="flex flex-col items-center space-y-4">
              <Avatar className="h-24 w-24">
                {profileData.avatar_url ? (
                  <AvatarImage src={profileData.avatar_url} alt={profileData.full_name} />
                ) : (
                  <AvatarFallback>
                    {profileData.full_name
                      .split(' ')
                      .map(n => n[0])
                      .join('')
                      .toUpperCase()}
                  </AvatarFallback>
                )}
              </Avatar>

              <div className="flex flex-col items-center">
                <Button
                  type="button"
                  variant="outline"
                  onClick={triggerFileSelect}
                  disabled={!isEditing || isUploading}
                  className="mb-2"
                >
                  {isUploading ? 'Uploading...' : 'Change Photo'}
                </Button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  accept="image/*"
                  className="hidden"
                />
                {isEditing && (
                  <p className="text-sm text-muted-foreground">
                    JPG, PNG, GIF, or WebP (Max 5MB)
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="full_name">Full Name</Label>
                <Input
                  id="full_name"
                  name="full_name"
                  value={profileData.full_name}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={profileData.email}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  name="phone"
                  value={profileData.phone}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  placeholder="+213 XXX XX XX XX"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  name="address"
                  value={profileData.address}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  placeholder="Your address"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <textarea
                id="bio"
                name="bio"
                value={profileData.bio}
                onChange={(e) => handleInputChange(e)}
                disabled={!isEditing}
                rows={4}
                className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="Tell us about yourself..."
              />
            </div>

            <div className="flex justify-end gap-4 pt-4">
              {!isEditing ? (
                <Button
                  onClick={() => setIsEditing(true)}
                  className="bg-primary hover:bg-primary/90"
                >
                  Edit Profile
                </Button>
              ) : (
                <>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsEditing(false)
                      // Reset to original values by fetching them again
                      const resetProfile = async () => {
                        if (!sessionLoading && sessionUser?.id) {
                          // Validate UUID format before making API call
                          const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
                          if (!uuidRegex.test(sessionUser.id)) {
                            setMessage('Invalid user ID format');
                            console.error('Invalid user ID format:', sessionUser.id);
                            return;
                          }

                          try {
                            const response = await fetch(`/api/users/${sessionUser.id}`)
                            if (response.ok) {
                              const data = await response.json()
                              setProfileData({
                                full_name: data.user.full_name || '',
                                email: data.user.email || '',
                                phone: data.user.phone || '',
                                address: data.user.address || '',
                                bio: data.user.bio || '',
                                avatar_url: data.user.avatar_url || '',
                              })
                            } else {
                              let errorData;
                              try {
                                errorData = await response.json();
                                console.error('Error response when resetting profile:', errorData);
                              } catch (jsonError) {
                                // Handle case where response is not valid JSON
                                console.error('Error parsing response JSON when resetting profile:', jsonError);
                              }
                            }
                          } catch (error) {
                            console.error('Error resetting profile:', error)
                          }
                        }
                      }
                      resetProfile()
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="bg-primary hover:bg-primary/90"
                  >
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Account Security Section */}
        <Card className="border border-border mt-8">
          <CardHeader>
            <CardTitle>Account Security</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-4 border-b border-border">
                <div>
                  <h3 className="font-medium text-foreground">Change Password</h3>
                  <p className="text-sm text-muted-foreground">Update your account password</p>
                </div>
                <Button variant="outline">Change Password</Button>
              </div>

              <div className="flex justify-between items-center py-4 border-b border-border">
                <div>
                  <h3 className="font-medium text-foreground">Two-Factor Authentication</h3>
                  <p className="text-sm text-muted-foreground">Add an extra layer of security</p>
                </div>
                <Button variant="outline">Enable</Button>
              </div>

              <div className="flex justify-between items-center py-4">
                <div>
                  <h3 className="font-medium text-foreground">Delete Account</h3>
                  <p className="text-sm text-muted-foreground">Permanently remove your account</p>
                </div>
                <Button variant="destructive">Delete Account</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
    </>
  )
}