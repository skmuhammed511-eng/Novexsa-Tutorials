export type LanguageCode = 'en' | 'bn' | 'hi';

export interface CountryOption {
  code: string;
  name: string;
  flag: string;
}

export const COUNTRIES: CountryOption[] = [
  { code: 'IN', name: 'India', flag: '🇮🇳' },
  { code: 'BD', name: 'Bangladesh', flag: '🇧🇩' },
  { code: 'US', name: 'United States', flag: '🇺🇸' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺' },
  { code: 'AE', name: 'United Arab Emirates', flag: '🇦🇪' },
  { code: 'SA', name: 'Saudi Arabia', flag: '🇸🇦' },
  { code: 'SG', name: 'Singapore', flag: '🇸🇬' },
  { code: 'MY', name: 'Malaysia', flag: '🇲🇾' },
  { code: 'NP', name: 'Nepal', flag: '🇳🇵' },
  { code: 'PK', name: 'Pakistan', flag: '🇵🇰' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪' },
  { code: 'FR', name: 'France', flag: '🇫🇷' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵' },
];

export const LANGUAGE_OPTIONS: { code: LanguageCode; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'bn', label: 'বাংলা' },
  { code: 'hi', label: 'हिन्दी' },
];

export interface CreditPack {
  id: string;
  priceInr: number;
  credits: number;
}

export const CREDIT_PACKS: CreditPack[] = [
  { id: 'c5', priceInr: 5, credits: 50 },
  { id: 'c10', priceInr: 10, credits: 100 },
  { id: 'c20', priceInr: 20, credits: 200 },
  { id: 'c30', priceInr: 30, credits: 300 },
  { id: 'c50', priceInr: 50, credits: 500 },
  { id: 'c100', priceInr: 100, credits: 1000 },
];

export const CREDITS_PER_RUPEE = 10;

export interface UltraPlan {
  id: string;
  months: number;
  labelKey: 'm1' | 'm1_5' | 'm2' | 'm3' | 'm6' | 'y1' | 'y2' | 'y3';
  originalPrice: number;
  price: number;
  popular?: boolean;
}

export const ULTRA_PLANS: UltraPlan[] = [
  { id: 'u1', months: 1, labelKey: 'm1', originalPrice: 35, price: 25 },
  { id: 'u1_5', months: 1.5, labelKey: 'm1_5', originalPrice: 50, price: 37 },
  { id: 'u2', months: 2, labelKey: 'm2', originalPrice: 70, price: 48 },
  { id: 'u3', months: 3, labelKey: 'm3', originalPrice: 105, price: 70, popular: true },
  { id: 'u6', months: 6, labelKey: 'm6', originalPrice: 210, price: 135 },
  { id: 'u12', months: 12, labelKey: 'y1', originalPrice: 420, price: 250 },
  { id: 'u24', months: 24, labelKey: 'y2', originalPrice: 840, price: 480 },
  { id: 'u36', months: 36, labelKey: 'y3', originalPrice: 1260, price: 690 },
];

export function calculateCustomUltraPrice(months: number): { original: number; discounted: number; savePct: number } {
  const clamped = Math.max(1, Math.min(36, Math.round(months)));
  const original = clamped * 35;

  // Interpolate smoothly along the exact defined pricing curve
  const anchors: [number, number][] = [
    [1, 25],
    [2, 48],
    [3, 70],
    [6, 135],
    [12, 250],
    [24, 480],
    [36, 690],
  ];

  let discounted = original;
  for (let i = 0; i < anchors.length; i++) {
    if (clamped === anchors[i][0]) {
      discounted = anchors[i][1];
      break;
    }
    if (i < anchors.length - 1 && clamped > anchors[i][0] && clamped < anchors[i + 1][0]) {
      const [m1, p1] = anchors[i];
      const [m2, p2] = anchors[i + 1];
      const ratio = (clamped - m1) / (m2 - m1);
      discounted = Math.round(p1 + (p2 - p1) * ratio);
      break;
    }
  }

  const savePct = Math.round(((original - discounted) / original) * 100);
  return { original, discounted, savePct };
}

function splitGraphemes(text: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    return Array.from(segmenter.segment(text), (part) => part.segment);
  }
  return Array.from(text);
}

/**
 * Generates strictly 1 or 2 characters for the live Auto-Logo avatar.
 * Never returns 3 characters.
 */
export function getAutoLogoInitials(name: string): string {
  const cleaned = name.trim();
  if (!cleaned) return 'N';
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 1) {
    const chars = splitGraphemes(words[0]).slice(0, 2);
    return chars.join('').toUpperCase() || 'N';
  }
  const first = splitGraphemes(words[0])[0] ?? '';
  const second = splitGraphemes(words[1])[0] ?? '';
  const combined = `${first}${second}`.toUpperCase();
  return combined || 'N';
}

