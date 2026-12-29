import { useState, useEffect } from 'react';
import {
  Film,
  Tags,
  Gift,
  Bell,
  MessageSquarePlus,
  BarChart3,
  Timer,
  SlidersHorizontal,
  ArrowLeft,
  Eye,
  LogOut,
  Plus,
  Trash2,
  Pencil,
  Check,
  CheckCircle2,
  Loader2,
  ChevronDown,
  ChevronRight,
  CreditCard,
  Share2,
  Tv,
  Users,
  Send,
  RotateCcw,
} from 'lucide-react';
import {
  saveAppSettings,
  publishTutorialToFirestore,
  updateTutorialInFirestore,
  deleteTutorialFromFirestore,
  createGiftCode,
  deleteGiftCode,
  subscribeGiftOffers,
  createGiftOffer,
  updateGiftOffer,
  deleteGiftOffer,
  broadcastNotification,
  deleteNotification,
  deleteTutorialRequest,
  subscribeGiftCodes,
  subscribeNotifications,
  subscribeTutorialRequests,
  subscribeUsersSummary,
  type TutorialItem,
  type NamedPrompt,
  type GiftCodeItem,
  type GiftOfferItem,
  type NotificationItem,
  type TutorialRequestItem,
  type RemoteAppSettings,
} from '../lib/firebase';
import { formatNumber } from '../data/i18n';

type OwnerSection =
  | 'home'
  | 'videos'
  | 'categories'
  | 'gifts_alerts'
  | 'requests'
  | 'analytics'
  | 'timers'
  | 'toggles';

interface OwnerStudioProps {
  ownerEmail: string;
  settings: RemoteAppSettings;
  tutorials: TutorialItem[];
  onUpdateSettings: (partial: Partial<RemoteAppSettings>) => void;
  onOpenOfficialViewerMode: () => void;
  onResetOwnerLoginState: () => void;
  onSignOut: () => void;
}

