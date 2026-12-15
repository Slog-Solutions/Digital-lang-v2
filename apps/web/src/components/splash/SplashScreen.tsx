import { useLayoutEffect, useRef, type RefObject } from 'react';
import voiceSculptureUrl from '@/assets/voice-sculpture.png';
import { markSplashConsumed } from './splash-session';
import { VoiceWaveCanvas, type VoiceWaveCanvasHandle } from './VoiceWaveCanvas';
import './SplashScreen.css';

const VOICE_IMAGE_ASPECT = 2033 / 1815;
const STAGE_INTRO_MS = 690;
const FAST_READY_THRESHOLD_MS = 250;
const FAST_REVEAL_MS = 2050;
const PROTOTYPE_REVEAL_MS = 2250;
const TRANSITION_DURATION_MS = 760;
const FAST_DISMISS_DURATION_MS = 180;
const REDUCED_HOLD_MS = 380;
const REDUCED_FADE_MS = 200;
const MAX_WAIT_TIMEOUT_MS = 5200;

interface BoxMetrics {
  x: number;
  y: number;
  size: number;
}

export interface SplashScreenProps {
  onComplete: () => void;
  sculptureTargetRef: RefObject<HTMLImageElement | null>;
  loginPanelRef: RefObject<HTMLDivElement | null>;
  heroBackgroundRef: RefObject<HTMLDivElement | null>;
  heroFadeRef: RefObject<HTMLDivElement | null>;
  heroOrbitsRef: RefObject<HTMLDivElement | null>;
  heroHeadlineRef: RefObject<HTMLDivElement | null>;
  practiceCardRef: RefObject<HTMLDivElement | null>;
}

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeSmooth = (v: number): number => v * v * (3 - 2 * v);
const mix = (a: number, b: number, u: number): number => a + (b - a) * u;

function isModifierKey(key: string): boolean {
  return key === 'Shift' || key === 'Control' || key === 'Alt' || key === 'Meta' || key === 'CapsLock';
}

/**
 * Full-viewport brand splash and seamless sculpture handoff into LoginPage.
 * Coordinates entrance, flowing waveforms, and dynamic FLIP transition to the
 * measured login sculpture rect while keeping LoginPage responsive to input.
 */
