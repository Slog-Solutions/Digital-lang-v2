import { memo, useCallback, useEffect, useId, useRef, useState } from 'react';
import type * as React from 'react';
import { Pause, Play } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  SPEAKING_BOOK_GREETINGS,
  SPEAKING_BOOK_LAYOUTS,
  SPEAKING_BOOK_LEAF_PATH,
  SPEAKING_BOOK_QUOTE_PATHS,
  type SpeakingBookGreeting,
  type VectorGlyphGroup,
} from './speaking-book-data';
import './BrandLogo.css';

export type SpeakingBookVariant = keyof typeof SPEAKING_BOOK_LAYOUTS;

const OPEN_DURATION_MS = 430;
const CLOSE_DURATION_MS = 350;

// Pre-split static SVG literals and numeric coordinates once at module load
// so per-frame morphing performs pure float multiply-add with zero regex passes.
const NUMBER_RE = /[0-9.]+/g;
const LEAF_LITERALS = SPEAKING_BOOK_LEAF_PATH.split(NUMBER_RE);
const INITIAL_COORDS = (SPEAKING_BOOK_LEAF_PATH.match(NUMBER_RE) ?? []).map(Number);
const DELTA_COORDS = SPEAKING_BOOK_QUOTE_PATHS.map((q) => {
  const end = (q.match(NUMBER_RE) ?? []).map(Number);
  return INITIAL_COORDS.map((startVal, idx) => (end[idx] ?? startVal) - startVal);
});

const VOICE_ALIGN_TRANSFORMS: Record<SpeakingBookVariant, string | undefined> = {
  stacked: undefined,
  horizontal: 'translate(6 4.5) scale(0.613497) translate(-202.64 -11.055)',
  compact: 'translate(8 4.5) scale(0.613497) translate(-202.64 -11.055)',
  symbol: 'translate(4 24.5) scale(0.613497) translate(-202.64 -11.055)',
};

function buildMorphedPath(t: number, leafIndex: 0 | 1): string {
  if (t <= 0) return SPEAKING_BOOK_LEAF_PATH;
  const deltas = DELTA_COORDS[leafIndex];
  if (!deltas) return SPEAKING_BOOK_LEAF_PATH;

  let out = LEAF_LITERALS[0] ?? '';
  for (let i = 0; i < INITIAL_COORDS.length; i++) {
    out += (INITIAL_COORDS[i]! + deltas[i]! * t).toFixed(3);
    out += LEAF_LITERALS[i + 1] ?? '';
  }
  return out;
}

function readReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function GlyphGroupSvg({ group }: { group: VectorGlyphGroup }) {
  return (
    <g transform={group.outerTransform}>
      <g
        transform={group.innerTransform}
        stroke={group.strokeWidth ? 'currentColor' : undefined}
        strokeWidth={group.strokeWidth}
        strokeLinejoin={group.strokeLinejoin}
      >
        {group.paths.map((p, idx) => (
          <path key={idx} transform={p.transform || undefined} d={p.d} />
        ))}
      </g>
    </g>
  );
}

const WordmarkGroupSvg = memo(function WordmarkGroupSvg({
  groups,
}: {
  groups: readonly VectorGlyphGroup[];
}) {
  if (groups.length === 0) return null;
  return (
    <g data-wordmark="">
      {groups.map((group, idx) => (
        <GlyphGroupSvg key={idx} group={group} />
      ))}
    </g>
  );
});

export interface SpeakingBookSvgContentProps {
  variant: SpeakingBookVariant;
  leftLeafRef?: React.Ref<SVGPathElement>;
  rightLeafRef?: React.Ref<SVGPathElement>;
  voiceGroupRef?: React.Ref<SVGGElement>;
  activeGreeting?: SpeakingBookGreeting | null;
  interactiveStructure?: boolean;
}

