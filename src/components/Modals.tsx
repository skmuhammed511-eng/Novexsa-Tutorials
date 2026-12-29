import { useState, useEffect } from 'react';
import {
  X,
  Lock,
  AlertTriangle,
  Eye,
  EyeOff,
  Clock,
  Mail,
  ShieldCheck,
  Gift,
  Bell,
  BellOff,
  Globe,
  Settings,
  ChevronDown,
  Info,
  Smartphone,
  CheckCircle2,
  Loader2,
  Download,
  MessageSquarePlus,
  Sparkles,
  Tag,
} from 'lucide-react';
import {
  COUNTRIES,
  LANGUAGE_OPTIONS,
  type LanguageCode,
  type TranslationSet,
} from '../data/i18n';
import {
  signInNovexsaAccount,
  submitTutorialRequest,
  type NotificationItem,
  type GiftOfferItem,
} from '../lib/firebase';
import { AutoLogo } from './AutoLogo';

/* ── Coming Soon Modal ── */
interface ComingSoonModalProps {
  open: boolean;
  t: TranslationSet;
  customBody?: string;
  onClose: () => void;
}

export function ComingSoonModal({ open, t, customBody, onClose }: ComingSoonModalProps) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="coming-soon-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[360px] bg-white border border-[#E2E8F0] rounded-[16px] p-5 flex flex-col items-center text-center gap-3.5 animate-pop-in shadow-[0_20px_50px_rgba(15,23,42,0.18)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-12 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center">
          <Clock className="w-6 h-6 text-[#D97706]" />
        </div>
        <div className="flex flex-col gap-1.5">
          <h2 id="coming-soon-title" className="text-lg font-bold text-[#0F172A]">
            {t.comingSoonTitle}
          </h2>
          <p className="text-sm text-[#475569] leading-relaxed">
            {customBody || t.comingSoonBody}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-full h-11 mt-1 rounded-[14px] btn-primary text-sm font-semibold cursor-pointer"
        >
          {t.okBtn}
        </button>
      </div>
    </div>
  );
}

/* ── Secret PIN Modal ── */
interface PinModalProps {
  open: boolean;
  t: TranslationSet;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  onApply: (pinLength: number) => void;
  onClose: () => void;
}

