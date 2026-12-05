import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch, ApiError } from '../../lib/api-client';
import { useAuthStore } from '../../stores/auth-store';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Film,
  Loader2,
  Lock,
  Mic,
  Radio,
  User,
} from 'lucide-react';
import { BrandLogo } from '@/components/brand/BrandLogo';
import voiceSculptureUrl from '@/assets/voice-sculpture.png';

interface LoginResponse {
  accessToken: string;
  user: { id: string; role: 'ADMIN' | 'TEACHER' | 'STUDENT'; fullName: string };
}

// 23 waveform bars extracted directly from the Figma design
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

export function LoginPage() {
  const [serviceNumber, setServiceNumber] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const setSession = useAuthStore((s) => s.setSession);
  const navigate = useNavigate();

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<LoginResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ serviceNumber: serviceNumber.trim(), password }),
      });
      setSession(res.accessToken, res.user);
      navigate(res.user.role === 'STUDENT' ? '/student' : '/dashboard');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Login failed — check the server connection');
    } finally {
      setLoading(false);
    }
  }

  function trackCapsLock(e: KeyboardEvent<HTMLInputElement>) {
    setCapsLock(e.getModifierState('CapsLock'));
  }

  return (
    <div className="flex min-h-dvh w-full bg-student-canvas text-student-ink overflow-x-hidden lg:h-dvh lg:overflow-hidden select-none">
      {/* ── LEFT: SIGN-IN FORM PANEL ───────────────────────────────────── */}
      <div className="relative flex w-full lg:w-[480px] xl:w-[530px] 2xl:w-[580px] shrink-0 flex-col justify-between py-6 sm:py-8 lg:py-8 px-6 sm:px-10 lg:pl-20 lg:pr-8 xl:pl-24 xl:pr-10 2xl:pl-28 bg-student-canvas z-20">
        {/* Subtle left-side fade extension so the green mist begins softly before the panel seam */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute inset-y-0 right-0 w-[84px] z-10"
          style={{
            background:
              'linear-gradient(90deg, rgba(5,29,23,0) 0%, rgba(5,29,23,0.012) 25%, rgba(5,29,23,0.038) 50%, rgba(5,29,23,0.082) 75%, rgba(5,29,23,0.14) 100%)',
          }}
        />
        {/* Central Form Container */}
        <main className="relative z-20 my-auto py-6 sm:py-8 w-full max-w-[360px] mx-auto lg:mx-0">
          <div className="mb-8">
            <BrandLogo variant="full" className="h-10 sm:h-11 w-auto object-contain" />
          </div>
          <span className="block text-[11px] font-semibold tracking-[0.18em] uppercase text-student-primary">
            WELCOME BACK
          </span>
          <h1 className="mt-2 text-[28px] sm:text-[30px] font-semibold leading-tight tracking-tight text-student-ink">
            Sign in to your console
          </h1>
          <p className="mt-1.5 text-sm text-student-muted">
            Enter your service number and password to continue.
          </p>

          <form onSubmit={onSubmit} className="mt-7 space-y-4 sm:space-y-5">
            {/* Service Number Input */}
            <div className="space-y-1.5">
              <label className="block text-[13px] font-medium text-student-ink" htmlFor="serviceNumber">
                Service number
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-student-muted" />
                <input
                  id="serviceNumber"
                  name="username"
                  type="text"
                  autoComplete="username"
                  autoCapitalize="characters"
                  spellCheck={false}
                  className="h-[48px] w-full rounded-control border border-student-border bg-student-card pl-10 pr-4 text-[14px] text-student-ink placeholder:text-student-muted shadow-2xs transition-all focus:border-student-primary focus:outline-none focus:ring-2 focus:ring-student-primary/20"
                  value={serviceNumber}
                  onChange={(e) => setServiceNumber(e.target.value)}
                  placeholder="e.g. TCH-001"
                  autoFocus
                  required
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label className="block text-[13px] font-medium text-student-ink" htmlFor="password">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-student-muted" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="h-[48px] w-full rounded-control border border-student-border bg-student-card pl-10 pr-12 text-[14px] text-student-ink placeholder:text-student-muted shadow-2xs transition-all focus:border-student-primary focus:outline-none focus:ring-2 focus:ring-student-primary/20"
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
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-student-muted hover:bg-student-soft hover:text-student-primary transition-colors cursor-pointer"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {capsLock && (
                <p className="text-xs font-medium text-status-pending">
                  Caps Lock is on
                </p>
              )}
            </div>

            {/* Error Message */}
            {error && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-control border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800 animate-in fade-in"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="flex h-[50px] w-full items-center justify-between rounded-control bg-student-primary px-6 text-[15px] font-semibold text-white shadow-md hover:bg-student-primary-hover active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <span className="flex-1 text-center font-medium">
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin text-student-soft" />
                    <span>Signing in…</span>
                  </span>
                ) : (
                  'Sign in'
                )}
              </span>
              <ArrowRight className="h-5 w-5 text-student-soft shrink-0" />
            </button>
          </form>

          {/* Password Assistance */}
          <div className="mt-5 text-[13px] text-student-muted space-y-0.5">
            <p>Forgot your password?</p>
            <p className="font-semibold text-student-primary">Contact your lab administrator.</p>
          </div>
        </main>

        {/* Brand Footer */}
        <div className="relative z-20 shrink-0 pt-4 border-t border-student-border max-w-[360px] w-full mx-auto lg:mx-0 flex items-center justify-between text-[11px] text-student-muted">
          <span>Digital Language Lab</span>
          <span>Your learning starts here.</span>
        </div>
      </div>

      {/* ── RIGHT: VOICE EXPERIENCE HERO PANEL (DESKTOP ONLY) ─────────── */}
      <aside className="relative hidden lg:flex flex-1 flex-col justify-between overflow-hidden bg-[radial-gradient(circle_at_54%_42%,#0e4435_0%,#051d17_70%,#03140f_100%)] py-8 xl:py-10 pr-8 xl:pr-14 pl-28 xl:pl-36 text-white">
        {/* Extended Fade Overlay: Ultra-smooth continuous ramp joining the left-side mist */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-[40%] min-w-[280px] max-w-[420px] z-10"
          style={{
            background:
              'linear-gradient(90deg, rgba(247,247,245,0.86) 0%, rgba(247,247,245,0.80) 7%, rgba(247,247,245,0.72) 15%, rgba(247,247,245,0.63) 24%, rgba(247,247,245,0.54) 33%, rgba(247,247,245,0.45) 42%, rgba(247,247,245,0.36) 51%, rgba(247,247,245,0.27) 60%, rgba(247,247,245,0.19) 69%, rgba(247,247,245,0.12) 77%, rgba(247,247,245,0.06) 85%, rgba(247,247,245,0.025) 92%, rgba(247,247,245,0.008) 96%, rgba(247,247,245,0) 100%)',
          }}
        />

        {/* Ambient Orbit Circles & Constellation Stars */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {/* Orbit 3 (outermost 860px) */}
          <div className="animate-voice-orbit-cw-slow absolute left-[54%] top-[40%] h-[860px] w-[860px] rounded-full border border-[#91bba0]/10">
            <div className="absolute left-[14%] top-[18%] h-1.5 w-1.5 rounded-full bg-[#caed9e]/80 shadow-[0_0_10px_#caed9e]" />
          </div>
          {/* Orbit 2 (middle 700px) */}
          <div className="animate-voice-orbit-ccw-mid absolute left-[54%] top-[40%] h-[700px] w-[700px] rounded-full border border-[#91bba0]/15">
            <div className="absolute right-[4%] top-[45%] h-1.5 w-1.5 rounded-full bg-[#caed9e] shadow-[0_0_12px_#caed9e]" />
            <div className="absolute left-[18%] bottom-[12%] h-1 w-1 rounded-full bg-[#caed9e]/80 shadow-[0_0_8px_#caed9e]" />
          </div>
          {/* Orbit 1 (innermost 540px) */}
          <div className="animate-voice-orbit-cw-fast absolute left-[54%] top-[40%] h-[540px] w-[540px] rounded-full border border-[#91bba0]/20">
            <div className="absolute left-[32%] top-[2%] h-1.5 w-1.5 rounded-full bg-[#caed9e] shadow-[0_0_10px_#caed9e]" />
          </div>
        </div>

        {/* Eyebrow Tagline */}
        <div className="relative z-20 flex items-center gap-2 pl-6 xl:pl-12 text-[10px] font-medium tracking-[0.18em] text-[#c9dccb] uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-[#caed9e] shadow-[0_0_6px_#caed9e] animate-pulse" />
          <span>A SPACE FOR EVERY VOICE</span>
        </div>

        {/* Centerpiece: Generative Voice Sculpture & Floating Voice Card */}
        <div className="relative z-10 my-auto flex flex-col items-center justify-center pl-4 xl:pl-8">
          <div className="relative flex items-center justify-center">
            {/* 3D Generative Voice Sculpture with gentle float & smooth circular rotation */}
            <div className="animate-voice-float relative z-0">
              <img
                src={voiceSculptureUrl}
                alt="Generative Voice Sculpture"
                draggable={false}
                className="animate-voice-sculpture h-[340px] w-[400px] xl:h-[390px] xl:w-[450px] 2xl:h-[430px] 2xl:w-[490px] object-contain drop-shadow-[0_25px_60px_rgba(4,29,23,0.7)] select-none"
              />
            </div>

            {/* Floating Voice Card (Positioned over lower-left of 3D sculpture as in Figma) */}
            <div className="absolute top-[68%] -left-[8%] xl:-left-[6%] z-20 flex flex-col gap-2 rounded-2xl border border-[#bfe6bd]/25 bg-[#163a2e]/90 py-3 px-4 shadow-2xl backdrop-blur-md min-w-[230px]">
              <div className="text-[11.5px] font-medium text-[#e8f3dd] leading-none">
                Pronunciation practice
              </div>
              {/* Audio Waveform */}
              <div className="flex items-center gap-[3px] h-[30px]">
                {WAVEFORM_BARS.map((bar, i) => (
                  <div
                    key={i}
                    style={{
                      height: `${Math.round(bar.h * 0.72)}px`,
                      animationDelay: bar.active ? `${i * 90}ms` : undefined,
                    }}
                    className={`w-[2.5px] rounded-full transition-all duration-300 ${bar.active ? 'bg-[#c8e9a7] animate-voice-bar' : 'bg-[#668f78]'
                      }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Hero Copy & Highlight Feature Badges */}
        <div className="relative z-20 mt-auto pl-6 xl:pl-12 space-y-3.5">
          <h2 className="text-[32px] xl:text-[38px] font-medium leading-[1.14] tracking-tight text-[#f1f6e6] max-w-xl">
            Every voice in the lab,<br />one console.
          </h2>
          <p className="text-sm xl:text-[15px] leading-relaxed text-[#b4cabd] max-w-md">
            Run live sessions, assign speaking practice and review every recording from a single place.
          </p>

          {/* Feature Badges */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <div className="flex items-center gap-2 rounded-full border border-[#476a54] bg-[#15372c]/90 px-4 py-2 text-[11px] font-medium text-[#d9eacf] shadow-2xs backdrop-blur-xs">
              <Radio className="h-3.5 w-3.5 text-[#cbe8af]" />
              <span>Live classes</span>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-[#476a54] bg-[#15372c]/90 px-4 py-2 text-[11px] font-medium text-[#d9eacf] shadow-2xs backdrop-blur-xs">
              <Mic className="h-3.5 w-3.5 text-[#cbe8af]" />
              <span>Pronunciation practice</span>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-[#476a54] bg-[#15372c]/90 px-4 py-2 text-[11px] font-medium text-[#d9eacf] shadow-2xs backdrop-blur-xs">
              <Film className="h-3.5 w-3.5 text-[#cbe8af]" />
              <span>Class recordings</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