export function OwnerStudio({
  ownerEmail,
  settings,
  tutorials,
  onUpdateSettings,
  onOpenOfficialViewerMode,
  onResetOwnerLoginState,
  onSignOut,
}: OwnerStudioProps) {
  const [section, setSection] = useState<OwnerSection>('home');

  // Remote admin collections
  const [giftOffers, setGiftOffers] = useState<GiftOfferItem[]>([]);
  const [giftCodes, setGiftCodes] = useState<GiftCodeItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [requests, setRequests] = useState<TutorialRequestItem[]>([]);
  const [analytics, setAnalytics] = useState({ totalUsers: 0, activePlans: 0, totalReferrals: 0 });

  // Videos & Master Prompts state
  const [editingTutId, setEditingTutId] = useState<string | null>(null);
  const [tutTitle, setTutTitle] = useState('');
  const [tutCat, setTutCat] = useState(settings.categories[0] ?? 'Video Editing');
  const [tutThumb, setTutThumb] = useState('');
  const [tutUrl, setTutUrl] = useState('');
  const [tutDesc, setTutDesc] = useState('');
  const [tutPrompts, setTutPrompts] = useState<NamedPrompt[]>([
    { id: 'p-1', name: 'Master Prompt 1', text: '' },
  ]);
  const [savingTut, setSavingTut] = useState(false);
  const [tutStatus, setTutStatus] = useState('');

  // Categories state
  const [newCat, setNewCat] = useState('');
  const [editCatIdx, setEditCatIdx] = useState<number | null>(null);
  const [editCatVal, setEditCatVal] = useState('');

  // Live Gift / Discount Offers state
  const [editingOfferId, setEditingOfferId] = useState<string | null>(null);
  const [offerTitle, setOfferTitle] = useState('');
  const [offerType, setOfferType] = useState<'free_gift' | 'discount_offer'>('discount_offer');
  const [offerOriginalPrice, setOfferOriginalPrice] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [offerDesc, setOfferDesc] = useState('');
  const [offerActive, setOfferActive] = useState(true);
  const [savingOffer, setSavingOffer] = useState(false);

  // Gifts & Alerts state
  const [giftCodeInput, setGiftCodeInput] = useState('');
  const [giftCreditsInput, setGiftCreditsInput] = useState('50');
  const [alertTitle, setAlertTitle] = useState('');
  const [alertBody, setAlertBody] = useState('');
  const [giftsFeedback, setGiftsFeedback] = useState('');

  // Referral & Ad Timer state
  const [bonusDraft, setBonusDraft] = useState(String(settings.referralBonusCredits));
  const [resetHoursDraft, setResetHoursDraft] = useState(String(settings.watchAdsResetHours));
  const [timerSavedMsg, setTimerSavedMsg] = useState('');

  useEffect(() => {
    const u0 = subscribeGiftOffers(setGiftOffers);
    const u1 = subscribeGiftCodes(setGiftCodes);
    const u2 = subscribeNotifications(setNotifications);
    const u3 = subscribeTutorialRequests(setRequests);
    const u4 = subscribeUsersSummary(setAnalytics);
    return () => {
      u0();
      u1();
      u2();
      u3();
      u4();
    };
  }, []);

  useEffect(() => {
    setBonusDraft(String(settings.referralBonusCredits));
    setResetHoursDraft(String(settings.watchAdsResetHours));
  }, [settings.referralBonusCredits, settings.watchAdsResetHours]);

  const resetTutorialForm = () => {
    setEditingTutId(null);
    setTutTitle('');
    setTutCat(settings.categories[0] ?? 'Video Editing');
    setTutThumb('');
    setTutUrl('');
    setTutDesc('');
    setTutPrompts([{ id: `p-${Date.now()}`, name: 'Master Prompt 1', text: '' }]);
    setTutStatus('');
  };

  const startEditTutorial = (item: TutorialItem) => {
    setEditingTutId(item.id);
    setTutTitle(item.title);
    setTutCat(item.category);
    setTutThumb(item.thumbnail ?? '');
    setTutUrl(item.url ?? '');
    setTutDesc(item.description ?? '');
    if (item.prompts && item.prompts.length > 0) {
      setTutPrompts(item.prompts);
    } else if (item.masterPrompt) {
      setTutPrompts([{ id: 'p-1', name: 'Master Prompt 1', text: item.masterPrompt }]);
    } else {
      setTutPrompts([{ id: 'p-1', name: 'Master Prompt 1', text: '' }]);
    }
    setTutStatus('');
  };

  const handleSaveTutorial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tutTitle.trim()) return;
    setSavingTut(true);
    setTutStatus('');
    const payload = {
      title: tutTitle,
      category: tutCat,
      thumbnail: tutThumb,
      url: tutUrl,
      description: tutDesc,
      prompts: tutPrompts.filter((p) => p.text.trim()),
    };
    const res = editingTutId
      ? await updateTutorialInFirestore(editingTutId, payload)
      : await publishTutorialToFirestore(payload);
    setSavingTut(false);
    if (res.ok) {
      setTutStatus(editingTutId ? 'Tutorial updated in Firestore.' : 'Tutorial published to Firestore.');
      resetTutorialForm();
    } else {
      setTutStatus(`Firestore write failed (${res.error}). Check Firestore rules.`);
    }
  };

  const handleAddCategory = async () => {
    const trimmed = newCat.trim();
    if (!trimmed || settings.categories.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      return;
    }
    const next = [...settings.categories, trimmed];
    onUpdateSettings({ categories: next });
    setNewCat('');
    await saveAppSettings({ categories: next });
  };

  const handleSaveCategoryEdit = async (idx: number) => {
    const trimmed = editCatVal.trim();
    if (!trimmed) {
      setEditCatIdx(null);
      return;
    }
    const next = settings.categories.map((c, i) => (i === idx ? trimmed : c));
    onUpdateSettings({ categories: next });
    setEditCatIdx(null);
    await saveAppSettings({ categories: next });
  };

  const handleDeleteCategory = async (idx: number) => {
    if (settings.categories.length <= 1) return;
    const next = settings.categories.filter((_, i) => i !== idx);
    onUpdateSettings({ categories: next });
    await saveAppSettings({ categories: next });
  };

  const resetOfferForm = () => {
    setEditingOfferId(null);
    setOfferTitle('');
    setOfferType('discount_offer');
    setOfferOriginalPrice('');
    setOfferPrice('');
    setOfferDesc('');
    setOfferActive(true);
  };

  const startEditOffer = (offer: GiftOfferItem) => {
    setEditingOfferId(offer.id);
    setOfferTitle(offer.title);
    setOfferType(offer.type);
    setOfferOriginalPrice(offer.originalPrice ?? '');
    setOfferPrice(offer.offerPrice);
    setOfferDesc(offer.description);
    setOfferActive(offer.active);
    setGiftsFeedback('');
  };

  const handleSaveOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerTitle.trim() || !offerPrice.trim()) return;
    setSavingOffer(true);
    setGiftsFeedback('');
    const payload = {
      title: offerTitle,
      type: offerType,
      originalPrice: offerOriginalPrice,
      offerPrice,
      description: offerDesc,
      active: offerActive,
    };
    const res = editingOfferId
      ? await updateGiftOffer(editingOfferId, payload)
      : await createGiftOffer(payload);
    setSavingOffer(false);
    if (res.ok) {
      setGiftsFeedback(
        editingOfferId ? 'Offer updated in Firestore.' : 'Offer published to Gift modal.'
      );
      resetOfferForm();
    } else {
      setGiftsFeedback(`Could not save offer (${res.error}). Check Firestore rules.`);
    }
  };

  const handleToggleOfferVisibility = async (offer: GiftOfferItem) => {
    await updateGiftOffer(offer.id, { active: !offer.active });
  };

  const handleCreateGift = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!giftCodeInput.trim()) return;
    const ok = await createGiftCode(giftCodeInput, Number(giftCreditsInput) || 50);
    setGiftCodeInput('');
    setGiftsFeedback(ok ? 'Gift code created.' : 'Could not save gift code. Check Firestore rules.');
  };

  const handleBroadcastAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertTitle.trim() || !alertBody.trim()) return;
    const ok = await broadcastNotification(alertTitle, alertBody);
    setAlertTitle('');
    setAlertBody('');
    setGiftsFeedback(ok ? 'Notification broadcast sent.' : 'Could not send notification. Check Firestore rules.');
  };

  const handleSaveTimerSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const bonus = Math.max(0, Math.round(Number(bonusDraft) || 0));
    const hours = Math.max(1, Math.min(72, Math.round(Number(resetHoursDraft) || 15)));
    onUpdateSettings({ referralBonusCredits: bonus, watchAdsResetHours: hours });
    const ok = await saveAppSettings({ referralBonusCredits: bonus, watchAdsResetHours: hours });
    setTimerSavedMsg(ok ? 'Settings saved to Firebase.' : 'Updated locally. Deploy Firestore rules to sync.');
  };

  const handleToggleMaster = async (
    key: 'liveAds' | 'livePayments' | 'referAndEarnEnabled'
  ) => {
    const nextVal = !settings[key];
    onUpdateSettings({ [key]: nextVal });
    await saveAppSettings({ [key]: nextVal });
  };

  const dashboardItems: {
    id: OwnerSection;
    title: string;
    subtitle: string;
    icon: typeof Film;
    color: string;
    bg: string;
  }[] = [
    {
      id: 'videos',
      title: 'Manage Videos & Master Prompts',
      subtitle: `${tutorials.length} published`,
      icon: Film,
      color: 'text-[#4F46E5]',
      bg: 'bg-indigo-50 border-indigo-100',
    },
    {
      id: 'categories',
      title: 'Manage Categories',
      subtitle: `${settings.categories.length} active chips`,
      icon: Tags,
      color: 'text-[#059669]',
      bg: 'bg-emerald-50 border-emerald-100',
    },
    {
      id: 'gifts_alerts',
      title: 'Manage Gifts & Notifications',
      subtitle: `${giftOffers.length} offers, ${giftCodes.length} codes, ${notifications.length} alerts`,
      icon: Gift,
      color: 'text-[#D97706]',
      bg: 'bg-amber-50 border-amber-100',
    },
    {
      id: 'requests',
      title: 'Tutorial Requests',
      subtitle: `${requests.length} submitted`,
      icon: MessageSquarePlus,
      color: 'text-[#4F46E5]',
      bg: 'bg-indigo-50 border-indigo-100',
    },
    {
      id: 'analytics',
      title: 'Users & Analytics',
      subtitle: `${analytics.totalUsers} users`,
      icon: BarChart3,
      color: 'text-[#059669]',
      bg: 'bg-emerald-50 border-emerald-100',
    },
    {
      id: 'timers',
      title: 'Referral & 15-Hour Ad Timer Settings',
      subtitle: `${settings.referralBonusCredits} bonus, ${settings.watchAdsResetHours}h reset`,
      icon: Timer,
      color: 'text-[#D97706]',
      bg: 'bg-amber-50 border-amber-100',
    },
    {
      id: 'toggles',
      title: 'Master Toggles',
      subtitle: 'Live Ads, Live Payments, Referrals (default OFF)',
      icon: SlidersHorizontal,
      color: 'text-[#EF4444]',
      bg: 'bg-rose-50 border-rose-100',
    },
  ];

  return (
    <div className="min-h-dvh flex flex-col bg-[#F8FAFC]">
      {/* Dedicated Standalone Owner Studio Header (NO viewer icons, NO credits, NO bottom nav) */}
      <header className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] z-30 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] safe-top">
        <div className="h-[60px] px-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/icon.png"
              alt="Novexa Learn"
              className="w-9 h-9 rounded-[10px] object-contain shrink-0 shadow-sm"
            />
            <div className="min-w-0">
              <h1 className="text-sm font-bold text-[#0F172A] truncate leading-tight">
                Novexa Learn — Owner Studio
              </h1>
              <p className="text-[11px] text-[#475569] truncate leading-tight">
                {ownerEmail || 'Admin Console'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            aria-label="Sign out owner"
            className="h-9 px-3 rounded-[11px] btn-secondary text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Exit</span>
          </button>
        </div>
      </header>

      <main
        className="flex-1 px-4 flex flex-col gap-4 animate-fade-in"
        style={{
          paddingTop: 'calc(76px + env(safe-area-inset-top, 0px))',
          paddingBottom: 'calc(28px + env(safe-area-inset-bottom, 0px))',
        }}
      >
        {/* HOME: 7 Dedicated Management Action Buttons + Open Official Viewer Mode */}
        {section === 'home' && (
          <>
            <button
              type="button"
              onClick={onOpenOfficialViewerMode}
              className="w-full h-13 rounded-[16px] btn-primary px-4 flex items-center justify-center gap-2.5 text-[14px] font-bold cursor-pointer"
            >
              <Eye className="w-5 h-5 shrink-0" />
              <span>Go to Official Channel / Viewer Mode</span>
            </button>

            <div className="flex flex-col gap-2.5">
              {dashboardItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSection(item.id)}
                    className="w-full surface-card hover:border-indigo-300 p-4 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-[12px] border flex items-center justify-center shrink-0 ${item.bg}`}
                      >
                        <Icon className={`w-5 h-5 ${item.color}`} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#0F172A] leading-snug">
                          {item.title}
                        </p>
                        <p className="text-xs text-[#475569] mt-0.5 tabular-nums">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#94A3B8] shrink-0" />
                  </button>
                );
              })}
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={onResetOwnerLoginState}
                className="w-full h-12 rounded-[14px] bg-white border border-rose-200 hover:bg-rose-50 px-4 flex items-center justify-center gap-2 text-xs font-bold text-[#DC2626] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span>Reset Owner Login State</span>
              </button>
            </div>
          </>
        )}

        {/* Back Button for Sub-Sections */}
        {section !== 'home' && (
          <button
            type="button"
            onClick={() => setSection('home')}
            className="self-start h-10 px-3.5 rounded-[12px] btn-secondary text-xs font-semibold flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </button>
        )}

        {/* SECTION 1: MANAGE VIDEOS & MASTER PROMPTS */}
        {section === 'videos' && (
          <div className="flex flex-col gap-4">
            <form onSubmit={handleSaveTutorial} className="surface-card p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#0F172A]">
                  {editingTutId ? 'Edit Tutorial' : 'Add New Tutorial'}
                </h2>
                {editingTutId && (
                  <button
                    type="button"
                    onClick={resetTutorialForm}
                    className="text-xs font-semibold text-[#4F46E5] cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <input
                type="text"
                value={tutTitle}
                onChange={(e) => setTutTitle(e.target.value)}
                placeholder="Tutorial title"
                className="w-full h-11 px-3.5 rounded-[12px] bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#4F46E5]"
              />

              <div className="relative">
                <select
                  value={tutCat}
                  onChange={(e) => setTutCat(e.target.value)}
                  className="w-full h-11 pl-3.5 pr-9 rounded-[12px] bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] appearance-none focus:outline-none focus:border-[#4F46E5]"
                >
                  {settings.categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[#64748B] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
              </div>

              <input
                type="url"
                value={tutThumb}
                onChange={(e) => setTutThumb(e.target.value)}
                placeholder="Thumbnail URL (optional)"
                className="w-full h-11 px-3.5 rounded-[12px] bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#4F46E5]"
              />

              <input
                type="url"
                value={tutUrl}
                onChange={(e) => setTutUrl(e.target.value)}
                placeholder="Video URL (optional)"
                className="w-full h-11 px-3.5 rounded-[12px] bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#4F46E5]"
              />

              <textarea
                value={tutDesc}
                onChange={(e) => setTutDesc(e.target.value)}
                rows={2}
                placeholder="Video description"
                className="w-full p-3 rounded-[12px] bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] placeholder:text-[#94A3B8] resize-none focus:outline-none focus:border-[#4F46E5]"
              />

              {/* Multiple Named Copyable Master Prompts */}
              <div className="flex flex-col gap-2 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#334155]">Named Master Prompts</span>
                  <button
                    type="button"
                    onClick={() =>
                      setTutPrompts((prev) => [
                        ...prev,
                        {
                          id: `p-${Date.now()}`,
                          name: `Master Prompt ${prev.length + 1}`,
                          text: '',
                        },
                      ])
                    }
                    className="h-8 px-2.5 rounded-[9px] bg-indigo-50 border border-indigo-200 text-xs font-bold text-[#4F46E5] flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Prompt</span>
                  </button>
                </div>

                {tutPrompts.map((p, idx) => (
                  <div
                    key={p.id}
                    className="p-2.5 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col gap-2"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={p.name}
                        onChange={(e) =>
                          setTutPrompts((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, name: e.target.value } : item
                            )
                          )
                        }
                        placeholder="Prompt name"
                        className="flex-1 min-w-0 h-9 px-2.5 rounded-[9px] bg-white border border-[#CBD5E1] text-xs font-semibold text-[#0F172A] focus:outline-none focus:border-[#4F46E5]"
                      />
                      {tutPrompts.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setTutPrompts((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label="Remove prompt"
                          className="w-8 h-8 rounded-[8px] text-[#EF4444] hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <textarea
                      value={p.text}
                      rows={2}
                      onChange={(e) =>
                        setTutPrompts((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, text: e.target.value } : item
                          )
                        )
                      }
                      placeholder="Paste copyable prompt text"
                      className="w-full p-2.5 rounded-[9px] bg-white border border-[#CBD5E1] text-xs text-[#0F172A] placeholder:text-[#94A3B8] resize-none focus:outline-none focus:border-[#4F46E5]"
                    />
                  </div>
                ))}
              </div>

              {tutStatus && (
                <div className="flex items-start gap-2 p-2.5 rounded-[12px] bg-indigo-50 border border-indigo-200 text-xs text-indigo-800">
                  <CheckCircle2 className="w-4 h-4 text-[#4F46E5] shrink-0 mt-0.5" />
                  <span>{tutStatus}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={savingTut || !tutTitle.trim()}
                className="w-full h-11 rounded-[12px] btn-primary text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {savingTut ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span>{editingTutId ? 'Save Changes' : 'Publish Tutorial'}</span>
              </button>
            </form>

            {/* Published tutorials list */}
            <div className="flex flex-col gap-2.5">
              <h3 className="text-sm font-bold text-[#0F172A]">Published Tutorials</h3>
              {tutorials.length === 0 ? (
                <div className="surface-card p-5 text-center text-xs text-[#475569]">
                  No tutorials published yet.
                </div>
              ) : (
                tutorials.map((item) => (
                  <div
                    key={item.id}
                    className="surface-card p-3.5 flex items-center justify-between gap-2.5"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0F172A] truncate">{item.title}</p>
                      <p className="text-xs text-[#475569] mt-0.5">
                        {item.category} · {(item.prompts?.length ?? (item.masterPrompt ? 1 : 0))} prompts
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditTutorial(item)}
                        aria-label="Edit tutorial"
                        className="w-8 h-8 rounded-[9px] text-[#4F46E5] hover:bg-indigo-50 flex items-center justify-center cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTutorialFromFirestore(item.id)}
                        aria-label="Delete tutorial"
                        className="w-8 h-8 rounded-[9px] text-[#EF4444] hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* SECTION 2: MANAGE CATEGORIES */}
        {section === 'categories' && (
          <div className="surface-card p-4 flex flex-col gap-3">
            <h2 className="text-base font-bold text-[#0F172A]">Manage Categories</h2>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newCat}
                onChange={(e) => setNewCat(e.target.value)}
                placeholder="New category name"
                className="flex-1 min-w-0 h-11 px-3 rounded-[12px] bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#4F46E5]"
              />
              <button
                type="button"
                onClick={handleAddCategory}
                disabled={!newCat.trim()}
                className="h-11 px-4 rounded-[12px] btn-primary text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer disabled:opacity-50"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </div>

            <div className="flex flex-col gap-2">
              {settings.categories.map((cat, idx) => (
                <div
                  key={`${cat}-${idx}`}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0]"
                >
                  {editCatIdx === idx ? (
                    <>
                      <input
                        type="text"
                        value={editCatVal}
                        onChange={(e) => setEditCatVal(e.target.value)}
                        className="flex-1 min-w-0 h-9 px-2.5 rounded-[8px] bg-white border border-[#4F46E5] text-sm text-[#0F172A] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveCategoryEdit(idx)}
                        className="w-9 h-9 rounded-[8px] bg-emerald-50 text-[#059669] flex items-center justify-center cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="flex-1 min-w-0 text-sm font-semibold text-[#0F172A] truncate">
                        {cat}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setEditCatIdx(idx);
                          setEditCatVal(cat);
                        }}
                        className="w-8 h-8 rounded-[8px] text-[#4F46E5] hover:bg-indigo-50 flex items-center justify-center cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(idx)}
                        disabled={settings.categories.length <= 1}
                        className="w-8 h-8 rounded-[8px] text-[#EF4444] hover:bg-rose-50 flex items-center justify-center cursor-pointer disabled:opacity-35"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SECTION 3: MANAGE GIFTS, OFFERS & NOTIFICATIONS */}
        {section === 'gifts_alerts' && (
          <div className="flex flex-col gap-4">
            {/* Live Gift / Discount Offers Manager */}
            <form onSubmit={handleSaveOffer} className="surface-card p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                  <Gift className="w-4 h-4 text-[#D97706]" />
                  <span>{editingOfferId ? 'Edit Gift / Offer' : 'Create Live Gift / Offer'}</span>
                </h2>
                {editingOfferId && (
                  <button
                    type="button"
                    onClick={resetOfferForm}
                    className="text-xs font-semibold text-[#4F46E5] cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <input
                type="text"
                value={offerTitle}
                onChange={(e) => setOfferTitle(e.target.value)}
                placeholder="Offer title (e.g. Ultra Pro Special Discount)"
                className="w-full h-11 px-3 rounded-[12px] bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#4F46E5]"
              />

              <div className="relative">
                <select
                  value={offerType}
                  onChange={(e) =>
                    setOfferType(
                      e.target.value === 'free_gift' ? 'free_gift' : 'discount_offer'
                    )
                  }
                  className="w-full h-11 pl-3 pr-9 rounded-[12px] bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] appearance-none focus:outline-none focus:border-[#4F46E5]"
                >
                  <option value="discount_offer">Discounted Subscription Offer</option>
                  <option value="free_gift">Free Credit Gift</option>
                </select>
                <ChevronDown className="w-4 h-4 text-[#64748B] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={offerOriginalPrice}
                  onChange={(e) => setOfferOriginalPrice(e.target.value)}
                  placeholder="Original price (optional)"
                  className="h-11 px-3 rounded-[12px] bg-[#F8FAFC] border border-[#CBD5E1] text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#4F46E5]"
                />
                <input
                  type="text"
                  value={offerPrice}
                  onChange={(e) => setOfferPrice(e.target.value)}
                  placeholder="Offer price / Credits"
                  className="h-11 px-3 rounded-[12px] bg-[#F8FAFC] border border-[#CBD5E1] text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#4F46E5]"
                />
              </div>

              <textarea
                value={offerDesc}
                onChange={(e) => setOfferDesc(e.target.value)}
                rows={2}
                placeholder="Short description / expiry note"
                className="w-full p-3 rounded-[12px] bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] placeholder:text-[#94A3B8] resize-none focus:outline-none focus:border-[#4F46E5]"
              />

              <button
                type="button"
                onClick={() => setOfferActive((v) => !v)}
                className="w-full px-3 py-2.5 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between cursor-pointer"
              >
                <span className="text-xs font-bold text-[#0F172A]">Visibility in Gift Modal</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    offerActive
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : 'bg-slate-200 text-[#475569]'
                  }`}
                >
                  {offerActive ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="submit"
                disabled={savingOffer || !offerTitle.trim() || !offerPrice.trim()}
                className="w-full h-11 rounded-[12px] btn-primary text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {savingOffer && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{editingOfferId ? 'Update Offer' : 'Publish Offer'}</span>
              </button>

              {giftOffers.length > 0 && (
                <div className="flex flex-col gap-2 pt-1">
                  {giftOffers.map((offer) => (
                    <div
                      key={offer.id}
                      className="p-3 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#0F172A] truncate">
                          {offer.title}
                        </p>
                        <p className="text-[11px] text-[#475569] mt-0.5">
                          {offer.type === 'discount_offer' ? 'Discount Offer' : 'Free Gift'} ·{' '}
                          {offer.originalPrice ? `${offer.originalPrice} → ` : ''}
                          {offer.offerPrice}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleOfferVisibility(offer)}
                          className={`px-2 py-1 rounded-[7px] text-[10px] font-bold cursor-pointer ${
                            offer.active
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-200 text-[#475569]'
                          }`}
                        >
                          {offer.active ? 'ON' : 'OFF'}
                        </button>
                        <button
                          type="button"
                          onClick={() => startEditOffer(offer)}
                          aria-label="Edit offer"
                          className="w-7 h-7 rounded-[8px] text-[#4F46E5] hover:bg-indigo-50 flex items-center justify-center cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteGiftOffer(offer.id)}
                          aria-label="Delete offer"
                          className="w-7 h-7 rounded-[8px] text-[#EF4444] hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </form>

            {/* Separate Promo / Redeem Code Creator */}
            <form onSubmit={handleCreateGift} className="surface-card p-4 flex flex-col gap-3">
              <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                <Gift className="w-4 h-4 text-[#D97706]" />
                <span>Create Promo / Redeem Code</span>
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={giftCodeInput}
                  onChange={(e) => setGiftCodeInput(e.target.value.toUpperCase())}
                  placeholder="PROMO2026"
                  className="h-11 px-3 rounded-[12px] bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] uppercase focus:outline-none focus:border-[#4F46E5]"
                />
                <input
                  type="number"
                  min={1}
                  value={giftCreditsInput}
                  onChange={(e) => setGiftCreditsInput(e.target.value)}
                  placeholder="Credits"
                  className="h-11 px-3 rounded-[12px] bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] tabular-nums focus:outline-none focus:border-[#4F46E5]"
                />
              </div>
              <button
                type="submit"
                disabled={!giftCodeInput.trim()}
                className="w-full h-11 rounded-[12px] btn-amber text-sm font-bold cursor-pointer disabled:opacity-50"
              >
                Create Code
              </button>

              {giftCodes.length > 0 && (
                <div className="flex flex-col gap-1.5 pt-1">
                  {giftCodes.map((g) => (
                    <div
                      key={g.id}
                      className="flex items-center justify-between px-3 py-2 rounded-[10px] bg-[#F8FAFC] border border-[#E2E8F0]"
                    >
                      <span className="text-xs font-bold text-[#0F172A] tabular-nums">
                        {g.code} — {formatNumber(g.credits)} Credits
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteGiftCode(g.id)}
                        className="w-7 h-7 rounded-[8px] text-[#EF4444] hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </form>

            <form onSubmit={handleBroadcastAlert} className="surface-card p-4 flex flex-col gap-3">
              <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#4F46E5]" />
                <span>Broadcast Notification</span>
              </h2>
              <input
                type="text"
                value={alertTitle}
                onChange={(e) => setAlertTitle(e.target.value)}
                placeholder="Alert title"
                className="w-full h-11 px-3 rounded-[12px] bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#4F46E5]"
              />
              <textarea
                value={alertBody}
                onChange={(e) => setAlertBody(e.target.value)}
                rows={2}
                placeholder="Message for viewers"
                className="w-full p-3 rounded-[12px] bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] resize-none focus:outline-none focus:border-[#4F46E5]"
              />
              <button
                type="submit"
                disabled={!alertTitle.trim() || !alertBody.trim()}
                className="w-full h-11 rounded-[12px] btn-primary text-sm font-bold cursor-pointer disabled:opacity-50"
              >
                Send Broadcast
              </button>

              {notifications.length > 0 && (
                <div className="flex flex-col gap-1.5 pt-1">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className="flex items-start justify-between gap-2 px-3 py-2 rounded-[10px] bg-[#F8FAFC] border border-[#E2E8F0]"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#0F172A] truncate">{n.title}</p>
                        <p className="text-[11px] text-[#475569] leading-snug">{n.message}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteNotification(n.id)}
                        className="w-7 h-7 rounded-[8px] text-[#EF4444] hover:bg-rose-50 flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </form>

            {giftsFeedback && (
              <div className="p-3 rounded-[12px] bg-indigo-50 border border-indigo-200 text-xs text-indigo-800">
                {giftsFeedback}
              </div>
            )}
          </div>
        )}

        {/* SECTION 4: TUTORIAL REQUESTS */}
        {section === 'requests' && (
          <div className="surface-card p-4 flex flex-col gap-3">
            <h2 className="text-base font-bold text-[#0F172A]">Tutorial Requests</h2>
            {requests.length === 0 ? (
              <p className="text-xs text-[#475569] py-6 text-center">
                No tutorial requests submitted yet.
              </p>
            ) : (
              requests.map((req) => (
                <div
                  key={req.id}
                  className="p-3 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] flex items-start justify-between gap-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0F172A]">{req.topic}</p>
                    <p className="text-xs text-[#475569] mt-0.5">
                      {req.category} · @{req.userHandle || 'viewer'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteTutorialRequest(req.id)}
                    className="w-8 h-8 rounded-[8px] text-[#EF4444] hover:bg-rose-50 flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* SECTION 5: USERS & ANALYTICS */}
        {section === 'analytics' && (
          <div className="grid grid-cols-2 gap-3">
            <div className="surface-card p-4 flex flex-col gap-1">
              <Users className="w-5 h-5 text-[#4F46E5]" />
              <span className="text-2xl font-bold text-[#0F172A] tabular-nums mt-1">
                {formatNumber(analytics.totalUsers)}
              </span>
              <span className="text-xs text-[#475569]">Total Users</span>
            </div>

            <div className="surface-card p-4 flex flex-col gap-1">
              <CreditCard className="w-5 h-5 text-[#D97706]" />
              <span className="text-2xl font-bold text-[#0F172A] tabular-nums mt-1">
                {formatNumber(analytics.activePlans)}
              </span>
              <span className="text-xs text-[#475569]">Active Plans</span>
            </div>

            <div className="surface-card p-4 flex flex-col gap-1">
              <Share2 className="w-5 h-5 text-[#059669]" />
              <span className="text-2xl font-bold text-[#0F172A] tabular-nums mt-1">
                {formatNumber(analytics.totalReferrals)}
              </span>
              <span className="text-xs text-[#475569]">Total Referrals</span>
            </div>

            <div className="surface-card p-4 flex flex-col gap-1">
              <Film className="w-5 h-5 text-[#4F46E5]" />
              <span className="text-2xl font-bold text-[#0F172A] tabular-nums mt-1">
                {formatNumber(tutorials.length)}
              </span>
              <span className="text-xs text-[#475569]">Published Videos</span>
            </div>
          </div>
        )}

        {/* SECTION 6: REFERRAL & AD TIMER SETTINGS */}
        {section === 'timers' && (
          <form onSubmit={handleSaveTimerSettings} className="surface-card p-4 flex flex-col gap-3.5">
            <h2 className="text-base font-bold text-[#0F172A]">Referral & 15-Hour Ad Timer Settings</h2>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="owner-bonus" className="text-xs font-semibold text-[#334155]">
                Referral Bonus Credits
              </label>
              <input
                id="owner-bonus"
                type="number"
                min={0}
                value={bonusDraft}
                onChange={(e) => setBonusDraft(e.target.value)}
                className="w-full h-11 px-3.5 rounded-[12px] bg-[#F8FAFC] border border-[#CBD5E1] text-sm font-semibold text-[#0F172A] tabular-nums focus:outline-none focus:border-[#4F46E5]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="owner-reset-hrs" className="text-xs font-semibold text-[#334155]">
                Watch Ads Reset Timer (Hours)
              </label>
              <input
                id="owner-reset-hrs"
                type="number"
                min={1}
                max={72}
                value={resetHoursDraft}
                onChange={(e) => setResetHoursDraft(e.target.value)}
                className="w-full h-11 px-3.5 rounded-[12px] bg-[#F8FAFC] border border-[#CBD5E1] text-sm font-semibold text-[#0F172A] tabular-nums focus:outline-none focus:border-[#4F46E5]"
              />
            </div>

            {timerSavedMsg && (
              <div className="p-2.5 rounded-[12px] bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                {timerSavedMsg}
              </div>
            )}

            <button
              type="submit"
              className="w-full h-11 rounded-[12px] btn-primary text-sm font-bold cursor-pointer"
            >
              Save Settings
            </button>
          </form>
        )}

        {/* SECTION 7: MASTER SYSTEM TOGGLES (Default OFF) */}
        {section === 'toggles' && (
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => handleToggleMaster('liveAds')}
              className="w-full surface-card p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-[12px] bg-emerald-50 border border-emerald-100 flex items-center justify-center">
                  <Tv className="w-5 h-5 text-[#059669]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0F172A]">Live Ads</p>
                  <p className="text-xs text-[#475569]">Controls Shorts, Home & Video ad slots</p>
                </div>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  settings.liveAds
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    : 'bg-slate-100 text-[#475569] border border-[#E2E8F0]'
                }`}
              >
                {settings.liveAds ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleToggleMaster('livePayments')}
              className="w-full surface-card p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-[12px] bg-amber-50 border border-amber-100 flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-[#D97706]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0F172A]">Live Payments</p>
                  <p className="text-xs text-[#475569]">Enables package purchase flows</p>
                </div>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  settings.livePayments
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    : 'bg-slate-100 text-[#475569] border border-[#E2E8F0]'
                }`}
              >
                {settings.livePayments ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleToggleMaster('referAndEarnEnabled')}
              className="w-full surface-card p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-[12px] bg-indigo-50 border border-indigo-100 flex items-center justify-center">
                  <Share2 className="w-5 h-5 text-[#4F46E5]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0F172A]">Referrals</p>
                  <p className="text-xs text-[#475569]">Activates Refer & Earn sharing</p>
                </div>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  settings.referAndEarnEnabled
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    : 'bg-slate-100 text-[#475569] border border-[#E2E8F0]'
                }`}
              >
                {settings.referAndEarnEnabled ? 'ON' : 'OFF'}
              </span>
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
