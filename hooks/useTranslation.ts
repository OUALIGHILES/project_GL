// hooks/useTranslation.ts
import { useLanguage } from '@/contexts/LanguageContext';

/**
 * Custom hook to access translation function
 * @returns Translation function that takes a key and returns the translated string
 */
export const useTranslation = () => {
  const { t } = useLanguage();
  return { t };
};