const LOGO_GRADIENTS = [
  'linear-gradient(135deg, #4F46E5 0%, #6366F1 100%)',
  'linear-gradient(135deg, #2563EB 0%, #4F46E5 100%)',
  'linear-gradient(135deg, #0EA5E9 0%, #4F46E5 100%)',
  'linear-gradient(135deg, #10B981 0%, #0D9488 100%)',
  'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
  'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
];

export function getLogoGradient(seed: string): string {
  const cleaned = seed.trim();
  if (!cleaned) return LOGO_GRADIENTS[0];
  let sum = 0;
  for (let i = 0; i < cleaned.length; i++) {
    sum += cleaned.charCodeAt(i);
  }
  return LOGO_GRADIENTS[sum % LOGO_GRADIENTS.length];
}

export function isValidHandle(handle: string): boolean {
  if (!handle || /\s/.test(handle)) return false;
  const hasUpper = /[A-Z]/.test(handle);
  const hasLower = /[a-z]/.test(handle);
  return hasUpper && hasLower;
}

export function formatNumber(value: number): string {
  return value.toLocaleString('en-IN');
}

export const TRANSLATIONS = {
  en: {
    brandTitle: 'Novexsa Tutorials',
    onboardingSubtitle: 'Create your tutorial profile to continue',
    fullNameLabel: 'Full Name',
    fullNamePlaceholder: 'Enter your full name',
    handleLabel: 'Handle',
    handlePlaceholder: 'YourName',
    handleHint: 'No spaces. Use both uppercase and lowercase letters.',
    countryLabel: 'Country',
    selectCountry: 'Select country',
    pinLabel: 'Secret PIN',
    pinPlaceholder: 'Tap to set a 4 to 6 digit PIN',
    pinApplied: 'PIN set',
    generateBtn: 'Generate',
    signInNovexsaBar: 'Sign in with Novexsa Mail',
    valNameRequired: 'Please enter your full name.',
    valHandleInvalid: 'Handle needs uppercase and lowercase letters with no spaces.',
    valCountryRequired: 'Please select your country.',
    valPinRequired: 'Please set a 4 to 6 digit Secret PIN.',
    pinModalTitle: 'Set Secret PIN',
    pinModalWarning: 'Important: Your Secret PIN and Country are locked after setup and cannot be changed later.',
    pinModalPlaceholder: 'Enter 4 to 6 digits',
    pinModalError: 'Enter between 4 and 6 digits.',
    applyBtn: 'Apply',
    cancelBtn: 'Cancel',
    novexsaModalTitle: 'Sign in with Novexsa Mail',
    novexsaIdLabel: 'ID',
    novexsaIdPlaceholder: 'name@novexa.mail',
    novexsaPasswordLabel: 'Password',
    novexsaPasswordPlaceholder: 'Enter password',
    novexsaStpLabel: 'STP Code',
    novexsaStpPlaceholder: 'Enter STP code',
    novexsaStpBypassed: 'STP Code is not required for this account.',
    novexsaSignInBtn: 'Sign In',
    novexsaReadyNotice: 'Authentication service is not connected yet. This form is ready for Firebase Auth.',
    novexsaValFields: 'Please enter your ID and password.',
    novexsaValStp: 'Please enter your STP Code.',
    step2Title: 'Choose Your Access',
    step2Subtitle: 'Review options below. You can also continue directly to the app.',
    freeCardTitle: 'Free',
    freeCardDesc: 'Watch Ads for starter Credits',
    paidCardTitle: 'Paid',
    paidCardDesc: '₹30 or ₹50 Starter Credits',
    ultraCardTitle: 'Ultra Pro Unlimited',
    ultraCardDesc: 'Starting from 1 Month ₹25',
    lifetimeCardTitle: 'Lifetime Unlimited',
    lifetimeCardDesc: 'One-time access with no renewal',
    lifetimeBadge: 'One-time',
    continueToApp: 'Continue to App',
    backBtn: 'Back',
    selectBtn: 'Select',
    buyBtn: 'Buy',
    buyLifetimeBtn: 'Buy Lifetime',
    watchAdsBtn: 'Watch Ads',
    comingSoonTitle: 'Coming Soon',
    comingSoonBody: 'Payments and Ads are not active yet.',
    okBtn: 'Got It',
    creditsLabel: 'Credits',
    navHome: 'Home',
    navCategories: 'Categories',
    navShorts: 'Shorts Ads',
    navPackages: 'Packages',
    navYou: 'You',
    homeEmptyTitle: 'No tutorials published yet.',
    homeEmptyBody: 'New step-by-step tutorials will appear here once published.',
    categoriesTitle: 'Categories',
    categoriesSubtitle: 'Browse topics by creative skill',
    catFruit: 'Fruit Animation',
    catVegetable: 'Vegetable Animation',
    catEditing: 'Video Editing',
    catPrompts: 'AI Prompts',
    catEmptyText: 'No tutorials published in this category yet.',
    shortsTitle: 'Shorts Ads',
    shortsBody: 'Short reward videos are being prepared. You will be able to watch them here to earn Credits.',
    shortsStatus: 'Coming Soon',
    packagesTitle: 'Packages',
    switchWatchAds: 'Watch Ads',
    switchPaid: 'Paid',
    watchAdsCardTitle: 'Starter Ad Rewards',
    watchAdsCardBody: 'Earn free Credits by watching short sponsor videos once ads go live.',
    tabPlusPro: 'PLUS PRO',
    tabFastPro: 'FAST PRO',
    tabUltraPro: 'ULTRA PRO',
    plusSubtitle: 'One-time Credit packs that do not expire',
    customCreditTitle: 'Custom Credits',
    customCreditLabel: 'Enter amount (₹)',
    customCreditEstimate: 'Estimated Credits',
    fastSubtitle: 'High allowance plans where Credits reset periodically',
    maxProTitle: 'Max Pro',
    maxProDesc: 'Higher allowance for regular creators. Credits reset periodically.',
    mustProTitle: 'Must Pro',
    mustProDesc: 'Top allowance for daily production. Credits reset periodically.',
    resetNote: 'Credits reset periodically',
    ultraSubtitle: 'Unlimited tutorial access with discounted durations',
    bestValue: 'Popular',
    customDurationTitle: 'Custom Duration',
    monthsLabel: 'Months',
    regularPriceLabel: 'Regular price',
    offerPriceLabel: 'Offer price',
    saveLabel: 'Save',
    m1: '1 Month',
    m1_5: '1.5 Months',
    m2: '2 Months',
    m3: '3 Months',
    m6: '6 Months',
    y1: '1 Year',
    y2: '2 Years',
    y3: '3 Years',
    profileTitle: 'Profile',
    planStarter: 'Starter',
    proBoxBottom: 'PRO',
    editNameBtn: 'Edit Name',
    lockedInfoTitle: 'Locked Details',
    lockedBadge: 'Locked',
    lockedNotice: 'PIN and Country cannot be changed after onboarding.',
    editNameModalTitle: 'Edit Name',
    saveBtn: 'Save',
    giftModalTitle: 'Gift and Promo Code',
    giftPlaceholder: 'Enter gift or promo code',
    redeemBtn: 'Redeem',
    alertsTitle: 'Notifications',
    alertsEmptyTitle: 'No notifications yet',
    alertsEmptyBody: 'Updates about tutorials and rewards will show up here.',
    menuTitle: 'Menu',
    languageLabel: 'Language',
    settingsBtn: 'Settings',
    ownerStudioBtn: 'Owner Studio',
    settingsTitle: 'Settings',
    settingsAlertsPref: 'App Alerts',
    settingsResetTitle: 'Reset Local Profile',
    settingsResetDesc: 'Clear saved profile data on this device and return to onboarding.',
    resetBtn: 'Reset',
    confirmResetBtn: 'Confirm Reset',
    ownerStudioTitle: 'Owner Studio',
    ownerStudioBody: 'Manage and publish tutorials once Novexsa Mail is connected with Firebase Auth.',
    closeBtn: 'Close',
  },
  bn: {
    brandTitle: 'Novexsa Tutorials',
    onboardingSubtitle: 'চালিয়ে যেতে আপনার টিউটোরিয়াল প্রোফাইল তৈরি করুন',
    fullNameLabel: 'পুরো নাম',
    fullNamePlaceholder: 'আপনার পুরো নাম লিখুন',
    handleLabel: 'হ্যান্ডেল',
    handlePlaceholder: 'YourName',
    handleHint: 'কোনো স্পেস নয়। বড় হাতের ও ছোট হাতের দুই অক্ষরই থাকতে হবে।',
    countryLabel: 'দেশ',
    selectCountry: 'দেশ নির্বাচন করুন',
    pinLabel: 'গোপন পিন',
    pinPlaceholder: '৪ থেকে ৬ সংখ্যার পিন সেট করতে ট্যাপ করুন',
    pinApplied: 'পিন সেট হয়েছে',
    generateBtn: 'জেনারেট করুন',
    signInNovexsaBar: 'Novexsa Mail দিয়ে সাইন ইন করুন',
    valNameRequired: 'দয়া করে আপনার পুরো নাম লিখুন।',
    valHandleInvalid: 'হ্যান্ডেলে স্পেস রাখা যাবে না এবং বড় ও ছোট হাতের অক্ষর থাকতে হবে।',
    valCountryRequired: 'দয়া করে আপনার দেশ নির্বাচন করুন।',
    valPinRequired: 'দয়া করে ৪ থেকে ৬ সংখ্যার গোপন পিন সেট করুন।',
    pinModalTitle: 'গোপন পিন সেট করুন',
    pinModalWarning: 'সতর্কতা: সেট করার পর আপনার গোপন পিন এবং দেশ লক হয়ে যাবে এবং পরে পরিবর্তন করা যাবে না।',
    pinModalPlaceholder: '৪ থেকে ৬টি সংখ্যা লিখুন',
    pinModalError: '৪ থেকে ৬ সংখ্যার মধ্যে পিন লিখুন।',
    applyBtn: 'প্রয়োগ করুন',
    cancelBtn: 'বাতিল',
    novexsaModalTitle: 'Novexsa Mail দিয়ে সাইন ইন',
    novexsaIdLabel: 'আইডি',
    novexsaIdPlaceholder: 'name@novexa.mail',
    novexsaPasswordLabel: 'পাসওয়ার্ড',
    novexsaPasswordPlaceholder: 'পাসওয়ার্ড লিখুন',
    novexsaStpLabel: 'STP কোড',
    novexsaStpPlaceholder: 'STP কোড লিখুন',
    novexsaStpBypassed: 'এই অ্যাকাউন্টের জন্য STP কোড প্রয়োজন নেই।',
    novexsaSignInBtn: 'সাইন ইন',
    novexsaReadyNotice: 'অথেনটিকেশন সার্ভিস এখনো যুক্ত হয়নি। এই ফর্মটি Firebase Auth এর জন্য প্রস্তুত।',
    novexsaValFields: 'দয়া করে আইডি এবং পাসওয়ার্ড লিখুন।',
    novexsaValStp: 'দয়া করে STP কোড লিখুন।',
    step2Title: 'আপনার অ্যাক্সেস বেছে নিন',
    step2Subtitle: 'নিচের প্ল্যানগুলো দেখুন অথবা সরাসরি অ্যাপে প্রবেশ করুন।',
    freeCardTitle: 'ফ্রি',
    freeCardDesc: 'স্টার্টার ক্রেডিটের জন্য বিজ্ঞাপন দেখুন',
    paidCardTitle: 'পেইড',
    paidCardDesc: '₹30 বা ₹50 স্টার্টার ক্রেডিট',
    ultraCardTitle: 'Ultra Pro আনলিমিটেড',
    ultraCardDesc: '১ মাস ₹25 থেকে শুরু',
    lifetimeCardTitle: 'লাইফটাইম আনলিমিটেড',
    lifetimeCardDesc: 'একবার পেমেন্টে আজীবন অ্যাক্সেস',
    lifetimeBadge: 'একবার',
    continueToApp: 'অ্যাপে যান',
    backBtn: 'পেছনে',
    selectBtn: 'বেছে নিন',
    buyBtn: 'কিনুন',
    buyLifetimeBtn: 'লাইফটাইম কিনুন',
    watchAdsBtn: 'বিজ্ঞাপন দেখুন',
    comingSoonTitle: 'শীঘ্রই আসছে',
    comingSoonBody: 'পেমেন্ট এবং বিজ্ঞাপন এখনো চালু হয়নি।',
    okBtn: 'ঠিক আছে',
    creditsLabel: 'Credits',
    navHome: 'হোম',
    navCategories: 'ক্যাটাগরি',
    navShorts: 'শর্টস অ্যাডস',
    navPackages: 'প্যাকেজ',
    navYou: 'আপনি',
    homeEmptyTitle: 'এখনো কোনো টিউটোরিয়াল প্রকাশিত হয়নি।',
    homeEmptyBody: 'নতুন টিউটোরিয়াল প্রকাশিত হলে এখানে দেখা যাবে।',
    categoriesTitle: 'ক্যাটাগরি',
    categoriesSubtitle: 'পছন্দের বিষয় অনুযায়ী টিউটোরিয়াল খুঁজুন',
    catFruit: 'ফ্রুট অ্যানিমেশন',
    catVegetable: 'ভেজিটেবল অ্যানিমেশন',
    catEditing: 'ভিডিও এডিটিং',
    catPrompts: 'AI প্রম্পট',
    catEmptyText: 'এই ক্যাটাগরিতে এখনো কোনো টিউটোরিয়াল নেই।',
    shortsTitle: 'শর্টস অ্যাডস',
    shortsBody: 'শর্ট রিওয়ার্ড ভিডিও প্রস্তুত হচ্ছে। চালু হলে এখান থেকে বিজ্ঞাপন দেখে ক্রেডিট অর্জন করতে পারবেন।',
    shortsStatus: 'শীঘ্রই আসছে',
    packagesTitle: 'প্যাকেজ',
    switchWatchAds: 'বিজ্ঞাপন দেখুন',
    switchPaid: 'পেইড',
    watchAdsCardTitle: 'স্টার্টার অ্যাড রিওয়ার্ড',
    watchAdsCardBody: 'বিজ্ঞাপন চালু হলে ছোট ভিডিও দেখে ফ্রি ক্রেডিট সংগ্রহ করা যাবে।',
    tabPlusPro: 'PLUS PRO',
    tabFastPro: 'FAST PRO',
    tabUltraPro: 'ULTRA PRO',
    plusSubtitle: 'এককালীন ক্রেডিট প্যাক যা মেয়াদ শেষ হয় না',
    customCreditTitle: 'কাস্টম ক্রেডিট',
    customCreditLabel: 'টাকার পরিমাণ লিখুন (₹)',
    customCreditEstimate: 'আনুমানিক ক্রেডিট',
    fastSubtitle: 'নির্দিষ্ট সময় পর পর ক্রেডিট রিসেট হওয়া প্ল্যান',
    maxProTitle: 'Max Pro',
    maxProDesc: 'নিয়মিত ক্রিয়েটরদের জন্য বেশি সীমা। ক্রেডিট নিয়মিত রিসেট হয়।',
    mustProTitle: 'Must Pro',
    mustProDesc: 'প্রতিদিনের কাজের জন্য সর্বোচ্চ সীমা। ক্রেডিট নিয়মিত রিসেট হয়।',
    resetNote: 'ক্রেডিট নিয়মিত রিসেট হয়',
    ultraSubtitle: 'ছাড়সহ আনলিমিটেড টিউটোরিয়াল অ্যাক্সেস',
    bestValue: 'জনপ্রিয়',
    customDurationTitle: 'কাস্টম মেয়াদ',
    monthsLabel: 'মাস',
    regularPriceLabel: 'নিয়মিত মূল্য',
    offerPriceLabel: 'অফার মূল্য',
    saveLabel: 'ছাড়',
    m1: '১ মাস',
    m1_5: '১.৫ মাস',
    m2: '২ মাস',
    m3: '৩ মাস',
    m6: '৬ মাস',
    y1: '১ বছর',
    y2: '২ বছর',
    y3: '৩ বছর',
    profileTitle: 'প্রোফাইল',
    planStarter: 'স্টার্টার',
    proBoxBottom: 'PRO',
    editNameBtn: 'নাম পরিবর্তন',
    lockedInfoTitle: 'লক করা তথ্য',
    lockedBadge: 'লকড',
    lockedNotice: 'অনবোর্ডিংয়ের পর পিন এবং দেশ পরিবর্তন করা যায় না।',
    editNameModalTitle: 'নাম পরিবর্তন করুন',
    saveBtn: 'সংরক্ষণ করুন',
    giftModalTitle: 'গিফট ও প্রোমো কোড',
    giftPlaceholder: 'গিফট বা প্রোমো কোড লিখুন',
    redeemBtn: 'রিডিম করুন',
    alertsTitle: 'নোটিফিকেশন',
    alertsEmptyTitle: 'কোনো নোটিফিকেশন নেই',
    alertsEmptyBody: 'নতুন টিউটোরিয়াল ও রিওয়ার্ডের খবর এখানে দেখাবে।',
    menuTitle: 'মেনু',
    languageLabel: 'ভাষা',
    settingsBtn: 'সেটিংস',
    ownerStudioBtn: 'ওনার স্টুডিও',
    settingsTitle: 'সেটিংস',
    settingsAlertsPref: 'অ্যাপ অ্যালার্ট',
    settingsResetTitle: 'লোকাল প্রোফাইল রিসেট',
    settingsResetDesc: 'এই ডিভাইস থেকে সংরক্ষিত তথ্য মুছে প্রথম ধাপে ফিরে যান।',
    resetBtn: 'রিসেট',
    confirmResetBtn: 'নিশ্চিত রিসেট',
    ownerStudioTitle: 'ওনার স্টুডিও',
    ownerStudioBody: 'Novexsa Mail এবং Firebase Auth যুক্ত হলে এখান থেকে টিউটোরিয়াল প্রকাশ করা যাবে।',
    closeBtn: 'বন্ধ করুন',
  },
  hi: {
    brandTitle: 'Novexsa Tutorials',
    onboardingSubtitle: 'आगे बढ़ने के लिए अपनी ट्यूटोरियल प्रोफ़ाइल बनाएं',
    fullNameLabel: 'पूरा नाम',
    fullNamePlaceholder: 'अपना पूरा नाम लिखें',
    handleLabel: 'हैंडल',
    handlePlaceholder: 'YourName',
    handleHint: 'स्पेस नहीं। बड़े और छोटे दोनों अक्षर होना जरूरी है।',
    countryLabel: 'देश',
    selectCountry: 'देश चुनें',
    pinLabel: 'सीक्रेट पिन',
    pinPlaceholder: '4 से 6 अंकों का पिन सेट करने के लिए टैप करें',
    pinApplied: 'पिन सेट है',
    generateBtn: 'जेनरेट करें',
    signInNovexsaBar: 'Novexsa Mail से साइन इन करें',
    valNameRequired: 'कृपया अपना पूरा नाम लिखें।',
    valHandleInvalid: 'हैंडल में स्पेस नहीं होना चाहिए और बड़े व छोटे अक्षर दोनों जरूरी हैं।',
    valCountryRequired: 'कृपया अपना देश चुनें।',
    valPinRequired: 'कृपया 4 से 6 अंकों का सीक्रेट पिन सेट करें।',
    pinModalTitle: 'सीक्रेट पिन सेट करें',
    pinModalWarning: 'चेतावनी: सेट करने के बाद आपका सीक्रेट पिन और देश लॉक हो जाएंगे और बाद में बदले नहीं जा सकते।',
    pinModalPlaceholder: '4 से 6 अंक दर्ज करें',
    pinModalError: '4 से 6 अंकों के बीच पिन दर्ज करें।',
    applyBtn: 'लागू करें',
    cancelBtn: 'रद्द करें',
    novexsaModalTitle: 'Novexsa Mail से साइन इन',
    novexsaIdLabel: 'आईडी',
    novexsaIdPlaceholder: 'name@novexa.mail',
    novexsaPasswordLabel: 'पासवर्ड',
    novexsaPasswordPlaceholder: 'पासवर्ड दर्ज करें',
    novexsaStpLabel: 'STP कोड',
    novexsaStpPlaceholder: 'STP कोड दर्ज करें',
    novexsaStpBypassed: 'इस अकाउंट के लिए STP कोड की जरूरत नहीं है।',
    novexsaSignInBtn: 'साइन इन',
    novexsaReadyNotice: 'ऑथेंटिकेशन सेवा अभी जुड़ी नहीं है। यह फ़ॉर्म Firebase Auth के लिए तैयार है।',
    novexsaValFields: 'कृपया आईडी और पासवर्ड दर्ज करें।',
    novexsaValStp: 'कृपया अपना STP कोड दर्ज करें।',
    step2Title: 'अपनी योजना चुनें',
    step2Subtitle: 'नीचे विकल्प देखें या सीधे ऐप में आगे बढ़ें।',
    freeCardTitle: 'फ़्री',
    freeCardDesc: 'स्टार्टर क्रेडिट्स के लिए विज्ञापन देखें',
    paidCardTitle: 'पेड',
    paidCardDesc: '₹30 या ₹50 स्टार्टर क्रेडिट्स',
    ultraCardTitle: 'Ultra Pro अनलिमिटेड',
    ultraCardDesc: '1 महीने ₹25 से शुरू',
    lifetimeCardTitle: 'लाइफ़टाइम अनलिमिटेड',
    lifetimeCardDesc: 'एक बार भुगतान और हमेशा के लिए एक्सेस',
    lifetimeBadge: 'एक बार',
    continueToApp: 'ऐप में जाएं',
    backBtn: 'वापस',
    selectBtn: 'चुनें',
    buyBtn: 'खरीदें',
    buyLifetimeBtn: 'लाइफ़टाइम खरीदें',
    watchAdsBtn: 'विज्ञापन देखें',
    comingSoonTitle: 'जल्द आ रहा है',
    comingSoonBody: 'पेमेंट और विज्ञापन अभी सक्रिय नहीं हैं।',
    okBtn: 'ठीक है',
    creditsLabel: 'Credits',
    navHome: 'होम',
    navCategories: 'श्रेणियां',
    navShorts: 'शॉर्ट्स ऐड',
    navPackages: 'पैकेज',
    navYou: 'आप',
    homeEmptyTitle: 'अभी कोई ट्यूटोरियल प्रकाशित नहीं हुआ है।',
    homeEmptyBody: 'नए ट्यूटोरियल प्रकाशित होते ही यहां दिखाई देंगे।',
    categoriesTitle: 'श्रेणियां',
    categoriesSubtitle: 'विषय के अनुसार ट्यूटोरियल देखें',
    catFruit: 'फ्रूट एनिमेशन',
    catVegetable: 'वेजिटेबल एनिमेशन',
    catEditing: 'वीडियो एडिटिंग',
    catPrompts: 'AI प्रॉम्प्ट्स',
    catEmptyText: 'इस श्रेणी में अभी कोई ट्यूटोरियल नहीं है।',
    shortsTitle: 'शॉर्ट्स ऐड',
    shortsBody: 'छोटे रिवॉर्ड वीडियो तैयार हो रहे हैं। शुरू होने पर यहां से क्रेडिट्स कमा सकेंगे।',
    shortsStatus: 'जल्द आ रहा है',
    packagesTitle: 'पैकेज',
    switchWatchAds: 'विज्ञापन देखें',
    switchPaid: 'पेड',
    watchAdsCardTitle: 'स्टार्टर ऐड रिवॉर्ड',
    watchAdsCardBody: 'विज्ञापन सक्रिय होने पर छोटे वीडियो देखकर फ्री क्रेडिट्स पाएं।',
    tabPlusPro: 'PLUS PRO',
    tabFastPro: 'FAST PRO',
    tabUltraPro: 'ULTRA PRO',
    plusSubtitle: 'एक बार के क्रेडिट पैक जो समाप्त नहीं होते',
    customCreditTitle: 'कस्टम क्रेडिट्स',
    customCreditLabel: 'राशि दर्ज करें (₹)',
    customCreditEstimate: 'अनुमानित क्रेडिट्स',
    fastSubtitle: 'ऐसे प्लान जिनमें क्रेडिट्स समय-समय पर रीसेट होते हैं',
    maxProTitle: 'Max Pro',
    maxProDesc: 'नियमित क्रिएटर्स के लिए अधिक सीमा। क्रेडिट्स समय-समय पर रीसेट होते हैं।',
    mustProTitle: 'Must Pro',
    mustProDesc: 'रोज़ाना काम के लिए उच्चतम सीमा। क्रेडिट्स समय-समय पर रीसेट होते हैं।',
    resetNote: 'क्रेडिट्स समय-समय पर रीसेट होते हैं',
    ultraSubtitle: 'छूट के साथ अनलिमिटेड ट्यूटोरियल एक्सेस',
    bestValue: 'लोकप्रिय',
    customDurationTitle: 'कस्टम अवधि',
    monthsLabel: 'महीने',
    regularPriceLabel: 'सामान्य कीमत',
    offerPriceLabel: 'ऑफर कीमत',
    saveLabel: 'बचत',
    m1: '1 महीना',
    m1_5: '1.5 महीने',
    m2: '2 महीने',
    m3: '3 महीने',
    m6: '6 महीने',
    y1: '1 साल',
    y2: '2 साल',
    y3: '3 साल',
    profileTitle: 'प्रोफ़ाइल',
    planStarter: 'स्टार्टर',
    proBoxBottom: 'PRO',
    editNameBtn: 'नाम बदलें',
    lockedInfoTitle: 'लॉक की गई जानकारी',
    lockedBadge: 'लॉक्ड',
    lockedNotice: 'ऑनबोर्डिंग के बाद पिन और देश बदले नहीं जा सकते।',
    editNameModalTitle: 'नाम बदलें',
    saveBtn: 'सेव करें',
    giftModalTitle: 'गिफ्ट और प्रोमो कोड',
    giftPlaceholder: 'गिफ्ट या प्रोमो कोड लिखें',
    redeemBtn: 'रिडीम करें',
    alertsTitle: 'सूचनाएं',
    alertsEmptyTitle: 'अभी कोई सूचना नहीं है',
    alertsEmptyBody: 'ट्यूटोरियल और रिवॉर्ड की अपडेट यहां मिलेंगी।',
    menuTitle: 'मेनू',
    languageLabel: 'भाषा',
    settingsBtn: 'सेटिंग्स',
    ownerStudioBtn: 'ओनर स्टूडियो',
    settingsTitle: 'सेटिंग्स',
    settingsAlertsPref: 'ऐप अलर्ट',
    settingsResetTitle: 'लोकल प्रोफ़ाइल रीसेट',
    settingsResetDesc: 'इस डिवाइस से डेटा हटाकर पहले चरण पर लौटें।',
    resetBtn: 'रीसेट',
    confirmResetBtn: 'रीसेट पक्का करें',
    ownerStudioTitle: 'ओनर स्टूडियो',
    ownerStudioBody: 'Novexsa Mail और Firebase Auth जुड़ने के बाद यहां से ट्यूटोरियल प्रकाशित किए जा सकेंगे।',
    closeBtn: 'बंद करें',
  },
} as const;

export type TranslationSet = Record<keyof (typeof TRANSLATIONS)['en'], string>;
