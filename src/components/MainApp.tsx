import { useState } from 'react';
import {
  Gift,
  Bell,
  Menu,
  Home,
  LayoutGrid,
  PlaySquare,
  Package,
  Film,
  Apple,
  Carrot,
  Scissors,
  Sparkles,
  ArrowLeft,
  PlayCircle,
  Zap,
  Crown,
  Infinity as InfinityIcon,
  Lock,
  Pencil,
  Coins,
  RefreshCw,
  Users,
  Share2,
  Eye,
  ExternalLink,
} from 'lucide-react';
import {
  COUNTRIES,
  CREDIT_PACKS,
  CREDITS_PER_RUPEE,
  ULTRA_PLANS,
  calculateCustomUltraPrice,
  formatNumber,
  type TranslationSet,
} from '../data/i18n';
import type { TutorialItem } from '../lib/firebase';
import { AutoLogo } from './AutoLogo';

export type MainTab = 'home' | 'categories' | 'shorts' | 'packages' | 'you';
type CategoryId = 'fruit' | 'vegetable' | 'editing' | 'prompts';
type PackageSwitch = 'watch_ads' | 'paid';
type PaidSubTab = 'plus' | 'fast' | 'ultra';

interface MainAppProps {
  t: TranslationSet;
  name: string;
  handle: string;
  countryCode: string;
  pinLength: number;
  credits: number;
  referEnabled: boolean;
  testViewerMode: boolean;
  tutorials: TutorialItem[];
  onOpenGift: () => void;
  onOpenNotifications: () => void;
  onOpenMenu: () => void;
  onOpenEditName: () => void;
  onExitTestViewerMode: () => void;
  onTriggerComingSoon: (customBody?: string) => void;
}

