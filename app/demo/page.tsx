'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';

export default function LanguageDemoPage() {
  const { language, setLanguage, t } = useLanguage();

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'ar' : 'en');
  };

  return (
    <div className="container mx-auto py-8 px-4 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">{t('welcomeMessage')}</h1>
        <Button onClick={toggleLanguage} variant="outline">
          {language === 'en' ? t('switchToArabic') : t('switchToEnglish')}
        </Button>
      </div>

      <div className="mb-6 p-4 bg-muted rounded-lg">
        <p className="text-lg">
          {t('currentLanguage')}: <strong>{language.toUpperCase()}</strong>
        </p>
        <p className="mt-2">
          {language === 'ar'
            ? 'سيظهر النص العربي هنا عند التبديل إلى اللغة العربية'
            : 'Arabic text will appear here when switched to Arabic language'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-card p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">{t('navigation')}</h2>
          <ul className="space-y-2">
            <li><span className="font-medium">{t('home')}:</span> {t('home')}</li>
            <li><span className="font-medium">{t('browse')}:</span> {t('browse')}</li>
            <li><span className="font-medium">{t('features')}:</span> {t('features')}</li>
            <li><span className="font-medium">{t('aboutUs')}:</span> {t('aboutUs')}</li>
            <li><span className="font-medium">{t('myListings')}:</span> {t('myListings')}</li>
          </ul>
        </div>

        <div className="bg-card p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">{t('actions')}</h2>
          <ul className="space-y-2">
            <li><span className="font-medium">{t('login')}:</span> {t('login')}</li>
            <li><span className="font-medium">{t('signup')}:</span> {t('signup')}</li>
            <li><span className="font-medium">{t('dashboard')}:</span> {t('dashboard')}</li>
            <li><span className="font-medium">{t('profile')}:</span> {t('profile')}</li>
            <li><span className="font-medium">{t('logout')}:</span> {t('logout')}</li>
          </ul>
        </div>
      </div>

      <div className="mt-8 p-6 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
        <h3 className="text-lg font-semibold mb-2">{t('rentSomething')}</h3>
        <p className="mb-3">{t('peerToPeer')}</p>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">{t('searchPlaceholder')}</label>
          <input
            type="text"
            placeholder={t('searchPlaceholder')}
            className="w-full p-2 border rounded"
          />
        </div>

        <div className="flex items-center gap-4 mt-4">
          <span className="font-medium">{t('pricePerDay')}:</span>
          <span>1000 د.ج</span>
        </div>

        <div className="flex gap-4 mt-4">
          <Button className="px-4 py-2">
            {t('viewDetails')}
          </Button>
          <Button variant="secondary" className="px-4 py-2">
            {t('contactOwner')}
          </Button>
          <Button variant="outline" className="px-4 py-2">
            {t('reserveNow')}
          </Button>
        </div>
      </div>

      <div className="mt-8 p-6 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
        <h3 className="text-lg font-semibold mb-2">{t('userAuthentication')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">{t('email')}</label>
            <input
              type="email"
              placeholder={t('email')}
              className="w-full p-2 border rounded"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t('password')}</label>
            <input
              type="password"
              placeholder={t('password')}
              className="w-full p-2 border rounded"
            />
          </div>
        </div>
        <div className="flex items-center mt-4">
          <input
            type="checkbox"
            id="remember"
            className="mr-2"
          />
          <label htmlFor="remember" className="text-sm">{t('rememberMe')}</label>
        </div>
        <div className="mt-4">
          <Button className="w-full">
            {t('signIn')}
          </Button>
        </div>
        <p className="mt-2 text-sm text-center">
          {t('dontHaveAccount')}{' '}
          <a href="#" className="text-primary underline">{t('signUp')}</a>
        </p>
      </div>

      <div className="mt-8 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
        <p className="text-sm italic">
          {t('noteThisDemoPageShowsHowTheTranslationSystemWorksTheLanguageSwitcherInTheHeaderWillAffectAllPagesThatUseTheTranslationContext')}
        </p>
      </div>
    </div>
  );
}