import { PlayCircle, Coins, Crown, Infinity as InfinityIcon, ArrowLeft } from 'lucide-react';
import type { TranslationSet } from '../data/i18n';
import { AutoLogo } from './AutoLogo';

interface UnlockChoiceScreenProps {
  t: TranslationSet;
  name: string;
  handle: string;
  onTriggerComingSoon: () => void;
  onContinue: () => void;
  onBack: () => void;
}

export function UnlockChoiceScreen({
  t,
  name,
  handle,
  onTriggerComingSoon,
  onContinue,
  onBack,
}: UnlockChoiceScreenProps) {
  return (
    <div className="min-h-dvh flex flex-col justify-between px-4 py-6 safe-top safe-bottom">
      <div className="flex flex-col gap-4">
        {/* Compact profile header */}
        <div className="surface-card flex items-center gap-3 p-3.5">
          <AutoLogo name={name} size="sm" />
          <div className="min-w-0">
            <p className="text-[15px] font-semibold text-[#0F172A] truncate">{name}</p>
            <p className="text-xs text-[#475569] truncate">@{handle}</p>
          </div>
        </div>

        <div className="px-0.5">
          <h1 className="text-[22px] font-bold tracking-tight text-[#0F172A] leading-tight">
            {t.step2Title}
          </h1>
          <p className="text-sm text-[#475569] mt-1 leading-relaxed">{t.step2Subtitle}</p>
        </div>

        {/* Top Row: 2 equal-width cards side-by-side */}
        <div className="grid grid-cols-2 gap-3">
          {/* Left Card: Free (Emerald accent) */}
          <div className="bg-white border border-emerald-200 shadow-[0_4px_16px_rgba(15,23,42,0.06)] rounded-[16px] p-4 flex flex-col justify-between gap-3.5">
            <div className="flex flex-col gap-2">
              <div className="w-10 h-10 rounded-[12px] bg-emerald-50 border border-emerald-100 flex items-center justify-center">
                <PlayCircle className="w-5 h-5 text-[#059669]" />
              </div>
              <h2 className="text-[16px] font-bold text-[#0F172A]">{t.freeCardTitle}</h2>
              <p className="text-xs text-[#475569] leading-relaxed">{t.freeCardDesc}</p>
            </div>
            <button
              type="button"
              onClick={onTriggerComingSoon}
              className="w-full h-11 rounded-[14px] btn-emerald text-xs font-bold flex items-center justify-center whitespace-nowrap cursor-pointer"
            >
              {t.watchAdsBtn}
            </button>
          </div>

          {/* Right Card: Paid (Indigo-Blue accent) */}
          <div className="bg-white border border-indigo-200 shadow-[0_4px_16px_rgba(15,23,42,0.06)] rounded-[16px] p-4 flex flex-col justify-between gap-3.5">
            <div className="flex flex-col gap-2">
              <div className="w-10 h-10 rounded-[12px] bg-indigo-50 border border-indigo-100 flex items-center justify-center">
                <Coins className="w-5 h-5 text-[#4F46E5]" />
              </div>
              <h2 className="text-[16px] font-bold text-[#0F172A]">{t.paidCardTitle}</h2>
              <p className="text-xs text-[#475569] leading-relaxed tabular-nums">{t.paidCardDesc}</p>
            </div>
            <button
              type="button"
              onClick={onTriggerComingSoon}
              className="w-full h-11 rounded-[14px] btn-primary text-xs font-bold flex items-center justify-center whitespace-nowrap cursor-pointer"
            >
              {t.selectBtn}
            </button>
          </div>
        </div>

        {/* Full-width Ultra Pro Unlimited Card */}
        <div className="bg-white border border-indigo-200 shadow-[0_4px_16px_rgba(15,23,42,0.06)] rounded-[16px] p-4 flex flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-10 h-10 rounded-[12px] bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0">
                <Crown className="w-5 h-5 text-[#D97706]" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[16px] font-bold text-[#0F172A] leading-snug">
                  {t.ultraCardTitle}
                </h2>
                <p className="text-xs text-[#475569] mt-0.5">{t.ultraCardDesc}</p>
                <p className="text-[11px] font-bold text-[#059669] mt-1">{t.adFreeFeature}</p>
              </div>
            </div>
            <div className="text-right shrink-0 tabular-nums">
              <span className="block text-xs font-semibold text-[#EF4444] line-through leading-none">
                ₹35
              </span>
              <span className="block text-xl font-bold text-[#0F172A] leading-tight mt-0.5">
                ₹25
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onTriggerComingSoon}
            className="w-full h-11 rounded-[14px] btn-primary text-sm font-semibold flex items-center justify-center whitespace-nowrap cursor-pointer"
          >
            {t.buyBtn}
          </button>
        </div>

        {/* Full-width Lifetime Unlimited Card */}
        <div className="bg-white border border-amber-300 shadow-[0_4px_16px_rgba(245,158,11,0.12)] rounded-[16px] p-4 flex flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-10 h-10 rounded-[12px] bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
                <InfinityIcon className="w-5 h-5 text-[#D97706]" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[16px] font-bold text-[#0F172A] leading-snug">
                  {t.lifetimeCardTitle}
                </h2>
                <p className="text-xs text-[#475569] mt-0.5">{t.lifetimeCardDesc}</p>
                <p className="text-[11px] font-bold text-[#059669] mt-1">{t.adFreeFeature}</p>
              </div>
            </div>
            <div className="text-right shrink-0 tabular-nums">
              <span className="block text-xs font-semibold text-[#B45309] leading-none">
                {t.lifetimeBadge}
              </span>
              <span className="block text-xl font-bold text-[#B45309] leading-tight mt-0.5">
                ₹1,000
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onTriggerComingSoon}
            className="w-full h-11 rounded-[14px] btn-amber text-sm font-bold flex items-center justify-center whitespace-nowrap cursor-pointer"
          >
            {t.buyLifetimeBtn}
          </button>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="flex flex-col gap-2.5 mt-6">
        <button
          type="button"
          onClick={onContinue}
          className="w-full h-12 rounded-[14px] btn-primary text-[15px] font-semibold flex items-center justify-center cursor-pointer"
        >
          {t.continueToApp}
        </button>
        <button
          type="button"
          onClick={onBack}
          className="w-full h-11 rounded-[14px] btn-secondary text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.backBtn}</span>
        </button>
      </div>
    </div>
  );
}
