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
          <AutoLogo name={name} size="lg" />
          <div>
            <h1 className="text-[22px] font-bold tracking-tight text-[#F8FAFC] leading-tight">
              {t.brandTitle}
            </h1>
            <p className="text-sm text-[#94A3B8] mt-1">{t.onboardingSubtitle}</p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-[#1E293B] border border-slate-700/60 rounded-[16px] p-4 flex flex-col gap-3.5"
          noValidate
        >
          {/* Full Name */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="onboard-name" className="text-xs font-semibold text-slate-300">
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
              className="w-full h-12 px-3.5 rounded-[14px] bg-[#0F172A] border border-slate-700/80 text-[15px] text-[#F8FAFC] placeholder:text-slate-500 focus:outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/25 transition-colors"
            />
          </div>

          {/* Handle with fixed @ */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="onboard-handle" className="text-xs font-semibold text-slate-300">
              {t.handleLabel}
            </label>
            <div className="flex items-center h-12 rounded-[14px] bg-[#0F172A] border border-slate-700/80 focus-within:border-[#6366F1] focus-within:ring-2 focus-within:ring-[#6366F1]/25 transition-colors overflow-hidden">
              <span className="h-full px-3.5 flex items-center justify-center text-[15px] font-semibold text-slate-400 bg-slate-800/60 border-r border-slate-700/60 select-none">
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
                className="flex-1 min-w-0 h-full px-3 bg-transparent text-[15px] text-[#F8FAFC] placeholder:text-slate-500 focus:outline-none"
              />
            </div>
            <p
              className={`text-xs leading-snug ${
                handleIsValid === false
                  ? 'text-[#EF4444]'
                  : handleIsValid === true
                    ? 'text-[#10B981]'
                    : 'text-[#94A3B8]'
              }`}
            >
              {t.handleHint}
            </p>
          </div>

          {/* Country Dropdown */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="onboard-country" className="text-xs font-semibold text-slate-300">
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
                className="w-full h-12 pl-3.5 pr-10 rounded-[14px] bg-[#0F172A] border border-slate-700/80 text-[15px] text-[#F8FAFC] appearance-none focus:outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/25 transition-colors cursor-pointer"
              >
                <option value="">{t.selectCountry}</option>
                {COUNTRIES.map((country) => (
                  <option key={country.code} value={country.code}>
                    {country.flag} {country.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Secret PIN trigger field */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-300">{t.pinLabel}</label>
            <button
              type="button"
              onClick={() => {
                if (error) setError('');
                onOpenPinModal();
              }}
              className="w-full h-12 px-3.5 rounded-[14px] bg-[#0F172A] border border-slate-700/80 hover:border-slate-500/80 flex items-center justify-between gap-2 text-left transition-colors focus:outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/25 cursor-pointer"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                {pinSet ? (
                  <span className="text-[15px] text-[#F8FAFC] tracking-[0.22em] tabular-nums">
                    {'•'.repeat(pinLength || 4)}
                  </span>
                ) : (
                  <span className="text-[14px] text-slate-500 truncate">{t.pinPlaceholder}</span>
                )}
              </span>
              {pinSet && (
                <span className="flex items-center gap-1 text-xs font-semibold text-[#10B981] shrink-0 whitespace-nowrap">
                  <Check className="w-3.5 h-3.5" />
                  {t.pinApplied}
                </span>
              )}
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 p-3 rounded-[14px] bg-[#EF4444]/10 border border-[#EF4444]/35 text-xs text-rose-200 leading-relaxed"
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

      {/* Bottom Novexsa Mail sign in bar */}
      <button
        type="button"
        onClick={onOpenNovexsaModal}
        className="w-full h-12 mt-4 rounded-[14px] bg-[#1E293B] border border-slate-700/70 hover:bg-slate-800 hover:border-slate-600 px-4 flex items-center justify-center gap-2.5 text-sm font-medium text-[#F8FAFC] transition-colors cursor-pointer shrink-0"
      >
        <Mail className="w-4 h-4 text-[#6366F1] shrink-0" />
        <span className="whitespace-nowrap">{t.signInNovexsaBar}</span>
      </button>
    </div>
  );
}
