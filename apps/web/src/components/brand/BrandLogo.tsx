import type * as React from 'react';
import { cn } from '@/lib/utils';
import logoFullUrl from '@/assets/brand/dll-logo-full.png';
import logoMarkUrl from '@/assets/brand/dll-mark.png';
// 512px resize of _source/DL_Logo_small.png (the master is 1254px / 545 KB).
import logoSmallUrl from '@/assets/brand/dll-logo-small.png';

// Imported (not referenced as /brand/...) so Vite fingerprints them and
// resolves them against `base: './'` — a root-absolute path would 404 under
// Electron's app:// scheme. See DESIGN_SYSTEM.md §4.
//
// Intrinsic sizes of the shipped files, passed as width/height so the box is
// reserved before decode and the sidebar/login header don't reflow.
const SOURCES = {
  full: { src: logoFullUrl, width: 480, height: 162 },
  mark: { src: logoMarkUrl, width: 256, height: 256 },
  small: { src: logoSmallUrl, width: 512, height: 512 },
} as const;

export interface BrandLogoProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt' | 'width' | 'height'> {
  /**
   * `full` is the wordmark + mark lockup; `mark` is the square "D" only;
   * `small` is the square "D" from DL_Logo_small, used on the login page.
   * `staff-full` and `staff-mark` render transparent vector SVGs for Staff Login & TeacherLayout without opaque cream backing.
   */
  variant?: keyof typeof SOURCES | 'staff-full' | 'staff-mark';
  /**
   * Set when the product name is already rendered as adjacent text, so the
   * logo is decorative and screen readers don't announce it twice.
   */
  decorative?: boolean;
}

function StaffSymbolSvg({ className }: { className?: string }) {
  return (
    <svg
      width="36"
      height="36"
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', className)}
    >
      <path
        d="M10 9.5C10 8.67 10.67 8 11.5 8H20C27.18 8 32.5 12.95 32.5 20C32.5 27.05 27.18 32 20 32H11.5C10.67 32 10 31.33 10 30.5V9.5Z"
        stroke="currentColor"
        strokeWidth="2.5"
      />
      <line x1="15.5" y1="16.5" x2="15.5" y2="21.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
      <line x1="19.5" y1="13.5" x2="19.5" y2="22.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
      <line x1="23.5" y1="15.5" x2="23.5" y2="21.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M13 27C15.5 25.4 18 25.4 20 26.8C22 25.4 24.5 25.4 27 27" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}

export function BrandLogo({ variant = 'full', decorative = false, className, ...props }: BrandLogoProps) {
  if (variant === 'staff-mark') {
    return <StaffSymbolSvg className={cn('text-brand', className)} />;
  }

  if (variant === 'staff-full') {
    return (
      <span
        className={cn('inline-flex items-center gap-2.5 select-none text-brand', className)}
        role={decorative ? undefined : 'img'}
        aria-label={decorative ? undefined : 'Digital Language Lab'}
        aria-hidden={decorative || undefined}
      >
        <StaffSymbolSvg className="h-9 w-9 text-brand" />
        <span className="leading-[1.12]">
          <span className="block text-[18px] font-bold tracking-tight text-brand">Digital</span>
          <span className="block text-[12.5px] font-semibold text-[#47544D]">Language Lab</span>
        </span>
      </span>
    );
  }

  const { src, width, height } = SOURCES[variant];
  return (
    <img
      src={src}
      width={width}
      height={height}
      alt={decorative ? '' : 'Digital Language Lab'}
      aria-hidden={decorative || undefined}
      // Both PNGs have transparent backgrounds, so they sit correctly on the
      // cream canvas and on the green chrome without a plate behind them.
      className={cn('block h-auto select-none object-contain', className)}
      draggable={false}
      {...props}
    />
  );
}
