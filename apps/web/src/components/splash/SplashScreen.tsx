import { useEffect, useRef, type RefObject } from 'react';
import {
  BRAND_COLORS,
  SPEAKING_BOOK_LAYOUTS,
  SPEAKING_BOOK_LEAF_PATH,
} from '@/components/brand/speaking-book-data';
import { GlyphGroupSvg } from '@/components/brand/SpeakingBookInteractive';
import { markSplashConsumed } from './splash-session';
import { VoiceWaveCanvas, type VoiceWaveCanvasHandle } from './VoiceWaveCanvas';
import './SplashScreen.css';

const STAGE_SYMBOL_MS = 640;
const STAGE_WAVE_START_MS = 220;
const STAGE_WAVE_FADE_MS = 480;
const STAGE_WORDMARK_START_MS = 300;
const STAGE_WORDMARK_FADE_MS = 450;
const STAGE_BREATH_START_MS = 840;
const STAGE_BREATH_DURATION_MS = 820;
const STAGE_CAPTION_START_MS = 500;
const STAGE_CAPTION_FADE_MS = 360;

const FAST_READY_THRESHOLD_MS = 350;
const FAST_REVEAL_MS = 1800;
const PROTOTYPE_REVEAL_MS = 1950;
const TRANSITION_DURATION_MS = 680;
const FAST_DISMISS_DURATION_MS = 180;
const REDUCED_HOLD_MS = 380;
const REDUCED_FADE_MS = 200;
const MAX_WAIT_TIMEOUT_MS = 3500;