export function PinModal({
  open,
  t,
  language,
  onLanguageChange,
  onApply,
  onClose,
}: PinModalProps) {
  const [pinValue, setPinValue] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setPinValue('');
      setShowPin(false);
      setError('');
    }
  }, [open]);

  if (!open) return null;

  const handleApply = () => {
    if (pinValue.length < 4 || pinValue.length > 6) {
      setError(t.pinModalError);
      return;
    }
    onApply(pinValue.length);
    setPinValue('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[380px] bg-white border border-[#E2E8F0] rounded-[16px] p-4 flex flex-col gap-3.5 animate-pop-in shadow-[0_20px_50px_rgba(15,23,42,0.18)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-[12px] bg-[#F1F5F9] border border-[#E2E8F0]">
          {LANGUAGE_OPTIONS.map((opt) => {
            const active = language === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => onLanguageChange(opt.code)}
                className={`h-9 rounded-[9px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-gradient-to-r from-[#4F46E5] to-[#6366F1] text-white shadow-sm'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#4F46E5]" />
            <h2 id="pin-modal-title" className="text-base font-bold text-[#0F172A]">
              {t.pinModalTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-start gap-2.5 p-3 rounded-[14px] bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
          <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
          <span>{t.pinModalWarning}</span>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="relative">
            <input
              type={showPin ? 'text' : 'password'}
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              value={pinValue}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
                setPinValue(digits);
                if (error) setError('');
              }}
              placeholder={t.pinModalPlaceholder}
              className="w-full h-12 pl-4 pr-12 rounded-[14px] bg-[#F8FAFC] border border-[#CBD5E1] text-center text-lg font-semibold tracking-[0.28em] text-[#0F172A] placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-[#94A3B8] tabular-nums focus:outline-none focus:bg-white focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15"
            />
            <button
              type="button"
              onClick={() => setShowPin((s) => !s)}
              aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
              className="w-10 h-10 absolute right-1 top-1/2 -translate-y-1/2 rounded-[10px] flex items-center justify-center text-[#64748B] hover:text-[#0F172A] cursor-pointer"
            >
              {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {error && <p className="text-xs text-[#EF4444] text-center">{error}</p>}
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-[14px] btn-secondary text-sm font-semibold cursor-pointer"
          >
            {t.cancelBtn}
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="h-11 rounded-[14px] btn-primary text-sm font-semibold cursor-pointer"
          >
            {t.applyBtn}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Novexsa Mail Sign In Modal (Firebase Auth; Owner opens standalone Owner Studio) ── */
interface NovexsaMailModalProps {
  open: boolean;
  t: TranslationSet;
  onAuthSuccess: (result: { email: string; isOwner: boolean }) => void;
  onClose: () => void;
}

export function NovexsaMailModal({ open, t, onAuthSuccess, onClose }: NovexsaMailModalProps) {
  const [mailId, setMailId] = useState('');
  const [password, setPassword] = useState('');
  const [stpCode, setStpCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (open) {
      setMailId('');
      setStatusMessage('');
      setErrorMessage('');
      setPassword('');
      setStpCode('');
      setShowPassword(false);
      setSubmitting(false);
    }
  }, [open]);

  if (!open) return null;

  const isBypassedAccount = mailId.trim().toLowerCase() === 'novexatbc@novexa.mail';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage('');
    if (!mailId.trim() || !password) {
      setErrorMessage(t.novexsaValFields);
      return;
    }
    if (!isBypassedAccount && !stpCode.trim()) {
      setErrorMessage(t.novexsaValStp);
      return;
    }
    setErrorMessage('');
    setSubmitting(true);
    const result = await signInNovexsaAccount(mailId.trim(), password);
    setSubmitting(false);
    if (result.ok && result.email) {
      onAuthSuccess({ email: result.email, isOwner: Boolean(result.isOwner) });
      onClose();
    } else {
      const code = result.error ?? 'auth/unknown';
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
        setErrorMessage('Invalid email or password. Please check your credentials.');
      } else if (code === 'auth/user-not-found') {
        setErrorMessage('No Firebase Auth account found for this email.');
      } else if (code === 'auth/operation-not-allowed') {
        setErrorMessage('Email/Password sign-in is disabled in Firebase Console.');
      } else if (code === 'auth/too-many-requests') {
        setErrorMessage('Too many attempts. Please wait a moment and try again.');
      } else {
        setErrorMessage(`Sign-in failed (${code}).`);
      }
      setStatusMessage('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="novexsa-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[380px] bg-white border border-[#E2E8F0] rounded-[16px] p-4 flex flex-col gap-3.5 animate-pop-in shadow-[0_20px_50px_rgba(15,23,42,0.18)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-[#4F46E5]" />
            <h2 id="novexsa-modal-title" className="text-base font-bold text-[#0F172A]">
              {t.novexsaModalTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="novexsa-id" className="text-xs font-semibold text-[#334155]">
              {t.novexsaIdLabel}
            </label>
            <input
              id="novexsa-id"
              type="email"
              value={mailId}
              onChange={(e) => {
                setMailId(e.target.value);
                setErrorMessage('');
                setStatusMessage('');
              }}
              placeholder={t.novexsaIdPlaceholder}
              autoCapitalize="off"
              autoCorrect="off"
              className="w-full h-11 px-3.5 rounded-[14px] bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="novexsa-password" className="text-xs font-semibold text-[#334155]">
              {t.novexsaPasswordLabel}
            </label>
            <div className="relative">
              <input
                id="novexsa-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrorMessage('');
                  setStatusMessage('');
                }}
                placeholder={t.novexsaPasswordPlaceholder}
                className="w-full h-11 pl-3.5 pr-11 rounded-[14px] bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="w-9 h-9 absolute right-1 top-1/2 -translate-y-1/2 rounded-[10px] flex items-center justify-center text-[#64748B] hover:text-[#0F172A] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {isBypassedAccount ? (
            <div className="flex items-center gap-2 p-3 rounded-[14px] bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
              <ShieldCheck className="w-4 h-4 text-[#059669] shrink-0" />
              <span>{t.novexsaStpBypassed}</span>
            </div>
          ) : (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="novexsa-stp" className="text-xs font-semibold text-[#334155]">
                {t.novexsaStpLabel}
              </label>
              <input
                id="novexsa-stp"
                type="text"
                value={stpCode}
                onChange={(e) => {
                  setStpCode(e.target.value);
                  setErrorMessage('');
                  setStatusMessage('');
                }}
                placeholder={t.novexsaStpPlaceholder}
                autoComplete="one-time-code"
                className="w-full h-11 px-3.5 rounded-[14px] bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] placeholder:text-[#94A3B8] tabular-nums focus:outline-none focus:bg-white focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15"
              />
            </div>
          )}

          {errorMessage && (
            <p className="text-xs text-[#EF4444] leading-snug">{errorMessage}</p>
          )}

          {statusMessage && (
            <div className="flex items-start gap-2 p-3 rounded-[14px] bg-indigo-50 border border-indigo-200 text-xs text-indigo-800 leading-relaxed">
              <Info className="w-4 h-4 text-[#4F46E5] shrink-0 mt-0.5" />
              <span>{statusMessage}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="h-11 rounded-[14px] btn-secondary text-sm font-semibold cursor-pointer"
            >
              {t.cancelBtn}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="h-11 rounded-[14px] btn-primary text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{t.novexsaSignInBtn}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Gift & Special Offers Modal (Active Offers + Compact Promo/Redeem Code Box) ── */
interface GiftCodeModalProps {
  open: boolean;
  t: TranslationSet;
  offers: GiftOfferItem[];
  livePayments: boolean;
  referEnabled: boolean;
  onClose: () => void;
  onClaimOffer: (offer: GiftOfferItem) => void;
  onRedeem: (paused: boolean) => void;
}

export function GiftCodeModal({
  open,
  t,
  offers,
  referEnabled,
  onClose,
  onClaimOffer,
  onRedeem,
}: GiftCodeModalProps) {
  const [code, setCode] = useState('');

  useEffect(() => {
    if (open) setCode('');
  }, [open]);

  if (!open) return null;

  const activeOffers = offers.filter((o) => o.active);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gift-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[400px] max-h-[85dvh] bg-white border border-[#E2E8F0] rounded-[16px] flex flex-col animate-pop-in shadow-[0_24px_60px_rgba(15,23,42,0.22)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between gap-2 shrink-0 bg-[#F8FAFC]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[11px] bg-gradient-to-br from-[#F59E0B] to-[#EA580C] flex items-center justify-center text-white shadow-sm">
              <Gift className="w-[18px] h-[18px]" />
            </div>
            <h2 id="gift-modal-title" className="text-base font-bold text-[#0F172A]">
              {t.giftModalTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#64748B] hover:bg-[#E2E8F0] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content: Section 1 (Active Offers) + Section 2 (Compact Redeem Box) */}
        <div className="p-4 flex-1 overflow-y-auto flex flex-col gap-4">
          {/* SECTION 1: Active Gifts & Special Offers */}
          <div className="flex flex-col gap-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#475569]">
              {t.giftSectionOffers}
            </h3>

            {activeOffers.length === 0 ? (
              <div className="p-6 rounded-[14px] bg-[#F8FAFC] border border-dashed border-[#CBD5E1] flex flex-col items-center text-center gap-2">
                <div className="w-11 h-11 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-[#D97706]" />
                </div>
                <p className="text-sm font-semibold text-[#0F172A]">{t.giftEmptyTitle}</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {activeOffers.map((offer) => {
                  const isDiscount = offer.type === 'discount_offer';
                  return (
                    <div
                      key={offer.id}
                      className={`rounded-[15px] p-4 border shadow-[0_4px_16px_rgba(15,23,42,0.06)] flex flex-col gap-2.5 ${
                        isDiscount
                          ? 'bg-gradient-to-br from-amber-50 via-white to-orange-50 border-amber-200'
                          : 'bg-gradient-to-br from-emerald-50 via-white to-indigo-50 border-emerald-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            isDiscount
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          }`}
                        >
                          {isDiscount ? (
                            <Tag className="w-3 h-3" />
                          ) : (
                            <Sparkles className="w-3 h-3" />
                          )}
                          <span>{isDiscount ? t.giftTypeDiscount : t.giftTypeFree}</span>
                        </span>
                      </div>

                      <div>
                        <h4 className="text-[15px] font-bold text-[#0F172A] leading-snug">
                          {offer.title}
                        </h4>
                        {offer.description && (
                          <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                            {offer.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-baseline gap-2">
                        {offer.originalPrice && (
                          <span className="text-xs font-semibold text-[#EF4444] line-through tabular-nums">
                            {offer.originalPrice}
                          </span>
                        )}
                        <span
                          className={`text-lg font-bold tabular-nums ${
                            isDiscount ? 'text-[#B45309]' : 'text-[#059669]'
                          }`}
                        >
                          {offer.offerPrice}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onClaimOffer(offer);
                        }}
                        className={`w-full h-10 rounded-[12px] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                          isDiscount ? 'btn-amber' : 'btn-emerald'
                        }`}
                      >
                        <Gift className="w-3.5 h-3.5" />
                        <span>{isDiscount ? t.giftGrabBtn : t.giftClaimBtn}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* SECTION 2: Compact Promo / Redeem Code Box */}
          <div className="p-3.5 rounded-[14px] bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#0F172A]">{t.giftHavePromoTitle}</span>
              <span className="text-[10px] font-semibold text-[#64748B]">
                {t.giftPromoOptionalHint}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder={t.giftPlaceholder}
                className="flex-1 min-w-0 h-10 px-3 rounded-[11px] bg-white border border-[#CBD5E1] text-xs font-semibold text-[#0F172A] placeholder:text-[#94A3B8] placeholder:font-normal tracking-wide focus:outline-none focus:border-[#4F46E5]"
              />
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRedeem(!referEnabled);
                }}
                className="h-10 px-4 rounded-[11px] btn-primary text-xs font-bold shrink-0 cursor-pointer"
              >
                {t.redeemBtn}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Request a Tutorial Modal ── */
interface RequestTutorialModalProps {
  open: boolean;
  t: TranslationSet;
  categories: string[];
  userHandle: string;
  onClose: () => void;
}

export function RequestTutorialModal({
  open,
  t,
  categories,
  userHandle,
  onClose,
}: RequestTutorialModalProps) {
  const [topic, setTopic] = useState('');
  const [category, setCategory] = useState(categories[0] ?? 'Video Editing');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (open) {
      setTopic('');
      setCategory(categories[0] ?? 'Video Editing');
      setDone(false);
    }
  }, [open, categories]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    setSubmitting(true);
    await submitTutorialRequest({
      topic,
      category,
      userHandle,
    });
    setSubmitting(false);
    setDone(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-tut-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[380px] bg-white border border-[#E2E8F0] rounded-[16px] p-4 flex flex-col gap-3.5 animate-pop-in shadow-[0_20px_50px_rgba(15,23,42,0.18)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MessageSquarePlus className="w-4 h-4 text-[#4F46E5]" />
            <h2 id="request-tut-title" className="text-base font-bold text-[#0F172A]">
              {t.requestModalTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {done ? (
          <div className="py-4 flex flex-col items-center text-center gap-3">
            <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-[#059669]" />
            </div>
            <p className="text-sm font-semibold text-[#0F172A]">{t.requestSuccessMsg}</p>
            <button
              type="button"
              onClick={onClose}
              className="w-full h-11 rounded-[14px] btn-primary text-sm font-semibold cursor-pointer"
            >
              {t.okBtn}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div className="relative">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-11 pl-3.5 pr-9 rounded-[14px] bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] appearance-none focus:outline-none focus:border-[#4F46E5]"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#64748B] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
            </div>

            <textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              rows={3}
              placeholder={t.requestTopicPlaceholder}
              className="w-full p-3.5 rounded-[14px] bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] placeholder:text-[#94A3B8] resize-none focus:outline-none focus:bg-white focus:border-[#4F46E5]"
            />

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="h-11 rounded-[14px] btn-secondary text-sm font-semibold cursor-pointer"
              >
                {t.cancelBtn}
              </button>
              <button
                type="submit"
                disabled={submitting || !topic.trim()}
                className="h-11 rounded-[14px] btn-primary text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{t.requestSubmitBtn}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

/* ── Notifications Slide-Out Drawer (live Firestore broadcasts or clean empty state) ── */
interface NotificationsDrawerProps {
  open: boolean;
  t: TranslationSet;
  items: NotificationItem[];
  onClose: () => void;
}

export function NotificationsDrawer({ open, t, items, onClose }: NotificationsDrawerProps) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={t.alertsTitle}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[320px] h-full bg-white border-l border-[#E2E8F0] p-4 flex flex-col safe-top safe-bottom animate-drawer-in shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
          <h2 className="text-base font-bold text-[#0F172A]">{t.alertsTitle}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 px-4">
            <div className="w-12 h-12 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] flex items-center justify-center">
              <BellOff className="w-5 h-5 text-[#64748B]" />
            </div>
            <p className="text-sm font-semibold text-[#0F172A]">{t.alertsEmptyTitle}</p>
            <p className="text-xs text-[#475569] leading-relaxed">{t.alertsEmptyBody}</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto py-3 flex flex-col gap-2.5">
            {items.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-[14px] bg-[#F8FAFC] border border-[#E2E8F0] flex items-start gap-2.5"
              >
                <Bell className="w-4 h-4 text-[#4F46E5] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#0F172A]">{item.title}</p>
                  <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">{item.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Menu Slide-Out Drawer (STRICT: ZERO Owner Studio links/mentions for viewers!) ── */
interface MenuDrawerProps {
  open: boolean;
  t: TranslationSet;
  name: string;
  handle: string;
  countryCode: string;
  language: LanguageCode;
  isInstalled: boolean;
  onInstallApp: () => void;
  onLanguageChange: (lang: LanguageCode) => void;
  onOpenSettings: () => void;
  onClose: () => void;
}

export function MenuDrawer({
  open,
  t,
  name,
  handle,
  countryCode,
  language,
  isInstalled,
  onInstallApp,
  onLanguageChange,
  onOpenSettings,
  onClose,
}: MenuDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={t.menuTitle}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[320px] h-full bg-white border-l border-[#E2E8F0] p-4 flex flex-col justify-between gap-4 safe-top safe-bottom animate-drawer-in shadow-2xl overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col gap-3.5">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src="/icon.png"
                alt={t.brandTitle}
                className="w-8 h-8 rounded-[9px] object-contain shrink-0"
              />
              <h2 className="text-base font-bold text-[#0F172A] truncate">{t.brandTitle}</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeBtn}
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-[14px] bg-[#F8FAFC] border border-[#E2E8F0]">
            <AutoLogo name={name} size="sm" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#0F172A] truncate">{name}</p>
              <p className="text-xs text-[#475569] truncate">@{handle}</p>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="drawer-country" className="text-xs font-semibold text-[#334155]">
                {t.countryLabel}
              </label>
              <span className="flex items-center gap-1 text-[11px] font-medium text-[#64748B]">
                <Lock className="w-3 h-3" />
                {t.lockedBadge}
              </span>
            </div>
            <div className="relative">
              <select
                id="drawer-country"
                value={countryCode}
                disabled
                aria-disabled="true"
                className="w-full h-11 pl-3.5 pr-9 rounded-[14px] bg-[#F1F5F9] border border-[#E2E8F0] text-sm text-[#475569] appearance-none cursor-not-allowed"
              >
                {COUNTRIES.map((country) => (
                  <option key={country.code} value={country.code}>
                    {country.flag} {country.name}
                  </option>
                ))}
              </select>
              <Lock className="w-3.5 h-3.5 text-[#94A3B8] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="drawer-language"
              className="flex items-center gap-1.5 text-xs font-semibold text-[#334155]"
            >
              <Globe className="w-3.5 h-3.5 text-[#4F46E5]" />
              {t.languageLabel}
            </label>
            <div className="relative">
              <select
                id="drawer-language"
                dir="ltr"
                value={language}
                onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
                className="w-full h-11 pl-3.5 pr-10 rounded-[14px] bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] appearance-none focus:outline-none focus:border-[#4F46E5] cursor-pointer"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#64748B] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSettings();
            }}
            className="w-full h-12 px-3.5 rounded-[14px] bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#CBD5E1] hover:bg-[#F1F5F9] flex items-center gap-3 text-sm font-semibold text-[#0F172A] transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4 text-[#475569] shrink-0" />
            <span>{t.settingsBtn}</span>
          </button>

          {!isInstalled && (
            <button
              type="button"
              onClick={onInstallApp}
              className="w-full h-12 px-3.5 rounded-[14px] btn-primary flex items-center justify-center gap-2 text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>{t.installAppBtn}</span>
            </button>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full h-11 rounded-[14px] btn-secondary text-sm font-semibold cursor-pointer"
          >
            {t.closeBtn}
          </button>
          <p className="text-[11px] text-[#64748B] text-center">{t.copyrightText}</p>
        </div>
      </div>
    </div>
  );
}

/* ── Edit Name Modal ── */
interface EditNameModalProps {
  open: boolean;
  t: TranslationSet;
  currentName: string;
  onSave: (newName: string) => void;
  onClose: () => void;
}

export function EditNameModal({ open, t, currentName, onSave, onClose }: EditNameModalProps) {
  const [draft, setDraft] = useState(currentName);

  useEffect(() => {
    if (open) setDraft(currentName);
  }, [open, currentName]);

  if (!open) return null;

  const handleSave = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSave(trimmed);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-name-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[360px] bg-white border border-[#E2E8F0] rounded-[16px] p-4 flex flex-col gap-3.5 animate-pop-in shadow-[0_20px_50px_rgba(15,23,42,0.18)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 id="edit-name-title" className="text-base font-bold text-[#0F172A]">
            {t.editNameModalTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex justify-center py-1">
          <AutoLogo name={draft || currentName} size="lg" />
        </div>

        <input
          type="text"
          value={draft}
          maxLength={40}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={t.fullNamePlaceholder}
          className="w-full h-12 px-3.5 rounded-[14px] bg-[#F8FAFC] border border-[#CBD5E1] text-[15px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15"
        />

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-[14px] btn-secondary text-sm font-semibold cursor-pointer"
          >
            {t.cancelBtn}
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!draft.trim()}
            className="h-11 rounded-[14px] btn-primary text-sm font-semibold cursor-pointer disabled:opacity-50"
          >
            {t.saveBtn}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Settings Modal (One Device = One Account, NO Logout/Switch/Reset) ── */
interface SettingsModalProps {
  open: boolean;
  t: TranslationSet;
  alertsEnabled: boolean;
  onToggleAlerts: () => void;
  onClose: () => void;
}

export function SettingsModal({
  open,
  t,
  alertsEnabled,
  onToggleAlerts,
  onClose,
}: SettingsModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[380px] bg-white border border-[#E2E8F0] rounded-[16px] p-4 flex flex-col gap-3.5 animate-pop-in shadow-[0_20px_50px_rgba(15,23,42,0.18)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 id="settings-modal-title" className="text-base font-bold text-[#0F172A]">
            {t.settingsTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleAlerts}
          className="w-full p-3.5 rounded-[14px] bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-3 cursor-pointer"
        >
          <span className="text-sm font-semibold text-[#0F172A]">{t.settingsAlertsPref}</span>
          <span
            className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center ${
              alertsEnabled ? 'bg-[#10B981] justify-end' : 'bg-[#CBD5E1] justify-start'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
          </span>
        </button>

        <div className="p-3.5 rounded-[14px] bg-[#F8FAFC] border border-[#E2E8F0] flex items-start gap-3">
          <div className="w-9 h-9 rounded-[10px] bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
            <Smartphone className="w-4 h-4 text-[#4F46E5]" />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-sm font-bold text-[#0F172A]">{t.deviceLockTitle}</span>
            <p className="text-xs text-[#475569] leading-relaxed">{t.deviceLockDesc}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full h-11 rounded-[14px] btn-secondary text-sm font-semibold cursor-pointer"
        >
          {t.closeBtn}
        </button>
      </div>
    </div>
  );
}