export function SpeakingBookSvgContent({
  variant,
  leftLeafRef,
  rightLeafRef,
  voiceGroupRef,
  activeGreeting = null,
  interactiveStructure = false,
}: SpeakingBookSvgContentProps) {
  const layout = SPEAKING_BOOK_LAYOUTS[variant];
  const voiceAlign = VOICE_ALIGN_TRANSFORMS[variant];

  const leftLeaf = (
    <path ref={leftLeafRef} className="dll-book-leaf" d={SPEAKING_BOOK_LEAF_PATH} />
  );
  const rightLeaf = (
    <path ref={rightLeafRef} className="dll-book-leaf" d={SPEAKING_BOOK_LEAF_PATH} />
  );

  return (
    <>
      <WordmarkGroupSvg groups={layout.wordmarkGroups} />
      <g data-symbol="" transform={layout.symbolTransform}>
        <g fill="currentColor">
          {interactiveStructure ? <g className="dll-book-hinge">{leftLeaf}</g> : leftLeaf}
          <g transform="translate(144 0) scale(-1 1)">
            {interactiveStructure ? <g className="dll-book-hinge">{rightLeaf}</g> : rightLeaf}
          </g>
        </g>
      </g>
      {interactiveStructure && (
        <g transform={voiceAlign} aria-hidden="true">
          <g ref={voiceGroupRef} style={{ opacity: 0 }}>
            {activeGreeting ? <GlyphGroupSvg group={activeGreeting.group} /> : null}
          </g>
        </g>
      )}
    </>
  );
}

export interface SpeakingBookInteractiveProps {
  variant: SpeakingBookVariant;
  color: string;
  sizeClass: string;
  autoPlay?: boolean;
  paused?: boolean;
  initialDelay?: number;
  greetingDuration?: number;
  restDuration?: number;
  showPauseToggle?: boolean;
  decorative?: boolean;
  className?: string;
  style?: React.CSSProperties;
  id?: string;
  ariaLabel?: string;
  showCaption?: boolean;
  buttonRef?: React.Ref<HTMLButtonElement>;
}

/**
 * Speaking Book interactive logo supporting hover hinge, click/keyboard quote-morph
 * greetings, and coordinated automatic multilingual playback across Hello, Hallo,
 * Bonjour, Hola, مرحبا, 你好, and こんにちは while keeping the wordmark stationary.
 */
