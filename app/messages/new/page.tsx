'use client'

import React, { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { useSession } from '@/hooks/use-session'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { Alert, AlertDescription } from '@/components/ui/alert'
import Link from 'next/link'

interface User {
  id: string
  full_name: string
  avatar_url?: string
  email?: string
}

export default function NewMessagePage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { user, isLoading: sessionLoading } = useSession()
  const [recipientId] = useState(searchParams.get('recipient'))
  const [recipient, setRecipient] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [startingConversation, setStartingConversation] = useState(false)
  const [newMessage, setNewMessage] = useState('')

  useEffect(() => {
    if (!recipientId) {
      setError('No recipient specified')
      setLoading(false)
      return
    }

    const fetchRecipient = async () => {
      try {
        const response = await fetch(`/api/users/${recipientId}`)
        if (response.ok) {
          const data = await response.json()
          setRecipient(data.user || data)
        } else {
          setError('Recipient not found')
        }
      } catch (err) {
        setError('Failed to fetch recipient information')
        console.error('Error fetching recipient:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchRecipient()
  }, [recipientId])

  const startConversation = async () => {
    if (!user || !recipientId || !newMessage.trim()) return

    setStartingConversation(true)
    setError(null)

    try {
      // Create conversation and send the initial message in one API call
      console.log('Starting conversation with recipient:', recipientId, 'and message:', newMessage.trim())
      const response = await fetch('/api/messages/start-conversation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          recipient_id: recipientId,
          content: newMessage.trim(),
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        console.error('Start conversation with message failed:', errorData)
        throw new Error(errorData.error || 'Failed to start conversation')
      }

      // Operation succeeded, navigate to messages
      router.push(`/messages`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred while starting the conversation')
      console.error('Error starting conversation:', err)
    } finally {
      setStartingConversation(false)
    }
  }

  if (sessionLoading || loading) {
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

  if (!user) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
          <h1 className="text-2xl font-bold text-red-500 mb-4">Access Denied</h1>
          <p className="text-gray-600 mb-6">Please log in to send a message</p>
          <Link href="/auth/login">
            <Button>Login</Button>
          </Link>
        </div>
        <Footer />
      </>
    )
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card>
            <CardHeader>
              <CardTitle>Start New Conversation</CardTitle>
            </CardHeader>
            <CardContent>
              {error && (
                <Alert variant="destructive" className="mb-4">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {recipient ? (
                <div className="flex items-center mb-6">
                  <Avatar className="h-16 w-16 mr-4">
                    {recipient.avatar_url ? (
                      <AvatarImage src={recipient.avatar_url} alt={recipient.full_name} />
                    ) : (
                      <AvatarFallback>
                        {recipient.full_name
                          .split(' ')
                          .map(n => n[0])
                          .join('')
                          .toUpperCase()}
                      </AvatarFallback>
                    )}
                  </Avatar>
                  <div>
                    <h3 className="text-xl font-semibold">{recipient.full_name}</h3>
                    <p className="text-muted-foreground">{recipient.email}</p>
                  </div>
                </div>
              ) : (
                <p className="text-muted-foreground mb-6">Recipient not found</p>
              )}

              <div className="space-y-4">
                <div>
                  <label htmlFor="initialMessage" className="block text-sm font-medium mb-2">
                    Message
                  </label>
                  <textarea
                    id="initialMessage"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Write your message to the host..."
                    className="w-full p-3 border rounded-lg min-h-[100px]"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <Button
                    onClick={startConversation}
                    disabled={startingConversation || !recipient || !newMessage.trim()}
                    className="flex-1"
                  >
                    {startingConversation ? 'Sending...' : 'Send Message'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => router.back()}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </>
  )
}