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
  BellOff,
  Globe,
  Settings,
  Clapperboard,
  ChevronDown,
  RotateCcw,
  Info,
} from 'lucide-react';
import {
  COUNTRIES,
  LANGUAGE_OPTIONS,
  type LanguageCode,
  type TranslationSet,
} from '../data/i18n';
import { AutoLogo } from './AutoLogo';

/* ── Coming Soon Modal ── */
interface ComingSoonModalProps {
  open: boolean;
  t: TranslationSet;
  onClose: () => void;
}

export function ComingSoonModal({ open, t, onClose }: ComingSoonModalProps) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="coming-soon-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[360px] bg-[#1E293B] border border-slate-700/70 rounded-[16px] p-5 flex flex-col items-center text-center gap-3.5 animate-pop-in shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-12 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/30 flex items-center justify-center">
          <Clock className="w-6 h-6 text-[#F59E0B]" />
        </div>
        <div className="flex flex-col gap-1.5">
          <h2 id="coming-soon-title" className="text-lg font-bold text-[#F8FAFC]">
            {t.comingSoonTitle}
          </h2>
          <p className="text-sm text-[#94A3B8] leading-relaxed">{t.comingSoonBody}</p>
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[380px] bg-[#1E293B] border border-slate-700/70 rounded-[16px] p-4 flex flex-col gap-3.5 animate-pop-in shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top language selector */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-[12px] bg-[#0F172A] border border-slate-700/60">
          {LANGUAGE_OPTIONS.map((opt) => {
            const active = language === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => onLanguageChange(opt.code)}
                className={`h-9 rounded-[9px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#4F46E5] text-white'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#6366F1]" />
            <h2 id="pin-modal-title" className="text-base font-bold text-[#F8FAFC]">
              {t.pinModalTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-700/50 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Warning text */}
        <div className="flex items-start gap-2.5 p-3 rounded-[14px] bg-[#F59E0B]/10 border border-[#F59E0B]/35 text-xs text-amber-200 leading-relaxed">
          <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
          <span>{t.pinModalWarning}</span>
        </div>

        {/* PIN Input */}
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
              className="w-full h-12 pl-4 pr-12 rounded-[14px] bg-[#0F172A] border border-slate-700/80 text-center text-lg font-semibold tracking-[0.28em] text-[#F8FAFC] placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-500 tabular-nums focus:outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/25"
            />
            <button
              type="button"
              onClick={() => setShowPin((s) => !s)}
              aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
              className="w-10 h-10 absolute right-1 top-1/2 -translate-y-1/2 rounded-[10px] flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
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

/* ── Novexsa Mail Sign In Modal (Firebase Auth Ready, zero hardcoded passwords) ── */
interface NovexsaMailModalProps {
  open: boolean;
  t: TranslationSet;
  onClose: () => void;
}

export function NovexsaMailModal({ open, t, onClose }: NovexsaMailModalProps) {
  const [mailId, setMailId] = useState('');
  const [password, setPassword] = useState('');
  const [stpCode, setStpCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (open) {
      setStatusMessage('');
      setErrorMessage('');
      setPassword('');
      setStpCode('');
    }
  }, [open]);

  if (!open) return null;

  const isBypassedAccount = mailId.trim().toLowerCase() === 'novexatbc@novexa.mail';

  const handleSubmit = (e: React.FormEvent) => {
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
    // Ready for Firebase Auth integration. No plaintext passwords stored or checked here.
    setStatusMessage(t.novexsaReadyNotice);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="novexsa-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[380px] bg-[#1E293B] border border-slate-700/70 rounded-[16px] p-4 flex flex-col gap-3.5 animate-pop-in shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-[#6366F1]" />
            <h2 id="novexsa-modal-title" className="text-base font-bold text-[#F8FAFC]">
              {t.novexsaModalTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-700/50 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="novexsa-id" className="text-xs font-semibold text-slate-300">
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
              className="w-full h-11 px-3.5 rounded-[14px] bg-[#0F172A] border border-slate-700/80 text-sm text-[#F8FAFC] placeholder:text-slate-500 focus:outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/25"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="novexsa-password" className="text-xs font-semibold text-slate-300">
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
                className="w-full h-11 pl-3.5 pr-11 rounded-[14px] bg-[#0F172A] border border-slate-700/80 text-sm text-[#F8FAFC] placeholder:text-slate-500 focus:outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/25"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="w-9 h-9 absolute right-1 top-1/2 -translate-y-1/2 rounded-[10px] flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {isBypassedAccount ? (
            <div className="flex items-center gap-2 p-3 rounded-[14px] bg-[#10B981]/10 border border-[#10B981]/35 text-xs text-emerald-200">
              <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0" />
              <span>{t.novexsaStpBypassed}</span>
            </div>
          ) : (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="novexsa-stp" className="text-xs font-semibold text-slate-300">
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
                className="w-full h-11 px-3.5 rounded-[14px] bg-[#0F172A] border border-slate-700/80 text-sm text-[#F8FAFC] placeholder:text-slate-500 tabular-nums focus:outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/25"
              />
            </div>
          )}

          {errorMessage && (
            <p className="text-xs text-[#EF4444] leading-snug">{errorMessage}</p>
          )}

          {statusMessage && (
            <div className="flex items-start gap-2 p-3 rounded-[14px] bg-[#6366F1]/12 border border-[#6366F1]/35 text-xs text-indigo-200 leading-relaxed">
              <Info className="w-4 h-4 text-[#818CF8] shrink-0 mt-0.5" />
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
              className="h-11 rounded-[14px] btn-primary text-sm font-semibold cursor-pointer"
            >
              {t.novexsaSignInBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Gift / Promo Code Modal ── */
interface GiftCodeModalProps {
  open: boolean;
  t: TranslationSet;
  onClose: () => void;
  onRedeem: () => void;
}

export function GiftCodeModal({ open, t, onClose, onRedeem }: GiftCodeModalProps) {
  const [code, setCode] = useState('');

  useEffect(() => {
    if (open) setCode('');
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gift-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[360px] bg-[#1E293B] border border-slate-700/70 rounded-[16px] p-4 flex flex-col gap-3.5 animate-pop-in shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Gift className="w-4 h-4 text-[#F59E0B]" />
            <h2 id="gift-modal-title" className="text-base font-bold text-[#F8FAFC]">
              {t.giftModalTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-700/50 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder={t.giftPlaceholder}
          className="w-full h-12 px-3.5 rounded-[14px] bg-[#0F172A] border border-slate-700/80 text-sm text-[#F8FAFC] placeholder:text-slate-500 tracking-wide focus:outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/25"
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
            onClick={() => {
              onClose();
              onRedeem();
            }}
            className="h-11 rounded-[14px] btn-primary text-sm font-semibold cursor-pointer"
          >
            {t.redeemBtn}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Notifications Slide-Out Drawer ── */
interface NotificationsDrawerProps {
  open: boolean;
  t: TranslationSet;
  onClose: () => void;
}

export function NotificationsDrawer({ open, t, onClose }: NotificationsDrawerProps) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={t.alertsTitle}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[320px] h-full bg-[#1E293B] border-l border-slate-700/70 p-4 flex flex-col safe-top safe-bottom animate-drawer-in shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-700/60">
          <h2 className="text-base font-bold text-[#F8FAFC]">{t.alertsTitle}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-700/50 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 px-4">
          <div className="w-12 h-12 rounded-full bg-[#0F172A] border border-slate-700/70 flex items-center justify-center">
            <BellOff className="w-5 h-5 text-[#94A3B8]" />
          </div>
          <p className="text-sm font-semibold text-[#F8FAFC]">{t.alertsEmptyTitle}</p>
          <p className="text-xs text-[#94A3B8] leading-relaxed">{t.alertsEmptyBody}</p>
        </div>
      </div>
    </div>
  );
}

/* ── Menu Slide-Out Drawer ── */
interface MenuDrawerProps {
  open: boolean;
  t: TranslationSet;
  name: string;
  handle: string;
  countryCode: string;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  onOpenSettings: () => void;
  onOpenOwnerStudio: () => void;
  onClose: () => void;
}

export function MenuDrawer({
  open,
  t,
  name,
  handle,
  countryCode,
  language,
  onLanguageChange,
  onOpenSettings,
  onOpenOwnerStudio,
  onClose,
}: MenuDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={t.menuTitle}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[320px] h-full bg-[#1E293B] border-l border-slate-700/70 p-4 flex flex-col justify-between gap-4 safe-top safe-bottom animate-drawer-in shadow-2xl overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-700/60">
            <h2 className="text-base font-bold text-[#F8FAFC]">{t.menuTitle}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeBtn}
              className="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-700/50 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-[14px] bg-[#0F172A] border border-slate-700/60">
            <AutoLogo name={name} size="sm" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#F8FAFC] truncate">{name}</p>
              <p className="text-xs text-[#94A3B8] truncate">@{handle}</p>
            </div>
          </div>

          {/* Country dropdown (locked after onboarding) */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="drawer-country" className="text-xs font-semibold text-slate-300">
                {t.countryLabel}
              </label>
              <span className="flex items-center gap-1 text-[11px] font-medium text-[#94A3B8]">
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
                className="w-full h-11 pl-3.5 pr-9 rounded-[14px] bg-[#0F172A]/70 border border-slate-700/70 text-sm text-slate-300 appearance-none opacity-85 cursor-not-allowed"
              >
                {COUNTRIES.map((country) => (
                  <option key={country.code} value={country.code}>
                    {country.flag} {country.name}
                  </option>
                ))}
              </select>
              <Lock className="w-3.5 h-3.5 text-slate-500 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* LTR-only Language dropdown */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="drawer-language"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-300"
            >
              <Globe className="w-3.5 h-3.5 text-[#6366F1]" />
              {t.languageLabel}
            </label>
            <div className="relative">
              <select
                id="drawer-language"
                dir="ltr"
                value={language}
                onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
                className="w-full h-11 pl-3.5 pr-10 rounded-[14px] bg-[#0F172A] border border-slate-700/80 text-sm text-[#F8FAFC] appearance-none focus:outline-none focus:border-[#6366F1] cursor-pointer"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Settings Button */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSettings();
            }}
            className="w-full h-12 px-3.5 rounded-[14px] bg-[#0F172A] border border-slate-700/70 hover:border-slate-500 flex items-center gap-3 text-sm font-medium text-[#F8FAFC] transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4 text-slate-300 shrink-0" />
            <span>{t.settingsBtn}</span>
          </button>

          {/* Owner Studio Button */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenOwnerStudio();
            }}
            className="w-full h-12 px-3.5 rounded-[14px] btn-amber flex items-center justify-center gap-2.5 text-sm font-bold cursor-pointer"
          >
            <Clapperboard className="w-4 h-4 shrink-0" />
            <span>{t.ownerStudioBtn}</span>
          </button>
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-name-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[360px] bg-[#1E293B] border border-slate-700/70 rounded-[16px] p-4 flex flex-col gap-3.5 animate-pop-in shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 id="edit-name-title" className="text-base font-bold text-[#F8FAFC]">
            {t.editNameModalTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-700/50 hover:text-white cursor-pointer"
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
          className="w-full h-12 px-3.5 rounded-[14px] bg-[#0F172A] border border-slate-700/80 text-[15px] text-[#F8FAFC] placeholder:text-slate-500 focus:outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/25"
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

/* ── Settings Modal ── */
interface SettingsModalProps {
  open: boolean;
  t: TranslationSet;
  alertsEnabled: boolean;
  onToggleAlerts: () => void;
  onResetProfile: () => void;
  onClose: () => void;
}

export function SettingsModal({
  open,
  t,
  alertsEnabled,
  onToggleAlerts,
  onResetProfile,
  onClose,
}: SettingsModalProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  useEffect(() => {
    if (open) setConfirmingReset(false);
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[380px] bg-[#1E293B] border border-slate-700/70 rounded-[16px] p-4 flex flex-col gap-3.5 animate-pop-in shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 id="settings-modal-title" className="text-base font-bold text-[#F8FAFC]">
            {t.settingsTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-700/50 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleAlerts}
          className="w-full p-3.5 rounded-[14px] bg-[#0F172A] border border-slate-700/70 flex items-center justify-between gap-3 cursor-pointer"
        >
          <span className="text-sm font-medium text-[#F8FAFC]">{t.settingsAlertsPref}</span>
          <span
            className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center ${
              alertsEnabled ? 'bg-[#10B981] justify-end' : 'bg-slate-700 justify-start'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
          </span>
        </button>

        <div className="p-3.5 rounded-[14px] bg-[#0F172A] border border-slate-700/70 flex flex-col gap-2.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#F8FAFC]">
            <RotateCcw className="w-4 h-4 text-[#EF4444]" />
            <span>{t.settingsResetTitle}</span>
          </div>
          <p className="text-xs text-[#94A3B8] leading-relaxed">{t.settingsResetDesc}</p>
          {confirmingReset ? (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="h-10 rounded-[12px] btn-secondary text-xs font-semibold cursor-pointer"
              >
                {t.cancelBtn}
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onResetProfile();
                }}
                className="h-10 rounded-[12px] bg-[#EF4444] hover:brightness-105 text-white text-xs font-bold cursor-pointer"
              >
                {t.confirmResetBtn}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              className="w-full h-10 rounded-[12px] border border-[#EF4444]/45 text-[#EF4444] hover:bg-[#EF4444]/10 text-xs font-semibold transition-colors cursor-pointer"
            >
              {t.resetBtn}
            </button>
          )}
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

/* ── Owner Studio Modal ── */
interface OwnerStudioModalProps {
  open: boolean;
  t: TranslationSet;
  onClose: () => void;
}

export function OwnerStudioModal({ open, t, onClose }: OwnerStudioModalProps) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-studio-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[360px] bg-[#1E293B] border border-slate-700/70 rounded-[16px] p-5 flex flex-col items-center text-center gap-3.5 animate-pop-in shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-12 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/30 flex items-center justify-center">
          <Clapperboard className="w-6 h-6 text-[#F59E0B]" />
        </div>
        <div className="flex flex-col gap-1.5">
          <h2 id="owner-studio-title" className="text-lg font-bold text-[#F8FAFC]">
            {t.ownerStudioTitle}
          </h2>
          <p className="text-sm text-[#94A3B8] leading-relaxed">{t.ownerStudioBody}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-full h-11 mt-1 rounded-[14px] btn-amber text-sm font-bold cursor-pointer"
        >
          {t.okBtn}
        </button>
      </div>
    </div>
  );
}
