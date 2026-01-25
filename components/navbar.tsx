'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSession } from '@/hooks/use-session'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'

export function Navbar() {
  const router = useRouter()
  const { user, isLoading: sessionLoading } = useSession()

  return (
    <nav className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground">DZ</span>
            </div>
            <span className="text-foreground">Rentit</span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/" className="text-foreground hover:text-primary text-sm font-medium">
              Home
            </Link>
            <Link href="/search" className="text-foreground hover:text-primary text-sm font-medium">
              Browse
            </Link>
            <Link href="#features" className="text-foreground hover:text-primary text-sm font-medium">
              Features
            </Link>
            <Link href="#about" className="text-foreground hover:text-primary text-sm font-medium">
              About Us
            </Link>
            {!sessionLoading && user && (
              <Link href="/mylistings" className="text-foreground hover:text-primary text-sm font-medium">
                My Listings
              </Link>
            )}
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-4">
            {sessionLoading ? (
              // Show skeleton/loading state while session is loading
              <div className="flex items-center gap-2">
                <div className="w-16 h-8 bg-muted rounded-md animate-pulse"></div>
                <div className="w-16 h-8 bg-muted rounded-md animate-pulse"></div>
              </div>
            ) : user ? (
              <>
                <Link href="/dashboard">
                  <Button variant="default" size="sm">
                    Dashboard
                  </Button>
                </Link>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold cursor-pointer hover:opacity-90 transition-opacity"
                    >
                      {user.full_name?.[0] || user.email?.[0] || 'U'}
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem onSelect={() => router.push('/dashboard')}>
                      Dashboard
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => router.push('/profile')}>
                      Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => router.push('/settings')}>
                      Settings
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onSelect={async () => {
                        await fetch('/api/auth/logout', { method: 'POST' })
                        router.push('/')
                      }}
                    >
                      Log out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <Link href="/auth/login">
                  <Button variant="outline" size="sm">
                    Log In
                  </Button>
                </Link>
                <Link href="/auth/signup">
                  <Button size="sm">
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}