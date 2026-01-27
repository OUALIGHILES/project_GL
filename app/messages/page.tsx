'use client'

import React, { useState, useEffect, useRef } from 'react'
import { useSession } from '@/hooks/use-session'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { Send, ArrowLeft, Phone, Video, MoreVertical } from 'lucide-react'
import Link from 'next/link'

interface User {
  id: string
  full_name: string
  avatar_url?: string
  is_online?: boolean
}

interface Conversation {
  id: string
  created_at: string
  updated_at: string
  participant1_id: string
  participant2_id: string
  last_message_at: string
  last_message_content: string
  is_active: boolean
  other_user: User
}

interface Message {
  id: string
  created_at: string
  conversation_id: string
  sender_id: string
  recipient_id: string
  content: string
  is_read: boolean
  read_at?: string
  sender: User
}

export default function MessagesPage() {
  const { user, isLoading: sessionLoading } = useSession()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [messagesLoading, setMessagesLoading] = useState(false)
  const scrollAreaRef = useRef<HTMLDivElement>(null)

  // Fetch conversations for the logged-in user
  useEffect(() => {
    if (!user) return

    const fetchConversations = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/conversations`)

        if (response.ok) {
          const data = await response.json()
          setConversations(data.conversations || [])
        }
      } catch (error) {
        console.error('Error fetching conversations:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchConversations()
  }, [user])

  // Fetch messages when a conversation is selected
  useEffect(() => {
    if (!activeConversation || !user) return

    const fetchMessages = async () => {
      try {
        setMessagesLoading(true)
        const response = await fetch(`/api/conversations/${activeConversation.id}/messages`)

        if (response.ok) {
          const data = await response.json()
          setMessages(data.messages || [])
        }
      } catch (error) {
        console.error('Error fetching messages:', error)
      } finally {
        setMessagesLoading(false)
      }
    }

    fetchMessages()
  }, [activeConversation, user])

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight
    }
  }, [messages])

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !activeConversation || !user) return

    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          conversation_id: activeConversation.id,
          recipient_id: activeConversation.other_user.id,
          content: newMessage.trim(),
        }),
      })

      if (response.ok) {
        const data = await response.json()
        // Add the new message to the current messages list
        setMessages(prev => [...prev, data.message])
        setNewMessage('')

        // Update the conversation's last message
        setConversations(prev => prev.map(conv =>
          conv.id === activeConversation.id
            ? { ...conv, last_message_content: newMessage.trim(), last_message_at: new Date().toISOString() }
            : conv
        ))
      } else {
        const errorData = await response.json()
        console.error('Error sending message:', errorData.error)
      }
    } catch (error) {
      console.error('Error sending message:', error)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const handleSelectConversation = (conversation: Conversation) => {
    setActiveConversation(conversation)
  }

  const handleBackToConversations = () => {
    setActiveConversation(null)
  }

  if (sessionLoading || loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <p>Loading messages...</p>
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
          <p className="text-gray-600 mb-6">Please log in to access your messages</p>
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col h-[calc(100vh-200px)]">
            {activeConversation ? (
              // Chat view for selected conversation
              <div className="flex flex-col h-full">
                {/* Chat header */}
                <div className="flex items-center justify-between p-4 border-b bg-card rounded-t-lg">
                  <div className="flex items-center">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={handleBackToConversations}
                      className="mr-2"
                    >
                      <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <Avatar className="h-10 w-10 mr-3">
                      {activeConversation.other_user.avatar_url ? (
                        <AvatarImage src={activeConversation.other_user.avatar_url} alt={activeConversation.other_user.full_name} />
                      ) : (
                        <AvatarFallback>
                          {activeConversation.other_user.full_name
                            .split(' ')
                            .map(n => n[0])
                            .join('')
                            .toUpperCase()}
                        </AvatarFallback>
                      )}
                    </Avatar>
                    <div>
                      <h2 className="font-semibold">{activeConversation.other_user.full_name}</h2>
                      <p className="text-xs text-muted-foreground">
                        {activeConversation.other_user.is_online ? 'Online' : 'Offline'}
                      </p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button variant="ghost" size="icon">
                      <Phone className="h-5 w-5" />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <Video className="h-5 w-5" />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <MoreVertical className="h-5 w-5" />
                    </Button>
                  </div>
                </div>

                {/* Messages area */}
                <ScrollArea className="flex-grow p-4 bg-muted/20 rounded-b-lg">
                  <div className="space-y-4" ref={scrollAreaRef}>
                    {messagesLoading ? (
                      <p className="text-center text-muted-foreground">Loading messages...</p>
                    ) : messages.length === 0 ? (
                      <p className="text-center text-muted-foreground">No messages yet. Start the conversation!</p>
                    ) : (
                      messages.map((message) => (
                        <div
                          key={message.id}
                          className={`flex ${message.sender_id === user.id ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                              message.sender_id === user.id
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-card text-foreground border'
                            }`}
                          >
                            <p>{message.content}</p>
                            <p
                              className={`text-xs mt-1 ${
                                message.sender_id === user.id
                                  ? 'text-primary-foreground/70'
                                  : 'text-muted-foreground'
                              }`}
                            >
                              {new Date(message.created_at).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>

                {/* Message input */}
                <div className="p-4 border-t bg-card rounded-b-lg">
                  <div className="flex items-center space-x-2">
                    <Input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Type a message..."
                      className="flex-grow"
                    />
                    <Button onClick={handleSendMessage} disabled={!newMessage.trim()}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              // Conversations list view
              <Card className="h-full">
                <CardHeader>
                  <CardTitle>Your Conversations</CardTitle>
                </CardHeader>
                <CardContent>
                  {conversations.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">No conversations yet</p>
                  ) : (
                    <ScrollArea className="h-[calc(100vh-300px)]">
                      <div className="space-y-2">
                        {conversations.map((conversation) => (
                          <div
                            key={conversation.id}
                            className={`p-4 rounded-lg cursor-pointer hover:bg-accent transition-colors ${
                              activeConversation?.id === conversation.id ? 'bg-accent' : ''
                            }`}
                            onClick={() => handleSelectConversation(conversation)}
                          >
                            <div className="flex items-center">
                              <Avatar className="h-12 w-12 mr-3">
                                {conversation.other_user.avatar_url ? (
                                  <AvatarImage src={conversation.other_user.avatar_url} alt={conversation.other_user.full_name} />
                                ) : (
                                  <AvatarFallback>
                                    {conversation.other_user.full_name
                                      .split(' ')
                                      .map(n => n[0])
                                      .join('')
                                      .toUpperCase()}
                                  </AvatarFallback>
                                )}
                              </Avatar>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <h3 className="font-semibold truncate">
                                    {conversation.other_user.full_name}
                                  </h3>
                                  <span className="text-xs text-muted-foreground">
                                    {conversation.last_message_at
                                      ? new Date(conversation.last_message_at).toLocaleDateString([], {
                                          month: 'short',
                                          day: 'numeric',
                                        })
                                      : ''}
                                  </span>
                                </div>
                                <p className="text-sm text-muted-foreground truncate">
                                  {conversation.last_message_content}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}