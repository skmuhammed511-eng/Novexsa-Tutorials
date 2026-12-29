import { useState } from 'react';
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
  Eye,
  ExternalLink,
  Copy,
  Check,
  Trash2,
  Lightbulb,
  MessageSquarePlus,
  Download,
  X,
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
  livePaymentsAndAds: boolean;
  testViewerMode: boolean;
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
  livePaymentsAndAds,
  testViewerMode,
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
  onExitTestViewerMode,
  onTriggerComingSoon,
}: MainAppProps) {
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [selectedChip, setSelectedChip] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedSubTab, setSavedSubTab] = useState<SavedSubTab>('unlocked');
  const [packageSwitch, setPackageSwitch] = useState<PackageSwitch>('paid');
  const [paidSubTab, setPaidSubTab] = useState<PaidSubTab>('ultra');
  const [customAmount, setCustomAmount] = useState('25');
  const [customMonths, setCustomMonths] = useState(4);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [installBannerDismissed, setInstallBannerDismissed] = useState(false);

  const country = COUNTRIES.find((c) => c.code === countryCode) ?? COUNTRIES[0];
  const referralCode = `NX-${(handle || 'USER').slice(0, 6).toUpperCase()}`;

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
      // Fallback if clipboard blocked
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
    onTriggerComingSoon(livePaymentsAndAds ? undefined : t.comingSoonBody);
  };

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
              {t.referValueBadge}
            </span>
          </div>
          <p className="text-xs text-[#475569] mt-1 leading-relaxed">{t.referSubtitle}</p>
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
    const hasPrompt = Boolean(item.masterPrompt && item.masterPrompt.trim());
    const isCopied = copiedId === `tut-${item.id}`;

    return (
      <div key={item.id} className="surface-card p-4 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-[12px] bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
              <PlayCircle className="w-5 h-5 text-[#4F46E5]" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[#0F172A] leading-snug">{item.title}</h3>
              <p className="text-xs text-[#475569] mt-0.5">{item.category}</p>
            </div>
          </div>

          {item.url ? (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onAdvanceProgress(item.id)}
              className="w-9 h-9 rounded-[10px] bg-indigo-50 border border-indigo-200 flex items-center justify-center text-[#4F46E5] shrink-0"
              aria-label={item.title}
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          ) : (
            <button
              type="button"
              onClick={() => onAdvanceProgress(item.id)}
              className="h-9 px-3 rounded-[10px] btn-primary text-[11px] font-bold shrink-0 cursor-pointer"
            >
              {t.markCompleteBtn}
            </button>
          )}
        </div>

        {/* Watch Progress bar */}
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

        {/* Optional Master Prompt copy (saves into Saved > Prompt History) */}
        {hasPrompt && (
          <div className="p-2.5 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-2">
            <p className="text-xs text-[#475569] truncate flex-1 min-w-0">{item.masterPrompt}</p>
            <button
              type="button"
              onClick={() =>
                copyTextWithFeedback(`tut-${item.id}`, item.masterPrompt || '', item.title)
              }
              className="h-8 px-2.5 rounded-[9px] bg-white border border-[#CBD5E1] hover:border-[#4F46E5] text-[11px] font-bold text-[#0F172A] flex items-center gap-1 shrink-0 cursor-pointer whitespace-nowrap"
            >
              {isCopied ? (
                <>
                  <Check className="w-3 h-3 text-[#059669]" />
                  <span className="text-[#059669]">{t.copiedBtn}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>{t.copyPromptBtn}</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-dvh flex flex-col">
      {/* Fixed Top Header Bar (center completely clear for camera notch / punch-hole) */}
      <header className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] z-30 bg-[#F8FAFC]/95 backdrop-blur-md border-b border-[#E2E8F0] safe-top">
        <div className="h-[60px] px-4 flex items-center justify-between">
          {/* Top-Left: Styled Credits pill */}
          <button
            type="button"
            onClick={() => setActiveTab('packages')}
            className="h-10 px-3.5 rounded-full bg-white border border-[#E2E8F0] shadow-[0_4px_14px_rgba(15,23,42,0.06)] hover:border-indigo-300 flex items-center gap-2 transition-colors cursor-pointer shrink-0"
          >
            <Coins className="w-4 h-4 text-[#D97706] shrink-0" />
            <span className="text-xs font-bold text-[#0F172A] tabular-nums whitespace-nowrap">
              {t.creditsLabel} {formatNumber(credits)}
            </span>
          </button>

          {/* Center intentionally left completely empty for front camera / punch-hole clearance */}

          {/* Top-Right: ONE rounded box containing Gift, Notification, and Menu with vertical dividers */}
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
          paddingTop: 'calc(72px + env(safe-area-inset-top, 0px))',
          paddingBottom:
            activeTab === 'home' && !isInstalled && !installBannerDismissed
              ? 'calc(148px + env(safe-area-inset-bottom, 0px))'
              : 'calc(84px + env(safe-area-inset-bottom, 0px))',
        }}
      >
        {/* Test Viewer Mode banner */}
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

        {/* TAB 1: HOME (Search bar + YouTube-style Category Chips + Tutorials / Empty State + Quick Guide + Request Tutorial) */}
        {activeTab === 'home' && (
          <section className="flex flex-col gap-3.5">
            {/* Search Bar */}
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

            {/* YouTube-style horizontally scrollable Category Chips */}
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

            {/* Tutorial Cards or Clean Empty State */}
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
                {filteredTutorials.map(renderTutorialCard)}
              </div>
            )}

            {/* Compact Quick Guide Tip Card */}
            <div className="bg-white border border-indigo-100 shadow-[0_4px_16px_rgba(15,23,42,0.05)] rounded-[16px] p-4 flex items-start gap-3">
              <div className="w-9 h-9 rounded-[12px] bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                <Lightbulb className="w-4 h-4 text-[#4F46E5]" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-[#0F172A]">{t.quickGuideTitle}</h3>
                <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">{t.quickGuideBody}</p>
              </div>
            </div>

            {/* Request a Tutorial button */}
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

        {/* TAB 2: SAVED (Unlocked Videos | Prompt History) */}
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
                onClick={handlePaymentAction}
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
                <button
                  type="button"
                  onClick={handlePaymentAction}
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
                  {t.creditsLabel} {formatNumber(credits)}
                </p>
              </div>
              <div className="w-[74px] shrink-0 rounded-[14px] bg-amber-50 border border-amber-300 py-2.5 px-2 flex flex-col items-center justify-center text-center">
                <span className="text-[11px] font-semibold text-[#92400E] leading-tight truncate max-w-full">
                  {t.planStarter}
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

            {/* Clean "Install App" button strictly without extra text (hidden once installed) */}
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
      </main>

      {/* Compact dismissible Install bar at bottom of Home (icon + app name + strictly "Install App") */}
      {activeTab === 'home' && !isInstalled && !installBannerDismissed && (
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

      {/* Fixed Bottom Navigation Bar (Home, Saved, Shorts Ads, Packages, You) */}
      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] z-30 bg-white/95 backdrop-blur-md border-t border-[#E2E8F0] shadow-[0_-4px_20px_rgba(15,23,42,0.04)] safe-bottom"
      >
        <div className="h-[64px] grid grid-cols-5 items-center px-1">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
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
            onClick={() => setActiveTab('saved')}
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
            onClick={() => setActiveTab('shorts')}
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
            onClick={() => setActiveTab('packages')}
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
            onClick={() => setActiveTab('you')}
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
