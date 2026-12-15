import { forwardRef, useImperativeHandle, useRef } from 'react';

export interface VoiceWaveCanvasHandle {
  measure: (visualDiameter: number) => void;
  draw: (timeSec: number, appear: number) => void;
  clear: () => void;
}

interface CanvasMetrics {
  width: number;
  height: number;
  visual: number;
  lineHeight: number;
  lane: number;
  mintGradient: CanvasGradient | null;
  goldGradient: CanvasGradient | null;
}

const BANDS_MINT = 32;
const BANDS_GOLD = 9;

function buildGradients(
  ctx: CanvasRenderingContext2D,
  lane: number,
): { mintGradient: CanvasGradient; goldGradient: CanvasGradient } {
  const mintGradient = ctx.createLinearGradient(0, 0, lane, 0);
  mintGradient.addColorStop(0, '#278672');
  mintGradient.addColorStop(0.15, '#48bb99');
  mintGradient.addColorStop(0.4, '#86eec1');
  mintGradient.addColorStop(0.65, '#7addae');
  mintGradient.addColorStop(0.9, '#93e0ad');
  mintGradient.addColorStop(1, 'rgba(134,221,184,0)');

  const goldGradient = ctx.createLinearGradient(0, 0, lane, 0);
  goldGradient.addColorStop(0, 'rgba(176,171,114,0.1)');
  goldGradient.addColorStop(0.34, '#c7c794');
  goldGradient.addColorStop(0.72, '#ffe6a9');
  goldGradient.addColorStop(1, 'rgba(254,237,183,0)');

  return { mintGradient, goldGradient };
}

function strokeBundle(
  ctx: CanvasRenderingContext2D,
  metrics: CanvasMetrics,
  side: 0 | 1,
  timeSec: number,
  appear: number,
): void {
  const { width, height, lineHeight, lane, mintGradient, goldGradient } = metrics;
  if (lane < 40 || !mintGradient || !goldGradient) return;

  ctx.save();
  ctx.translate(side === 0 ? 0 : width, height * 0.5);
  ctx.scale(side === 0 ? 1 : -1, 1);

  const d = lane / 600;
  const a = lineHeight / 155;
  const sign = side === 1 ? -1 : 1;
  const phase = side === 0 ? 0 : 0.87;
  const travel = timeSec * 1.9 + phase;
  const depth = 1 + 0.075 * Math.cos(travel);
  const fit = sign * a * depth * (0.46 + 0.54 * appear);

  const curve = (x1: number, y1: number, x2: number, y2: number, x3: number, y3: number) => {
    ctx.bezierCurveTo(x1 * d, y1 * fit, x2 * d, y2 * fit, x3 * d, y3 * fit);
  };

  ctx.strokeStyle = mintGradient;
  for (let i = 0; i < BANDS_MINT; i++) {
    const u = i / (BANDS_MINT - 1);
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

    ctx.lineWidth = i === 0 || i === BANDS_MINT - 1 ? 1.05 : 0.77;
    ctx.globalAlpha = (0.205 + 0.27 * Math.pow(Math.abs(m) * 2, 3)) * (0.95 + 0.05 * Math.sin(travel + i * 0.15));
    ctx.stroke();
  }

  ctx.strokeStyle = goldGradient;
  for (let i = 0; i < BANDS_GOLD; i++) {
    const u = i / (BANDS_GOLD - 1);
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
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Renders the dual converging mint-green and gold Bezier waveform bundles.
 * Driven imperatively by SplashScreen's rAF loop to avoid React re-renders.
 */
export const VoiceWaveCanvas = forwardRef<VoiceWaveCanvasHandle, { className?: string }>(
  function VoiceWaveCanvas({ className }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
    const metricsRef = useRef<CanvasMetrics>({
      width: 0,
      height: 0,
      visual: 0,
      lineHeight: 0,
      lane: 0,
      mintGradient: null,
      goldGradient: null,
    });

    useImperativeHandle(
      ref,
      () => ({
        measure(visualDiameter: number) {
          const canvas = canvasRef.current;
          if (!canvas) return;
          const ctx = ctxRef.current ?? canvas.getContext('2d', { alpha: true });
          if (!ctx) return;
          ctxRef.current = ctx;

          const bounds = canvas.getBoundingClientRect();
          const width = bounds.width;
          const height = bounds.height;
          if (width <= 0 || height <= 0) return;

          const ratio = Math.min(window.devicePixelRatio || 1, 2);
          canvas.width = Math.round(width * ratio);
          canvas.height = Math.round(height * ratio);
          ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

          const lineHeight = Math.min(height * 0.43, width * 0.135);
          const lane = width / 2 - visualDiameter * 0.32;
          const gradients = lane >= 40 ? buildGradients(ctx, lane) : { mintGradient: null, goldGradient: null };

          metricsRef.current = {
            width,
            height,
            visual: visualDiameter,
            lineHeight,
            lane,
            mintGradient: gradients.mintGradient,
            goldGradient: gradients.goldGradient,
          };
        },
        draw(timeSec: number, appear: number) {
          const ctx = ctxRef.current;
          const metrics = metricsRef.current;
          if (!ctx || metrics.width <= 0 || metrics.height <= 0) return;
          ctx.clearRect(0, 0, metrics.width, metrics.height);
          strokeBundle(ctx, metrics, 0, timeSec, appear);
          strokeBundle(ctx, metrics, 1, timeSec, appear);
        },
        clear() {
          const ctx = ctxRef.current;
          const metrics = metricsRef.current;
          if (!ctx || metrics.width <= 0 || metrics.height <= 0) return;
          ctx.clearRect(0, 0, metrics.width, metrics.height);
        },
      }),
      [],
    );

    return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
  },
);
