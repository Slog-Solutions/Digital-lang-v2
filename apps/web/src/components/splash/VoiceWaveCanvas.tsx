import { forwardRef, useImperativeHandle, useRef } from 'react';

export type WaveQuality = 'high' | 'medium';

export interface VoiceWaveCanvasHandle {
  measure: (visualDiameter: number, quality?: WaveQuality) => void;
  draw: (timeSec: number, appear: number) => void;
  setQuality: (quality: WaveQuality) => void;
  clear: () => void;
}

interface CanvasMetrics {
  width: number;
  height: number;
  visual: number;
  lineHeight: number;
  lane: number;
  quality: WaveQuality;
  mintGradient: CanvasGradient | null;
  goldGradient: CanvasGradient | null;
}

const BANDS_MINT = 32;
const BANDS_GOLD = 9;

interface MintBand {
  i: number;
  bucket: 0 | 1 | 2 | 3; // 0 = rim (1.05px), 1 = outer-mid, 2 = mid, 3 = core
  sparseSkip: boolean;
  startY: number;
  c1Y: number;
  ax: number;
  ay: number;
  bx: number;
  by: number;
  cx: number;
  cy: number;
  dx: number;
  dy: number;
  ex: number;
  ey: number;
  fx: number;
  fy: number;
  cos3u: number;
  sin3u: number;
  cos2u: number;
  sin2u: number;
}

interface GoldBand {
  i: number;
  isPrimary: boolean;
  sparseSkip: boolean;
  startY: number;
  c1Y: number;
  ax: number;
  ay: number;
  bx: number;
  by: number;
  cx: number;
  cy: number;
  rise: number;
  fall: number;
  c3Y: number;
  c4Y: number;
  cosU: number;
  sinU: number;
}

// Precompute static Bezier curve tables and trigonometric factors once at module load
// so per-frame animation performs zero object allocations or inner-loop trig calls.
const MINT_BANDS: MintBand[] = Array.from({ length: BANDS_MINT }, (_, i) => {
  const u = i / (BANDS_MINT - 1);
  const m = u - 0.5;
  const edgeStrength = Math.abs(m) * 2;
  const bucket: 0 | 1 | 2 | 3 =
    i === 0 || i === BANDS_MINT - 1
      ? 0
      : edgeStrength > 0.66
        ? 1
        : edgeStrength > 0.34
          ? 2
          : 3;

  return {
    i,
    bucket,
    sparseSkip: i % 2 === 1 && i !== BANDS_MINT - 1,
    startY: 24 - 80 * u,
    c1Y: 153 - 291 * u,
    ax: 194 + 50 * m,
    ay: 15 + 26 * u,
    bx: 365 + 36 * m,
    by: -55 + 102 * u,
    cx: 510 + 22 * m,
    cy: 7 - 21 * u,
    dx: 62 + 10 * m,
    dy: -64 - 14 * u,
    ex: 55 - 10 * m,
    ey: 75 + 12 * u,
    fx: 40,
    fy: -19 + 22 * u,
    cos3u: Math.cos(u * 3),
    sin3u: Math.sin(u * 3),
    cos2u: Math.cos(u * 2),
    sin2u: Math.sin(u * 2),
  };
});

const MINT_BUCKET_INDEXES: readonly (readonly number[])[] = [0, 1, 2, 3].map((b) =>
  MINT_BANDS.filter((band) => band.bucket === b).map((band) => band.i),
);
const MINT_BUCKET_ALPHAS = [0.46, 0.34, 0.255, 0.205] as const;

