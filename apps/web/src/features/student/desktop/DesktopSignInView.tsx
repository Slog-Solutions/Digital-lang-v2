import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff, Monitor } from 'lucide-react';
import { BrandLogo } from '../../../components/brand/BrandLogo';
import { StationDetailsDialog } from './DesktopDialogs';

/**
 * Draws the procedural voice-wave Bézier curves converging onto the centered
 * ivory Speaking Book mark inside `.sd-login-art`.
 */
function drawVoiceWaveCanvas(canvas: HTMLCanvasElement, anchor: HTMLElement): void {
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;
  const bounds = canvas.getBoundingClientRect();
  const width = bounds.width;
  const height = bounds.height;
  if (width <= 0 || height <= 0) return;

  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const visual = anchor.offsetWidth || width * 0.44;
  const lineHeight = Math.min(height * 0.43, width * 0.135);

  ctx.clearRect(0, 0, width, height);

  const strokeBundle = (side: 0 | 1, t: number, appear: number) => {
    const lane = width / 2 - visual * 0.32;
    if (lane < 40) return;

    ctx.save();
    ctx.translate(side === 0 ? 0 : width, height * 0.5);
    ctx.scale(side === 0 ? 1 : -1, 1);

    const d = lane / 600;
    const a = lineHeight / 155;
    const sign = side === 1 ? -1 : 1;
    const phase = side === 0 ? 0 : 0.87;

    const colors = ctx.createLinearGradient(0, 0, lane, 0);
    colors.addColorStop(0, '#278672');
    colors.addColorStop(0.15, '#48bb99');
    colors.addColorStop(0.4, '#86eec1');
    colors.addColorStop(0.65, '#7addae');
    colors.addColorStop(0.9, '#93e0ad');
    colors.addColorStop(1, 'rgba(134,221,184,0)');

    const gold = ctx.createLinearGradient(0, 0, lane, 0);
    gold.addColorStop(0, 'rgba(176,171,114,0.1)');
    gold.addColorStop(0.34, '#c7c794');
    gold.addColorStop(0.72, '#ffe6a9');
    gold.addColorStop(1, 'rgba(254,237,183,0)');

    const travel = t * 1.9 + phase;
    const depth = 1 + 0.075 * Math.cos(travel);
    const fit = sign * a * depth * (0.46 + 0.54 * appear);

    const curve = (x1: number, y1: number, x2: number, y2: number, x3: number, y3: number) => {
      ctx.bezierCurveTo(x1 * d, y1 * fit, x2 * d, y2 * fit, x3 * d, y3 * fit);
    };

    const bands = 32;
    for (let i = 0; i < bands; i++) {
      const u = i / (bands - 1);
      const m = u - 0.5;
      const shiver = 12 * Math.cos(travel + u * 3);
      const swell = 15 * Math.sin(travel + u * 2);
      ctx.beginPath();
      ctx.moveTo(-10 * d, (24 - 80 * u + swell) * fit);

      const ax = 194 + 50 * m;
      const ay = 15 + 26 * u;
      const bx = 365 + 36 * m;
      const by = -55 + 102 * u + shiver;
      const cx = 510 + 22 * m;
      const cy = 7 - 21 * u;
      const dx = 62 + 10 * m;
      const dy = -64 - 14 * u - swell * 0.4;
      const ex = 55 - 10 * m;
      const ey = 75 + 12 * u - swell * 0.42;
      const fx = 40;
      const fy = -19 + 22 * u + shiver * 0.3;

      curve(80, 153 - 291 * u + shiver, ax - dx, ay - dy, ax, ay);
      curve(ax + dx, ay + dy, bx - ex * 1.33, by - ey * 1.33, bx, by);
      curve(bx + ex, by + ey, cx - fx, cy - fy, cx, cy);
      curve(cx + fx * 0.9, cy + fy * 0.9, 574, 1, 604, 0);
      ctx.lineWidth = i === 0 || i === bands - 1 ? 1.05 : 0.77;
      ctx.globalAlpha = (0.205 + 0.27 * Math.pow(Math.abs(m) * 2, 3)) * (0.95 + 0.05 * Math.sin(travel + i * 0.15));
      ctx.strokeStyle = colors;
      ctx.stroke();
    }

    for (let i = 0; i < 9; i++) {
      const u = i / 8;
      const m = u - 0.5;
      const swell = 13 * Math.sin(travel + 1.8 + u);
      ctx.beginPath();
      ctx.moveTo(-10 * d, (-38 + 9 * u + swell) * fit);

      const ax = 190 - 6 * u;
      const ay = -32 + 45 * u;
      const bx = 386 + 8 * m;
      const by = 37 - 22 * u;
      const cx = 524;
      const cy = -6 + 13 * u;
      const rise = 87 - 18 * u + swell * 0.6;
      const fall = 49 - 17 * u + swell * 0.35;

      curve(50, -92 + 26 * u, ax - 82, ay - rise, ax, ay);
      curve(ax + 82, ay + rise, bx - 58, by + fall, bx, by);
      curve(bx + 58, by - fall, cx - 49, cy - 22 + 9 * u, cx, cy);
      curve(cx + 30, cy + 13.47 - 5.51 * u, 584, 0, 603, 0);
      ctx.lineWidth = i === 0 ? 1.05 : 0.68;
      ctx.globalAlpha = i === 0 ? 0.76 : 0.19;
      ctx.strokeStyle = gold;
      ctx.stroke();
    }
    ctx.restore();
  };

  strokeBundle(0, 1.13, 1);
  strokeBundle(1, 1.13, 1);
}

