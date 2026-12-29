import { useState, useEffect, Fragment } from 'react';
import {
  Gift,
  Bell,
  Menu,
  Home,
  Bookmark,
  PlaySquare,
  Package,
  Film,
  Search,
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
  ExternalLink,
  Copy,
  Check,
  Trash2,
  Lightbulb,
  MessageSquarePlus,
  Download,
  X,
  ArrowLeft,
  Clock,
  ShieldCheck,
  Clapperboard,
  Megaphone,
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
import type { TutorialItem, NamedPrompt } from '../lib/firebase';
import { AutoLogo } from './AutoLogo';

export type MainTab = 'home' | 'saved' | 'shorts' | 'packages' | 'you';
type SavedSubTab = 'unlocked' | 'prompts';
type PackageSwitch = 'watch_ads' | 'paid';
type PaidSubTab = 'plus' | 'fast' | 'ultra';

export interface SavedPromptItem {
  id: string;
  tutorialTitle: string;
  prompt: string;
  savedAt: number;
}

interface MainAppProps {
  t: TranslationSet;
  name: string;
  handle: string;
  countryCode: string;
  pinLength: number;
  credits: number;
  referEnabled: boolean;
  referralBonusCredits: number;
  liveAds: boolean;
  livePayments: boolean;
  watchAdsResetHours: number;
  watchAdsResetAt: number | null;
  isOfficialViewerMode: boolean;
  isAdFree: boolean;
  isInstalled: boolean;
  categories: string[];
  tutorials: TutorialItem[];
  watchProgress: Record<string, number>;
  savedPrompts: SavedPromptItem[];
  onInstallApp: () => void;
  onSavePrompt: (tutorialTitle: string, prompt: string) => void;
  onDeletePrompt: (id: string) => void;
  onAdvanceProgress: (tutorialId: string) => void;
  onOpenGift: () => void;
  onOpenNotifications: () => void;
  onOpenMenu: () => void;
  onOpenEditName: () => void;
  onOpenRequestTutorial: () => void;
  onBackToOwnerStudio: () => void;
  onTriggerComingSoon: (customBody?: string) => void;
}

function formatCountdown(msLeft: number): string {
  const totalSec = Math.max(0, Math.floor(msLeft / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hrs)} : ${pad(mins)} : ${pad(secs)}`;
}

export function MainApp({
  t,
  name,
  handle,
  countryCode,
  pinLength,
  credits,
  referEnabled,
  referralBonusCredits,
  liveAds,
  livePayments,
  watchAdsResetHours,
  watchAdsResetAt,
  isOfficialViewerMode,
  isAdFree,
  isInstalled,
  categories,
  tutorials,
  watchProgress,
  savedPrompts,
  onInstallApp,
  onSavePrompt,
  onDeletePrompt,
  onAdvanceProgress,
  onOpenGift,
  onOpenNotifications,
  onOpenMenu,
  onOpenEditName,
  onOpenRequestTutorial,
  onBackToOwnerStudio,
  onTriggerComingSoon,
}: MainAppProps) {
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [activeTutorial, setActiveTutorial] = useState<TutorialItem | null>(null);
  const [selectedChip, setSelectedChip] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedSubTab, setSavedSubTab] = useState<SavedSubTab>('unlocked');
  const [packageSwitch, setPackageSwitch] = useState<PackageSwitch>('paid');
  const [paidSubTab, setPaidSubTab] = useState<PaidSubTab>('ultra');
  const [customAmount, setCustomAmount] = useState('25');
  const [customMonths, setCustomMonths] = useState(4);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [installBannerDismissed, setInstallBannerDismissed] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Live countdown ticker for Packages -> Watch Ads reset timer
  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const country = COUNTRIES.find((c) => c.code === countryCode) ?? COUNTRIES[0];
  const referralCode = `NX-${(handle || 'USER').slice(0, 6).toUpperCase()}`;
  const showAds = liveAds && !isAdFree;

  const resetMsRemaining = watchAdsResetAt ? Math.max(0, watchAdsResetAt - nowMs) : 0;
  const displayCountdown =
    resetMsRemaining > 0
      ? formatCountdown(resetMsRemaining)
      : formatCountdown(watchAdsResetHours * 3600 * 1000);

  const parsedCustomAmount = Math.max(0, Number.parseInt(customAmount || '0', 10) || 0);
  const estimatedCredits = parsedCustomAmount * CREDITS_PER_RUPEE;
  const customUltra = calculateCustomUltraPrice(customMonths);

  const filteredTutorials = tutorials.filter((item) => {
    const matchesCat = selectedChip === 'ALL' || item.category === selectedChip;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const startedTutorials = tutorials.filter((item) => (watchProgress[item.id] ?? 0) > 0);

  const copyTextWithFeedback = async (id: string, text: string, saveTitle?: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Ignore clipboard errors
    }
    if (saveTitle) {
      onSavePrompt(saveTitle, text);
    }
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 1500);
  };

  const handleReferAction = () => {
    if (!referEnabled) {
      onTriggerComingSoon(t.referPausedMsg);
      return;
    }
    onTriggerComingSoon(t.referActiveMsg);
  };

  const handlePaymentAction = () => {
    onTriggerComingSoon(livePayments ? undefined : t.comingSoonBody);
  };

  const handleWatchAdsInPackages = () => {
    onTriggerComingSoon(liveAds ? undefined : t.comingSoonBody);
  };

  const getTutorialPrompts = (item: TutorialItem): NamedPrompt[] => {
    if (item.prompts && item.prompts.length > 0) return item.prompts;
    if (item.masterPrompt && item.masterPrompt.trim()) {
      return [{ id: 'main', name: 'Master Prompt', text: item.masterPrompt }];
    }
    return [];
  };

  const renderAdSlot = (variant: 'home' | 'video' | 'shorts', key: string) => (
    <div
      key={key}
      className={`bg-white border border-[#E2E8F0] shadow-[0_4px_14px_rgba(15,23,42,0.05)] rounded-[16px] p-4 flex ${
        variant === 'shorts'
          ? 'min-h-[260px] flex-col items-center justify-center text-center gap-3'
          : 'items-center justify-between gap-3'
      }`}
    >
      <div className={`flex items-center gap-3 ${variant === 'shorts' ? 'flex-col' : 'min-w-0'}`}>
        <div className="w-10 h-10 rounded-[12px] bg-[#F1F5F9] border border-[#E2E8F0] flex items-center justify-center shrink-0">
          <Megaphone className="w-5 h-5 text-[#64748B]" />
        </div>
        <div className={variant === 'shorts' ? 'text-center' : 'min-w-0'}>
          <div
            className={`flex items-center gap-2 ${
              variant === 'shorts' ? 'justify-center' : ''
            }`}
          >
            <span className="px-2 py-0.5 rounded-[6px] bg-slate-100 border border-[#CBD5E1] text-[10px] font-bold text-[#475569] uppercase tracking-wide">
              {t.adLabel}
            </span>
            <span className="text-xs font-semibold text-[#0F172A]">{t.sponsoredLabel}</span>
          </div>
          <p className="text-xs text-[#64748B] mt-1">
            {variant === 'video' ? 'In-page sponsor slot' : 'Sponsor placement'}
          </p>
        </div>
      </div>
    </div>
  );

  const renderReferCard = () => (
    <div className="bg-white border border-emerald-200 shadow-[0_4px_16px_rgba(15,23,42,0.06)] rounded-[16px] p-4 flex flex-col gap-3">
      <div className="flex items-start gap-3 min-w-0">
        <div className="w-10 h-10 rounded-[12px] bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
          <Users className="w-5 h-5 text-[#059669]" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-[15px] font-bold text-[#0F172A]">{t.referTitle}</h3>
            <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-[#059669] tabular-nums">
              {formatNumber(referralBonusCredits)} {t.creditsLabel}
            </span>
          </div>
          <p className="text-xs text-[#475569] mt-1 leading-relaxed">
            {t.referSubtitle}
          </p>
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
    const progress = Math.min(100, watchProgress[item.id] ?? 0);
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => {
          onAdvanceProgress(item.id);
          setActiveTutorial(item);
        }}
        className="w-full surface-card hover:border-indigo-300 p-4 flex flex-col gap-3 text-left transition-colors cursor-pointer"
      >
        <div className="flex items-start gap-3">
          {item.thumbnail ? (
            <img
              src={item.thumbnail}
              alt={item.title}
              referrerPolicy="no-referrer"
              className="w-16 h-12 rounded-[10px] object-cover border border-[#E2E8F0] shrink-0"
            />
          ) : (
            <div className="w-12 h-12 rounded-[12px] bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
              <PlayCircle className="w-5 h-5 text-[#4F46E5]" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-bold text-[#0F172A] leading-snug line-clamp-2">
              {item.title}
            </h3>
            <p className="text-xs text-[#475569] mt-0.5">{item.category}</p>
          </div>
        </div>

        {progress > 0 && (
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-[11px] text-[#475569] tabular-nums">
              <span>{t.watchProgressLabel}</span>
              <span className="font-semibold text-[#4F46E5]">{progress}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#E2E8F0] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#4F46E5] to-[#6366F1] transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </button>
    );
  };

  /* ── Build Shorts Ads feed (view-only, 1 Ad card after every 3-4 short videos; NO Credits/rewards/package buttons!) ── */
  const shortsFeed = tutorials.length > 0 ? tutorials : [];

  return (
    <div className="min-h-dvh flex flex-col">
      {/* Fixed Top Header Bar (center completely clear for front camera / punch-hole) */}
      <header className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] z-30 bg-[#F8FAFC]/95 backdrop-blur-md border-b border-[#E2E8F0] safe-top">
        <div className="h-[60px] px-4 flex items-center justify-between">
          {/* Top-Left: Credits pill (shows Unlimited / Lifetime for Official Viewer Mode or active Unlimited plan) */}
          <button
            type="button"
            onClick={() => {
              setActiveTutorial(null);
              setActiveTab('packages');
            }}
            className={`h-10 px-3.5 rounded-full border shadow-[0_4px_14px_rgba(15,23,42,0.06)] flex items-center gap-2 transition-colors cursor-pointer shrink-0 ${
              isOfficialViewerMode || isAdFree
                ? 'bg-amber-50 border-amber-300'
                : 'bg-white border-[#E2E8F0] hover:border-indigo-300'
            }`}
          >
            {isOfficialViewerMode || isAdFree ? (
              <>
                <InfinityIcon className="w-4 h-4 text-[#B45309] shrink-0" />
                <span className="text-xs font-bold text-[#92400E] whitespace-nowrap">
                  {t.unlimitedLabel}
                </span>
              </>
            ) : (
              <>
                <Coins className="w-4 h-4 text-[#D97706] shrink-0" />
                <span className="text-xs font-bold text-[#0F172A] tabular-nums whitespace-nowrap">
                  {t.creditsLabel} {formatNumber(credits)}
                </span>
              </>
            )}
          </button>

          {/* Center intentionally clear for camera notch */}

          {/* Top-Right: ONE grouped white pill box with vertical dividers */}
          <div className="bg-white border border-[#E2E8F0] rounded-[14px] shadow-[0_4px_14px_rgba(15,23,42,0.06)] flex items-center divide-x divide-[#E2E8F0] overflow-hidden shrink-0">
            <button
              type="button"
              onClick={onOpenGift}
              aria-label={t.giftModalTitle}
              className="w-10 h-10 flex items-center justify-center text-[#D97706] hover:bg-amber-50 transition-colors cursor-pointer"
            >
              <Gift className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label={t.alertsTitle}
              className="w-10 h-10 flex items-center justify-center text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
            >
              <Bell className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={onOpenMenu}
              aria-label={t.menuTitle}
              className="w-10 h-10 flex items-center justify-center text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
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
          paddingBottom:
            isOfficialViewerMode || (activeTab === 'home' && !isInstalled && !installBannerDismissed)
              ? 'calc(150px + env(safe-area-inset-bottom, 0px))'
              : 'calc(84px + env(safe-area-inset-bottom, 0px))',
        }}
      >
        {/* ── DEDICATED VIDEO DETAIL PAGE (Description → Banner Ad Slot → Master Prompts) ── */}
        {activeTutorial ? (
          <section className="flex flex-col gap-4">
            <button
              type="button"
              onClick={() => setActiveTutorial(null)}
              className="self-start h-10 px-3.5 rounded-[12px] btn-secondary text-xs font-semibold flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.backBtn}</span>
            </button>

            <div className="surface-card overflow-hidden">
              {activeTutorial.thumbnail ? (
                <img
                  src={activeTutorial.thumbnail}
                  alt={activeTutorial.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-48 object-cover border-b border-[#E2E8F0]"
                />
              ) : (
                <div className="w-full h-40 bg-gradient-to-br from-indigo-600 to-indigo-500 flex items-center justify-center text-white">
                  <PlayCircle className="w-12 h-12 opacity-90" />
                </div>
              )}

              <div className="p-4 flex flex-col gap-3">
                <div>
                  <span className="text-xs font-bold text-[#4F46E5]">
                    {activeTutorial.category}
                  </span>
                  <h1 className="text-lg font-bold text-[#0F172A] leading-snug mt-0.5">
                    {activeTutorial.title}
                  </h1>
                </div>

                {activeTutorial.url && (
                  <a
                    href={activeTutorial.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full h-11 rounded-[12px] btn-primary text-sm font-bold flex items-center justify-center gap-2"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Open Video</span>
                  </a>
                )}

                {/* Video Description */}
                <div className="pt-2 border-t border-[#E2E8F0]">
                  <h2 className="text-xs font-bold text-[#334155] mb-1">
                    {t.videoDescriptionLabel}
                  </h2>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    {activeTutorial.description || 'Follow this step-by-step tutorial carefully.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Banner Ad Slot neatly BETWEEN Video Description and Master Prompts (hidden if Ad-Free or Live Ads OFF) */}
            {showAds && renderAdSlot('video', `vid-ad-${activeTutorial.id}`)}

            {/* Named Copyable Master Prompts Section */}
            <div className="flex flex-col gap-2.5">
              <h2 className="text-base font-bold text-[#0F172A]">{t.masterPromptsLabel}</h2>
              {getTutorialPrompts(activeTutorial).length === 0 ? (
                <div className="surface-card p-4 text-xs text-[#475569] text-center">
                  {t.savedPromptsEmptyTitle}
                </div>
              ) : (
                getTutorialPrompts(activeTutorial).map((promptObj) => {
                  const key = `vp-${activeTutorial.id}-${promptObj.id}`;
                  const isCopied = copiedId === key;
                  return (
                    <div key={key} className="surface-card p-4 flex flex-col gap-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-[#0F172A]">{promptObj.name}</h3>
                        <button
                          type="button"
                          onClick={() =>
                            copyTextWithFeedback(
                              key,
                              promptObj.text,
                              `${activeTutorial.title} — ${promptObj.name}`
                            )
                          }
                          className="h-9 px-3 rounded-[10px] btn-primary text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>{t.copiedBtn}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>{t.copyPromptBtn}</span>
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-xs text-[#475569] bg-[#F8FAFC] border border-[#E2E8F0] rounded-[12px] p-3 leading-relaxed">
                        {promptObj.text}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        ) : (
          <>
            {/* TAB 1: HOME */}
            {activeTab === 'home' && (
              <section className="flex flex-col gap-3.5">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#64748B] pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-full h-11 pl-10 pr-4 rounded-[14px] bg-white border border-[#E2E8F0] shadow-[0_2px_10px_rgba(15,23,42,0.04)] text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15"
                  />
                </div>

                {/* YouTube-style Category Chips */}
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-0.5">
                  <button
                    type="button"
                    onClick={() => setSelectedChip('ALL')}
                    className={`h-9 px-4 rounded-full text-xs font-bold shrink-0 whitespace-nowrap transition-colors cursor-pointer ${
                      selectedChip === 'ALL'
                        ? 'bg-[#0F172A] text-white shadow-sm'
                        : 'bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {t.catAll}
                  </button>
                  {categories.map((cat) => {
                    const active = selectedChip === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedChip(cat)}
                        className={`h-9 px-4 rounded-full text-xs font-semibold shrink-0 whitespace-nowrap transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#4F46E5] text-white shadow-sm'
                            : 'bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A]'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>

                {/* Tutorials + 1 subtle In-Feed Native Ad card after every 4 tutorials (ONLY if liveAds && !isAdFree) */}
                {filteredTutorials.length === 0 ? (
                  <div className="surface-card p-6 flex flex-col items-center text-center gap-3">
                    <div className="w-14 h-14 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] flex items-center justify-center">
                      <Film className="w-6 h-6 text-[#64748B]" />
                    </div>
                    <h2 className="text-[17px] font-bold text-[#0F172A]">{t.homeEmptyTitle}</h2>
                    <p className="text-sm text-[#475569] leading-relaxed max-w-[280px]">
                      {t.homeEmptyBody}
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {filteredTutorials.map((item, idx) => (
                      <Fragment key={item.id}>
                        {renderTutorialCard(item)}
                        {showAds && (idx + 1) % 4 === 0 && renderAdSlot('home', `home-ad-${idx}`)}
                      </Fragment>
                    ))}
                  </div>
                )}

                <div className="bg-white border border-indigo-100 shadow-[0_4px_16px_rgba(15,23,42,0.05)] rounded-[16px] p-4 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-[12px] bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                    <Lightbulb className="w-4 h-4 text-[#4F46E5]" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#0F172A]">{t.quickGuideTitle}</h3>
                    <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">
                      {t.quickGuideBody}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onOpenRequestTutorial}
                  className="w-full h-12 rounded-[14px] btn-secondary text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MessageSquarePlus className="w-4 h-4 text-[#4F46E5]" />
                  <span>{t.requestTutorialBtn}</span>
                </button>
              </section>
            )}

            {/* TAB 2: SAVED */}
            {activeTab === 'saved' && (
              <section className="flex flex-col gap-4">
                <h1 className="text-xl font-bold text-[#0F172A]">{t.savedTitle}</h1>

                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-[14px] bg-white border border-[#E2E8F0] shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
                  <button
                    type="button"
                    onClick={() => setSavedSubTab('unlocked')}
                    className={`h-10 rounded-[10px] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      savedSubTab === 'unlocked'
                        ? 'btn-primary shadow-sm'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {t.savedTabUnlocked}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSavedSubTab('prompts')}
                    className={`h-10 rounded-[10px] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      savedSubTab === 'prompts'
                        ? 'btn-primary shadow-sm'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {t.savedTabPrompts}
                  </button>
                </div>

                {savedSubTab === 'unlocked' ? (
                  startedTutorials.length === 0 ? (
                    <div className="surface-card p-6 flex flex-col items-center text-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] flex items-center justify-center">
                        <PlayCircle className="w-5 h-5 text-[#64748B]" />
                      </div>
                      <h2 className="text-base font-bold text-[#0F172A]">
                        {t.savedUnlockedEmptyTitle}
                      </h2>
                      <p className="text-sm text-[#475569] leading-relaxed">
                        {t.savedUnlockedEmptyBody}
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {startedTutorials.map(renderTutorialCard)}
                    </div>
                  )
                ) : savedPrompts.length === 0 ? (
                  <div className="surface-card p-6 flex flex-col items-center text-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] flex items-center justify-center">
                      <Copy className="w-5 h-5 text-[#64748B]" />
                    </div>
                    <h2 className="text-base font-bold text-[#0F172A]">
                      {t.savedPromptsEmptyTitle}
                    </h2>
                    <p className="text-sm text-[#475569] leading-relaxed">
                      {t.savedPromptsEmptyBody}
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {savedPrompts.map((entry) => {
                      const isCopied = copiedId === `saved-${entry.id}`;
                      return (
                        <div key={entry.id} className="surface-card p-4 flex flex-col gap-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#0F172A] truncate">
                              {entry.tutorialTitle}
                            </span>
                            <button
                              type="button"
                              onClick={() => onDeletePrompt(entry.id)}
                              aria-label="Delete saved prompt"
                              className="w-8 h-8 rounded-[8px] text-[#EF4444] hover:bg-rose-50 flex items-center justify-center shrink-0 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="text-xs text-[#475569] bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] p-2.5 leading-relaxed">
                            {entry.prompt}
                          </p>
                          <button
                            type="button"
                            onClick={() => copyTextWithFeedback(`saved-${entry.id}`, entry.prompt)}
                            className="self-end h-9 px-3.5 rounded-[10px] btn-primary text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>{t.copiedBtn}</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>{t.copyPromptBtn}</span>
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* TAB 3: SHORTS ADS (VIEW-ONLY — STRICTLY NO CREDITS, NO REWARDS, NO PURCHASE BUTTONS!) */}
            {activeTab === 'shorts' && (
              <section className="flex flex-col gap-3.5">
                <div>
                  <h1 className="text-xl font-bold text-[#0F172A]">{t.shortsTitle}</h1>
                  <p className="text-xs text-[#475569] mt-0.5">{t.shortsViewOnlyNote}</p>
                </div>

                {!liveAds && !isAdFree ? (
                  <div className="min-h-[55dvh] flex items-center justify-center">
                    <div className="w-full surface-card p-6 flex flex-col items-center text-center gap-3.5">
                      <div className="w-14 h-14 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center">
                        <PlaySquare className="w-6 h-6 text-[#D97706]" />
                      </div>
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-xs font-bold text-[#B45309]">
                        {t.shortsStatus}
                      </span>
                      <p className="text-sm text-[#475569] leading-relaxed max-w-[280px]">
                        {t.shortsViewOnlyNote}
                      </p>
                    </div>
                  </div>
                ) : shortsFeed.length === 0 ? (
                  <div className="surface-card p-6 flex flex-col items-center text-center gap-3">
                    <Film className="w-6 h-6 text-[#64748B]" />
                    <p className="text-sm font-semibold text-[#0F172A]">{t.homeEmptyTitle}</p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3.5">
                    {shortsFeed.map((item, idx) => (
                      <Fragment key={item.id}>
                        <div className="surface-card overflow-hidden">
                          {item.thumbnail ? (
                            <img
                              src={item.thumbnail}
                              alt={item.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-[300px] object-cover"
                            />
                          ) : (
                            <div className="w-full h-[260px] bg-gradient-to-br from-[#0F172A] to-[#334155] flex flex-col items-center justify-center text-white p-5 text-center gap-2">
                              <PlayCircle className="w-12 h-12 opacity-90" />
                              <p className="text-sm font-bold leading-snug">{item.title}</p>
                            </div>
                          )}
                          <div className="p-3.5">
                            <p className="text-sm font-bold text-[#0F172A]">{item.title}</p>
                            <p className="text-xs text-[#475569] mt-0.5">{item.category}</p>
                          </div>
                        </div>
                        {/* 1 Sponsored Ad Card after every 3 short videos (strictly hidden for Ad-Free accounts) */}
                        {showAds &&
                          (idx + 1) % 3 === 0 &&
                          renderAdSlot('shorts', `shorts-ad-${idx}`)}
                      </Fragment>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* TAB 4: PACKAGES (Watch Ads with 15-hour reset timer lives ONLY here!) */}
            {activeTab === 'packages' && (
              <section className="flex flex-col gap-4">
                <h1 className="text-xl font-bold text-[#0F172A]">{t.packagesTitle}</h1>

                {renderReferCard()}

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

                    {/* Clean 15-hour live countdown timer (configurable by Owner) */}
                    <div className="w-full p-3.5 rounded-[14px] bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col items-center gap-1">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#475569]">
                        <Clock className="w-3.5 h-3.5 text-[#059669]" />
                        <span>
                          {resetMsRemaining > 0
                            ? t.nextResetIn
                            : `${t.resetCycleLabel} ${watchAdsResetHours}${t.hoursShort}`}
                        </span>
                      </div>
                      <span className="text-xl font-bold text-[#0F172A] tracking-wider tabular-nums">
                        {displayCountdown}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleWatchAdsInPackages}
                      className="w-full h-11 rounded-[14px] btn-emerald text-sm font-bold cursor-pointer"
                    >
                      {t.watchAdsBtn}
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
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
                                onClick={handlePaymentAction}
                                className="w-full h-10 rounded-[12px] btn-primary text-xs font-bold cursor-pointer"
                              >
                                {t.buyBtn}
                              </button>
                            </div>
                          ))}
                        </div>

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
                            onClick={handlePaymentAction}
                            className="w-full h-11 rounded-[14px] btn-primary text-sm font-semibold cursor-pointer"
                          >
                            {t.buyBtn} ₹{formatNumber(parsedCustomAmount)}
                          </button>
                        </div>
                      </div>
                    )}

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
                            onClick={handlePaymentAction}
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
                            onClick={handlePaymentAction}
                            className="w-full h-11 rounded-[14px] btn-amber text-sm font-bold cursor-pointer"
                          >
                            {t.selectBtn}
                          </button>
                        </div>
                      </div>
                    )}

                    {paidSubTab === 'ultra' && (
                      <div className="flex flex-col gap-3">
                        {/* Prominent Ad-Free callout for ULTRA PRO */}
                        <div className="p-3 rounded-[14px] bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-xs font-bold text-emerald-800">
                          <ShieldCheck className="w-4 h-4 text-[#059669] shrink-0" />
                          <span>{t.adFreeFeature}</span>
                        </div>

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
                              <p className="text-[11px] font-semibold text-[#059669] mt-0.5">
                                {t.adFreeFeature}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={handlePaymentAction}
                              className={`h-10 px-4 rounded-[12px] text-xs font-bold shrink-0 whitespace-nowrap cursor-pointer ${
                                plan.popular ? 'btn-amber' : 'btn-primary'
                              }`}
                            >
                              {t.buyBtn}
                            </button>
                          </div>
                        ))}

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
                            onClick={handlePaymentAction}
                            className="w-full h-11 rounded-[14px] btn-primary text-sm font-semibold cursor-pointer tabular-nums"
                          >
                            {t.buyBtn} ₹{formatNumber(customUltra.discounted)}
                          </button>
                        </div>

                        {/* ₹1,000 Lifetime Unlimited Card with explicit 100% Ad-Free feature */}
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
                                <p className="text-xs font-bold text-[#059669] mt-1">
                                  {t.adFreeFeature}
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
                            onClick={handlePaymentAction}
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

                <div className="surface-card p-4 flex items-center gap-3.5">
                  <AutoLogo name={name} size="md" />
                  <div className="flex-1 min-w-0">
                    <h2 className="text-base font-bold text-[#0F172A] truncate">{name}</h2>
                    <p className="text-xs text-[#475569] truncate mt-0.5">@{handle}</p>
                    <p className="text-xs font-bold text-[#B45309] tabular-nums mt-1">
                      {isOfficialViewerMode || isAdFree
                        ? t.lifetimePillLabel
                        : `${t.creditsLabel} ${formatNumber(credits)}`}
                    </p>
                  </div>
                  <div className="w-[74px] shrink-0 rounded-[14px] bg-amber-50 border border-amber-300 py-2.5 px-2 flex flex-col items-center justify-center text-center">
                    <span className="text-[11px] font-semibold text-[#92400E] leading-tight truncate max-w-full">
                      {isOfficialViewerMode || isAdFree ? t.proLifeBadge : t.planStarter}
                    </span>
                    <span className="text-sm font-bold text-[#B45309] tracking-wider leading-tight mt-0.5">
                      {t.proBoxBottom}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onOpenEditName}
                  className="w-full h-12 rounded-[14px] btn-primary text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                  <span>{t.editNameBtn}</span>
                </button>

                {!isInstalled && (
                  <button
                    type="button"
                    onClick={onInstallApp}
                    className="w-full h-12 rounded-[14px] btn-secondary text-sm font-bold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-4 h-4 text-[#4F46E5]" />
                    <span>{t.installAppBtn}</span>
                  </button>
                )}

                {renderReferCard()}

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

                <p className="text-[11px] text-[#64748B] text-center pt-1">{t.copyrightText}</p>
              </section>
            )}
          </>
        )}
      </main>

      {/* Floating pill button for Owner inside Official Viewer Mode ONLY */}
      {isOfficialViewerMode && (
        <div
          className="fixed left-1/2 -translate-x-1/2 z-40"
          style={{ bottom: 'calc(76px + env(safe-area-inset-bottom, 0px))' }}
        >
          <button
            type="button"
            onClick={onBackToOwnerStudio}
            className="h-11 px-5 rounded-full btn-amber text-xs font-bold flex items-center gap-2 shadow-[0_10px_28px_rgba(245,158,11,0.38)] whitespace-nowrap cursor-pointer"
          >
            <Clapperboard className="w-4 h-4" />
            <span>{t.backToOwnerStudio}</span>
          </button>
        </div>
      )}

      {/* Compact dismissible Install App bar at bottom of Home (hidden in Official Viewer Mode or once installed) */}
      {!isOfficialViewerMode &&
        !activeTutorial &&
        activeTab === 'home' &&
        !isInstalled &&
        !installBannerDismissed && (
          <div
            className="fixed left-1/2 -translate-x-1/2 w-full max-w-[480px] z-20 px-4 pointer-events-none"
            style={{ bottom: 'calc(74px + env(safe-area-inset-bottom, 0px))' }}
          >
            <div className="pointer-events-auto bg-white border border-[#E2E8F0] shadow-[0_8px_28px_rgba(15,23,42,0.12)] rounded-[14px] px-3 py-2.5 flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src="/icon-192.png"
                  alt={t.brandTitle}
                  className="w-8 h-8 rounded-[9px] object-cover shrink-0"
                />
                <span className="text-sm font-bold text-[#0F172A] truncate">{t.brandTitle}</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={onInstallApp}
                  className="h-9 px-3.5 rounded-[10px] btn-primary text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t.installAppBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInstallBannerDismissed(true)}
                  aria-label="Dismiss"
                  className="w-8 h-8 rounded-[9px] flex items-center justify-center text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

      {/* Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] z-30 bg-white/95 backdrop-blur-md border-t border-[#E2E8F0] shadow-[0_-4px_20px_rgba(15,23,42,0.04)] safe-bottom"
      >
        <div className="h-[64px] grid grid-cols-5 items-center px-1">
          <button
            type="button"
            onClick={() => {
              setActiveTutorial(null);
              setActiveTab('home');
            }}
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
            onClick={() => {
              setActiveTutorial(null);
              setActiveTab('saved');
            }}
            className={`h-full flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'saved' ? 'text-[#4F46E5]' : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            <Bookmark className="w-5 h-5" />
            <span className="text-[11px] font-semibold leading-none whitespace-nowrap">
              {t.navSaved}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTutorial(null);
              setActiveTab('shorts');
            }}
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
            onClick={() => {
              setActiveTutorial(null);
              setActiveTab('packages');
            }}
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
            onClick={() => {
              setActiveTutorial(null);
              setActiveTab('you');
            }}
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
