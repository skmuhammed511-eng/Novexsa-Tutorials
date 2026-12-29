import { useState } from 'react';
import { ChevronDown, Lock, Mail, Check, AlertCircle } from 'lucide-react';
import {
  COUNTRIES,
  isValidHandle,
  type TranslationSet,
} from '../data/i18n';
import { AutoLogo } from './AutoLogo';

interface OnboardingScreenProps {
  t: TranslationSet;
  name: string;
  handle: string;
  countryCode: string;
  pinSet: boolean;
  pinLength: number;
  onNameChange: (val: string) => void;
  onHandleChange: (val: string) => void;
  onCountryChange: (val: string) => void;
  onOpenPinModal: () => void;
  onOpenNovexsaModal: () => void;
  onGenerate: () => void;
}

export function OnboardingScreen({
  t,
  name,
  handle,
  countryCode,
  pinSet,
  pinLength,
  onNameChange,
  onHandleChange,
  onCountryChange,
  onOpenPinModal,
  onOpenNovexsaModal,
  onGenerate,
}: OnboardingScreenProps) {
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(t.valNameRequired);
      return;
    }
    if (!isValidHandle(handle)) {
      setError(t.valHandleInvalid);
      return;
    }
    if (!countryCode) {
      setError(t.valCountryRequired);
      return;
    }
    if (!pinSet) {
      setError(t.valPinRequired);
      return;
    }
    setError('');
    onGenerate();
  };

  const handleInputSanitize = (raw: string) => {
    const cleaned = raw.replace(/\s+/g, '').replace(/^@+/, '');
    onHandleChange(cleaned);
    if (error) setError('');
  };

  const handleIsValid = handle.length === 0 ? null : isValidHandle(handle);

  return (
    <div className="min-h-dvh flex flex-col justify-between px-4 py-6 safe-top safe-bottom">
      <div className="w-full flex-1 flex flex-col justify-center gap-4">
        <div className="flex flex-col items-center text-center gap-3 mb-1">
          <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-[16px] bg-white border border-[#E2E8F0] shadow-[0_4px_14px_rgba(15,23,42,0.06)]">
            <img
              src="/icon.png"
              alt={t.brandTitle}
              className="w-9 h-9 rounded-[10px] object-contain shrink-0"
            />
            <h1 className="text-[20px] font-bold tracking-tight text-[#0F172A] leading-tight">
              {t.brandTitle}
            </h1>
          </div>
          <AutoLogo name={name} size="lg" />
          <p className="text-sm text-[#475569]">{t.onboardingSubtitle}</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="surface-card p-4 flex flex-col gap-3.5"
          noValidate
        >
          {/* Full Name */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="onboard-name" className="text-xs font-semibold text-[#334155]">
              {t.fullNameLabel}
            </label>
            <input
              id="onboard-name"
              type="text"
              value={name}
              onChange={(e) => {
                onNameChange(e.target.value);
                if (error) setError('');
              }}
              placeholder={t.fullNamePlaceholder}
              maxLength={40}
              autoComplete="name"
              className="w-full h-12 px-3.5 rounded-[14px] bg-[#F8FAFC] border border-[#CBD5E1] text-[15px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15 transition-colors"
            />
          </div>

          {/* Handle with fixed @ */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="onboard-handle" className="text-xs font-semibold text-[#334155]">
              {t.handleLabel}
            </label>
            <div className="flex items-center h-12 rounded-[14px] bg-[#F8FAFC] border border-[#CBD5E1] focus-within:bg-white focus-within:border-[#4F46E5] focus-within:ring-2 focus-within:ring-[#4F46E5]/15 transition-colors overflow-hidden">
              <span className="h-full px-3.5 flex items-center justify-center text-[15px] font-semibold text-[#475569] bg-[#F1F5F9] border-r border-[#E2E8F0] select-none">
                @
              </span>
              <input
                id="onboard-handle"
                type="text"
                value={handle}
                onChange={(e) => handleInputSanitize(e.target.value)}
                placeholder={t.handlePlaceholder}
                maxLength={28}
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                className="flex-1 min-w-0 h-full px-3 bg-transparent text-[15px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
              />
            </div>
            <p
              className={`text-xs leading-snug ${
                handleIsValid === false
                  ? 'text-[#EF4444]'
                  : handleIsValid === true
                    ? 'text-[#059669]'
                    : 'text-[#64748B]'
              }`}
            >
              {t.handleHint}
            </p>
          </div>

          {/* Country Dropdown */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="onboard-country" className="text-xs font-semibold text-[#334155]">
              {t.countryLabel}
            </label>
            <div className="relative">
              <select
                id="onboard-country"
                value={countryCode}
                onChange={(e) => {
                  onCountryChange(e.target.value);
                  if (error) setError('');
                }}
                className="w-full h-12 pl-3.5 pr-10 rounded-[14px] bg-[#F8FAFC] border border-[#CBD5E1] text-[15px] text-[#0F172A] appearance-none focus:outline-none focus:bg-white focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15 transition-colors cursor-pointer"
              >
                <option value="">{t.selectCountry}</option>
                {COUNTRIES.map((country) => (
                  <option key={country.code} value={country.code}>
                    {country.flag} {country.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#64748B] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Secret PIN trigger field */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-[#334155]">{t.pinLabel}</label>
            <button
              type="button"
              onClick={() => {
                if (error) setError('');
                onOpenPinModal();
              }}
              className="w-full h-12 px-3.5 rounded-[14px] bg-[#F8FAFC] border border-[#CBD5E1] hover:border-[#94A3B8] flex items-center justify-between gap-2 text-left transition-colors focus:outline-none focus:bg-white focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15 cursor-pointer"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Lock className="w-4 h-4 text-[#64748B] shrink-0" />
                {pinSet ? (
                  <span className="text-[15px] text-[#0F172A] tracking-[0.22em] tabular-nums">
                    {'•'.repeat(pinLength || 4)}
                  </span>
                ) : (
                  <span className="text-[14px] text-[#94A3B8] truncate">{t.pinPlaceholder}</span>
                )}
              </span>
              {pinSet && (
                <span className="flex items-center gap-1 text-xs font-semibold text-[#059669] shrink-0 whitespace-nowrap">
                  <Check className="w-3.5 h-3.5" />
                  {t.pinApplied}
                </span>
              )}
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 p-3 rounded-[14px] bg-rose-50 border border-rose-200 text-xs text-rose-700 leading-relaxed"
            >
              <AlertCircle className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full h-12 mt-1 rounded-[14px] btn-primary text-[15px] font-semibold flex items-center justify-center cursor-pointer"
          >
            {t.generateBtn}
          </button>
        </form>
      </div>

      <div className="flex flex-col gap-2.5 mt-4 shrink-0">
        <button
          type="button"
          onClick={onOpenNovexsaModal}
          className="w-full h-12 rounded-[14px] bg-white border border-[#E2E8F0] shadow-[0_4px_14px_rgba(15,23,42,0.05)] hover:bg-[#F8FAFC] hover:border-[#CBD5E1] px-4 flex items-center justify-center gap-2.5 text-sm font-semibold text-[#0F172A] transition-colors cursor-pointer"
        >
          <Mail className="w-4 h-4 text-[#4F46E5] shrink-0" />
          <span className="whitespace-nowrap">{t.signInNovexsaBar}</span>
        </button>
        <p className="text-[11px] text-[#64748B] text-center">{t.copyrightText}</p>
      </div>
    </div>
  );
}
