'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

// Define available languages
type Language = 'en' | 'ar';

// Define translation keys
interface Translations {
  [key: string]: string;
}

// English translations
const enTranslations: Translations = {
  home: 'Home',
  browse: 'Browse',
  features: 'Features',
  aboutUs: 'About Us',
  myListings: 'My Listings',
  dashboard: 'Dashboard',
  profile: 'Profile',
  settings: 'Settings',
  logout: 'Log out',
  login: 'Log In',
  signup: 'Sign Up',
  switchToArabic: 'Switch to Arabic',
  switchToEnglish: 'Switch to English',
  welcomeMessage: 'Welcome Message',
  navigation: 'Navigation',
  actions: 'Actions',
  rentSomething: 'Rent Something, Save Your Money',
  peerToPeer: 'Peer-to-peer rental marketplace in Algeria. Rent cameras, projectors, and more from trusted community members.',
  searchPlaceholder: 'Search for items...',
  pricePerDay: 'Price per day',
  addToFavorites: 'Add to favorites',
  removeFromFavorites: 'Remove from favorites',
  viewDetails: 'View Details',
  contactOwner: 'Contact Owner',
  reserveNow: 'Reserve Now',
  editListing: 'Edit Listing',
  deleteListing: 'Delete Listing',
  confirmDelete: 'Are you sure you want to delete this listing?',
  cancel: 'Cancel',
  confirm: 'Confirm',
  firstName: 'First Name',
  lastName: 'Last Name',
  email: 'Email',
  phone: 'Phone',
  address: 'Address',
  saveChanges: 'Save Changes',
  password: 'Password',
  confirmPassword: 'Confirm Password',
  forgotPassword: 'Forgot Password?',
  rememberMe: 'Remember Me',
  dontHaveAccount: 'Don\'t have an account?',
  alreadyHaveAccount: 'Already have an account?',
  signUp: 'Sign Up',
  signIn: 'Sign In',
  resetPassword: 'Reset Password',
  sendResetLink: 'Send Reset Link',
  backToLogin: 'Back to Login',
  updatePassword: 'Update Password',
  newPassword: 'New Password',
  confirmNewPassword: 'Confirm New Password',
  currentPassword: 'Current Password',
  changePassword: 'Change Password',
  editProfile: 'Edit Profile',
  uploadPhoto: 'Upload Photo',
  save: 'Save',
  myReservations: 'My Reservations',
  myRentals: 'My Rentals',
  reservationDate: 'Reservation Date',
  rentalPeriod: 'Rental Period',
  totalAmount: 'Total Amount',
  status: 'Status',
  messages: 'Messages',
  pending: 'Pending',
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
  sendMessage: 'Send Message',
  inbox: 'Inbox',
  sent: 'Sent',
  compose: 'Compose',
  subject: 'Subject',
  message: 'Message',
  send: 'Send',
  replies: 'Replies',
  rating: 'Rating',
  reviews: 'Reviews',
  writeReview: 'Write Review',
  submitReview: 'Submit Review',
  overallExperience: 'Overall Experience',
  accuracy: 'Accuracy',
  communication: 'Communication',
  cleanliness: 'Cleanliness',
  currentLanguage: 'Current language',
  userAuthentication: 'User Authentication',
  noteThisDemoPageShowsHowTheTranslationSystemWorksTheLanguageSwitcherInTheHeaderWillAffectAllPagesThatUseTheTranslationContext: 'Note: This demo page shows how the translation system works. The language switcher in the header will affect all pages that use the translation context.',
  itemsAvailable: 'Items Available',
  happyRenters: 'Happy Renters',
  support: 'Support',
  startRentingNow: 'Start Renting Now',
  day: 'day',
  noImage: 'No image',
  unknown: 'Unknown',
  popularItems: 'Popular Items',
  loadingListings: 'Loading listings...',
  noListingsAvailable: 'No listings available',
  aboutDzRentit: 'About DZ-Rentit',
  aboutDescription1: 'DZ-Rentit is the trusted platform in Algeria for renting personal items between community members. Whether you want to earn extra income or rent affordable items, we provide the perfect solution.',
  aboutDescription2: 'Our mission is to enable sustainable consumption by making rental accessible and trustworthy for everyone.',
  security: 'Security',
  securityDescription: 'Every transaction is protected and secured with our verification system.',
  shareYourItems: 'Share Your Items',
  shareYourItemsDescription: 'Share your items and earn money while they\'re sitting unused.',
  saveMoney: 'Save Money',
  saveMoneyDescription: 'Rent instead of buying. Save 70% compared to purchase price.',
  localCommunity: 'Local Community',
  localCommunityDescription: 'Connect with people in your area and support local sharing economy.',
  reviewsFromOurCommunity: 'Reviews from Our Community',
  reviewText: 'Great platform! Found exactly what I needed at a fraction of the cost.',
  customer: '- Customer',
  readyToStart: 'Ready to Start?',
  joinThousandsOfAlgerians: 'Join thousands of Algerians who are renting smarter and earning more.',
  startRenting: 'Start Renting',
};

