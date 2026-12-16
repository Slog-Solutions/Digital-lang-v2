import type * as React from 'react';
import { cn } from '@/lib/utils';
import logoFullUrl from '@/assets/brand/dll-logo-full.png';
import logoMarkUrl from '@/assets/brand/dll-mark.png';
// 512px resize of _source/DL_Logo_small.png (the master is 1254px / 545 KB).
import logoSmallUrl from '@/assets/brand/dll-logo-small.png';
import {
  BRAND_COLORS,
  SPEAKING_BOOK_LAYOUTS,
} from './speaking-book-data';
import {
  SpeakingBookInteractive,
  SpeakingBookSvgContent,
  type SpeakingBookVariant,
} from './SpeakingBookInteractive';
import './BrandLogo.css';

// Legacy raster sources retained untouched for Student portal & Electron isolation.
const LEGACY_SOURCES = {
  full: { src: logoFullUrl, width: 480, height: 162 },
  mark: { src: logoMarkUrl, width: 256, height: 256 },
  small: { src: logoSmallUrl, width: 512, height: 512 },
} as const;

export type BrandLogoVariant =
  | SpeakingBookVariant
  | keyof typeof LEGACY_SOURCES;

export type BrandLogoTheme = 'light' | 'dark';
export type BrandLogoSize = 'small' | 'medium' | 'large';

const SIZE_CLASSES: Record<SpeakingBookVariant, Record<BrandLogoSize, string>> = {
  stacked: {
    small: 'w-[144px]',
    medium: 'w-[208px]',
    large: 'w-[260px]',
  },
  horizontal: {
    small: 'w-[172px]',
    medium: 'w-[216px]',
    large: 'w-[280px]',
  },
  compact: {
    small: 'w-[140px]',
    medium: 'w-[180px]',
    large: 'w-[232px]',
  },
  symbol: {
    small: 'h-7 w-7',
    medium: 'h-10 w-10',
    large: 'h-16 w-16',
  },
};

export interface BrandLogoProps
  extends Omit<React.HTMLAttributes<HTMLElement>, 'color' | 'children'> {
  /**
   * Speaking Book variants for Teacher & Admin portal:
   * - `stacked`: Symbol above Digital Language Lab wordmark (640×288)
   * - `horizontal`: Symbol beside single-line Digital Language Lab wordmark (829×112)
   * - `compact`: Symbol beside two-line DIGITAL / Language Lab wordmark (571×112)
   * - `symbol`: Speaking Book icon without text (152×152)
   *
   * Legacy Student-portal variants (`full` | `mark` | `small`) are preserved verbatim.
   */
  variant?: BrandLogoVariant;
  /** `light` uses Pine (`#0B3F35`) for light canvases; `dark` uses Ivory (`#FAF7EE`) for dark canvases. */
  theme?: BrandLogoTheme;
  /** Enables hover hinge + click quote-morph greetings from Interactive-Logo.html. */
  animated?: boolean;
  /** Enables automatic continuous cycling through multilingual greetings when `animated` is true. */
  autoPlay?: boolean;
  /** Temporarily pauses automatic greeting playback (for example, while the splash overlay is active). */
  paused?: boolean;
  /** Delay (ms) before the first automatic greeting opens after playback becomes active. Default: 1000. */
  initialDelay?: number;
  /** Duration (ms) to display each open greeting before closing back to rest. Default: 2300. */
  greetingDuration?: number;
  /** Resting pause duration (ms) between automatic greeting cycles. Default: 2500. */
  restDuration?: number;
  /** Renders a discreet accessible Pause/Resume button beside auto-playing animated marks. */
  showPauseToggle?: boolean;
  /** Preset responsive widths before optional `className` overrides. */
  size?: BrandLogoSize;
  /** Marks the logo as decorative when adjacent text already states the brand name. */
  decorative?: boolean;
  /** Shows the interactive "Tap the book to say hello" caption beneath the animated mark. */
  showCaption?: boolean;
  ref?: React.Ref<HTMLDivElement | HTMLButtonElement | HTMLImageElement>;
}

function isLegacyVariant(
  variant: BrandLogoVariant,
): variant is keyof typeof LEGACY_SOURCES {
  return variant === 'full' || variant === 'mark' || variant === 'small';
}

export function BrandLogo({
  variant = 'stacked',
  theme = 'light',
  animated = false,
  autoPlay = false,
  paused = false,
  initialDelay = 1000,
  greetingDuration = 2300,
  restDuration = 2500,
  showPauseToggle = true,
  size = 'medium',
  decorative = false,
  showCaption = false,
  className,
  style,
  id,
  ref,
  'aria-label': ariaLabel,
  ...rest
}: BrandLogoProps) {
  if (isLegacyVariant(variant)) {
    const { src, width, height } = LEGACY_SOURCES[variant];
    return (
      <img
        ref={ref as React.Ref<HTMLImageElement>}
        id={id}
        src={src}
        width={width}
        height={height}
        alt={decorative ? '' : (ariaLabel ?? 'Digital Language Lab')}
        aria-hidden={decorative || undefined}
        className={cn('block h-auto select-none object-contain', className)}
        style={style}
        draggable={false}
        {...(rest as React.ImgHTMLAttributes<HTMLImageElement>)}
      />
    );
  }

  const color = theme === 'dark' ? BRAND_COLORS.ivory : BRAND_COLORS.pine;
  const sizeClass = SIZE_CLASSES[variant][size];

  if (animated) {
    return (
      <SpeakingBookInteractive
        buttonRef={ref as React.Ref<HTMLButtonElement>}
        variant={variant}
        color={color}
        sizeClass={sizeClass}
        autoPlay={autoPlay}
        paused={paused}
        initialDelay={initialDelay}
        greetingDuration={greetingDuration}
        restDuration={restDuration}
        showPauseToggle={showPauseToggle}
        decorative={decorative}
        showCaption={showCaption}
        className={className}
        style={style}
        id={id}
        ariaLabel={ariaLabel}
      />
    );
  }

  const layout = SPEAKING_BOOK_LAYOUTS[variant];
  return (
    <div
      ref={ref as React.Ref<HTMLDivElement>}
      id={id}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : (ariaLabel ?? 'Digital Language Lab')}
      aria-hidden={decorative || undefined}
      className={cn('dll-book-root', sizeClass, className)}
      style={{ color, ...style }}
      {...(rest as React.HTMLAttributes<HTMLDivElement>)}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={layout.width}
        height={layout.height}
        viewBox={layout.viewBox}
        fill="currentColor"
        aria-hidden="true"
        className="dll-book-svg"
      >
        {!decorative && <title>Digital Language Lab</title>}
        <SpeakingBookSvgContent variant={variant} />
      </svg>
    </div>
  );
}
