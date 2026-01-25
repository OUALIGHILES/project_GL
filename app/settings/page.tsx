'use client'

import { useSession } from '@/hooks/use-session'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Alert, AlertDescription } from '@/components/ui/alert'

export default function SettingsPage() {
  const { user: sessionUser, isLoading: sessionLoading } = useSession()
  const router = useRouter()
  const [settings, setSettings] = useState({
    email_notifications: true,
    sms_notifications: false,
    marketing_emails: false,
    privacy_level: 'public',
    timezone: 'Africa/Algiers',
    language: 'en',
  })
  const [isSaving, setIsSaving] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [showDeactivateModal, setShowDeactivateModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_new_password: '',
  })
  const [deactivateReason, setDeactivateReason] = useState('')
  const [deleteReason, setDeleteReason] = useState('')

  useEffect(() => {
    const fetchSettings = async () => {
      // Wait for session to be fully loaded
      if (!sessionLoading && sessionUser?.id) {
        try {
          // In a real implementation, this would fetch from an API
          // For now, we'll fetch saved settings from localStorage or use defaults
          const savedSettings = localStorage.getItem(`user_settings_${sessionUser.id}`)
          if (savedSettings) {
            setSettings(JSON.parse(savedSettings))
          }
          setIsLoading(false)
        } catch (error) {
          setMessage('Failed to load settings')
          console.error('Error fetching settings:', error)
        } finally {
          setIsLoading(false)
        }
      } else if (!sessionLoading) {
        // Session is loaded but user is not authenticated
        setIsLoading(false)
      }
      // If session is still loading, we don't do anything yet
    }

    fetchSettings()
  }, [sessionUser, sessionLoading])

  const handleSettingChange = (name: string, value: string | boolean) => {
    setSettings(prev => ({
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

    setIsSaving(true)
    setMessage('')

    try {
      // In a real implementation, this would send to an API
      // For now, we'll save to localStorage
      localStorage.setItem(`user_settings_${sessionUser.id}`, JSON.stringify(settings))

      setMessage('Settings updated successfully!')

      // Clear message after 3 seconds
      setTimeout(() => {
        setMessage('')
      }, 3000)
    } catch (error) {
      setMessage('An error occurred while saving settings')
    } finally {
      setIsSaving(false)
    }
  }

  const handleChangePassword = async () => {
    if (passwordForm.new_password !== passwordForm.confirm_new_password) {
      setMessage('New passwords do not match')
      return
    }

    if (passwordForm.new_password.length < 8) {
      setMessage('Password must be at least 8 characters long')
      return
    }

    try {
      setIsSaving(true)
      setMessage('')

      // In a real implementation, this would send to an API
      // For now, we'll simulate saving
      await new Promise(resolve => setTimeout(resolve, 1000))

      setMessage('Password updated successfully!')
      setShowPasswordModal(false)
      setPasswordForm({
        current_password: '',
        new_password: '',
        confirm_new_password: '',
      })

      // Clear message after 3 seconds
      setTimeout(() => {
        setMessage('')
      }, 3000)
    } catch (error) {
      setMessage('An error occurred while changing password')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeactivateAccount = async () => {
    if (!deactivateReason.trim()) {
      setMessage('Please provide a reason for deactivation')
      return
    }

    try {
      setIsSaving(true)
      setMessage('')

      // In a real implementation, this would send to an API
      // For now, we'll simulate deactivation
      await new Promise(resolve => setTimeout(resolve, 1000))

      setMessage('Account deactivated successfully. Redirecting to login...')
      setShowDeactivateModal(false)
      setDeactivateReason('')

      // Simulate logout and redirect
      setTimeout(() => {
        fetch('/api/auth/logout', { method: 'POST' })
        router.push('/auth/login')
      }, 2000)
    } catch (error) {
      setMessage('An error occurred while deactivating account')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteAccount = async () => {
    if (!deleteReason.trim()) {
      setMessage('Please provide a reason for deletion')
      return
    }

    try {
      setIsSaving(true)
      setMessage('')

      // In a real implementation, this would send to an API
      // For now, we'll simulate account deletion
      await new Promise(resolve => setTimeout(resolve, 1000))

      setMessage('Account deleted successfully. Redirecting to home...')
      setShowDeleteModal(false)
      setDeleteReason('')

      // Simulate logout and redirect
      setTimeout(() => {
        fetch('/api/auth/logout', { method: 'POST' })
        router.push('/')
      }, 2000)
    } catch (error) {
      setMessage('An error occurred while deleting account')
    } finally {
      setIsSaving(false)
    }
  }

  if (sessionLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading settings...</p>
      </div>
    )
  }

  if (!sessionUser) {
    router.push('/auth/login')
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground">Manage your account preferences</p>
        </div>

        {message && (
          <Alert className={`mb-6 ${
            message.includes('successfully') || message.includes('redirecting')
              ? 'bg-green-100 text-green-800 border border-green-200 dark:bg-green-900/30 dark:border-green-800'
              : 'bg-red-100 text-red-800 border border-red-200 dark:bg-red-900/30 dark:border-red-800'
          }`}>
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        )}

        {/* Account Settings */}
        <Card className="border border-border mb-8">
          <CardHeader>
            <CardTitle>Account Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between py-4 border-b border-border pb-6">
                <div className="space-y-0.5">
                  <Label className="text-base font-medium text-foreground">Email Notifications</Label>
                  <p className="text-sm text-muted-foreground">Receive notifications via email</p>
                </div>
                <Switch
                  checked={settings.email_notifications}
                  onCheckedChange={(checked) => handleSettingChange('email_notifications', checked)}
                />
              </div>

              <div className="flex items-center justify-between py-4 border-b border-border pb-6">
                <div className="space-y-0.5">
                  <Label className="text-base font-medium text-foreground">SMS Notifications</Label>
                  <p className="text-sm text-muted-foreground">Receive notifications via SMS</p>
                </div>
                <Switch
                  checked={settings.sms_notifications}
                  onCheckedChange={(checked) => handleSettingChange('sms_notifications', checked)}
                />
              </div>

              <div className="flex items-center justify-between py-4 border-b border-border pb-6">
                <div className="space-y-0.5">
                  <Label className="text-base font-medium text-foreground">Marketing Emails</Label>
                  <p className="text-sm text-muted-foreground">Receive promotional emails</p>
                </div>
                <Switch
                  checked={settings.marketing_emails}
                  onCheckedChange={(checked) => handleSettingChange('marketing_emails', checked)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
              <div className="space-y-2">
                <Label htmlFor="timezone">Timezone</Label>
                <Select value={settings.timezone} onValueChange={(value) => handleSettingChange('timezone', value)}>
                  <SelectTrigger id="timezone">
                    <SelectValue placeholder="Select timezone" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Africa/Algiers">West Africa Time (GMT+1)</SelectItem>
                    <SelectItem value="Europe/Paris">Central European Time (GMT+2)</SelectItem>
                    <SelectItem value="UTC">Coordinated Universal Time (UTC)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="language">Language</Label>
                <Select value={settings.language} onValueChange={(value) => handleSettingChange('language', value)}>
                  <SelectTrigger id="language">
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="fr">French</SelectItem>
                    <SelectItem value="ar">Arabic</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="pt-4">
              <div className="space-y-2">
                <Label>Privacy Level</Label>
                <RadioGroup
                  value={settings.privacy_level}
                  onValueChange={(value) => handleSettingChange('privacy_level', value)}
                  className="flex flex-wrap gap-4"
                >
                  {[
                    { value: 'public', label: 'Public' },
                    { value: 'private', label: 'Private' },
                    { value: 'friends_only', label: 'Friends Only' },
                  ].map((option) => (
                    <div key={option.value} className="flex items-center">
                      <RadioGroupItem
                        value={option.value}
                        id={`privacy-${option.value}`}
                        className="mr-2"
                      />
                      <Label htmlFor={`privacy-${option.value}`} className="text-foreground">
                        {option.label}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
            </div>

            <div className="flex justify-end pt-6">
              <Button
                onClick={handleSave}
                disabled={isSaving}
                className="bg-primary hover:bg-primary/90"
              >
                {isSaving ? 'Saving...' : 'Save Settings'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card className="border border-border mb-8">
          <CardHeader>
            <CardTitle>Security Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-4 border-b border-border">
                <div>
                  <h3 className="font-medium text-foreground">Change Password</h3>
                  <p className="text-sm text-muted-foreground">Update your account password</p>
                </div>
                <Dialog open={showPasswordModal} onOpenChange={setShowPasswordModal}>
                  <DialogTrigger asChild>
                    <Button variant="outline">Change Password</Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Change Password</DialogTitle>
                      <DialogDescription>
                        Enter your current password and new password to update your account.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="current-password">Current Password</Label>
                        <Input
                          id="current-password"
                          type="password"
                          value={passwordForm.current_password}
                          onChange={(e) => setPasswordForm({...passwordForm, current_password: e.target.value})}
                          placeholder="Enter current password"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="new-password">New Password</Label>
                        <Input
                          id="new-password"
                          type="password"
                          value={passwordForm.new_password}
                          onChange={(e) => setPasswordForm({...passwordForm, new_password: e.target.value})}
                          placeholder="Enter new password"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="confirm-new-password">Confirm New Password</Label>
                        <Input
                          id="confirm-new-password"
                          type="password"
                          value={passwordForm.confirm_new_password}
                          onChange={(e) => setPasswordForm({...passwordForm, confirm_new_password: e.target.value})}
                          placeholder="Confirm new password"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setShowPasswordModal(false)
                          setPasswordForm({
                            current_password: '',
                            new_password: '',
                            confirm_new_password: '',
                          })
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleChangePassword}
                        disabled={isSaving}
                      >
                        {isSaving ? 'Updating...' : 'Update Password'}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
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
                  <h3 className="font-medium text-foreground">Login History</h3>
                  <p className="text-sm text-muted-foreground">View recent login activity</p>
                </div>
                <Button variant="outline">View Activity</Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Danger Zone */}
        <Card className="border border-border">
          <CardHeader>
            <CardTitle>Danger Zone</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-4 border-b border-border">
                <div>
                  <h3 className="font-medium text-foreground">Deactivate Account</h3>
                  <p className="text-sm text-muted-foreground">Temporarily disable your account</p>
                </div>
                <Dialog open={showDeactivateModal} onOpenChange={setShowDeactivateModal}>
                  <DialogTrigger asChild>
                    <Button variant="outline">Deactivate</Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Deactivate Account</DialogTitle>
                      <DialogDescription>
                        Are you sure you want to deactivate your account? You can reactivate it later.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="deactivate-reason">Reason for deactivation (optional)</Label>
                        <Input
                          id="deactivate-reason"
                          value={deactivateReason}
                          onChange={(e) => setDeactivateReason(e.target.value)}
                          placeholder="Why are you deactivating your account?"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setShowDeactivateModal(false)
                          setDeactivateReason('')
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={handleDeactivateAccount}
                        disabled={isSaving}
                      >
                        {isSaving ? 'Deactivating...' : 'Deactivate Account'}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="flex justify-between items-center py-4">
                <div>
                  <h3 className="font-medium text-foreground">Delete Account</h3>
                  <p className="text-sm text-muted-foreground">Permanently remove your account and all data</p>
                </div>
                <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
                  <DialogTrigger asChild>
                    <Button variant="destructive">Delete Account</Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Delete Account</DialogTitle>
                      <DialogDescription className="text-red-500">
                        Warning: This action is irreversible. All your data will be permanently deleted.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="delete-reason">Reason for deletion (required)</Label>
                        <Input
                          id="delete-reason"
                          value={deleteReason}
                          onChange={(e) => setDeleteReason(e.target.value)}
                          placeholder="Why are you deleting your account?"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setShowDeleteModal(false)
                          setDeleteReason('')
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={handleDeleteAccount}
                        disabled={isSaving}
                      >
                        {isSaving ? 'Deleting...' : 'Delete Account'}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}