export function SplashScreen({
  onComplete,
  sculptureTargetRef,
  loginPanelRef,
  heroBackgroundRef,
  heroFadeRef,
  heroOrbitsRef,
  heroHeadlineRef,
  practiceCardRef,
}: SplashScreenProps) {
  const skyRef = useRef<HTMLDivElement | null>(null);
  const shieldRef = useRef<HTMLDivElement | null>(null);
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const waveRef = useRef<VoiceWaveCanvasHandle | null>(null);
  const waveContainerRef = useRef<HTMLDivElement | null>(null);
  const wordingRef = useRef<HTMLDivElement | null>(null);
  const captionRef = useRef<HTMLParagraphElement | null>(null);
  const dotsRef = useRef<HTMLSpanElement | null>(null);
  const emblemRef = useRef<HTMLDivElement | null>(null);
  const voiceImgRef = useRef<HTMLImageElement | null>(null);
  const tonesRef = useRef<HTMLDivElement | null>(null);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useLayoutEffect(() => {
    let rafId = 0;
    let safetyTimerId = 0;
    let completed = false;
    let disposed = false;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const desktopQuery = window.matchMedia('(min-width: 1024px)');

    let fromMetrics: BoxMetrics = { x: window.innerWidth / 2, y: window.innerHeight * 0.415, size: 260 };
    let toMetrics: BoxMetrics = { ...fromMetrics };
    let isHeroHidden = !desktopQuery.matches;

    const toneBars = tonesRef.current ? Array.from(tonesRef.current.children) as HTMLElement[] : [];
    const dotEls = dotsRef.current ? Array.from(dotsRef.current.children) as HTMLElement[] : [];

    const startTime = performance.now();
    let appReady = false;
    let readyAtMs = Number.POSITIVE_INFINITY;
    let revealAtMs = PROTOTYPE_REVEAL_MS;
    let fastDismissStartMs: number | null = null;
    let fastDismissBaseExit = 0;
    let lastWaveDrawMs = -100;
    let lastFrameMs = startTime;
    let slowFrames = 0;
    let waveDrawnOnceStatic = false;
    let consumedMarked = false;

    const finish = () => {
      if (completed || disposed) return;
      completed = true;
      markSplashConsumed();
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
      targetSculptureOpacity: number,
    ) => {
      const pStr = panelOpacity.toFixed(4);
      const cStr = cardOpacity.toFixed(4);
      if (loginPanelRef.current) loginPanelRef.current.style.opacity = pStr;
      if (heroBackgroundRef.current) heroBackgroundRef.current.style.opacity = pStr;
      if (heroFadeRef.current) heroFadeRef.current.style.opacity = pStr;
      if (heroOrbitsRef.current) heroOrbitsRef.current.style.opacity = pStr;
      if (heroHeadlineRef.current) heroHeadlineRef.current.style.opacity = pStr;
      if (practiceCardRef.current) practiceCardRef.current.style.opacity = cStr;
      if (sculptureTargetRef.current) {
        sculptureTargetRef.current.style.opacity = targetSculptureOpacity.toFixed(4);
      }
    };

    const measure = () => {
      const anchor = anchorRef.current;
      if (!anchor) return;
      const a = anchor.getBoundingClientRect();
      if (a.width <= 0 || a.height <= 0) return;

      fromMetrics = {
        x: a.left + a.width / 2,
        y: a.top + a.height / 2,
        size: a.width,
      };
      waveRef.current?.measure(a.width);

      const targetImg = sculptureTargetRef.current;
      const b = targetImg?.getBoundingClientRect();
      const aspect =
        targetImg && targetImg.naturalWidth > 0 && targetImg.naturalHeight > 0
          ? targetImg.naturalWidth / targetImg.naturalHeight
          : VOICE_IMAGE_ASPECT;

      if (!desktopQuery.matches || !b || b.width <= 0 || b.height <= 0) {
        isHeroHidden = true;
        toMetrics = { ...fromMetrics };
      } else {
        isHeroHidden = false;
        toMetrics = {
          x: b.left + b.width / 2,
          y: b.top + b.height / 2,
          size: Math.min(b.width, b.height * aspect),
        };
      }

      lastWaveDrawMs = -100;
      waveDrawnOnceStatic = false;
    };

    const render = (ms: number) => {
      const still = motionQuery.matches;

      let p = 0;
      if (fastDismissStartMs !== null) {
        const dismissProgress = clamp01((ms - fastDismissStartMs) / FAST_DISMISS_DURATION_MS);
        p = mix(fastDismissBaseExit, 1, dismissProgress);
      } else if (still) {
        const reducedStart = readyAtMs < Number.POSITIVE_INFINITY ? Math.max(readyAtMs, REDUCED_HOLD_MS) : MAX_WAIT_TIMEOUT_MS;
        p = clamp01((ms - reducedStart) / REDUCED_FADE_MS);
      } else {
        p = appReady ? clamp01((ms - revealAtMs) / TRANSITION_DURATION_MS) : 0;
      }

      const playMs = still ? 1090 : Math.min(ms, revealAtMs);
      const t = playMs * 0.001;
      const intro = still ? 1 : 1 - Math.pow(1 - clamp01(ms / STAGE_INTRO_MS), 3);
      const titleIn = still ? 1 : easeSmooth(clamp01((ms - 95) / 450));
      const exit = still ? easeSmooth(clamp01((p - 0.5) * 2)) : easeSmooth(p);
      const fade = still ? easeSmooth(clamp01(p * 2)) : easeSmooth(clamp01(p * 1.9));

      // Draw waves only while visible; statically once when reduced motion is active
      if (still) {
        if (!waveDrawnOnceStatic && fade < 1) {
          waveRef.current?.draw(t, 1);
          waveDrawnOnceStatic = true;
        }
      } else if (fade < 1) {
        const minInterval = slowFrames > 3 ? 32 : 0;
        if (ms - lastWaveDrawMs >= minInterval || ms < lastWaveDrawMs) {
          waveRef.current?.draw(t, intro);
          lastWaveDrawMs = ms;
        }
      }

      if (waveContainerRef.current) {
        waveContainerRef.current.style.opacity = String(intro * (1 - fade));
      }
      if (skyRef.current) {
        // Keep #sky solid at 1 underneath the fading-in LoginPage panels so
        // (1 - exit) * sky + exit * LoginPage is a pure linear crossfade.
        skyRef.current.style.opacity = '1';
      }
      const panelOpacity = still ? exit : easeSmooth(clamp01((p - 0.38) / 0.62));
      if (shieldRef.current) {
        shieldRef.current.style.pointerEvents = panelOpacity >= 0.45 || fastDismissStartMs !== null ? 'none' : 'auto';
      }

      if (wordingRef.current) {
        wordingRef.current.style.opacity = String(titleIn * (1 - fade));
        wordingRef.current.style.transform = still
          ? 'translateY(0px)'
          : `translateY(${(10 * (1 - titleIn) + fade * 5).toFixed(2)}px)`;
      }
      if (captionRef.current) {
        captionRef.current.style.opacity = String(still ? 1 : easeSmooth(clamp01((playMs - 300) / 440)));
      }

      const size = mix(fromMetrics.size * (0.91 + 0.09 * intro), isHeroHidden || still ? fromMetrics.size : toMetrics.size, exit);
      const x = mix(fromMetrics.x, isHeroHidden || still ? fromMetrics.x : toMetrics.x, exit) - size / 2;
      const y = mix(fromMetrics.y, isHeroHidden || still ? fromMetrics.y : toMetrics.y, exit) - size / 2;

      if (emblemRef.current) {
        const scale = fromMetrics.size > 0 ? size / fromMetrics.size : 1;
        emblemRef.current.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(5)})`;
        emblemRef.current.style.opacity = still
          ? String(1 - fade)
          : String((0.26 + 0.74 * intro) * (isHeroHidden ? 1 - exit : 1));
      }

      if (voiceImgRef.current) {
        const angle = still ? 0 : (-14 + 14 * intro + 3.9 * t) * (1 - exit);
        const offsetX = still ? '0.700' : (0.7 * (1 - exit)).toFixed(3);
        const offsetY = still ? '1.250' : (1.25 * (1 - exit)).toFixed(3);
        voiceImgRef.current.style.transform = `translate(${offsetX}%, ${offsetY}%) rotate(${angle.toFixed(3)}deg)`;
        if (!isHeroHidden && !still && exit > 0.02) {
          const shadowAlpha = (0.7 * exit).toFixed(3);
          voiceImgRef.current.style.filter = `drop-shadow(0 25px 60px rgba(4, 29, 23, ${shadowAlpha}))`;
        } else {
          voiceImgRef.current.style.filter = 'none';
        }
      }

      if (tonesRef.current) {
        tonesRef.current.style.opacity = String(1 - fade);
      }

      for (let i = 0; i < toneBars.length; i++) {
        const bar = toneBars[i];
        const sy = still ? 1 : 0.81 + 0.18 * Math.cos(7 * t - i * 0.91) + 0.1 * Math.sin(4 * t + i * 0.54);
        bar.style.transform = `scaleY(${sy.toFixed(4)})`;
      }

      for (let i = 0; i < dotEls.length; i++) {
        const dot = dotEls[i];
        dot.style.opacity = still ? '0.8' : (0.65 + 0.35 * Math.cos(6 * t - i * 0.95)).toFixed(3);
      }

      const cardOpacity = isHeroHidden
        ? 0
        : still
          ? exit
          : easeSmooth(clamp01((p - 0.59) / 0.41));
      const targetSculptureOpacity = still && !isHeroHidden ? exit : 0;
      setLoginOpacity(panelOpacity, cardOpacity, targetSculptureOpacity);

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
      measure();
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
        if (delta > 28) slowFrames++;
        else if (slowFrames > 0) slowFrames--;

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

    // Asset readiness without artificial connectivity delays
    const waitFonts =
      typeof document !== 'undefined' && document.fonts?.ready
        ? Promise.race([
            document.fonts.ready.catch(() => undefined),
            new Promise<void>((resolve) => window.setTimeout(resolve, 1000)),
          ])
        : Promise.resolve();

    const waitImage = (img: HTMLImageElement | null): Promise<'ok' | 'error'> => {
      if (!img) return Promise.resolve('ok');
      if (img.complete) {
        if (img.naturalWidth === 0) return Promise.resolve('error');
        return typeof img.decode === 'function'
          ? img.decode().then(() => 'ok' as const, () => 'ok' as const)
          : Promise.resolve('ok');
      }
      return new Promise((resolve) => {
        const onLoad = () => {
          cleanup();
          if (typeof img.decode === 'function') {
            img.decode().then(() => resolve('ok'), () => resolve('ok'));
          } else {
            resolve('ok');
          }
        };
        const onErr = () => {
          cleanup();
          resolve('error');
        };
        const cleanup = () => {
          img.removeEventListener('load', onLoad);
          img.removeEventListener('error', onErr);
        };
        img.addEventListener('load', onLoad, { once: true });
        img.addEventListener('error', onErr, { once: true });
      });
    };

    Promise.all([
      waitFonts,
      waitImage(voiceImgRef.current),
      waitImage(sculptureTargetRef.current),
    ]).then(([, splashStatus, targetStatus]) => {
      if (disposed || completed) return;
      if (splashStatus === 'error' || targetStatus === 'error') {
        finish();
        return;
      }
      markReady();
    });

    // Never allow a stuck splash screen
    safetyTimerId = window.setTimeout(() => {
      if (!completed && !disposed) {
        if (!appReady) {
          markReady();
        }
        if (motionQuery.matches) {
          finish();
        }
      }
    }, MAX_WAIT_TIMEOUT_MS);

    const onResize = () => {
      measure();
      if (!completed && !disposed) {
        render(performance.now() - startTime);
      }
    };

    const onMotionChange = () => {
      measure();
      if (!completed && !disposed) {
        render(performance.now() - startTime);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.altKey || e.metaKey || isModifierKey(e.key)) return;
      triggerFastDismiss();
    };

    const onPointerDown = () => {
      triggerFastDismiss();
    };

    window.addEventListener('resize', onResize, { passive: true });
    motionQuery.addEventListener('change', onMotionChange);
    window.addEventListener('keydown', onKeyDown, { capture: true, passive: true });
    window.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true });

    try {
      measure();
      render(0);
      rafId = requestAnimationFrame(tick);
    } catch {
      finish();
    }

    return () => {
      disposed = true;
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
    heroBackgroundRef,
    heroFadeRef,
    heroHeadlineRef,
    heroOrbitsRef,
    loginPanelRef,
    practiceCardRef,
    sculptureTargetRef,
  ]);

  return (
    <div className="dll-splash-root" role="region" aria-label="Digital Language Lab launch">
      <div ref={skyRef} className="dll-splash-sky" aria-hidden="true" />
      <div ref={shieldRef} className="dll-splash-interaction-shield" aria-hidden="true" />
      <div ref={anchorRef} className="dll-splash-anchor" aria-hidden="true" />

      <div ref={waveContainerRef} className="dll-splash-canvas" aria-hidden="true">
        <VoiceWaveCanvas ref={waveRef} className="h-full w-full block" />
      </div>

      <div ref={wordingRef} className="dll-splash-wording" aria-hidden="true">
        <p className="dll-splash-title">Digital Language Lab</p>
        <p ref={captionRef} className="dll-splash-caption">
          Opening your console
          <span ref={dotsRef} className="dll-splash-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </p>
      </div>

      <div ref={emblemRef} className="dll-splash-emblem" aria-hidden="true">
        <img
          ref={voiceImgRef}
          src={voiceSculptureUrl}
          alt=""
          draggable={false}
          className="dll-splash-voice"
        />
        <div ref={tonesRef} className="dll-splash-tones">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
      </div>

      <div role="status" aria-live="polite" className="sr-only">
        Digital Language Lab. Opening your console.
      </div>
    </div>
  );
}