interface RectMetrics {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface LoginTargets {
  logoTargetRef: RefObject<HTMLElement | null>;
  sculptureTargetRef: RefObject<HTMLImageElement | null>;
  loginPanelRef: RefObject<HTMLDivElement | null>;
  heroBackgroundRef: RefObject<HTMLDivElement | null>;
  heroFadeRef: RefObject<HTMLDivElement | null>;
  heroOrbitsRef: RefObject<HTMLDivElement | null>;
  heroHeadlineRef: RefObject<HTMLDivElement | null>;
  practiceCardRef: RefObject<HTMLDivElement | null>;
}

export type SplashScreenProps = {
  onComplete: () => void;
  onRevealStart?: () => void;
} & ({ variant: 'desktop' } | ({ variant?: 'web' } & LoginTargets));

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeSmooth = (v: number): number => v * v * (3 - 2 * v);
const mix = (a: number, b: number, u: number): number => a + (b - a) * u;

// Precompute an exact 129-point lookup table for cubic-bezier(0.22, 1, 0.36, 1)
// once at module load so runtime FLIP evaluation is O(1) with zero per-frame allocations.
const BEZIER_STEPS = 128;
const BEZIER_OUT_LUT = (() => {
  const lut = new Float32Array(BEZIER_STEPS + 1);
  const sampleBezier = (t: number, p1: number, p2: number) => {
    const u = 1 - t;
    return 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t;
  };
  for (let i = 0; i <= BEZIER_STEPS; i++) {
    const xTarget = i / BEZIER_STEPS;
    let lo = 0;
    let hi = 1;
    let mid = xTarget;
    for (let iter = 0; iter < 14; iter++) {
      mid = 0.5 * (lo + hi);
      const x = sampleBezier(mid, 0.22, 0.36);
      if (x < xTarget) lo = mid;
      else hi = mid;
    }
    lut[i] = sampleBezier(mid, 1, 1);
  }
  lut[BEZIER_STEPS] = 1;
  return lut;
})();

function easeOutExpoBezier(t: number): number {
  const clamped = clamp01(t);
  const scaled = clamped * BEZIER_STEPS;
  const idx = scaled | 0;
  if (idx >= BEZIER_STEPS) return 1;
  const frac = scaled - idx;
  return mix(BEZIER_OUT_LUT[idx]!, BEZIER_OUT_LUT[idx + 1]!, frac);
}

function isModifierKey(key: string): boolean {
  return key === 'Shift' || key === 'Control' || key === 'Alt' || key === 'Meta' || key === 'CapsLock';
}

function interpolateHexColor(t: number): string {
  const r = Math.round(mix(250, 11, t));
  const g = Math.round(mix(247, 63, t));
  const b = Math.round(mix(238, 53, t));
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * High-60fps Splash screen showcasing the Ivory Speaking Book entrance,
 * gentle opening breath, converging sound waves, and FLIP handoff using
 * cubic-bezier(0.22, 1, 0.36, 1) into LoginPage without duplicating artwork.
 */
export function SplashScreen(props: SplashScreenProps) {
  const { onComplete, onRevealStart } = props;
  const desktop = props.variant === 'desktop';
  const {
    logoTargetRef,
    sculptureTargetRef,
    loginPanelRef,
    heroBackgroundRef,
    heroFadeRef,
    heroOrbitsRef,
    heroHeadlineRef,
    practiceCardRef,
  }: Partial<LoginTargets> = desktop ? {} : props;
  const rootRef = useRef<HTMLDivElement | null>(null);
  const shieldRef = useRef<HTMLDivElement | null>(null);
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const waveRef = useRef<VoiceWaveCanvasHandle | null>(null);
  const waveContainerRef = useRef<HTMLDivElement | null>(null);
  const wordingRef = useRef<HTMLDivElement | null>(null);
  const captionRef = useRef<HTMLParagraphElement | null>(null);
  const dotsRef = useRef<HTMLSpanElement | null>(null);
  const emblemRef = useRef<HTMLDivElement | null>(null);
  const symbolGroupRef = useRef<SVGGElement | null>(null);
  const leftHingeRef = useRef<SVGGElement | null>(null);
  const rightHingeRef = useRef<SVGGElement | null>(null);
  const wordmarkGroupRef = useRef<SVGGElement | null>(null);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const onRevealStartRef = useRef(onRevealStart);
  onRevealStartRef.current = onRevealStart;

  useEffect(() => {
    let rafId = 0;
    let initRafId = 0;
    let safetyTimerId = 0;
    let completed = false;
    let disposed = false;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const desktopQuery = window.matchMedia('(min-width: 1024px)');

    let fromMetrics: RectMetrics = {
      x: window.innerWidth / 2 - 200,
      y: window.innerHeight * 0.415 - 60,
      width: 400,
      height: 180,
    };
    let toMetrics: RectMetrics = { ...fromMetrics };
    let isHeroHidden = !desktopQuery.matches;
    let pendingMeasure = false;
    let measuredDesktopHandoff = false;

    const dotEls = dotsRef.current ? (Array.from(dotsRef.current.children) as HTMLElement[]) : [];

    const startTime = performance.now();
    let appReady = false;
    let readyAtMs = Number.POSITIVE_INFINITY;
    let revealAtMs = PROTOTYPE_REVEAL_MS;
    let fastDismissStartMs: number | null = null;
    let fastDismissBaseExit = 0;
    let lastFrameMs = startTime;
    let slowFrames = 0;
    let qualityDegraded = false;
    let waveDrawnOnceStatic = false;
    let waveClearedOnExit = false;
    let consumedMarked = false;
    let revealStartedFired = false;

    // Dirty-state caches eliminate hundreds of redundant style mutations on hidden/static DOM nodes
    const cache = {
      rootOpacity: '1.0000',
      panelOpacity: '0.0000',
      cardOpacity: '0.0000',
      targetLogoOpacity: '0.0000',
      targetSculptureOpacity: '0.0000',
      waveOpacity: '',
      shieldPointer: 'auto',
      wordingOpacity: '',
      emblemColor: BRAND_COLORS.ivory as string,
      emblemOpacity: '',
      symbolOpacity: '',
      hingeTransform: '',
      wordmarkOpacity: '',
      wordmarkTransform: '',
    };

    const finish = () => {
      if (completed || disposed) return;
      completed = true;
      markSplashConsumed();
      if (initRafId) {
        cancelAnimationFrame(initRafId);
        initRafId = 0;
      }
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (safetyTimerId) {
        window.clearTimeout(safetyTimerId);
        safetyTimerId = 0;
      }
      onCompleteRef.current();
    };

    const setLoginOpacity = (
      panelOpacity: number,
      cardOpacity: number,
      targetLogoOpacity: number,
      targetSculptureOpacity: number,
    ) => {
      const pStr = panelOpacity.toFixed(4);
      if (pStr !== cache.panelOpacity) {
        cache.panelOpacity = pStr;
        if (loginPanelRef?.current) loginPanelRef.current.style.opacity = pStr;
        if (heroBackgroundRef?.current) heroBackgroundRef.current.style.opacity = pStr;
        if (heroFadeRef?.current) heroFadeRef.current.style.opacity = pStr;
        if (heroOrbitsRef?.current) heroOrbitsRef.current.style.opacity = pStr;
        if (heroHeadlineRef?.current) heroHeadlineRef.current.style.opacity = pStr;
      }

      const cStr = cardOpacity.toFixed(4);
      if (cStr !== cache.cardOpacity) {
        cache.cardOpacity = cStr;
        if (practiceCardRef?.current) practiceCardRef.current.style.opacity = cStr;
      }

      const lStr = targetLogoOpacity.toFixed(4);
      if (lStr !== cache.targetLogoOpacity) {
        cache.targetLogoOpacity = lStr;
        if (logoTargetRef?.current) logoTargetRef.current.style.opacity = lStr;
      }

      const sStr = targetSculptureOpacity.toFixed(4);
      if (sStr !== cache.targetSculptureOpacity) {
        cache.targetSculptureOpacity = sStr;
        if (sculptureTargetRef?.current) sculptureTargetRef.current.style.opacity = sStr;
      }
    };

    const measure = () => {
      pendingMeasure = false;
      const anchor = anchorRef.current;
      if (!anchor) return;
      const a = anchor.getBoundingClientRect();
      if (a.width <= 0 || a.height <= 0) return;

      fromMetrics = {
        x: a.left,
        y: a.top,
        width: a.width,
        height: a.height,
      };
      waveRef.current?.measure(a.width * 0.54);

      isHeroHidden = !desktopQuery.matches;
      const targetLogo = desktop
        ? document.querySelector<HTMLElement>('.student-desktop .sd-login-art .sd-voice-mark')
        : logoTargetRef?.current;
      const b = targetLogo?.getBoundingClientRect();

      if (b && b.width > 0 && b.height > 0) {
        toMetrics = {
          x: b.left,
          y: b.top,
          width: b.width,
          height: b.height,
        };
      } else {
        toMetrics = { ...fromMetrics };
      }

      waveDrawnOnceStatic = false;
    };

    const render = (ms: number) => {
      if (pendingMeasure) {
        measure();
      }

      const still = motionQuery.matches;

      let p = 0;
      if (fastDismissStartMs !== null) {
        const dismissProgress = clamp01((ms - fastDismissStartMs) / FAST_DISMISS_DURATION_MS);
        p = mix(fastDismissBaseExit, 1, dismissProgress);
      } else if (still) {
        const reducedStart =
          readyAtMs < Number.POSITIVE_INFINITY
            ? Math.max(readyAtMs, REDUCED_HOLD_MS)
            : MAX_WAIT_TIMEOUT_MS;
        p = clamp01((ms - reducedStart) / REDUCED_FADE_MS);
      } else {
        p = appReady ? clamp01((ms - revealAtMs) / TRANSITION_DURATION_MS) : 0;
      }

      // The login route loads asynchronously. Read its geometry once at handoff,
      // before drawing. With a restored session there is no login logo to target.
      if (desktop && p > 0 && !measuredDesktopHandoff) {
        measuredDesktopHandoff = true;
        measure();
      }

      const playMs = still ? 1090 : Math.min(ms, revealAtMs);
      const t = playMs * 0.001;

      const symbolIntro = still ? 1 : easeOutExpoBezier(clamp01(ms / STAGE_SYMBOL_MS));
      const waveAppear = still
        ? 1
        : easeSmooth(clamp01((ms - STAGE_WAVE_START_MS) / STAGE_WAVE_FADE_MS));
      const wordmarkIn = still
        ? 1
        : easeSmooth(clamp01((ms - STAGE_WORDMARK_START_MS) / STAGE_WORDMARK_FADE_MS));
      const exit = still ? easeSmooth(clamp01((p - 0.5) * 2)) : easeOutExpoBezier(p);
      const fade = still ? easeSmooth(clamp01(p * 2)) : easeSmooth(clamp01(p * 1.95));

      // Draw sound waves only once visible & active; clear once faded to free rasterizer work cleanly
      if (still) {
        if (!waveDrawnOnceStatic && fade < 1) {
          waveRef.current?.draw(t, 1);
          waveDrawnOnceStatic = true;
        }
      } else if (waveAppear > 0 && fade < 1) {
        waveRef.current?.draw(t, waveAppear);
      } else if (fade >= 1 && !waveClearedOnExit) {
        waveClearedOnExit = true;
        waveRef.current?.clear();
      }

      const waveOpacityStr = (waveAppear * (1 - fade)).toFixed(4);
      if (waveOpacityStr !== cache.waveOpacity) {
        cache.waveOpacity = waveOpacityStr;
        if (waveContainerRef.current) waveContainerRef.current.style.opacity = waveOpacityStr;
      }

      const panelOpacity = still ? exit : easeSmooth(clamp01((p - 0.25) / 0.72));
      if (!revealStartedFired && panelOpacity > 0) {
        revealStartedFired = true;
        onRevealStartRef.current?.();
      }
      if (desktop && rootRef.current) {
        // Fade the complete overlay rather than restyling the mounted student UI.
        const reveal = still ? easeSmooth(p) : easeSmooth(clamp01((p - 0.45) / 0.55));
        const opacity = (1 - reveal).toFixed(4);
        if (opacity !== cache.rootOpacity) {
          cache.rootOpacity = opacity;
          rootRef.current.style.opacity = opacity;
        }
      }
      const allowInteraction = !desktop && (panelOpacity >= 0.45 || fastDismissStartMs !== null);
      const shieldPtr = allowInteraction ? 'none' : 'auto';
      if (shieldPtr !== cache.shieldPointer) {
        cache.shieldPointer = shieldPtr;
        if (shieldRef.current) shieldRef.current.style.pointerEvents = shieldPtr;
      }

      const captionFade = still
        ? 1
        : easeSmooth(clamp01((playMs - STAGE_CAPTION_START_MS) / STAGE_CAPTION_FADE_MS));
      const wordingOpStr = (captionFade * (1 - fade)).toFixed(4);
      if (wordingOpStr !== cache.wordingOpacity) {
        cache.wordingOpacity = wordingOpStr;
        if (wordingRef.current) wordingRef.current.style.opacity = wordingOpStr;
      }
      if (captionRef.current && captionRef.current.style.opacity !== '1') {
        captionRef.current.style.opacity = '1';
      }

      // Glide to the visible login mark, or stay centered when there is no target.
      const introScale = still ? 1 : 0.9 + 0.1 * symbolIntro;
      const targetScale = fromMetrics.width > 0 ? toMetrics.width / fromMetrics.width : 1;
      const scale = still ? 1 : mix(introScale, targetScale, exit);

      const pivotX = 0.5 * fromMetrics.width;
      const pivotY = 0.33 * fromMetrics.height;
      const introLeft = fromMetrics.x + pivotX * (1 - introScale);
      const introTop = fromMetrics.y + pivotY * (1 - introScale);
      const left = still ? fromMetrics.x : mix(introLeft, toMetrics.x, exit);
      const top = still ? fromMetrics.y : mix(introTop, toMetrics.y, exit);

      const colorBlend = still || desktop ? 0 : easeSmooth(clamp01((p - 0.42) / 0.48));
      const wordmarkOpacity = Math.max(wordmarkIn, exit);
      const symbolOpacity = still ? 1 : Math.max(0.24 + 0.76 * symbolIntro, exit);
      const emblemOpStr = still ? (1 - fade).toFixed(4) : symbolOpacity.toFixed(4);
      const nextColor = colorBlend <= 0 ? BRAND_COLORS.ivory : interpolateHexColor(colorBlend);

      if (emblemRef.current) {
        emblemRef.current.style.transform = `translate3d(${left.toFixed(2)}px, ${top.toFixed(2)}px, 0) scale(${scale.toFixed(5)})`;
        if (nextColor !== cache.emblemColor) {
          cache.emblemColor = nextColor;
          emblemRef.current.style.color = nextColor;
        }
        if (emblemOpStr !== cache.emblemOpacity) {
          cache.emblemOpacity = emblemOpStr;
          emblemRef.current.style.opacity = emblemOpStr;
        }
      }

      const symOpStr = still ? '1' : symbolOpacity.toFixed(4);
      if (symOpStr !== cache.symbolOpacity) {
        cache.symbolOpacity = symOpStr;
        if (symbolGroupRef.current) symbolGroupRef.current.style.opacity = symOpStr;
      }

      // Subtle settle followed by gentle automatic opening breath between 840ms..1660ms
      const settleDeg = still ? 0 : 4.5 * (1 - symbolIntro) * (1 - exit);
      const breathProgress = clamp01((playMs - STAGE_BREATH_START_MS) / STAGE_BREATH_DURATION_MS);
      const breathDeg =
        still || breathProgress <= 0 || breathProgress >= 1
          ? 0
          : -4.2 * Math.sin(Math.PI * breathProgress) * (1 - exit);
      const hingeDeg = settleDeg + breathDeg;
      const hingeTransform = Math.abs(hingeDeg) > 0.02 ? `rotate(${hingeDeg.toFixed(2)}deg)` : '';
      if (hingeTransform !== cache.hingeTransform) {
        cache.hingeTransform = hingeTransform;
        if (leftHingeRef.current) leftHingeRef.current.style.transform = hingeTransform;
        if (rightHingeRef.current) rightHingeRef.current.style.transform = hingeTransform;
      }

      const wmOpStr = wordmarkOpacity.toFixed(4);
      const wmTransform = still
        ? 'translateY(0px)'
        : `translateY(${(12 * (1 - wordmarkIn) * (1 - exit)).toFixed(2)}px)`;
      if (wordmarkGroupRef.current) {
        if (wmOpStr !== cache.wordmarkOpacity) {
          cache.wordmarkOpacity = wmOpStr;
          wordmarkGroupRef.current.style.opacity = wmOpStr;
        }
        if (wmTransform !== cache.wordmarkTransform) {
          cache.wordmarkTransform = wmTransform;
          wordmarkGroupRef.current.style.transform = wmTransform;
        }
      }

      for (let i = 0; i < dotEls.length; i++) {
        dotEls[i]!.style.opacity = still
          ? '0.8'
          : (0.65 + 0.35 * Math.cos(6 * t - i * 0.95)).toFixed(3);
      }

      const cardOpacity = isHeroHidden
        ? 0
        : still
          ? exit
          : easeSmooth(clamp01((p - 0.55) / 0.45));
      const targetLogoOpacity = still ? exit : 0;
      const targetSculptureOpacity = isHeroHidden ? 0 : panelOpacity;
      if (!desktop) setLoginOpacity(panelOpacity, cardOpacity, targetLogoOpacity, targetSculptureOpacity);

      return p;
    };

    const markReady = () => {
      if (appReady || disposed || completed) return;
      appReady = true;
      readyAtMs = performance.now() - startTime;
      if (readyAtMs <= FAST_READY_THRESHOLD_MS) {
        revealAtMs = FAST_REVEAL_MS;
      } else if (readyAtMs <= PROTOTYPE_REVEAL_MS) {
        revealAtMs = PROTOTYPE_REVEAL_MS;
      } else {
        revealAtMs = readyAtMs;
      }
      pendingMeasure = true;
    };

    const triggerFastDismiss = () => {
      if (completed || disposed || fastDismissStartMs !== null) return;
      const nowMs = performance.now() - startTime;
      if (motionQuery.matches) {
        finish();
        return;
      }
      const currentP = appReady ? clamp01((nowMs - revealAtMs) / TRANSITION_DURATION_MS) : 0;
      fastDismissBaseExit = currentP;
      fastDismissStartMs = nowMs;
      appReady = true;
    };

    const tick = (now: number) => {
      if (disposed || completed) return;
      try {
        const elapsed = now - startTime;
        const delta = now - lastFrameMs;
        lastFrameMs = now;

        // Adapt wave canvas quality automatically on lower-spec CPUs once past first paint warmup
        if (elapsed > 360 && !qualityDegraded) {
          if (delta > 26) slowFrames++;
          else if (slowFrames > 0) slowFrames--;
          if (slowFrames >= 2) {
            qualityDegraded = true;
            waveRef.current?.setQuality('medium');
          }
        }

        if (!consumedMarked && elapsed > 0) {
          consumedMarked = true;
          markSplashConsumed();
        }

        const p = render(elapsed);
        if (p >= 1) {
          finish();
          return;
        }
        rafId = requestAnimationFrame(tick);
      } catch {
        finish();
      }
    };

    // Never block splash first frame on hidden right-side login artwork
    const waitFonts =
      typeof document !== 'undefined' && document.fonts?.ready
        ? Promise.race([
            document.fonts.ready.catch(() => undefined),
            new Promise<void>((resolve) => window.setTimeout(resolve, 180)),
          ])
        : Promise.resolve();

    waitFonts.then(() => {
      if (!disposed && !completed) {
        markReady();
      }
    });

    safetyTimerId = window.setTimeout(() => {
      if (!completed && !disposed) {
        if (!appReady) {
          markReady();
        }
        if (desktop || motionQuery.matches) {
          finish();
        }
      }
    }, MAX_WAIT_TIMEOUT_MS);

    const onResize = () => {
      pendingMeasure = true;
    };

    const onMotionChange = () => {
      pendingMeasure = true;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.altKey || e.metaKey || isModifierKey(e.key)) return;
      if (desktop) {
        e.preventDefault();
        e.stopPropagation();
      }
      triggerFastDismiss();
    };

    const onPointerDown = () => {
      triggerFastDismiss();
    };

    window.addEventListener('resize', onResize, { passive: true });
    motionQuery.addEventListener('change', onMotionChange);
    window.addEventListener('keydown', onKeyDown, { capture: true, passive: !desktop });
    window.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true });

    // Defer initial bounding-box measurement to the first animation frame after
    // React's layout flush so mount triggers zero synchronous forced reflows.
    initRafId = requestAnimationFrame(() => {
      if (disposed || completed) return;
      try {
        measure();
        render(0);
        rafId = requestAnimationFrame(tick);
      } catch {
        finish();
      }
    });

    return () => {
      disposed = true;
      if (initRafId) cancelAnimationFrame(initRafId);
      if (rafId) cancelAnimationFrame(rafId);
      if (safetyTimerId) {
        window.clearTimeout(safetyTimerId);
        safetyTimerId = 0;
      }
      window.removeEventListener('resize', onResize);
      motionQuery.removeEventListener('change', onMotionChange);
      window.removeEventListener('keydown', onKeyDown, { capture: true });
      window.removeEventListener('pointerdown', onPointerDown, { capture: true });
    };
  }, [
    desktop,
    heroBackgroundRef,
    heroFadeRef,
    heroHeadlineRef,
    heroOrbitsRef,
    loginPanelRef,
    logoTargetRef,
    practiceCardRef,
    sculptureTargetRef,
  ]);

  const stacked = SPEAKING_BOOK_LAYOUTS.stacked;

  return (
    <div
      ref={rootRef}
      className={desktop ? 'dll-splash-root dll-splash-desktop' : 'dll-splash-root'}
      role="region"
      aria-label="Digital Language Lab launch"
    >
      <div className="dll-splash-sky" aria-hidden="true" />
      <div ref={shieldRef} className="dll-splash-interaction-shield" aria-hidden="true" />
      <div ref={anchorRef} className="dll-splash-anchor" aria-hidden="true" />

      <div ref={waveContainerRef} className="dll-splash-canvas" aria-hidden="true">
        <VoiceWaveCanvas ref={waveRef} className="h-full w-full block" />
      </div>

      <div ref={emblemRef} className="dll-splash-emblem" aria-hidden="true">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width={stacked.width}
          height={stacked.height}
          viewBox={stacked.viewBox}
          fill="currentColor"
          className="dll-splash-logo-svg"
        >
          <g ref={wordmarkGroupRef}>
            {stacked.wordmarkGroups.map((group, idx) => (
              <GlyphGroupSvg key={idx} group={group} />
            ))}
          </g>
          <g ref={symbolGroupRef} transform={stacked.symbolTransform}>
            <g fill="currentColor">
              <g ref={leftHingeRef} className="dll-splash-hinge">
                <path d={SPEAKING_BOOK_LEAF_PATH} />
              </g>
              <g transform="translate(144 0) scale(-1 1)">
                <g ref={rightHingeRef} className="dll-splash-hinge">
                  <path d={SPEAKING_BOOK_LEAF_PATH} />
                </g>
              </g>
            </g>
          </g>
        </svg>
      </div>

      <div ref={wordingRef} className="dll-splash-wording" aria-hidden="true">
        <p ref={captionRef} className="dll-splash-caption">
          Opening your console
          <span ref={dotsRef} className="dll-splash-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </p>
      </div>

      <div role="status" aria-live="polite" className="sr-only">
        Digital Language Lab. Opening your console.
      </div>
    </div>
  );
}
