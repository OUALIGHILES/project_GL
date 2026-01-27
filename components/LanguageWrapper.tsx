'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { ReactNode, useEffect } from 'react';

export default function LanguageWrapper({ children }: { children: ReactNode }) {
  const { language } = useLanguage();

  useEffect(() => {
    // Update the document's language and direction attributes
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  return <>{children}</>;
}