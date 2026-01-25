'use client';

import { useEffect } from 'react';
import { useSession } from '@/hooks/use-session';
import { mutate } from 'swr';

// Component to initialize session on app startup
export default function SessionInitializer() {
  const { user, isLoading } = useSession();

  useEffect(() => {
    // On initial load, if we have a cached session in localStorage but SWR hasn't loaded yet,
    // we might want to trigger a revalidation to ensure the session is still valid
    if (!isLoading && user) {
      // Session is already loaded and valid
      return;
    }

    // If we're still loading, we can potentially pre-validate the session
    // by triggering a revalidation after a short delay to ensure cookies are set
    const timer = setTimeout(() => {
      // Trigger revalidation of session to ensure it's still valid
      mutate('/api/auth/session');
    }, 1000); // Small delay to ensure cookies are properly set

    return () => clearTimeout(timer);
  }, [user, isLoading]);

  return null; // This component doesn't render anything
}