export function DesktopSignInView({
  serviceNumber,
  password,
  systemNumber,
  seatText,
  connected,
  waitingForServer,
  busy,
  error,
  onChangeServiceNumber,
  onChangePassword,
  onChangeSystemNumber,
  onSubmit,
  onReconnect,
}: {
  serviceNumber: string;
  password: string;
  systemNumber: string;
  seatText: string | null;
  connected: boolean;
  waitingForServer: boolean;
  busy: boolean;
  error: string | null;
  onChangeServiceNumber: (val: string) => void;
  onChangePassword: (val: string) => void;
  onChangeSystemNumber: (val: string) => void;
  onSubmit: () => void;
  onReconnect?: () => void;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [stationDialogOpen, setStationDialogOpen] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const markRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const mark = markRef.current;
    if (!canvas || !mark) return;

    const redraw = () => drawVoiceWaveCanvas(canvas, mark);
    redraw();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(redraw);
      ro.observe(canvas);
      ro.observe(mark);
    }
    window.addEventListener('resize', redraw);
    return () => {
      window.removeEventListener('resize', redraw);
      ro?.disconnect();
    };
  }, []);

  const displaySystem = systemNumber.trim() || seatText?.replace(/^System\s+/i, '') || '—';
  const showDisconnectedState = !connected;

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    if (showDisconnectedState && onReconnect) {
      onReconnect();
      return;
    }
    onSubmit();
  }

  return (
    <div className="sd-signin" id="content">
      <div className="sd-login-panel">
        <div className="sd-login-station">
          <span className="sd-login-brand">
            <Monitor className="sd-icon" />
            <span>
              System <b>{displaySystem}</b>
            </span>
          </span>
          <button
            type="button"
            className={`sd-btn sd-station ${showDisconnectedState ? 'down' : ''}`}
            onClick={() => setStationDialogOpen(true)}
          >
            <span className="sd-dot" aria-hidden="true" />
            <span>{showDisconnectedState ? 'Disconnected' : 'Connected'}</span>
          </button>
        </div>

        <form onSubmit={handleFormSubmit} autoComplete="off" noValidate>
          <h1>Student sign in</h1>
          <p className="sd-login-sub">Check your system number before you start.</p>

          <label className="sd-field-label" htmlFor="sd-service-number">
            Service number
            <input
              id="sd-service-number"
              className="sd-input"
              autoFocus
              value={serviceNumber}
              onChange={(e) => onChangeServiceNumber(e.target.value)}
            />
          </label>

          <label className="sd-field-label" htmlFor="sd-student-password">
            Password
          </label>
          <div className="sd-password-wrap">
            <input
              id="sd-student-password"
              className="sd-input"
              autoComplete="off"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => onChangePassword(e.target.value)}
            />
            <button
              type="button"
              className="sd-btn sd-iconbtn sd-password-toggle"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? <EyeOff className="sd-icon" /> : <Eye className="sd-icon" />}
            </button>
          </div>

          <label className="sd-field-label" htmlFor="sd-system-number">
            System number
            <input
              id="sd-system-number"
              className="sd-input"
              type="number"
              min={1}
              max={40}
              step={1}
              required
              value={systemNumber}
              onChange={(e) => onChangeSystemNumber(e.target.value.replace(/[^0-9]/g, ''))}
            />
          </label>

          {error ? (
            <p className="sd-error" role="alert">
              {error}
            </p>
          ) : showDisconnectedState ? (
            <p className="sd-error" role="alert">
              Connection lost. Check your lab connection to sign in.
            </p>
          ) : waitingForServer ? (
            <p className="mt-2.5 text-[var(--sd-label)] text-[var(--sd-muted)]">Connecting to the lab server…</p>
          ) : (
            <p className="mt-2.5 text-[var(--sd-label)] text-[var(--sd-muted)]">
              Use the number printed on this computer (1–40).
            </p>
          )}

          <button
            type="submit"
            className="sd-btn sd-primary sd-login-submit"
            disabled={!showDisconnectedState && (busy || waitingForServer)}
          >
            <span>
              {showDisconnectedState
                ? 'Reconnect'
                : busy
                  ? 'Signing in…'
                  : 'Sign in'}
            </span>
            {!showDisconnectedState && <ArrowRight className="sd-icon" />}
          </button>
        </form>

        <div className="min-h-5" />
      </div>

      <div className="sd-login-art">
        <canvas ref={canvasRef} className="sd-voice-lines" aria-hidden="true" />
        <div ref={markRef} className="sd-voice-mark">
          <BrandLogo variant="stacked" theme="dark" className="w-full h-auto" />
        </div>
      </div>

      <StationDetailsDialog
        open={stationDialogOpen}
        onClose={() => setStationDialogOpen(false)}
        systemLabel={displaySystem}
        connected={!showDisconnectedState}
        signedIn={false}
        onReconnect={() => onReconnect?.()}
      />
    </div>
  );
}
