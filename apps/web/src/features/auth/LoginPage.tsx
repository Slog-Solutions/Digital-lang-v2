import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch, ApiError } from '../../lib/api-client';
import { useAuthStore } from '../../stores/auth-store';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  User,
} from 'lucide-react';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { SplashScreen } from '@/components/splash/SplashScreen';
import { shouldShowInitialSplash } from '@/components/splash/splash-session';
import voiceSculptureUrl from '@/assets/voice-sculpture.png';

interface LoginResponse {
  accessToken: string;
  user: { id: string; role: 'ADMIN' | 'TEACHER' | 'STUDENT'; fullName: string };
}

const EXIT_TRANSITION_MS = 220;

// 23 waveform bars extracted directly from the original design
const WAVEFORM_BARS = [
  { h: 8, active: true },
  { h: 13, active: true },
  { h: 20, active: true },
  { h: 11, active: true },
  { h: 25, active: true },
  { h: 34, active: true },
  { h: 19, active: true },
  { h: 29, active: true },
  { h: 13, active: true },
  { h: 21, active: true },
  { h: 32, active: true },
  { h: 40, active: true },
  { h: 24, active: true },
  { h: 17, active: true },
  { h: 28, active: false },
  { h: 38, active: false },
  { h: 21, active: false },
  { h: 13, active: false },
  { h: 25, active: false },
  { h: 18, active: false },
  { h: 9, active: false },
  { h: 14, active: false },
  { h: 6, active: false },
];

