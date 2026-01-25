'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSession } from '@/hooks/use-session'
import { Button } from '@/components/ui/button'

export function Navbar() {
  const router = useRouter()
  const { user } = useSession()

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
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <Link href="/dashboard">
                  <Button variant="default" size="sm">
                    Dashboard
                  </Button>
                </Link>
                <button
                  onClick={() => {
                    fetch('/api/auth/logout', { method: 'POST' })
                    router.push('/')
                  }}
                  className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold"
                >
                  {user.name?.[0] || 'U'}
                </button>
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
