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
  onOpenGift: () => void;
  onOpenNotifications: () => void;
  onOpenMenu: () => void;
  onOpenEditName: () => void;
  onTriggerComingSoon: () => void;
}

export function MainApp({
  t,
  name,
  handle,
  countryCode,
  pinLength,
  credits,
  onOpenGift,
  onOpenNotifications,
  onOpenMenu,
  onOpenEditName,
  onTriggerComingSoon,
}: MainAppProps) {
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | null>(null);
  const [packageSwitch, setPackageSwitch] = useState<PackageSwitch>('paid');
  const [paidSubTab, setPaidSubTab] = useState<PaidSubTab>('ultra');
  const [customAmount, setCustomAmount] = useState('25');
  const [customMonths, setCustomMonths] = useState(4);

  const country = COUNTRIES.find((c) => c.code === countryCode) ?? COUNTRIES[0];

  const categories: { id: CategoryId; label: string; icon: typeof Apple; accent: string; bg: string }[] = [
    { id: 'fruit', label: t.catFruit, icon: Apple, accent: 'text-rose-400', bg: 'bg-rose-500/15' },
    { id: 'vegetable', label: t.catVegetable, icon: Carrot, accent: 'text-[#10B981]', bg: 'bg-[#10B981]/15' },
    { id: 'editing', label: t.catEditing, icon: Scissors, accent: 'text-[#818CF8]', bg: 'bg-[#6366F1]/15' },
    { id: 'prompts', label: t.catPrompts, icon: Sparkles, accent: 'text-[#F59E0B]', bg: 'bg-[#F59E0B]/15' },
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

  return (
    <div className="min-h-dvh flex flex-col">
      {/* Fixed Top Header Bar */}
      <header
        className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] z-30 bg-[#0F172A]/95 backdrop-blur-md border-b border-slate-800/80 safe-top"
      >
        <div className="h-[56px] px-4 flex items-center justify-between gap-3">
          {/* Left: Styled Credits pill badge */}
          <button
            type="button"
            onClick={() => handleTabChange('packages')}
            className="h-9 px-3.5 rounded-full bg-[#1E293B] border border-slate-700/80 hover:border-[#6366F1]/70 flex items-center gap-2 transition-colors cursor-pointer shrink-0"
          >
            <Coins className="w-4 h-4 text-[#F59E0B] shrink-0" />
            <span className="text-xs font-bold text-[#F8FAFC] tabular-nums whitespace-nowrap">
              {t.creditsLabel} {formatNumber(credits)}
            </span>
          </button>

          {/* Right: 3 clean icon buttons with 8px gap */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenGift}
              aria-label={t.giftModalTitle}
              className="w-10 h-10 rounded-[12px] bg-[#1E293B] border border-slate-700/70 hover:border-slate-500 flex items-center justify-center text-[#F59E0B] transition-colors cursor-pointer"
            >
              <Gift className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label={t.alertsTitle}
              className="w-10 h-10 rounded-[12px] bg-[#1E293B] border border-slate-700/70 hover:border-slate-500 flex items-center justify-center text-[#F8FAFC] transition-colors cursor-pointer"
            >
              <Bell className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={onOpenMenu}
              aria-label={t.menuTitle}
              className="w-10 h-10 rounded-[12px] bg-[#1E293B] border border-slate-700/70 hover:border-slate-500 flex items-center justify-center text-[#F8FAFC] transition-colors cursor-pointer"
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
          paddingTop: 'calc(72px + env(safe-area-inset-top, 0px))',
          paddingBottom: 'calc(84px + env(safe-area-inset-bottom, 0px))',
        }}
      >
        {/* TAB 1: HOME */}
        {activeTab === 'home' && (
          <section className="min-h-[65dvh] flex flex-col items-center justify-center">
            <div className="w-full bg-[#1E293B] border border-slate-700/60 rounded-[16px] p-6 flex flex-col items-center text-center gap-3">
              <div className="w-14 h-14 rounded-full bg-[#0F172A] border border-slate-700/80 flex items-center justify-center">
                <Film className="w-6 h-6 text-[#94A3B8]" />
              </div>
              <h2 className="text-[17px] font-bold text-[#F8FAFC]">{t.homeEmptyTitle}</h2>
              <p className="text-sm text-[#94A3B8] leading-relaxed max-w-[280px]">
                {t.homeEmptyBody}
              </p>
            </div>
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
                <div className="bg-[#1E293B] border border-slate-700/60 rounded-[16px] p-6 flex flex-col items-center text-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-[#0F172A] border border-slate-700/80 flex items-center justify-center">
                    <Film className="w-5 h-5 text-[#94A3B8]" />
                  </div>
                  <h2 className="text-base font-bold text-[#F8FAFC]">
                    {categories.find((c) => c.id === selectedCategory)?.label}
                  </h2>
                  <p className="text-sm text-[#94A3B8] leading-relaxed">{t.catEmptyText}</p>
                </div>
              </>
            ) : (
              <>
                <div>
                  <h1 className="text-xl font-bold text-[#F8FAFC]">{t.categoriesTitle}</h1>
                  <p className="text-xs text-[#94A3B8] mt-1">{t.categoriesSubtitle}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {categories.map((cat) => {
                    const Icon = cat.icon;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategory(cat.id)}
                        className="min-h-[112px] bg-[#1E293B] border border-slate-700/60 hover:border-[#6366F1]/70 rounded-[16px] p-4 flex flex-col items-start justify-between gap-3 text-left transition-colors cursor-pointer"
                      >
                        <div className={`w-10 h-10 rounded-[12px] ${cat.bg} flex items-center justify-center`}>
                          <Icon className={`w-5 h-5 ${cat.accent}`} />
                        </div>
                        <span className="text-sm font-semibold text-[#F8FAFC] leading-snug">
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
            <div className="w-full bg-[#1E293B] border border-slate-700/60 rounded-[16px] p-6 flex flex-col items-center text-center gap-3.5">
              <div className="w-14 h-14 rounded-full bg-[#10B981]/15 border border-[#10B981]/30 flex items-center justify-center">
                <PlaySquare className="w-6 h-6 text-[#10B981]" />
              </div>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/40 text-xs font-bold text-[#F59E0B]">
                {t.shortsStatus}
              </span>
              <h2 className="text-[18px] font-bold text-[#F8FAFC]">{t.shortsTitle}</h2>
              <p className="text-sm text-[#94A3B8] leading-relaxed max-w-[300px]">
                {t.shortsBody}
              </p>
              <button
                type="button"
                onClick={onTriggerComingSoon}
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
            <h1 className="text-xl font-bold text-[#F8FAFC]">{t.packagesTitle}</h1>

            {/* Top 2-button segmented switcher: Watch Ads | Paid */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-[14px] bg-[#1E293B] border border-slate-700/70">
              <button
                type="button"
                onClick={() => setPackageSwitch('watch_ads')}
                className={`h-10 rounded-[10px] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  packageSwitch === 'watch_ads'
                    ? 'bg-[#10B981] text-[#06281E]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {t.switchWatchAds}
              </button>
              <button
                type="button"
                onClick={() => setPackageSwitch('paid')}
                className={`h-10 rounded-[10px] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  packageSwitch === 'paid'
                    ? 'bg-gradient-to-r from-[#4F46E5] to-[#6366F1] text-white'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {t.switchPaid}
              </button>
            </div>

            {packageSwitch === 'watch_ads' ? (
              <div className="bg-[#1E293B] border border-[#10B981]/35 rounded-[16px] p-5 flex flex-col gap-3.5 items-center text-center">
                <div className="w-12 h-12 rounded-full bg-[#10B981]/15 flex items-center justify-center">
                  <PlayCircle className="w-6 h-6 text-[#10B981]" />
                </div>
                <div className="flex flex-col gap-1">
                  <h2 className="text-base font-bold text-[#F8FAFC]">{t.watchAdsCardTitle}</h2>
                  <p className="text-sm text-[#94A3B8] leading-relaxed">{t.watchAdsCardBody}</p>
                </div>
                <button
                  type="button"
                  onClick={onTriggerComingSoon}
                  className="w-full h-11 rounded-[14px] btn-emerald text-sm font-bold cursor-pointer"
                >
                  {t.watchAdsBtn}
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {/* 3-button segmented tab bar: PLUS PRO | FAST PRO | ULTRA PRO */}
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-[14px] bg-[#1E293B] border border-slate-700/70">
                  <button
                    type="button"
                    onClick={() => setPaidSubTab('plus')}
                    className={`h-10 rounded-[10px] text-[12px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      paidSubTab === 'plus'
                        ? 'bg-[#4F46E5] text-white'
                        : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {t.tabPlusPro}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaidSubTab('fast')}
                    className={`h-10 rounded-[10px] text-[12px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      paidSubTab === 'fast'
                        ? 'bg-[#4F46E5] text-white'
                        : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {t.tabFastPro}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaidSubTab('ultra')}
                    className={`h-10 rounded-[10px] text-[12px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      paidSubTab === 'ultra'
                        ? 'bg-[#F59E0B] text-[#1F1402]'
                        : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {t.tabUltraPro}
                  </button>
                </div>

                {/* PLUS PRO */}
                {paidSubTab === 'plus' && (
                  <div className="flex flex-col gap-3">
                    <p className="text-xs text-[#94A3B8]">{t.plusSubtitle}</p>
                    <div className="grid grid-cols-2 gap-3">
                      {CREDIT_PACKS.map((pack) => (
                        <div
                          key={pack.id}
                          className="bg-[#1E293B] border border-slate-700/60 rounded-[16px] p-4 flex flex-col justify-between gap-3"
                        >
                          <div className="flex flex-col gap-1">
                            <span className="text-2xl font-bold text-[#F8FAFC] tabular-nums">
                              ₹{formatNumber(pack.priceInr)}
                            </span>
                            <span className="text-xs font-medium text-[#94A3B8] tabular-nums">
                              {formatNumber(pack.credits)} {t.creditsLabel}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={onTriggerComingSoon}
                            className="w-full h-10 rounded-[12px] btn-primary text-xs font-bold cursor-pointer"
                          >
                            {t.buyBtn}
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Custom Credit Card */}
                    <div className="bg-[#1E293B] border border-[#6366F1]/40 rounded-[16px] p-4 flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-[15px] font-bold text-[#F8FAFC]">
                          {t.customCreditTitle}
                        </h3>
                        <span className="text-xs text-[#94A3B8] tabular-nums">
                          {CREDITS_PER_RUPEE} {t.creditsLabel} = ₹1
                        </span>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="custom-credit-amount"
                          className="text-xs font-medium text-slate-300"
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
                          className="w-full h-11 px-3.5 rounded-[14px] bg-[#0F172A] border border-slate-700/80 text-base font-semibold text-[#F8FAFC] tabular-nums focus:outline-none focus:border-[#6366F1]"
                        />
                      </div>
                      <div className="flex items-center justify-between px-3.5 py-2.5 rounded-[12px] bg-[#0F172A] border border-slate-800">
                        <span className="text-xs text-[#94A3B8]">{t.customCreditEstimate}</span>
                        <span className="text-sm font-bold text-[#10B981] tabular-nums">
                          {formatNumber(estimatedCredits)} {t.creditsLabel}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={onTriggerComingSoon}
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
                    <p className="text-xs text-[#94A3B8]">{t.fastSubtitle}</p>

                    <div className="bg-[#1E293B] border border-[#6366F1]/40 rounded-[16px] p-4 flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-[12px] bg-[#6366F1]/15 flex items-center justify-center shrink-0">
                            <Zap className="w-5 h-5 text-[#818CF8]" />
                          </div>
                          <div>
                            <h3 className="text-base font-bold text-[#F8FAFC]">{t.maxProTitle}</h3>
                            <p className="text-xs text-[#94A3B8] mt-1 leading-relaxed">
                              {t.maxProDesc}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 px-3 py-2 rounded-[12px] bg-[#0F172A] border border-slate-800 text-xs text-amber-300">
                        <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                        <span>{t.resetNote}</span>
                      </div>
                      <button
                        type="button"
                        onClick={onTriggerComingSoon}
                        className="w-full h-11 rounded-[14px] btn-primary text-sm font-semibold cursor-pointer"
                      >
                        {t.selectBtn}
                      </button>
                    </div>

                    <div className="bg-[#1E293B] border border-[#F59E0B]/40 rounded-[16px] p-4 flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-[12px] bg-[#F59E0B]/15 flex items-center justify-center shrink-0">
                            <Crown className="w-5 h-5 text-[#F59E0B]" />
                          </div>
                          <div>
                            <h3 className="text-base font-bold text-[#F8FAFC]">{t.mustProTitle}</h3>
                            <p className="text-xs text-[#94A3B8] mt-1 leading-relaxed">
                              {t.mustProDesc}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 px-3 py-2 rounded-[12px] bg-[#0F172A] border border-slate-800 text-xs text-amber-300">
                        <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                        <span>{t.resetNote}</span>
                      </div>
                      <button
                        type="button"
                        onClick={onTriggerComingSoon}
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
                    <p className="text-xs text-[#94A3B8]">{t.ultraSubtitle}</p>

                    {ULTRA_PLANS.map((plan) => (
                      <div
                        key={plan.id}
                        className={`bg-[#1E293B] rounded-[16px] p-4 flex items-center justify-between gap-3 border ${
                          plan.popular ? 'border-[#F59E0B]/55' : 'border-slate-700/60'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="text-[15px] font-bold text-[#F8FAFC] whitespace-nowrap">
                              {t[plan.labelKey]}
                            </h3>
                            {plan.popular && (
                              <span className="text-[11px] font-bold text-[#F59E0B]">
                                {t.bestValue}
                              </span>
                            )}
                          </div>
                          <div className="flex items-baseline gap-2 mt-1 tabular-nums">
                            <span className="text-sm font-semibold text-[#EF4444] line-through">
                              ₹{formatNumber(plan.originalPrice)}
                            </span>
                            <span className="text-lg font-bold text-[#F8FAFC]">
                              ₹{formatNumber(plan.price)}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={onTriggerComingSoon}
                          className={`h-10 px-4 rounded-[12px] text-xs font-bold shrink-0 whitespace-nowrap cursor-pointer ${
                            plan.popular ? 'btn-amber' : 'btn-primary'
                          }`}
                        >
                          {t.buyBtn}
                        </button>
                      </div>
                    ))}

                    {/* Custom Duration Calculator Card */}
                    <div className="bg-[#1E293B] border border-[#6366F1]/40 rounded-[16px] p-4 flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-[15px] font-bold text-[#F8FAFC]">
                          {t.customDurationTitle}
                        </h3>
                        <span className="text-xs font-bold text-[#10B981] tabular-nums">
                          {t.saveLabel} {customUltra.savePct}%
                        </span>
                      </div>

                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#94A3B8]">{t.monthsLabel}</span>
                          <span className="font-bold text-[#F8FAFC] tabular-nums">
                            {customMonths} {t.monthsLabel}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={1}
                          max={36}
                          value={customMonths}
                          onChange={(e) => setCustomMonths(Number(e.target.value))}
                          className="w-full accent-[#6366F1] cursor-pointer"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="p-3 rounded-[12px] bg-[#0F172A] border border-slate-800">
                          <span className="block text-[11px] text-[#94A3B8]">
                            {t.regularPriceLabel}
                          </span>
                          <span className="block text-sm font-semibold text-[#EF4444] line-through tabular-nums mt-0.5">
                            ₹{formatNumber(customUltra.original)}
                          </span>
                        </div>
                        <div className="p-3 rounded-[12px] bg-[#0F172A] border border-slate-800">
                          <span className="block text-[11px] text-[#94A3B8]">
                            {t.offerPriceLabel}
                          </span>
                          <span className="block text-base font-bold text-[#F8FAFC] tabular-nums mt-0.5">
                            ₹{formatNumber(customUltra.discounted)}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={onTriggerComingSoon}
                        className="w-full h-11 rounded-[14px] btn-primary text-sm font-semibold cursor-pointer tabular-nums"
                      >
                        {t.buyBtn} ₹{formatNumber(customUltra.discounted)}
                      </button>
                    </div>

                    {/* Lifetime ₹1,000 Card */}
                    <div className="bg-[#1E293B] border border-[#F59E0B]/55 rounded-[16px] p-4 flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-[12px] bg-[#F59E0B]/15 flex items-center justify-center shrink-0">
                            <InfinityIcon className="w-5 h-5 text-[#F59E0B]" />
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-base font-bold text-[#F8FAFC]">
                              {t.lifetimeCardTitle}
                            </h3>
                            <p className="text-xs text-[#94A3B8] mt-0.5">
                              {t.lifetimeCardDesc}
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0 tabular-nums">
                          <span className="block text-[11px] font-semibold text-[#F59E0B]">
                            {t.lifetimeBadge}
                          </span>
                          <span className="block text-xl font-bold text-[#F59E0B]">₹1,000</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={onTriggerComingSoon}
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
            <h1 className="text-xl font-bold text-[#F8FAFC]">{t.profileTitle}</h1>

            {/* Horizontal profile card: Auto-Logo left, Name + @Handle + Credits center, Pro Badge Box right */}
            <div className="bg-[#1E293B] border border-slate-700/60 rounded-[16px] p-4 flex items-center gap-3.5">
              <AutoLogo name={name} size="md" />
              <div className="flex-1 min-w-0">
                <h2 className="text-base font-bold text-[#F8FAFC] truncate">{name}</h2>
                <p className="text-xs text-[#94A3B8] truncate mt-0.5">@{handle}</p>
                <p className="text-xs font-semibold text-[#F59E0B] tabular-nums mt-1">
                  {t.creditsLabel} {formatNumber(credits)}
                </p>
              </div>
              {/* Styled Pro Badge Box (plan name top, PRO bottom) */}
              <div className="w-[74px] shrink-0 rounded-[14px] bg-[#0F172A] border border-[#F59E0B]/45 py-2.5 px-2 flex flex-col items-center justify-center text-center">
                <span className="text-[11px] font-medium text-[#94A3B8] leading-tight truncate max-w-full">
                  {t.planStarter}
                </span>
                <span className="text-sm font-bold text-[#F59E0B] tracking-wider leading-tight mt-0.5">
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

            {/* Locked Details (Country & Secret PIN) */}
            <div className="bg-[#1E293B] border border-slate-700/60 rounded-[16px] p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#F8FAFC]">{t.lockedInfoTitle}</h3>
                <span className="flex items-center gap-1 text-xs font-medium text-[#94A3B8]">
                  <Lock className="w-3.5 h-3.5" />
                  {t.lockedBadge}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-[14px] bg-[#0F172A] border border-slate-800">
                <span className="text-xs text-[#94A3B8]">{t.countryLabel}</span>
                <span className="text-sm font-semibold text-[#F8FAFC]">
                  {country.flag} {country.name}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-[14px] bg-[#0F172A] border border-slate-800">
                <span className="text-xs text-[#94A3B8]">{t.pinLabel}</span>
                <span className="text-sm font-semibold text-[#F8FAFC] tracking-[0.22em] tabular-nums">
                  {'•'.repeat(pinLength || 4)}
                </span>
              </div>

              <p className="text-xs text-[#94A3B8] leading-relaxed">{t.lockedNotice}</p>
            </div>
          </section>
        )}
      </main>

      {/* Fixed Bottom Navigation Bar (height: 64px + safe-area-inset-bottom) */}
      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] z-30 bg-[#0F172A]/95 backdrop-blur-md border-t border-slate-800/80 safe-bottom"
      >
        <div className="h-[64px] grid grid-cols-5 items-center px-1">
          <button
            type="button"
            onClick={() => handleTabChange('home')}
            className={`h-full flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'home' ? 'text-[#818CF8]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[11px] font-medium leading-none whitespace-nowrap">
              {t.navHome}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('categories')}
            className={`h-full flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'categories' ? 'text-[#818CF8]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <LayoutGrid className="w-5 h-5" />
            <span className="text-[11px] font-medium leading-none whitespace-nowrap">
              {t.navCategories}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('shorts')}
            className={`h-full flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'shorts' ? 'text-[#10B981]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <PlaySquare className="w-5 h-5" />
            <span className="text-[11px] font-medium leading-none whitespace-nowrap">
              {t.navShorts}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('packages')}
            className={`h-full flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'packages' ? 'text-[#F59E0B]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <Package className="w-5 h-5" />
            <span className="text-[11px] font-medium leading-none whitespace-nowrap">
              {t.navPackages}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('you')}
            className={`h-full flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'you' ? 'text-[#818CF8]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <div
              className={`rounded-full p-[1.5px] transition-colors ${
                activeTab === 'you' ? 'bg-[#6366F1]' : 'bg-transparent'
              }`}
            >
              <AutoLogo name={name} size="xs" className="ring-0 shadow-none" />
            </div>
            <span className="text-[11px] font-medium leading-none whitespace-nowrap">
              {t.navYou}
            </span>
          </button>
        </div>
      </nav>
    </div>
  );
}
