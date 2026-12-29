import { getAutoLogoInitials, getLogoGradient } from '../data/i18n';

interface AutoLogoProps {
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AutoLogoProps['size']>, string> = {
  xs: 'w-6 h-6 text-[10px] font-bold',
  sm: 'w-10 h-10 text-sm font-bold',
  md: 'w-14 h-14 text-lg font-bold',
  lg: 'w-20 h-20 text-2xl font-bold',
};

export function AutoLogo({ name, size = 'md', className = '' }: AutoLogoProps) {
  const initials = getAutoLogoInitials(name);
  const gradient = getLogoGradient(name || 'Novexsa');

  return (
    <div
      className={`rounded-full flex items-center justify-center text-white select-none shrink-0 ring-2 ring-white/10 shadow-lg ${SIZE_CLASSES[size]} ${className}`}
      style={{ background: gradient }}
      aria-hidden="true"
    >
      <span className="leading-none tracking-tight">{initials}</span>
    </div>
  );
}
