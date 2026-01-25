'use client';

import React, { createContext, useContext, useMemo } from 'react';
import { SWRConfig } from 'swr';

// Create a context to access SWR config options
const SWRContext = createContext<any>(null);

export const useSWRConfig = () => {
  const context = useContext(SWRContext);
  if (!context) {
    throw new Error('useSWRConfig must be used within SWRProvider');
  }
  return context;
};

// Custom SWR provider with localStorage persistence
export default function SWRProvider({ children }: { children: React.ReactNode }) {
  const swrConfig = useMemo(() => ({
    // Persist session data in localStorage
    provider: (cache: any) => {
      // Restore session from localStorage on initialization
      try {
        const sessionData = localStorage.getItem('session-cache');
        if (sessionData) {
          const parsed = JSON.parse(sessionData);
          // Set the session data in SWR cache
          cache.set('/api/auth/session', parsed);
        }
      } catch (e) {
        console.warn('Could not restore session from localStorage:', e);
      }

      // Override the set method to also store in localStorage
      const originalSet = cache.set.bind(cache);
      cache.set = (key: string, value: any) => {
        // Only cache session data
        if (key === '/api/auth/session') {
          try {
            localStorage.setItem('session-cache', JSON.stringify(value));
          } catch (e) {
            console.warn('Could not save session to localStorage:', e);
          }
        }
        return originalSet(key, value);
      };

      // Override the delete method to also remove from localStorage
      const originalDelete = cache.delete.bind(cache);
      cache.delete = (key: string) => {
        if (key === '/api/auth/session') {
          try {
            localStorage.removeItem('session-cache');
          } catch (e) {
            console.warn('Could not remove session from localStorage:', e);
          }
        }
        return originalDelete(key);
      };

      return cache;
    },
    // Reconnect to existing session on page load
    fallback: {},
    // Reduce revalidation on focus to prevent flickering
    revalidateOnFocus: false,
    revalidateOnReconnect: true,
    // Retry failed requests
    errorRetryCount: 3,
    // Slow down retries
    errorRetryInterval: 5000,
  }), []);

  return (
    <SWRContext.Provider value={swrConfig}>
      <SWRConfig value={swrConfig}>
        {children}
      </SWRConfig>
    </SWRContext.Provider>
  );
}