function staggerStyle(delayMs: number, durationMs = 380): CSSProperties {
  return {
    '--enter-delay': `${delayMs}ms`,
    '--enter-duration': `${durationMs}ms`,
  } as CSSProperties;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function LoginPage() {
  const [serviceNumber, setServiceNumber] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shaking, setShaking] = useState(false);
  const [loading, setLoading] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [showSplash, setShowSplash] = useState(() => shouldShowInitialSplash());
  const [hasSplashHistory] = useState(() => showSplash);
  const [entranceActive, setEntranceActive] = useState(() => !showSplash);

  const setSession = useAuthStore((s) => s.setSession);
  const navigate = useNavigate();

  const loginPanelRef = useRef<HTMLDivElement | null>(null);
  const logoTargetRef = useRef<HTMLButtonElement | null>(null);
  const heroBackgroundRef = useRef<HTMLDivElement | null>(null);
  const heroFadeRef = useRef<HTMLDivElement | null>(null);
  const heroOrbitsRef = useRef<HTMLDivElement | null>(null);
  const heroHeadlineRef = useRef<HTMLDivElement | null>(null);
  const sculptureTargetRef = useRef<HTMLImageElement | null>(null);
  const practiceCardRef = useRef<HTMLDivElement | null>(null);
  const navTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shakeFrameRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (navTimerRef.current !== null) {
        clearTimeout(navTimerRef.current);
        navTimerRef.current = null;
      }
      if (shakeFrameRef.current) {
        cancelAnimationFrame(shakeFrameRef.current);
        shakeFrameRef.current = 0;
      }
    };
  }, []);

  const handleRevealStart = useCallback(() => {
    setEntranceActive(true);
  }, []);

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
    setEntranceActive(true);
  }, []);

  const triggerErrorFeedback = useCallback((message: string) => {
    setError(message);
    setShaking(false);
    cancelAnimationFrame(shakeFrameRef.current);
    shakeFrameRef.current = requestAnimationFrame(() => {
      setShaking(true);
    });
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (loading || exiting) return;

    const trimmed = serviceNumber.trim();
    if (!trimmed) {
      triggerErrorFeedback('Enter your service number.');
      return;
    }
    if (!password) {
      triggerErrorFeedback('Enter your password.');
      return;
    }

    setError(null);
    setShaking(false);
    setLoading(true);

    try {
      const res = await apiFetch<LoginResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ serviceNumber: trimmed, password }),
      });

      setSession(res.accessToken, res.user);
      const destination = res.user.role === 'STUDENT' ? '/student' : '/dashboard';

      // Preload target route bundle concurrently while fading out login cleanly
      if (res.user.role === 'STUDENT') {
        void import('../student/StudentConsole');
      } else {
        void import('../../app/TeacherLayout');
        void import('../lab/LabOverviewPage');
      }

      if (prefersReducedMotion()) {
        navigate(destination);
        return;
      }

      setExiting(true);
      navTimerRef.current = setTimeout(() => {
        navTimerRef.current = null;
        navigate(destination);
      }, EXIT_TRANSITION_MS);
    } catch (err) {
      triggerErrorFeedback(
        err instanceof ApiError ? err.message : 'Login failed — check the server connection',
      );
      setLoading(false);
    }
  }

  function trackCapsLock(e: KeyboardEvent<HTMLInputElement>) {
    setCapsLock(e.getModifierState('CapsLock'));
  }

  const stageAttr = entranceActive ? 'enter' : 'waiting';
  // Coordinated stagger: 80–380ms after splash background begins entering, or shortened when skipped
  const delays = hasSplashHistory
    ? {
        badge: staggerStyle(80, 380),
        heading: staggerStyle(140, 380),
        service: staggerStyle(200, 380),
        password: staggerStyle(260, 380),
        submit: staggerStyle(320, 380),
        assist: staggerStyle(380, 380),
        card: staggerStyle(220, 420),
        heroTitle: staggerStyle(260, 420),
      }
    : {
        badge: staggerStyle(45, 350),
        heading: staggerStyle(85, 350),
        service: staggerStyle(125, 350),
        password: staggerStyle(165, 350),
        submit: staggerStyle(205, 350),
        assist: staggerStyle(245, 350),
        card: staggerStyle(160, 380),
        heroTitle: staggerStyle(200, 380),
      };

  return (
    <div
      data-exiting={exiting ? 'true' : undefined}
      className={`relative flex min-h-dvh w-full ${showSplash ? 'bg-[#051f19]' : 'bg-student-canvas'} text-student-ink overflow-x-hidden lg:h-dvh lg:overflow-hidden select-none transition-opacity duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
    >
      {/* ── LEFT: SIGN-IN FORM PANEL ───────────────────────────────────── */}
      <div
        ref={loginPanelRef}
        style={showSplash ? { opacity: 0 } : undefined}
        className={`relative ${showSplash ? 'z-[15]' : 'z-20'} flex w-full shrink-0 flex-col bg-student-canvas px-6 py-6 sm:px-10 sm:py-8 lg:w-[480px] lg:pl-14 lg:pr-12 xl:w-[528px] xl:pl-16 xl:pr-14 2xl:w-[576px] 2xl:pl-20 2xl:pr-16`}
      >
        {/* Subtle left-side fade extension so the green mist begins softly before the panel seam */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute inset-y-0 right-0 z-10 w-[84px]"
          style={{
            background:
              'linear-gradient(90deg, rgba(5,29,23,0) 0%, rgba(5,29,23,0.012) 25%, rgba(5,29,23,0.038) 50%, rgba(5,29,23,0.082) 75%, rgba(5,29,23,0.14) 100%)',
          }}
        />

        {/* Vertically balanced form column */}
        <div className="relative z-20 flex flex-1 items-center">
          <main className="mx-auto w-full max-w-[360px] py-4 lg:mx-0">
            <div className="mb-6">
              <BrandLogo
                ref={logoTargetRef}
                variant="stacked"
                theme="light"
                animated
                autoPlay
                paused={showSplash || exiting}
                initialDelay={1000}
                greetingDuration={2300}
                restDuration={2500}
                size="medium"
                className="w-[208px] sm:w-[220px]"
                style={showSplash ? { opacity: 0 } : undefined}
              />
            </div>

            <span
              data-stage={stageAttr}
              style={delays.badge}
              className="dll-login-stagger block text-[11px] font-semibold uppercase tracking-[0.18em] text-student-primary"
            >
              WELCOME BACK
            </span>
            <h1
              data-stage={stageAttr}
              style={delays.heading}
              className="dll-login-stagger mt-2 text-[28px] sm:text-[30px] font-semibold leading-tight tracking-tight text-student-ink"
            >
              Sign in to your console
            </h1>

            <form
              onSubmit={onSubmit}
              onAnimationEnd={(ev) => {
                if (ev.animationName === 'dll-login-shake') setShaking(false);
              }}
              noValidate
              className={`mt-7 space-y-5 ${shaking ? 'dll-form-shake' : ''}`}
            >
              {/* Service Number Input (8px label gap, 48px input height) */}
              <div
                data-stage={stageAttr}
                style={delays.service}
                className="dll-login-stagger space-y-2"
              >
                <label className="block text-[13px] font-medium text-student-ink" htmlFor="serviceNumber">
                  Service number
                </label>
                <div className="group relative">
                  <User
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-student-muted transition-colors duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-focus-within:text-student-primary"
                    aria-hidden="true"
                  />
                  <input
                    id="serviceNumber"
                    name="username"
                    type="text"
                    autoComplete="username"
                    autoCapitalize="characters"
                    spellCheck={false}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? 'login-error' : undefined}
                    className="h-12 w-full rounded-control border border-student-border bg-student-card pl-10 pr-4 text-[14px] text-student-ink placeholder:text-student-muted shadow-2xs transition-[border-color,box-shadow] duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)] focus:border-student-primary focus:outline-none focus:ring-2 focus:ring-student-primary/20"
                    value={serviceNumber}
                    onChange={(e) => setServiceNumber(e.target.value)}
                    placeholder="e.g. TCH-001"
                    autoFocus
                    required
                  />
                </div>
              </div>

              {/* Password Input (8px label gap, 48px input height) */}
              <div
                data-stage={stageAttr}
                style={delays.password}
                className="dll-login-stagger space-y-2"
              >
                <label className="block text-[13px] font-medium text-student-ink" htmlFor="password">
                  Password
                </label>
                <div className="group relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-student-muted transition-colors duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-focus-within:text-student-primary"
                    aria-hidden="true"
                  />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? 'login-error' : undefined}
                    className="h-12 w-full rounded-control border border-student-border bg-student-card pl-10 pr-12 text-[14px] text-student-ink placeholder:text-student-muted shadow-2xs transition-[border-color,box-shadow] duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)] focus:border-student-primary focus:outline-none focus:ring-2 focus:ring-student-primary/20"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={trackCapsLock}
                    onKeyUp={trackCapsLock}
                    onBlur={() => setCapsLock(false)}
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    title={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-student-muted transition-[color,background-color,transform] duration-150 hover:bg-student-soft hover:text-student-primary active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-student-primary cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 transition-opacity duration-150" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4 transition-opacity duration-150" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {capsLock && (
                  <p role="status" className="text-xs font-medium text-amber-700">
                    Caps Lock is on
                  </p>
                )}
              </div>

              {/* Error Message */}
              {error && (
                <div
                  id="login-error"
                  role="alert"
                  className="dll-error-enter flex items-center gap-2 rounded-control border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              {/* Submit Button (48px height, restrained hover elevation & 4px arrow shift) */}
              <div
                data-stage={stageAttr}
                style={delays.submit}
                className="dll-login-stagger"
              >
                <button
                  type="submit"
                  disabled={loading || exiting}
                  className="group relative flex h-12 w-full items-center justify-center rounded-control bg-student-primary px-6 text-[15px] font-medium text-white shadow-sm hover:bg-student-primary-hover hover:shadow-[0_6px_16px_rgba(11,63,53,0.18)] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-student-primary focus-visible:ring-offset-2 transition-[background-color,box-shadow,transform] duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed disabled:hover:shadow-sm"
                >
                  <span className="inline-flex items-center justify-center gap-2 text-center transition-opacity duration-150">
                    {loading || exiting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin text-student-soft" aria-hidden="true" />
                        <span>Signing in…</span>
                      </>
                    ) : (
                      <span>Sign in</span>
                    )}
                  </span>
                  {!(loading || exiting) && (
                    <ArrowRight
                      className="pointer-events-none absolute right-5 h-5 w-5 text-student-soft shrink-0 transition-transform duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1 motion-reduce:transition-none"
                      aria-hidden="true"
                    />
                  )}
                </button>
              </div>
            </form>

            {/* Password Assistance */}
            <div
              data-stage={stageAttr}
              style={delays.assist}
              className="dll-login-stagger mt-6 space-y-1 text-[13px] text-student-muted"
            >
              <p>Forgot your password?</p>
              <p className="font-semibold text-student-primary">Contact your lab administrator.</p>
            </div>
          </main>
        </div>
      </div>

      {/* ── RIGHT: VOICE EXPERIENCE HERO PANEL (DESKTOP ONLY) ─────────── */}
      <aside
        aria-label="Digital Language Lab Overview"
        className="relative hidden lg:flex flex-1 flex-col justify-center overflow-hidden py-8 xl:py-10 pl-24 pr-8 xl:pl-28 xl:pr-12 2xl:pl-36 2xl:pr-16 text-white"
      >
        {/* Hero radial green backdrop */}
        <div
          ref={heroBackgroundRef}
          aria-hidden="true"
          style={showSplash ? { opacity: 0 } : undefined}
          className={`pointer-events-none absolute inset-0 ${showSplash ? 'z-[12]' : 'z-0'} bg-[radial-gradient(circle_at_54%_42%,#0e4435_0%,#051d17_70%,#03140f_100%)]`}
        />

        {/* Extended Fade Overlay: Ultra-smooth continuous ramp joining the left-side mist */}
        <div
          ref={heroFadeRef}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 left-0 ${showSplash ? 'z-[13]' : 'z-10'} w-[40%] min-w-[260px] max-w-[400px]`}
          style={{
            background:
              'linear-gradient(90deg, rgba(247,247,245,0.86) 0%, rgba(247,247,245,0.80) 7%, rgba(247,247,245,0.72) 15%, rgba(247,247,245,0.63) 24%, rgba(247,247,245,0.54) 33%, rgba(247,247,245,0.45) 42%, rgba(247,247,245,0.36) 51%, rgba(247,247,245,0.27) 60%, rgba(247,247,245,0.19) 69%, rgba(247,247,245,0.12) 77%, rgba(247,247,245,0.06) 85%, rgba(247,247,245,0.025) 92%, rgba(247,247,245,0.008) 96%, rgba(247,247,245,0) 100%)',
            ...(showSplash ? { opacity: 0 } : {}),
          }}
        />

        {/* Ambient Orbit Circles & Constellation Stars */}
        <div
          ref={heroOrbitsRef}
          aria-hidden="true"
          style={showSplash ? { opacity: 0 } : undefined}
          className={`pointer-events-none absolute inset-0 ${showSplash ? 'z-[14]' : ''} overflow-hidden [contain:layout_style]`}
        >
          <div className={`${showSplash ? '' : 'animate-voice-orbit-cw-slow '}absolute left-[54%] top-[40%] h-[860px] w-[860px] rounded-full border border-[#91bba0]/10`}>
            <div className="absolute left-[14%] top-[18%] h-1.5 w-1.5 rounded-full bg-[#caed9e]/80 shadow-[0_0_10px_#caed9e]" />
          </div>
          <div className={`${showSplash ? '' : 'animate-voice-orbit-ccw-mid '}absolute left-[54%] top-[40%] h-[700px] w-[700px] rounded-full border border-[#91bba0]/15`}>
            <div className="absolute right-[4%] top-[45%] h-1.5 w-1.5 rounded-full bg-[#caed9e] shadow-[0_0_12px_#caed9e]" />
            <div className="absolute left-[18%] bottom-[12%] h-1 w-1 rounded-full bg-[#caed9e]/80 shadow-[0_0_8px_#caed9e]" />
          </div>
          <div className={`${showSplash ? '' : 'animate-voice-orbit-cw-fast '}absolute left-[54%] top-[40%] h-[540px] w-[540px] rounded-full border border-[#91bba0]/20`}>
            <div className="absolute left-[32%] top-[2%] h-1.5 w-1.5 rounded-full bg-[#caed9e] shadow-[0_0_10px_#caed9e]" />
          </div>
        </div>

        {/* Integrated Centerpiece & Hero Headline */}
        <div className={`relative ${showSplash ? '' : 'z-20'} mx-auto my-auto flex w-full max-w-[600px] flex-col gap-6 xl:gap-8 2xl:gap-10 py-2`}>
          {/* Generative Voice Sculpture & Floating Waveform Card */}
          <div className="flex flex-col items-center justify-center pb-5">
            <div className="relative flex items-center justify-center">
              <div className={`${showSplash ? '' : 'animate-voice-float '}relative z-[15]`}>
                <img
                  ref={sculptureTargetRef}
                  src={voiceSculptureUrl}
                  alt="Generative Voice Sculpture"
                  decoding="async"
                  draggable={false}
                  style={showSplash ? { opacity: 0 } : undefined}
                  className={`${showSplash ? '' : 'animate-voice-sculpture '}h-[clamp(256px,37dvh,392px)] w-[clamp(300px,43dvh,456px)] object-contain drop-shadow-[0_25px_60px_rgba(4,29,23,0.7)] select-none`}
                />
              </div>

              {/* Floating Voice Card */}
              <div
                ref={practiceCardRef}
                data-stage={stageAttr}
                style={{
                  ...delays.card,
                  ...(showSplash ? { opacity: 0 } : {}),
                }}
                className={`dll-login-stagger absolute top-[65%] -left-5 xl:-left-7 ${showSplash ? 'z-[30]' : 'z-20 backdrop-blur-md'} flex min-w-[230px] flex-col gap-2 rounded-2xl border border-[#bfe6bd]/25 bg-[#163a2e]/90 px-4 py-3 shadow-2xl`}
              >
                <div className="text-[11.5px] font-medium leading-none text-[#e8f3dd]">
                  Pronunciation practice
                </div>
                <div className="flex h-[30px] items-center gap-[3px]">
                  {WAVEFORM_BARS.map((bar, i) => (
                    <div
                      key={i}
                      style={{
                        height: `${Math.round(bar.h * 0.72)}px`,
                        animationDelay: bar.active ? `${i * 90}ms` : undefined,
                      }}
                      className={`w-[2.5px] rounded-full transition-[transform,opacity] duration-300 ${
                        bar.active
                          ? showSplash
                            ? 'bg-[#c8e9a7]'
                            : 'bg-[#c8e9a7] animate-voice-bar'
                          : 'bg-[#668f78]'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Hero Headline */}
          <div
            ref={heroHeadlineRef}
            data-stage={stageAttr}
            style={{
              ...delays.heroTitle,
              ...(showSplash ? { opacity: 0 } : {}),
            }}
            className="dll-login-stagger relative z-[15]"
          >
            <h2 className="max-w-xl text-[32px] xl:text-[36px] 2xl:text-[40px] font-medium leading-[1.12] tracking-tight text-[#f1f6e6]">
              Every voice in the lab,
              <br />
              one console.
            </h2>
          </div>
        </div>
      </aside>

      {showSplash && (
        <SplashScreen
          onComplete={handleSplashComplete}
          onRevealStart={handleRevealStart}
          logoTargetRef={logoTargetRef}
          sculptureTargetRef={sculptureTargetRef}
          loginPanelRef={loginPanelRef}
          heroBackgroundRef={heroBackgroundRef}
          heroFadeRef={heroFadeRef}
          heroOrbitsRef={heroOrbitsRef}
          heroHeadlineRef={heroHeadlineRef}
          practiceCardRef={practiceCardRef}
        />
      )}
    </div>
  );
}