const GOLD_BANDS: GoldBand[] = Array.from({ length: BANDS_GOLD }, (_, i) => {
  const u = i / (BANDS_GOLD - 1);
  const m = u - 0.5;
  return {
    i,
    isPrimary: i === 0,
    sparseSkip: i > 0 && i % 2 === 1 && i !== BANDS_GOLD - 1,
    startY: -38 + 9 * u,
    c1Y: -92 + 26 * u,
    ax: 190 - 6 * u,
    ay: -32 + 45 * u,
    bx: 386 + 8 * m,
    by: 37 - 22 * u,
    cx: 524,
    cy: -6 + 13 * u,
    rise: 87 - 18 * u,
    fall: 49 - 17 * u,
    c3Y: -22 + 9 * u,
    c4Y: 13.47 - 5.51 * u,
    cosU: Math.cos(u),
    sinU: Math.sin(u),
  };
});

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
  const { width, height, lineHeight, lane, mintGradient, goldGradient, quality } = metrics;
  if (lane < 40 || !mintGradient || !goldGradient) return;

  const isMedium = quality === 'medium';

  ctx.save();
  ctx.translate(side === 0 ? 0 : width, height * 0.5);
  ctx.scale(side === 0 ? 1 : -1, 1);

  const d = lane / 600;
  const a = lineHeight / 155;
  const sign = side === 1 ? -1 : 1;
  const phase = side === 0 ? 0 : 0.87;
  const travel = timeSec * 1.9 + phase;
  const cosT = Math.cos(travel);
  const sinT = Math.sin(travel);
  const cosTG = Math.cos(travel + 1.8);
  const sinTG = Math.sin(travel + 1.8);
  const depth = 1 + 0.075 * cosT;
  const fit = sign * a * depth * (0.46 + 0.54 * appear);
  const pulse = 0.95 + 0.05 * Math.sin(travel);

  const endX = 604 * d;
  const midEndX = 574 * d;
  const endGoldX = 603 * d;
  const midEndGoldX = 584 * d;
  const startX = -10 * d;

  // Batched Mint strokes (4 bucketed stroke() passes instead of 32 per side)
  ctx.strokeStyle = mintGradient;
  for (let b = 0; b < MINT_BUCKET_INDEXES.length; b++) {
    const indexes = MINT_BUCKET_INDEXES[b]!;
    ctx.beginPath();
    let hasPath = false;
    for (let j = 0; j < indexes.length; j++) {
      const band = MINT_BANDS[indexes[j]!]!;
      if (isMedium && band.sparseSkip) continue;
      hasPath = true;

      const shiver = 12 * (cosT * band.cos3u - sinT * band.sin3u);
      const swell = 15 * (sinT * band.cos2u + cosT * band.sin2u);
      const dy = band.dy - swell * 0.4;
      const ey = band.ey - swell * 0.42;
      const fy = band.fy + shiver * 0.3;
      const by = band.by + shiver;

      ctx.moveTo(startX, (band.startY + swell) * fit);
      ctx.bezierCurveTo(
        80 * d,
        (band.c1Y + shiver) * fit,
        (band.ax - band.dx) * d,
        (band.ay - dy) * fit,
        band.ax * d,
        band.ay * fit,
      );
      ctx.bezierCurveTo(
        (band.ax + band.dx) * d,
        (band.ay + dy) * fit,
        (band.bx - band.ex * 1.33) * d,
        (by - ey * 1.33) * fit,
        band.bx * d,
        by * fit,
      );
      ctx.bezierCurveTo(
        (band.bx + band.ex) * d,
        (by + ey) * fit,
        (band.cx - band.fx) * d,
        (band.cy - fy) * fit,
        band.cx * d,
        band.cy * fit,
      );
      ctx.bezierCurveTo(
        (band.cx + band.fx * 0.9) * d,
        (band.cy + fy * 0.9) * fit,
        midEndX,
        fit,
        endX,
        0,
      );
    }
    if (hasPath) {
      ctx.lineWidth = b === 0 ? 1.05 : 0.77;
      ctx.globalAlpha = MINT_BUCKET_ALPHAS[b]! * pulse;
      ctx.stroke();
    }
  }

  // Batched Gold strokes (2 passes instead of 9 per side)
  ctx.strokeStyle = goldGradient;
  for (let pass = 0; pass < 2; pass++) {
    ctx.beginPath();
    let hasPath = false;
    for (let i = 0; i < GOLD_BANDS.length; i++) {
      const band = GOLD_BANDS[i]!;
      if (pass === 0 ? !band.isPrimary : band.isPrimary) continue;
      if (isMedium && band.sparseSkip) continue;
      hasPath = true;

      const swell = 13 * (sinTG * band.cosU + cosTG * band.sinU);
      const rise = band.rise + swell * 0.6;
      const fall = band.fall + swell * 0.35;

      ctx.moveTo(startX, (band.startY + swell) * fit);
      ctx.bezierCurveTo(
        50 * d,
        band.c1Y * fit,
        (band.ax - 82) * d,
        (band.ay - rise) * fit,
        band.ax * d,
        band.ay * fit,
      );
      ctx.bezierCurveTo(
        (band.ax + 82) * d,
        (band.ay + rise) * fit,
        (band.bx - 58) * d,
        (band.by + fall) * fit,
        band.bx * d,
        band.by * fit,
      );
      ctx.bezierCurveTo(
        (band.bx + 58) * d,
        (band.by - fall) * fit,
        (band.cx - 49) * d,
        (band.cy + band.c3Y) * fit,
        band.cx * d,
        band.cy * fit,
      );
      ctx.bezierCurveTo(
        (band.cx + 30) * d,
        (band.cy + band.c4Y) * fit,
        midEndGoldX,
        0,
        endGoldX,
        0,
      );
    }
    if (hasPath) {
      ctx.lineWidth = pass === 0 ? 1.05 : 0.68;
      ctx.globalAlpha = pass === 0 ? 0.76 : 0.19;
      ctx.stroke();
    }
  }

  ctx.restore();
}

/**
 * Renders the dual converging mint-green and gold Bezier waveform bundles.
 * Uses precomputed geometry tables, batched Skia stroke paths, DPR capping,
 * and automatic quality adaptation for sustained 60fps on classroom hardware.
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
      quality: 'high',
      mintGradient: null,
      goldGradient: null,
    });

    const configureCanvas = (visualDiameter: number, quality: WaveQuality) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx =
        ctxRef.current ??
        canvas.getContext('2d', { alpha: true, desynchronized: true }) ??
        canvas.getContext('2d', { alpha: true });
      if (!ctx) return;
      ctxRef.current = ctx;

      const bounds = canvas.getBoundingClientRect();
      const width = bounds.width;
      const height = bounds.height;
      if (width <= 0 || height <= 0) return;

      const dprCap = quality === 'medium' ? 0.5 : Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(width * dprCap));
      canvas.height = Math.max(1, Math.round(height * dprCap));
      ctx.setTransform(dprCap, 0, 0, dprCap, 0, 0);

      const lineHeight = Math.min(height * 0.6, width * 0.135);
      const lane = width / 2 - visualDiameter * 0.32;
      const gradients =
        lane >= 40 ? buildGradients(ctx, lane) : { mintGradient: null, goldGradient: null };

      metricsRef.current = {
        width,
        height,
        visual: visualDiameter,
        lineHeight,
        lane,
        quality,
        mintGradient: gradients.mintGradient,
        goldGradient: gradients.goldGradient,
      };
    };

    useImperativeHandle(
      ref,
      () => ({
        measure(visualDiameter: number, quality = metricsRef.current.quality) {
          configureCanvas(visualDiameter, quality);
        },
        setQuality(quality: WaveQuality) {
          if (metricsRef.current.quality === quality) return;
          if (metricsRef.current.visual > 0) {
            configureCanvas(metricsRef.current.visual, quality);
          } else {
            metricsRef.current.quality = quality;
          }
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