export function SpeakingBookInteractive({
  variant,
  color,
  sizeClass,
  autoPlay = false,
  paused = false,
  initialDelay = 1000,
  greetingDuration = 2300,
  restDuration = 2500,
  showPauseToggle = true,
  decorative = false,
  className,
  style,
  id,
  ariaLabel,
  showCaption = false,
  buttonRef,
}: SpeakingBookInteractiveProps) {
  const layout = SPEAKING_BOOK_LAYOUTS[variant];
  const captionId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [activeGreeting, setActiveGreeting] = useState<SpeakingBookGreeting | null>(null);
  const [manualAnnouncement, setManualAnnouncement] = useState<SpeakingBookGreeting | null>(null);
  const [userPaused, setUserPaused] = useState(false);
  const [tabHidden, setTabHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false,
  );
  const [reducedMotion, setReducedMotion] = useState(() => readReducedMotion());

  const leftLeafRef = useRef<SVGPathElement | null>(null);
  const rightLeafRef = useRef<SVGPathElement | null>(null);
  const voiceGroupRef = useRef<SVGGElement | null>(null);
  const mountedRef = useRef(true);
  const autoCanContinueRef = useRef(false);
  const hasPlayedInitialRef = useRef(false);

  const animRef = useRef({
    amount: 0,
    offset: 118,
    phase: 0,
    frame: 0,
    holdTimer: null as ReturnType<typeof setTimeout> | null,
    nextTimer: null as ReturnType<typeof setTimeout> | null,
  });

  const autoActive =
    autoPlay && !paused && !userPaused && !tabHidden && !reducedMotion;
  autoCanContinueRef.current = autoActive;

  const clearTimers = useCallback(() => {
    const s = animRef.current;
    if (s.holdTimer !== null) {
      clearTimeout(s.holdTimer);
      s.holdTimer = null;
    }
    if (s.nextTimer !== null) {
      clearTimeout(s.nextTimer);
      s.nextTimer = null;
    }
  }, []);

  const paint = useCallback((t: number, dist: number) => {
    const s = animRef.current;
    s.amount = t;
    s.offset = dist;

    const size = 1 - 0.65 * t;
    const x = (72 - dist / 1.63 - 31 * 0.35) * t;
    const y = (39 - 50 * 0.35) * t;
    const transformAttr = t === 0 ? null : `translate(${x} ${y}) scale(${size})`;

    const leaves = [leftLeafRef.current, rightLeafRef.current] as const;
    for (let k = 0; k < 2; k++) {
      const node = leaves[k];
      if (!node) continue;
      node.setAttribute('d', buildMorphedPath(t, k as 0 | 1));
      if (transformAttr === null) {
        node.removeAttribute('transform');
      } else {
        node.setAttribute('transform', transformAttr);
      }
    }

    if (voiceGroupRef.current) {
      voiceGroupRef.current.style.opacity = String(Math.max(0, (t - 0.62) / 0.38));
      voiceGroupRef.current.setAttribute('transform', `translate(0 ${(1 - t) * 18})`);
    }
  }, []);

  const animate = useCallback(
    (target: number, dist: number, onEnd?: () => void) => {
      const s = animRef.current;
      cancelAnimationFrame(s.frame);

      const from = s.amount;
      const d0 = s.offset;
      const start = performance.now();
      const baseSpeed = target > from ? OPEN_DURATION_MS : CLOSE_DURATION_MS;
      const duration = readReducedMotion() ? 0 : Math.abs(target - from) * baseSpeed;

      function tick(now: number) {
        if (!mountedRef.current) return;
        const progress = duration ? Math.min(1, Math.max(0, (now - start) / duration)) : 1;
        const eased = progress * progress * (3 - 2 * progress);
        paint(from + (target - from) * eased, d0 + (dist - d0) * eased);
        if (progress < 1) {
          s.frame = requestAnimationFrame(tick);
        } else {
          paint(target, dist);
          onEnd?.();
        }
      }

      tick(start);
    },
    [paint],
  );

  const openGreetingRef = useRef<(trigger: 'auto' | 'manual') => void>(() => {});

  const scheduleNextCycle = useCallback(
    (delayMs: number) => {
      const s = animRef.current;
      if (s.nextTimer !== null) {
        clearTimeout(s.nextTimer);
        s.nextTimer = null;
      }
      if (!autoCanContinueRef.current || !mountedRef.current) return;
      s.nextTimer = setTimeout(() => {
        s.nextTimer = null;
        if (!mountedRef.current || !autoCanContinueRef.current) return;
        openGreetingRef.current('auto');
      }, delayMs);
    },
    [],
  );

  const closeBook = useCallback(
    (rescheduleAuto: boolean) => {
      const s = animRef.current;
      clearTimers();
      animate(0, s.offset, () => {
        if (!mountedRef.current) return;
        setIsOpen(false);
        setActiveGreeting(null);
        setManualAnnouncement(null);
        if (rescheduleAuto && autoCanContinueRef.current) {
          scheduleNextCycle(restDuration);
        }
      });
    },
    [animate, clearTimers, restDuration, scheduleNextCycle],
  );

  const openGreeting = useCallback(
    (trigger: 'auto' | 'manual') => {
      const s = animRef.current;
      clearTimers();

      const item = SPEAKING_BOOK_GREETINGS[s.phase++ % SPEAKING_BOOK_GREETINGS.length]!;
      hasPlayedInitialRef.current = true;
      setIsOpen(true);

      const reveal = () => {
        if (!mountedRef.current) return;
        setActiveGreeting(item);
        if (trigger === 'manual') {
          setManualAnnouncement(item);
        } else {
          setManualAnnouncement(null);
        }
        animate(1, item.offset, () => {
          if (!mountedRef.current) return;
          s.holdTimer = setTimeout(() => {
            s.holdTimer = null;
            closeBook(true);
          }, greetingDuration);
        });
      };

      if (s.amount > 0.55) {
        animate(0.55, s.offset, reveal);
      } else {
        reveal();
      }
    },
    [animate, clearTimers, closeBook, greetingDuration],
  );

  openGreetingRef.current = openGreeting;

  const handleManualActivate = useCallback(() => {
    openGreeting('manual');
  }, [openGreeting]);

  const handleTogglePause = useCallback(() => {
    setUserPaused((prev) => !prev);
  }, []);

  // Coordinate automatic playback lifecycle (startup delay, pause/resume, tab visibility, reduced motion)
  useEffect(() => {
    if (!autoActive) {
      clearTimers();
      if (animRef.current.amount > 0) {
        closeBook(false);
      }
      return;
    }

    const delay = hasPlayedInitialRef.current ? Math.min(initialDelay, 600) : initialDelay;
    scheduleNextCycle(delay);

    return () => {
      clearTimers();
    };
  }, [autoActive, clearTimers, closeBook, initialDelay, scheduleNextCycle]);

  // Listen to global Escape, tab visibility, and prefers-reduced-motion; cancel all frames/timers on unmount
  useEffect(() => {
    mountedRef.current = true;
    const s = animRef.current;
    const motionQuery =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && s.amount > 0) {
        closeBook(true);
      }
    };
    const onVisibilityChange = () => {
      setTabHidden(document.hidden);
    };
    const onMotionChange = () => {
      setReducedMotion(motionQuery?.matches ?? false);
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('visibilitychange', onVisibilityChange);
    motionQuery?.addEventListener('change', onMotionChange);

    return () => {
      mountedRef.current = false;
      cancelAnimationFrame(s.frame);
      clearTimers();
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motionQuery?.removeEventListener('change', onMotionChange);
    };
  }, [clearTimers, closeBook]);

  const showControl = autoPlay && showPauseToggle && !decorative && !reducedMotion && !paused;

  return (
    <span className="dll-book-wrap">
      <button
        ref={buttonRef}
        id={id}
        type="button"
        onClick={handleManualActivate}
        data-open={isOpen ? '' : undefined}
        data-greeting={activeGreeting?.lang}
        aria-label={
          ariaLabel ??
          (decorative ? undefined : 'Digital Language Lab. Show the next greeting')
        }
        aria-describedby={showCaption && !decorative ? captionId : undefined}
        aria-hidden={decorative || undefined}
        tabIndex={decorative ? -1 : undefined}
        className={cn('dll-book-interactive', sizeClass, className)}
        style={{ color, ...style }}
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
          <SpeakingBookSvgContent
            variant={variant}
            leftLeafRef={leftLeafRef}
            rightLeafRef={rightLeafRef}
            voiceGroupRef={voiceGroupRef}
            activeGreeting={activeGreeting}
            interactiveStructure
          />
        </svg>
      </button>

      {showControl && (
        <button
          type="button"
          onClick={handleTogglePause}
          aria-pressed={userPaused}
          aria-label={userPaused ? 'Resume logo animation' : 'Pause logo animation'}
          title={userPaused ? 'Resume logo animation' : 'Pause logo animation'}
          className="dll-book-pause"
          style={{ color }}
        >
          {userPaused ? (
            <Play className="h-3 w-3" aria-hidden="true" />
          ) : (
            <Pause className="h-3 w-3" aria-hidden="true" />
          )}
        </button>
      )}

      {!decorative && (
        <span
          id={captionId}
          role="status"
          aria-live={manualAnnouncement ? 'polite' : 'off'}
          className={
            showCaption
              ? 'mt-1.5 block text-center text-[13px] font-normal tracking-[0.01em] opacity-80'
              : 'sr-only'
          }
        >
          {manualAnnouncement ? (
            <>
              {manualAnnouncement.label}
              <span lang={manualAnnouncement.lang}> {manualAnnouncement.value}</span>
            </>
          ) : (
            'Tap the book to say hello'
          )}
        </span>
      )}
    </span>
  );
}