export function MainApp({
  t,
  name,
  handle,
  countryCode,
  pinLength,
  credits,
  referEnabled,
  testViewerMode,
  tutorials,
  onOpenGift,
  onOpenNotifications,
  onOpenMenu,
  onOpenEditName,
  onExitTestViewerMode,
  onTriggerComingSoon,
}: MainAppProps) {
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | null>(null);
  const [packageSwitch, setPackageSwitch] = useState<PackageSwitch>('paid');
  const [paidSubTab, setPaidSubTab] = useState<PaidSubTab>('ultra');
  const [customAmount, setCustomAmount] = useState('25');
  const [customMonths, setCustomMonths] = useState(4);

  const country = COUNTRIES.find((c) => c.code === countryCode) ?? COUNTRIES[0];
  const referralCode = `NX-${(handle || 'USER').slice(0, 6).toUpperCase()}`;

  const categories: { id: CategoryId; label: string; icon: typeof Apple; accent: string; bg: string }[] = [
    { id: 'fruit', label: t.catFruit, icon: Apple, accent: 'text-rose-600', bg: 'bg-rose-50 border border-rose-100' },
    { id: 'vegetable', label: t.catVegetable, icon: Carrot, accent: 'text-[#059669]', bg: 'bg-emerald-50 border border-emerald-100' },
    { id: 'editing', label: t.catEditing, icon: Scissors, accent: 'text-[#4F46E5]', bg: 'bg-indigo-50 border border-indigo-100' },
    { id: 'prompts', label: t.catPrompts, icon: Sparkles, accent: 'text-[#D97706]', bg: 'bg-amber-50 border border-amber-100' },
  ];

  const parsedCustomAmount = Math.max(0, Number.parseInt(customAmount || '0', 10) || 0);
  const estimatedCredits = parsedCustomAmount * CREDITS_PER_RUPEE;
  const customUltra = calculateCustomUltraPrice(customMonths);

  const handleTabChange = (tab: MainTab) => {
    setActiveTab(tab);
    if (tab !== 'categories') {
      setSelectedCategory(null);
    }
  };

  const handleReferAction = () => {
    if (!referEnabled) {
      onTriggerComingSoon(t.referPausedMsg);
      return;
    }
    onTriggerComingSoon(t.referActiveMsg);
  };

  const renderReferCard = () => (
    <div className="bg-white border border-emerald-200 shadow-[0_4px_16px_rgba(15,23,42,0.06)] rounded-[16px] p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-[12px] bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5 text-[#059669]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-[15px] font-bold text-[#0F172A]">{t.referTitle}</h3>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-[#059669] tabular-nums">
                {t.referValueBadge}
              </span>
            </div>
            <p className="text-xs text-[#475569] mt-1 leading-relaxed">{t.referSubtitle}</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between px-3.5 py-2.5 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0]">
        <span className="text-xs text-[#475569]">{t.referCodeLabel}</span>
        <span className="text-xs font-bold tracking-wider text-[#0F172A] tabular-nums">
          {referralCode}
        </span>
      </div>

      {!referEnabled && (
        <div className="px-3 py-2 rounded-[12px] bg-amber-50 border border-amber-200 text-xs font-medium text-amber-800 text-center">
          {t.referPausedMsg}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={handleReferAction}
          className="h-10 rounded-[12px] btn-emerald text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
        >
          <Share2 className="w-3.5 h-3.5 shrink-0" />
          <span>{t.referShareBtn}</span>
        </button>
        <button
          type="button"
          onClick={handleReferAction}
          className="h-10 rounded-[12px] btn-secondary text-xs font-semibold flex items-center justify-center whitespace-nowrap cursor-pointer"
        >
          {t.referRedeemBtn}
        </button>
      </div>
    </div>
  );

  const renderTutorialCard = (item: TutorialItem) => {
    const cat = categories.find((c) => c.id === item.category) ?? categories[2];
    const CatIcon = cat.icon;
    return (
      <div key={item.id} className="surface-card p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className={`w-10 h-10 rounded-[12px] ${cat.bg} flex items-center justify-center shrink-0`}>
            <CatIcon className={`w-5 h-5 ${cat.accent}`} />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-[#0F172A] truncate">{item.title}</h3>
            <p className="text-xs text-[#475569] mt-0.5">{cat.label}</p>
          </div>
        </div>
        {item.url ? (
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="w-9 h-9 rounded-[10px] bg-indigo-50 border border-indigo-200 flex items-center justify-center text-[#4F46E5] shrink-0"
            aria-label={item.title}
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        ) : (
          <div className="w-9 h-9 rounded-[10px] bg-[#F1F5F9] flex items-center justify-center text-[#64748B] shrink-0">
            <PlayCircle className="w-4 h-4" />
          </div>
        )}
      </div>
    );
  };

  const categoryTutorials = selectedCategory
    ? tutorials.filter((item) => item.category === selectedCategory)
    : [];

  return (
    <div className="min-h-dvh flex flex-col">
      {/* Fixed Top Header Bar */}
      <header className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] z-30 bg-[#F8FAFC]/95 backdrop-blur-md border-b border-[#E2E8F0] safe-top">
        <div className="h-[60px] px-4 flex items-center justify-between gap-3">
          {/* Left: Styled Credits pill badge */}
          <button
            type="button"
            onClick={() => handleTabChange('packages')}
            className="h-10 px-3.5 rounded-full bg-white border border-[#E2E8F0] shadow-[0_4px_14px_rgba(15,23,42,0.06)] hover:border-indigo-300 flex items-center gap-2 transition-colors cursor-pointer shrink-0"
          >
            <Coins className="w-4 h-4 text-[#D97706] shrink-0" />
            <span className="text-xs font-bold text-[#0F172A] tabular-nums whitespace-nowrap">
              {t.creditsLabel} {formatNumber(credits)}
            </span>
          </button>

          {/* Right: 3 icons grouped inside ONE single premium white box with vertical dividers */}
          <div className="bg-white border border-[#E2E8F0] rounded-[14px] shadow-[0_4px_14px_rgba(15,23,42,0.06)] flex items-center divide-x divide-[#E2E8F0] overflow-hidden shrink-0">
            <button
              type="button"
              onClick={onOpenGift}
              aria-label={t.giftModalTitle}
              className="w-10 h-10 flex items-center justify-center text-[#D97706] hover:bg-amber-50 active:bg-amber-100/70 transition-colors cursor-pointer"
            >
              <Gift className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label={t.alertsTitle}
              className="w-10 h-10 flex items-center justify-center text-[#0F172A] hover:bg-[#F1F5F9] active:bg-slate-200/70 transition-colors cursor-pointer"
            >
              <Bell className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={onOpenMenu}
              aria-label={t.menuTitle}
              className="w-10 h-10 flex items-center justify-center text-[#0F172A] hover:bg-[#F1F5F9] active:bg-slate-200/70 transition-colors cursor-pointer"
            >
              <Menu className="w-[18px] h-[18px]" />
            </button>
          </div>
        </div>
      </header>

      {/* Scrollable Main Content */}
      <main
        className="flex-1 px-4 animate-fade-in"
        style={{
          paddingTop: 'calc(76px + env(safe-area-inset-top, 0px))',
          paddingBottom: 'calc(84px + env(safe-area-inset-bottom, 0px))',
        }}
      >
        {/* Test Viewer Mode subtle bar */}
        {testViewerMode && (
          <div className="mb-3 px-3.5 py-2.5 rounded-[14px] bg-indigo-50 border border-indigo-200 flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-bold text-[#4F46E5] min-w-0 truncate">
              <Eye className="w-4 h-4 shrink-0" />
              <span className="truncate">{t.ownerViewerModeActive}</span>
            </span>
            <button
              type="button"
              onClick={onExitTestViewerMode}
              className="h-8 px-3 rounded-[10px] btn-primary text-[11px] font-bold shrink-0 whitespace-nowrap cursor-pointer"
            >
              {t.ownerExitViewerMode}
            </button>
          </div>
        )}

        {/* TAB 1: HOME */}
        {activeTab === 'home' && (
          <section className={tutorials.length === 0 ? 'min-h-[65dvh] flex flex-col items-center justify-center' : 'flex flex-col gap-3'}>
            {tutorials.length === 0 ? (
              <div className="w-full surface-card p-6 flex flex-col items-center text-center gap-3">
                <div className="w-14 h-14 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] flex items-center justify-center">
                  <Film className="w-6 h-6 text-[#64748B]" />
                </div>
                <h2 className="text-[17px] font-bold text-[#0F172A]">{t.homeEmptyTitle}</h2>
                <p className="text-sm text-[#475569] leading-relaxed max-w-[280px]">
                  {t.homeEmptyBody}
                </p>
              </div>
            ) : (
              tutorials.map(renderTutorialCard)
            )}
          </section>
        )}

        {/* TAB 2: CATEGORIES */}
        {activeTab === 'categories' && (
          <section className="flex flex-col gap-4">
            {selectedCategory ? (
              <>
                <button
                  type="button"
                  onClick={() => setSelectedCategory(null)}
                  className="self-start h-10 px-3.5 rounded-[12px] btn-secondary flex items-center gap-2 text-xs font-semibold cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{t.backBtn}</span>
                </button>
                {categoryTutorials.length === 0 ? (
                  <div className="surface-card p-6 flex flex-col items-center text-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] flex items-center justify-center">
                      <Film className="w-5 h-5 text-[#64748B]" />
                    </div>
                    <h2 className="text-base font-bold text-[#0F172A]">
                      {categories.find((c) => c.id === selectedCategory)?.label}
                    </h2>
                    <p className="text-sm text-[#475569] leading-relaxed">{t.catEmptyText}</p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {categoryTutorials.map(renderTutorialCard)}
                  </div>
                )}
              </>
            ) : (
              <>
                <div>
                  <h1 className="text-xl font-bold text-[#0F172A]">{t.categoriesTitle}</h1>
                  <p className="text-xs text-[#475569] mt-1">{t.categoriesSubtitle}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {categories.map((cat) => {
                    const Icon = cat.icon;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategory(cat.id)}
                        className="min-h-[112px] surface-card hover:border-indigo-300 p-4 flex flex-col items-start justify-between gap-3 text-left transition-colors cursor-pointer"
                      >
                        <div className={`w-10 h-10 rounded-[12px] ${cat.bg} flex items-center justify-center`}>
                          <Icon className={`w-5 h-5 ${cat.accent}`} />
                        </div>
                        <span className="text-sm font-bold text-[#0F172A] leading-snug">
                          {cat.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        )}

        {/* TAB 3: SHORTS ADS */}
        {activeTab === 'shorts' && (
          <section className="min-h-[65dvh] flex flex-col items-center justify-center">
            <div className="w-full surface-card p-6 flex flex-col items-center text-center gap-3.5">
              <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
                <PlaySquare className="w-6 h-6 text-[#059669]" />
              </div>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-xs font-bold text-[#B45309]">
                {t.shortsStatus}
              </span>
              <h2 className="text-[18px] font-bold text-[#0F172A]">{t.shortsTitle}</h2>
              <p className="text-sm text-[#475569] leading-relaxed max-w-[300px]">
                {t.shortsBody}
              </p>
              <button
                type="button"
                onClick={() => onTriggerComingSoon()}
                className="w-full h-11 mt-1 rounded-[14px] btn-emerald text-sm font-bold cursor-pointer"
              >
                {t.watchAdsBtn}
              </button>
            </div>
          </section>
        )}

        {/* TAB 4: PACKAGES */}
        {activeTab === 'packages' && (
          <section className="flex flex-col gap-4">
            <h1 className="text-xl font-bold text-[#0F172A]">{t.packagesTitle}</h1>

            {/* Refer & Earn card inside Packages */}
            {renderReferCard()}

            {/* Top 2-button segmented switcher: Watch Ads | Paid */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-[14px] bg-white border border-[#E2E8F0] shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
              <button
                type="button"
                onClick={() => setPackageSwitch('watch_ads')}
                className={`h-10 rounded-[10px] text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  packageSwitch === 'watch_ads'
                    ? 'btn-emerald shadow-sm'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {t.switchWatchAds}
              </button>
              <button
                type="button"
                onClick={() => setPackageSwitch('paid')}
                className={`h-10 rounded-[10px] text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  packageSwitch === 'paid'
                    ? 'btn-primary shadow-sm'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {t.switchPaid}
              </button>
            </div>

            {packageSwitch === 'watch_ads' ? (
              <div className="bg-white border border-emerald-200 shadow-[0_4px_16px_rgba(15,23,42,0.06)] rounded-[16px] p-5 flex flex-col gap-3.5 items-center text-center">
                <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
                  <PlayCircle className="w-6 h-6 text-[#059669]" />
                </div>
                <div className="flex flex-col gap-1">
                  <h2 className="text-base font-bold text-[#0F172A]">{t.watchAdsCardTitle}</h2>
                  <p className="text-sm text-[#475569] leading-relaxed">{t.watchAdsCardBody}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onTriggerComingSoon()}
                  className="w-full h-11 rounded-[14px] btn-emerald text-sm font-bold cursor-pointer"
                >
                  {t.watchAdsBtn}
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {/* 3-button segmented tab bar: PLUS PRO | FAST PRO | ULTRA PRO */}
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-[14px] bg-white border border-[#E2E8F0] shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
                  <button
                    type="button"
                    onClick={() => setPaidSubTab('plus')}
                    className={`h-10 rounded-[10px] text-[12px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      paidSubTab === 'plus'
                        ? 'bg-gradient-to-r from-[#4F46E5] to-[#6366F1] text-white shadow-sm'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {t.tabPlusPro}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaidSubTab('fast')}
                    className={`h-10 rounded-[10px] text-[12px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      paidSubTab === 'fast'
                        ? 'bg-gradient-to-r from-[#4F46E5] to-[#6366F1] text-white shadow-sm'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {t.tabFastPro}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaidSubTab('ultra')}
                    className={`h-10 rounded-[10px] text-[12px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      paidSubTab === 'ultra'
                        ? 'bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] text-[#1F1402] shadow-sm'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {t.tabUltraPro}
                  </button>
                </div>

                {/* PLUS PRO */}
                {paidSubTab === 'plus' && (
                  <div className="flex flex-col gap-3">
                    <p className="text-xs text-[#475569]">{t.plusSubtitle}</p>
                    <div className="grid grid-cols-2 gap-3">
                      {CREDIT_PACKS.map((pack) => (
                        <div
                          key={pack.id}
                          className="surface-card p-4 flex flex-col justify-between gap-3"
                        >
                          <div className="flex flex-col gap-1">
                            <span className="text-2xl font-bold text-[#0F172A] tabular-nums">
                              ₹{formatNumber(pack.priceInr)}
                            </span>
                            <span className="text-xs font-medium text-[#475569] tabular-nums">
                              {formatNumber(pack.credits)} {t.creditsLabel}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => onTriggerComingSoon()}
                            className="w-full h-10 rounded-[12px] btn-primary text-xs font-bold cursor-pointer"
                          >
                            {t.buyBtn}
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Custom Credit Card */}
                    <div className="bg-white border border-indigo-200 shadow-[0_4px_16px_rgba(15,23,42,0.06)] rounded-[16px] p-4 flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-[15px] font-bold text-[#0F172A]">
                          {t.customCreditTitle}
                        </h3>
                        <span className="text-xs text-[#475569] tabular-nums">
                          {CREDITS_PER_RUPEE} {t.creditsLabel} = ₹1
                        </span>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="custom-credit-amount"
                          className="text-xs font-semibold text-[#334155]"
                        >
                          {t.customCreditLabel}
                        </label>
                        <input
                          id="custom-credit-amount"
                          type="number"
                          min={1}
                          max={50000}
                          inputMode="numeric"
                          value={customAmount}
                          onChange={(e) => setCustomAmount(e.target.value)}
                          className="w-full h-11 px-3.5 rounded-[14px] bg-[#F8FAFC] border border-[#CBD5E1] text-base font-semibold text-[#0F172A] tabular-nums focus:outline-none focus:bg-white focus:border-[#4F46E5]"
                        />
                      </div>
                      <div className="flex items-center justify-between px-3.5 py-2.5 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0]">
                        <span className="text-xs text-[#475569]">{t.customCreditEstimate}</span>
                        <span className="text-sm font-bold text-[#059669] tabular-nums">
                          {formatNumber(estimatedCredits)} {t.creditsLabel}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onTriggerComingSoon()}
                        className="w-full h-11 rounded-[14px] btn-primary text-sm font-semibold cursor-pointer"
                      >
                        {t.buyBtn} ₹{formatNumber(parsedCustomAmount)}
                      </button>
                    </div>
                  </div>
                )}

                {/* FAST PRO */}
                {paidSubTab === 'fast' && (
                  <div className="flex flex-col gap-3">
                    <p className="text-xs text-[#475569]">{t.fastSubtitle}</p>

                    <div className="bg-white border border-indigo-200 shadow-[0_4px_16px_rgba(15,23,42,0.06)] rounded-[16px] p-4 flex flex-col gap-3">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-[12px] bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                          <Zap className="w-5 h-5 text-[#4F46E5]" />
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-[#0F172A]">{t.maxProTitle}</h3>
                          <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                            {t.maxProDesc}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 px-3 py-2 rounded-[12px] bg-amber-50 border border-amber-200 text-xs font-medium text-amber-800">
                        <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                        <span>{t.resetNote}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onTriggerComingSoon()}
                        className="w-full h-11 rounded-[14px] btn-primary text-sm font-semibold cursor-pointer"
                      >
                        {t.selectBtn}
                      </button>
                    </div>

                    <div className="bg-white border border-amber-300 shadow-[0_4px_16px_rgba(245,158,11,0.1)] rounded-[16px] p-4 flex flex-col gap-3">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-[12px] bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
                          <Crown className="w-5 h-5 text-[#D97706]" />
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-[#0F172A]">{t.mustProTitle}</h3>
                          <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                            {t.mustProDesc}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 px-3 py-2 rounded-[12px] bg-amber-50 border border-amber-200 text-xs font-medium text-amber-800">
                        <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                        <span>{t.resetNote}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onTriggerComingSoon()}
                        className="w-full h-11 rounded-[14px] btn-amber text-sm font-bold cursor-pointer"
                      >
                        {t.selectBtn}
                      </button>
                    </div>
                  </div>
                )}

                {/* ULTRA PRO */}
                {paidSubTab === 'ultra' && (
                  <div className="flex flex-col gap-3">
                    <p className="text-xs text-[#475569]">{t.ultraSubtitle}</p>

                    {ULTRA_PLANS.map((plan) => (
                      <div
                        key={plan.id}
                        className={`bg-white rounded-[16px] p-4 flex items-center justify-between gap-3 border shadow-[0_4px_16px_rgba(15,23,42,0.06)] ${
                          plan.popular ? 'border-amber-300' : 'border-[#E2E8F0]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="text-[15px] font-bold text-[#0F172A] whitespace-nowrap">
                              {t[plan.labelKey]}
                            </h3>
                            {plan.popular && (
                              <span className="text-[11px] font-bold text-[#B45309]">
                                {t.bestValue}
                              </span>
                            )}
                          </div>
                          <div className="flex items-baseline gap-2 mt-1 tabular-nums">
                            <span className="text-sm font-semibold text-[#EF4444] line-through">
                              ₹{formatNumber(plan.originalPrice)}
                            </span>
                            <span className="text-lg font-bold text-[#0F172A]">
                              ₹{formatNumber(plan.price)}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onTriggerComingSoon()}
                          className={`h-10 px-4 rounded-[12px] text-xs font-bold shrink-0 whitespace-nowrap cursor-pointer ${
                            plan.popular ? 'btn-amber' : 'btn-primary'
                          }`}
                        >
                          {t.buyBtn}
                        </button>
                      </div>
                    ))}

                    {/* Custom Duration Calculator Card */}
                    <div className="bg-white border border-indigo-200 shadow-[0_4px_16px_rgba(15,23,42,0.06)] rounded-[16px] p-4 flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-[15px] font-bold text-[#0F172A]">
                          {t.customDurationTitle}
                        </h3>
                        <span className="text-xs font-bold text-[#059669] tabular-nums">
                          {t.saveLabel} {customUltra.savePct}%
                        </span>
                      </div>

                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#475569]">{t.monthsLabel}</span>
                          <span className="font-bold text-[#0F172A] tabular-nums">
                            {customMonths} {t.monthsLabel}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={1}
                          max={36}
                          value={customMonths}
                          onChange={(e) => setCustomMonths(Number(e.target.value))}
                          className="w-full accent-[#4F46E5] cursor-pointer"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="p-3 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0]">
                          <span className="block text-[11px] text-[#475569]">
                            {t.regularPriceLabel}
                          </span>
                          <span className="block text-sm font-semibold text-[#EF4444] line-through tabular-nums mt-0.5">
                            ₹{formatNumber(customUltra.original)}
                          </span>
                        </div>
                        <div className="p-3 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0]">
                          <span className="block text-[11px] text-[#475569]">
                            {t.offerPriceLabel}
                          </span>
                          <span className="block text-base font-bold text-[#0F172A] tabular-nums mt-0.5">
                            ₹{formatNumber(customUltra.discounted)}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onTriggerComingSoon()}
                        className="w-full h-11 rounded-[14px] btn-primary text-sm font-semibold cursor-pointer tabular-nums"
                      >
                        {t.buyBtn} ₹{formatNumber(customUltra.discounted)}
                      </button>
                    </div>

                    {/* Lifetime ₹1,000 Card */}
                    <div className="bg-white border border-amber-300 shadow-[0_4px_16px_rgba(245,158,11,0.12)] rounded-[16px] p-4 flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-[12px] bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
                            <InfinityIcon className="w-5 h-5 text-[#D97706]" />
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-base font-bold text-[#0F172A]">
                              {t.lifetimeCardTitle}
                            </h3>
                            <p className="text-xs text-[#475569] mt-0.5">
                              {t.lifetimeCardDesc}
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0 tabular-nums">
                          <span className="block text-[11px] font-semibold text-[#B45309]">
                            {t.lifetimeBadge}
                          </span>
                          <span className="block text-xl font-bold text-[#B45309]">₹1,000</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onTriggerComingSoon()}
                        className="w-full h-11 rounded-[14px] btn-amber text-sm font-bold cursor-pointer"
                      >
                        {t.buyLifetimeBtn}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* TAB 5: YOU (Profile) */}
        {activeTab === 'you' && (
          <section className="flex flex-col gap-4">
            <h1 className="text-xl font-bold text-[#0F172A]">{t.profileTitle}</h1>

            {/* Horizontal profile card */}
            <div className="surface-card p-4 flex items-center gap-3.5">
              <AutoLogo name={name} size="md" />
              <div className="flex-1 min-w-0">
                <h2 className="text-base font-bold text-[#0F172A] truncate">{name}</h2>
                <p className="text-xs text-[#475569] truncate mt-0.5">@{handle}</p>
                <p className="text-xs font-bold text-[#B45309] tabular-nums mt-1">
                  {t.creditsLabel} {formatNumber(credits)}
                </p>
              </div>
              {/* Styled Pro Badge Box (plan name top, PRO bottom) */}
              <div className="w-[74px] shrink-0 rounded-[14px] bg-amber-50 border border-amber-300 py-2.5 px-2 flex flex-col items-center justify-center text-center">
                <span className="text-[11px] font-semibold text-[#92400E] leading-tight truncate max-w-full">
                  {t.planStarter}
                </span>
                <span className="text-sm font-bold text-[#B45309] tracking-wider leading-tight mt-0.5">
                  {t.proBoxBottom}
                </span>
              </div>
            </div>

            {/* Edit Name button */}
            <button
              type="button"
              onClick={onOpenEditName}
              className="w-full h-12 rounded-[14px] btn-primary text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Pencil className="w-4 h-4" />
              <span>{t.editNameBtn}</span>
            </button>

            {/* Refer & Earn card inside Profile */}
            {renderReferCard()}

            {/* Locked Details (Country & Secret PIN) */}
            <div className="surface-card p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#0F172A]">{t.lockedInfoTitle}</h3>
                <span className="flex items-center gap-1 text-xs font-medium text-[#64748B]">
                  <Lock className="w-3.5 h-3.5" />
                  {t.lockedBadge}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-[14px] bg-[#F8FAFC] border border-[#E2E8F0]">
                <span className="text-xs text-[#475569]">{t.countryLabel}</span>
                <span className="text-sm font-semibold text-[#0F172A]">
                  {country.flag} {country.name}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-[14px] bg-[#F8FAFC] border border-[#E2E8F0]">
                <span className="text-xs text-[#475569]">{t.pinLabel}</span>
                <span className="text-sm font-semibold text-[#0F172A] tracking-[0.22em] tabular-nums">
                  {'•'.repeat(pinLength || 4)}
                </span>
              </div>

              <p className="text-xs text-[#475569] leading-relaxed">{t.lockedNotice}</p>
            </div>
          </section>
        )}
      </main>

      {/* Fixed Bottom Navigation Bar (height: 64px + safe-area-inset-bottom) */}
      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] z-30 bg-white/95 backdrop-blur-md border-t border-[#E2E8F0] shadow-[0_-4px_20px_rgba(15,23,42,0.04)] safe-bottom"
      >
        <div className="h-[64px] grid grid-cols-5 items-center px-1">
          <button
            type="button"
            onClick={() => handleTabChange('home')}
            className={`h-full flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'home' ? 'text-[#4F46E5]' : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[11px] font-semibold leading-none whitespace-nowrap">
              {t.navHome}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('categories')}
            className={`h-full flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'categories' ? 'text-[#4F46E5]' : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            <LayoutGrid className="w-5 h-5" />
            <span className="text-[11px] font-semibold leading-none whitespace-nowrap">
              {t.navCategories}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('shorts')}
            className={`h-full flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'shorts' ? 'text-[#059669]' : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            <PlaySquare className="w-5 h-5" />
            <span className="text-[11px] font-semibold leading-none whitespace-nowrap">
              {t.navShorts}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('packages')}
            className={`h-full flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'packages' ? 'text-[#D97706]' : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            <Package className="w-5 h-5" />
            <span className="text-[11px] font-semibold leading-none whitespace-nowrap">
              {t.navPackages}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('you')}
            className={`h-full flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'you' ? 'text-[#4F46E5]' : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            <div
              className={`rounded-full p-[1.5px] transition-colors ${
                activeTab === 'you' ? 'bg-[#4F46E5]' : 'bg-transparent'
              }`}
            >
              <AutoLogo name={name} size="xs" className="ring-0 shadow-none" />
            </div>
            <span className="text-[11px] font-semibold leading-none whitespace-nowrap">
              {t.navYou}
            </span>
          </button>
        </div>
      </nav>
    </div>
  );
}
