import { cn } from '@/lib/utils';

export type FlagCode =
  | 'en'
  | 'de'
  | 'fr'
  | 'es'
  | 'ar'
  | 'zh'
  | 'ja'
  | 'hi'
  | 'it'
  | 'ko'
  | 'pt'
  | 'ru'
  | 'tr'
  | 'nl';

/**
 * Offline-bundled vector flag emblems so language cards never depend on
 * external CDNs or network requests and render crisply under app:// and HTTP.
 */
export function LanguageFlag({
  code,
  label,
  className,
}: {
  code: string;
  label?: string;
  className?: string;
}) {
  const normalized = code.toLowerCase();

  return (
    <span
      className={cn(
        'inline-flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-student-border bg-student-card',
        className,
      )}
      aria-hidden={!label}
      title={label}
    >
      {renderFlagSvg(normalized)}
    </span>
  );
}

function renderFlagSvg(code: string) {
  switch (code) {
    case 'en':
      return (
        <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
          <rect width="36" height="36" fill="#012169" />
          <path d="M0 0L36 36M36 0L0 36" stroke="#FFFFFF" strokeWidth="6" />
          <path d="M0 0L36 36M36 0L0 36" stroke="#C8102E" strokeWidth="2.6" />
          <path d="M18 0V36M0 18H36" stroke="#FFFFFF" strokeWidth="9" />
          <path d="M18 0V36M0 18H36" stroke="#C8102E" strokeWidth="5" />
        </svg>
      );
    case 'de':
      return (
        <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
          <rect width="36" height="12" y="0" fill="#1F1F24" />
          <rect width="36" height="12" y="12" fill="#D02626" />
          <rect width="36" height="12" y="24" fill="#F2BE22" />
        </svg>
      );
    case 'fr':
      return (
        <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
          <rect width="12" height="36" x="0" fill="#123A8C" />
          <rect width="12" height="36" x="12" fill="#FFFFFF" />
          <rect width="12" height="36" x="24" fill="#D1242F" />
        </svg>
      );
    case 'es':
      return (
        <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
          <rect width="36" height="9" y="0" fill="#C61F25" />
          <rect width="36" height="18" y="9" fill="#F5C42E" />
          <rect width="36" height="9" y="27" fill="#C61F25" />
          <circle cx="11" cy="18" r="3" fill="#B83B28" opacity="0.75" />
        </svg>
      );
    case 'ar':
      return (
        <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
          <rect width="36" height="36" fill="#0D6E3B" />
          <path d="M9 17.5C12.5 14 23.5 14 27 17.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <path d="M11 22H25" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'zh':
      return (
        <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
          <rect width="36" height="36" fill="#D12428" />
          <polygon points="10,7 11.4,11.2 15.8,11.2 12.2,13.8 13.6,18 10,15.4 6.4,18 7.8,13.8 4.2,11.2 8.6,11.2" fill="#F7D038" />
          <circle cx="18.5" cy="8.5" r="1.2" fill="#F7D038" />
          <circle cx="21" cy="12" r="1.2" fill="#F7D038" />
          <circle cx="20.5" cy="16" r="1.2" fill="#F7D038" />
          <circle cx="17.5" cy="19" r="1.2" fill="#F7D038" />
        </svg>
      );
    case 'ja':
      return (
        <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
          <rect width="36" height="36" fill="#FFFFFF" />
          <circle cx="18" cy="18" r="8.5" fill="#C91D35" />
        </svg>
      );
    case 'hi':
      return (
        <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
          <rect width="36" height="12" y="0" fill="#E97B23" />
          <rect width="36" height="12" y="12" fill="#FFFFFF" />
          <rect width="36" height="12" y="24" fill="#137C3A" />
          <circle cx="18" cy="18" r="4" fill="none" stroke="#18337A" strokeWidth="1.5" />
        </svg>
      );
    case 'it':
      return (
        <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
          <rect width="12" height="36" x="0" fill="#177B43" />
          <rect width="12" height="36" x="12" fill="#FFFFFF" />
          <rect width="12" height="36" x="24" fill="#CE2B37" />
        </svg>
      );
    case 'pt':
      return (
        <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
          <rect width="14" height="36" x="0" fill="#106636" />
          <rect width="22" height="36" x="14" fill="#CE2525" />
          <circle cx="14" cy="18" r="5" fill="#F4C724" />
        </svg>
      );
    case 'ru':
      return (
        <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
          <rect width="36" height="12" y="0" fill="#FFFFFF" />
          <rect width="36" height="12" y="12" fill="#1C46A6" />
          <rect width="36" height="12" y="24" fill="#CE2828" />
        </svg>
      );
    case 'ko':
      return (
        <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
          <rect width="36" height="36" fill="#FFFFFF" />
          <path d="M18 11A7 7 0 0 1 18 25A3.5 3.5 0 0 1 18 18A3.5 3.5 0 0 0 18 11Z" fill="#C92836" />
          <path d="M18 25A7 7 0 0 1 18 11A3.5 3.5 0 0 1 18 18A3.5 3.5 0 0 0 18 25Z" fill="#18479A" />
        </svg>
      );
    case 'tr':
      return (
        <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
          <rect width="36" height="36" fill="#CF1F29" />
          <circle cx="15" cy="18" r="6.5" fill="#FFFFFF" />
          <circle cx="17" cy="18" r="5.2" fill="#CF1F29" />
          <polygon points="23.5,15.5 24.4,17.5 26.6,17.5 24.9,18.8 25.5,20.9 23.5,19.6 21.5,20.9 22.1,18.8 20.4,17.5 22.6,17.5" fill="#FFFFFF" />
        </svg>
      );
    case 'nl':
      return (
        <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
          <rect width="36" height="12" y="0" fill="#AE1C28" />
          <rect width="36" height="12" y="12" fill="#FFFFFF" />
          <rect width="36" height="12" y="24" fill="#21468B" />
        </svg>
      );
    default:
      return (
        <span className="flex h-full w-full items-center justify-center bg-student-soft text-xs font-bold uppercase text-student-primary">
          {code.slice(0, 2)}
        </span>
      );
  }
}