// Arabic translations
const arTranslations: Translations = {
  home: 'الرئيسية',
  browse: 'تصفح',
  features: 'المميزات',
  aboutUs: 'من نحن',
  myListings: 'قائمة العروض الخاصة بي',
  dashboard: 'لوحة التحكم',
  profile: 'الملف الشخصي',
  settings: 'الإعدادات',
  logout: 'تسجيل الخروج',
  login: 'تسجيل الدخول',
  signup: 'إنشاء حساب',
  switchToArabic: 'التبديل إلى العربية',
  switchToEnglish: 'التبديل إلى الإنجليزية',
  welcomeMessage: 'رسالة الترحيب',
  navigation: 'التنقل',
  actions: 'الإجراءات',
  rentSomething: 'استأجر شيئًا، ووفّر مالك',
  peerToPeer: 'منصة تأجير من شخص لآخر في الجزائر. استأجر كاميرات وプロジェكتورات وأكثر من أعضاء موثوقين في المجتمع.',
  searchPlaceholder: 'ابحث عن عناصر...',
  pricePerDay: 'السعر في اليوم',
  addToFavorites: 'إضافة إلى المفضلة',
  removeFromFavorites: 'إزالة من المفضلة',
  viewDetails: 'عرض التفاصيل',
  contactOwner: 'اتصل بالمالك',
  reserveNow: 'احجز الآن',
  editListing: 'تعديل القائمة',
  deleteListing: 'حذف القائمة',
  confirmDelete: 'هل أنت متأكد أنك تريد حذف هذه القائمة؟',
  cancel: 'إلغاء',
  confirm: 'تأكيد',
  firstName: 'الاسم الأول',
  lastName: 'الاسم الأخير',
  email: 'البريد الإلكتروني',
  phone: 'الهاتف',
  address: 'العنوان',
  saveChanges: 'حفظ التغييرات',
  password: 'كلمة المرور',
  confirmPassword: 'تأكيد كلمة المرور',
  forgotPassword: 'نسيت كلمة المرور؟',
  rememberMe: 'تذكرني',
  dontHaveAccount: 'لا تملك حساباً؟',
  alreadyHaveAccount: 'لديك حساب بالفعل؟',
  signUp: 'إنشاء حساب',
  signIn: 'تسجيل الدخول',
  resetPassword: 'إعادة تعيين كلمة المرور',
  sendResetLink: 'إرسال رابط إعادة التعيين',
  backToLogin: 'العودة إلى تسجيل الدخول',
  updatePassword: 'تحديث كلمة المرور',
  newPassword: 'كلمة المرور الجديدة',
  confirmNewPassword: 'تأكيد كلمة المرور الجديدة',
  currentPassword: 'كلمة المرور الحالية',
  changePassword: 'تغيير كلمة المرور',
  editProfile: 'تعديل الملف الشخصي',
  uploadPhoto: 'رفع صورة',
  save: 'حفظ',
  myReservations: 'حجوزاتي',
  myRentals: 'إيجاراتي',
  reservationDate: 'تاريخ الحجز',
  rentalPeriod: 'فترة الإيجار',
  totalAmount: 'المبلغ الإجمالي',
  status: 'الحالة',
  messages: 'الرسائل',
  pending: 'معلق',
  confirmed: 'مؤكد',
  completed: 'مكتمل',
  cancelled: 'ملغى',
  sendMessage: 'إرسال رسالة',
  inbox: 'صندوق الوارد',
  sent: 'المرسلة',
  compose: 'إنشاء',
  subject: 'الموضوع',
  message: 'الرسالة',
  send: 'إرسال',
  replies: 'الردود',
  rating: 'التقييم',
  reviews: 'المراجعات',
  writeReview: 'كتابة مراجعة',
  submitReview: 'تقديم المراجعة',
  overallExperience: 'التجربة العامة',
  accuracy: 'الدقة',
  communication: 'التواصل',
  cleanliness: 'النظافة',
  currentLanguage: 'اللغة الحالية',
  userAuthentication: 'مصادقة المستخدم',
  noteThisDemoPageShowsHowTheTranslationSystemWorksTheLanguageSwitcherInTheHeaderWillAffectAllPagesThatUseTheTranslationContext: 'ملاحظة: توضح صفحة العرض هذه كيفية عمل نظام الترجمة. سيؤثر مفتاح تبديل اللغة في الرأس على جميع الصفحات التي تستخدم سياق الترجمة.',
  itemsAvailable: 'العناصر المتوفرة',
  happyRenters: 'مستأجرون سعداء',
  support: 'الدعم',
  startRentingNow: 'ابدأ الاستئجار الآن',
  day: 'يوم',
  noImage: 'لا توجد صورة',
  unknown: 'غير معروف',
  popularItems: 'العناصر الشعبية',
  loadingListings: 'جاري تحميل العناصر...',
  noListingsAvailable: 'لا توجد عناصر متاحة',
  aboutDzRentit: 'حول ديزاد رينت إت',
  aboutDescription1: 'ديزاد رينت إت هي المنصة الموثوقة في الجزائر لتأجير الأغراض الشخصية بين أعضاء المجتمع. سواء كنت ترغب في كسب دخل إضافي أو تأجير عناصر بأسعار معقولة، فإننا نقدم الحل الأمثل.',
  aboutDescription2: 'مهمتنا هي تمكين الاستهلاك المستدام من خلال جعل التأجير متاحًا وموثوقًا للجميع.',
  security: 'الأمان',
  securityDescription: 'يتم حماية كل معاملة وتأمينها من خلال نظام التحقق لدينا.',
  shareYourItems: 'شارك عناصرك',
  shareYourItemsDescription: 'شارك عناصرك واكسب المال أثناء جلوسها غير مستخدمة.',
  saveMoney: 'وفر المال',
  saveMoneyDescription: 'استأجر بدلاً من الشراء. وفر 70٪ مقارنة بسعر الشراء.',
  localCommunity: 'المجتمع المحلي',
  localCommunityDescription: 'تواصل مع الأشخاص في منطقتك وادعم اقتصاد المشاركة المحلي.',
  reviewsFromOurCommunity: 'مراجعات من مجتمعنا',
  reviewText: 'منصة رائعة! وجدت بالضبط ما كنت أحتاجه بجزء بسيط من التكلفة.',
  customer: '- عميل',
  readyToStart: 'هل أنت مستعد للبدء؟',
  joinThousandsOfAlgerians: 'انضم إلى الآلاف من الجزائريين الذين يستأجرون بذكاء وكسبوا أكثر.',
  startRenting: 'ابدأ الاستئجار',
};

// Define context type
interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

// Create context
const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Provider component
export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<Language>(() => {
    // Check for saved language preference in localStorage
    if (typeof window !== 'undefined') {
      const savedLang = localStorage.getItem('language');
      if (savedLang === 'ar' || savedLang === 'en') {
        return savedLang as Language;
      }
    }
    // Default to English
    return 'en';
  });

  // Update document direction based on language
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    
    // Save language preference to localStorage
    localStorage.setItem('language', language);
  }, [language]);

  // Translation function
  const t = (key: string): string => {
    const translations = language === 'ar' ? arTranslations : enTranslations;
    return translations[key] || key;
  };

  const value = {
    language,
    setLanguage,
    t,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

// Custom hook to use the language context
export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};