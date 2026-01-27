'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSession } from '@/hooks/use-session'
import { useLanguage } from '@/contexts/LanguageContext'
import { Button } from '@/components/ui/button'
import { DZRentitLogo } from '@/components/DZRentitLogo'
import { ModeToggle } from '@/components/ui/mode-toggle'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'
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
  const { t } = useLanguage()

  return (
    <nav className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <DZRentitLogo className="" />

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/" className="text-foreground hover:text-primary text-sm font-medium">
              {t('home')}
            </Link>
            <Link href="/search" className="text-foreground hover:text-primary text-sm font-medium">
              {t('browse')}
            </Link>
            <Link href="#features" className="text-foreground hover:text-primary text-sm font-medium">
              {t('features')}
            </Link>
            <Link href="#about" className="text-foreground hover:text-primary text-sm font-medium">
              {t('aboutUs')}
            </Link>
            {!sessionLoading && user && (
              <Link href="/mylistings" className="text-foreground hover:text-primary text-sm font-medium">
                {t('myListings')}
              </Link>
            )}
            {!sessionLoading && user && (
              <Link href="/messages" className="text-foreground hover:text-primary text-sm font-medium">
                {t('messages')}
              </Link>
            )}
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-2"> {/* Reduced gap to accommodate new button */}
            {/* Language Switcher */}
            <LanguageSwitcher />

            {/* Dark Mode Toggle */}
            <ModeToggle />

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
                    {t('dashboard')}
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
                      {t('dashboard')}
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => router.push('/profile')}>
                      {t('profile')}
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => router.push('/settings')}>
                      {t('settings')}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onSelect={async () => {
                        await fetch('/api/auth/logout', { method: 'POST' })
                        // Force a full page refresh to ensure all cached data is cleared
                        window.location.href = '/'
                      }}
                    >
                      {t('logout')}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <Link href="/auth/login">
                  <Button variant="outline" size="sm">
                    {t('login')}
                  </Button>
                </Link>
                <Link href="/auth/signup">
                  <Button size="sm">
                    {t('signup')}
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