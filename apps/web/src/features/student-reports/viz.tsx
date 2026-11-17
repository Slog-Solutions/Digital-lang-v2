import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import type { StudentStatus } from '../../lib/student-reports-api';
import { STATUS_META, fmtDate, initials } from './shared';

/* Small, dependency-free SVG visuals for the report pages. Colours are theme
 * tokens so everything follows the console palette. */

const GOOD = 'var(--color-status-online)';
const WARN = 'var(--color-status-pending)';
const BAD = 'var(--color-destructive)';
const INFO = 'var(--color-status-info)';

/** Score → semantic colour against the pass mark. */
export function scoreColor(v: number | null | undefined, passMark: number): string {
  if (v === null || v === undefined) return 'var(--color-muted-foreground)';
  if (v >= 85) return GOOD;
  if (v >= passMark) return INFO;
  if (v >= passMark - 15) return WARN;
  return BAD;
}

function useWidth<T extends HTMLElement>(): [React.RefObject<T | null>, number] {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.floor(e!.contentRect.width)));
    ro.observe(el);
    setW(Math.floor(el.getBoundingClientRect().width));
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

// -------------------------------------------------------------------- avatar

const AVATAR_HUES = ['#0F8062', '#3566C9', '#C0501F', '#7A4FB5', '#B8860B', '#1F6F8B', '#A23B72', '#4D7C0F'];

export function Avatar({ name, size = 40, status, className }: { name: string; size?: number; status?: StudentStatus; className?: string }) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const base = AVATAR_HUES[h % AVATAR_HUES.length]!;
  return (
    <span
      className={cn('relative inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white', className)}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.36,
        background: `linear-gradient(135deg, ${base}, color-mix(in srgb, ${base} 60%, #000))`,
        boxShadow: status ? `0 0 0 2px var(--color-card), 0 0 0 4px ${STATUS_META[status].dot}` : undefined,
      }}
      aria-hidden
    >
      {initials(name)}
    </span>
  );
}

// ---------------------------------------------------------------- score ring

export function ScoreRing({
  value,
  size = 132,
  stroke = 12,
  label,
  passMark,
  onDark = false,
}: {
  value: number | null;
  size?: number;
  stroke?: number;
  label?: string;
  passMark?: number;
  onDark?: boolean;
}) {
  const id = useId();
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = value === null ? 0 : Math.max(0, Math.min(100, value));
  const color = onDark ? '#F8E7C9' : scoreColor(value, passMark ?? 50);
  const track = onDark ? 'rgba(248,231,201,0.16)' : 'var(--color-chart-grid)';
  // Pass-mark tick: a short radial line at the pass angle.
  const a = ((passMark ?? 0) / 100) * 2 * Math.PI - Math.PI / 2;
  const cx = size / 2;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`${label ?? 'Score'} ${value === null ? 'not available' : `${value}%`}`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={color} />
            <stop offset="100%" stopColor={color} stopOpacity={0.65} />
          </linearGradient>
        </defs>
        <circle cx={cx} cy={cx} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        {value !== null && (
          <circle
            cx={cx}
            cy={cx}
            r={r}
            fill="none"
            stroke={`url(#${id})`}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${(pct / 100) * c} ${c}`}
            transform={`rotate(-90 ${cx} ${cx})`}
            style={{ transition: 'stroke-dasharray 700ms cubic-bezier(.2,.7,.2,1)' }}
          />
        )}
        {passMark !== undefined && (
          <line
            x1={cx + (r - stroke / 2 - 2) * Math.cos(a)}
            y1={cx + (r - stroke / 2 - 2) * Math.sin(a)}
            x2={cx + (r + stroke / 2 + 2) * Math.cos(a)}
            y2={cx + (r + stroke / 2 + 2) * Math.sin(a)}
            stroke={onDark ? '#F8E7C9' : 'var(--color-foreground)'}
            strokeWidth={2}
            opacity={0.55}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn('font-semibold leading-none tabular-nums', onDark ? 'text-brand-ink' : 'text-foreground')} style={{ fontSize: size * 0.26 }}>
          {value === null ? '—' : value}
          {value !== null && <span style={{ fontSize: size * 0.13 }}>%</span>}
        </span>
        {label && <span className={cn('mt-1 text-[11px] font-medium uppercase tracking-wider', onDark ? 'text-brand-ink-muted' : 'text-muted-foreground')}>{label}</span>}
      </div>
    </div>
  );
}

// --------------------------------------------------------------------- meter

/** Horizontal bar with an optional pass-mark tick. */
export function Meter({ value, passMark, color, height = 8, className }: { value: number | null; passMark?: number; color?: string; height?: number; className?: string }) {
  const v = value === null ? 0 : Math.max(0, Math.min(100, value));
  const fill = color ?? scoreColor(value, passMark ?? 50);
  return (
    <div className={cn('relative w-full rounded-full bg-muted', className)} style={{ height }}>
      <div className="h-full rounded-full" style={{ width: `${v}%`, background: `linear-gradient(90deg, color-mix(in srgb, ${fill} 70%, transparent), ${fill})`, transition: 'width 600ms cubic-bezier(.2,.7,.2,1)' }} />
      {passMark !== undefined && (
        <span className="absolute top-1/2 w-0.5 -translate-y-1/2 rounded bg-foreground/40" style={{ left: `${passMark}%`, height: height + 6 }} aria-hidden />
      )}
    </div>
  );
}

// ------------------------------------------------------------ status bar

export function StatusStack({ counts, onDark = false }: { counts: Record<StudentStatus, number>; onDark?: boolean }) {
  // The muted statuses use theme greys that vanish on the dark hero — lift them.
  const dot = (k: StudentStatus) => (onDark && (k === 'NOT_STARTED' ? 'rgba(248,231,201,0.30)' : k === 'INACTIVE' ? 'rgba(248,231,201,0.55)' : null)) || STATUS_META[k].dot;
  const order = (Object.keys(STATUS_META) as StudentStatus[]).sort((a, b) => STATUS_META[a].order - STATUS_META[b].order);
  const total = order.reduce((n, k) => n + counts[k], 0) || 1;
  return (
    <div>
      <div className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full" role="img" aria-label="Students by status">
        {order
          .filter((k) => counts[k] > 0)
          .map((k) => (
            <span key={k} title={`${STATUS_META[k].label}: ${counts[k]}`} style={{ width: `${(counts[k] / total) * 100}%`, background: dot(k) }} className="first:rounded-l-full last:rounded-r-full" />
          ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5">
        {order.map((k) => (
          <li key={k} className={cn('flex items-center gap-2 text-xs', onDark ? 'text-brand-ink-muted' : 'text-muted-foreground')}>
            <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: dot(k) }} aria-hidden />
            {STATUS_META[k].label}
            <strong className={cn('tabular-nums', onDark ? 'text-brand-ink' : 'text-foreground')}>{counts[k]}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ------------------------------------------------------------- area trend

export interface TrendPoint {
  at: string;
  percentage: number;
  title: string;
  passed: boolean;
}

/** Score-over-time area chart: gradient fill, dashed pass line, dots coloured pass/fail, hover card. */
export function AreaTrend({ points, passMark, height = 260 }: { points: TrendPoint[]; passMark: number; height?: number }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const gid = useId();

  if (points.length === 0) {
    return (
      <div ref={ref} className="flex items-center justify-center rounded-control border border-dashed border-border text-sm text-muted-foreground" style={{ height }}>
        No completed tests yet
      </div>
    );
  }
  const padL = 40;
  const padR = 16;
  const padT = 14;
  const padB = 30;
  const w = Math.max(width, 240);
  const iw = w - padL - padR;
  const ih = height - padT - padB;
  const x = (i: number) => padL + (points.length === 1 ? iw / 2 : (i / (points.length - 1)) * iw);
  const y = (v: number) => padT + ih - (v / 100) * ih;
  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.percentage).toFixed(1)}`).join(' ');
  // Smooth the line with a simple Catmull-Rom → Bézier conversion.
  const smooth = points.length < 3 ? line : (() => {
    let d = `M${x(0).toFixed(1)},${y(points[0]!.percentage).toFixed(1)}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i - 1] ?? points[i]!;
      const p1 = points[i]!;
      const p2 = points[i + 1]!;
      const p3 = points[i + 2] ?? p2;
      const c1x = x(i) + (x(i + 1) - (i > 0 ? x(i - 1) : x(i))) / 6;
      const c1y = y(p1.percentage) + (y(p2.percentage) - y(p0.percentage)) / 6;
      const c2x = x(i + 1) - ((i + 2 < points.length ? x(i + 2) : x(i + 1)) - x(i)) / 6;
      const c2y = y(p2.percentage) - (y(p3.percentage) - y(p1.percentage)) / 6;
      d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${x(i + 1).toFixed(1)},${y(p2.percentage).toFixed(1)}`;
    }
    return d;
  })();
  const area = `${smooth} L${x(points.length - 1).toFixed(1)},${y(0)} L${x(0).toFixed(1)},${y(0)} Z`;
  const labelIdx = points.length <= 6 ? points.map((_, i) => i) : [0, Math.round((points.length - 1) / 3), Math.round(((points.length - 1) * 2) / 3), points.length - 1];
  const hp = hover !== null ? points[hover] : null;

  return (
    <div>
      <ul className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted-foreground">
        <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full border-2" style={{ borderColor: GOOD }} />Passed</li>
        <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full border-2" style={{ borderColor: BAD }} />Failed</li>
        <li className="flex items-center gap-1.5"><span className="w-5 border-t-2 border-dashed" style={{ borderColor: BAD }} />Pass mark {passMark}%</li>
      </ul>
    <div ref={ref} className="relative" style={{ height }}>
      <svg width={w} height={height} role="img" aria-label="Score trend" onMouseLeave={() => setHover(null)}>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-chart-1)" stopOpacity={0.32} />
            <stop offset="100%" stopColor="var(--color-chart-1)" stopOpacity={0} />
          </linearGradient>
        </defs>
        {[0, 25, 50, 75, 100].map((t) => (
          <g key={t}>
            <line x1={padL} x2={w - padR} y1={y(t)} y2={y(t)} stroke="var(--color-chart-grid)" />
            <text x={padL - 8} y={y(t) + 4} textAnchor="end" className="fill-muted-foreground text-[10px]">
              {t}%
            </text>
          </g>
        ))}
        {/* pass band */}
        <rect x={padL} y={y(100)} width={iw} height={y(passMark) - y(100)} fill={GOOD} opacity={0.045} />
        <line x1={padL} x2={w - padR} y1={y(passMark)} y2={y(passMark)} stroke={BAD} strokeDasharray="5 4" opacity={0.7} />
        <path d={area} fill={`url(#${gid})`} />
        <path d={smooth} fill="none" stroke="var(--color-chart-1)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p, i) => (
          <g key={`${p.at}-${i}`}>
            <circle cx={x(i)} cy={y(p.percentage)} r={hover === i ? 7 : 4.5} fill="var(--color-card)" stroke={p.passed ? GOOD : BAD} strokeWidth={2.5} style={{ transition: 'r 120ms' }} />
            <rect x={x(i) - Math.max(10, iw / points.length / 2)} y={padT} width={Math.max(20, iw / points.length)} height={ih} fill="transparent" onMouseEnter={() => setHover(i)} />
          </g>
        ))}
        {labelIdx.map((i) => (
          <text key={i} x={x(i)} y={height - 8} textAnchor={i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'} className="fill-muted-foreground text-[10px]">
            {new Date(points[i]!.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
          </text>
        ))}
      </svg>
      {hp && hover !== null && (
        <div
          className="pointer-events-none absolute z-10 w-52 -translate-x-1/2 rounded-control border border-border bg-popover p-2.5 text-xs shadow-lg"
          style={{ left: Math.min(Math.max(x(hover), 110), w - 110), top: Math.max(0, y(hp.percentage) - 78) }}
        >
          <p className="truncate font-semibold text-foreground">{hp.title}</p>
          <p className="mt-0.5 text-muted-foreground">{fmtDate(hp.at)}</p>
          <p className="mt-1 font-semibold tabular-nums" style={{ color: hp.passed ? GOOD : BAD }}>
            {hp.percentage}% · {hp.passed ? 'Passed' : 'Failed'}
          </p>
        </div>
      )}
    </div>
    </div>
  );
}

// -------------------------------------------------------- coloured columns

/** Column chart whose bars take a colour per bar (e.g. score bands red → green). */
export function BandColumns({
  data,
  height = 190,
}: {
  data: Array<{ key: string; label: string; value: number; color: string; detail?: string }>;
  height?: number;
}) {
  const [hover, setHover] = useState<string | null>(null);
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div>
      <div className="flex items-end gap-3" style={{ height }}>
        {data.map((d) => {
          const h = d.value === 0 ? 4 : Math.max(10, (d.value / max) * (height - 28));
          return (
            <div key={d.key} className="relative flex h-full flex-1 flex-col items-center justify-end" onMouseEnter={() => setHover(d.key)} onMouseLeave={() => setHover(null)}>
              <span className="mb-1.5 text-xs font-semibold tabular-nums text-foreground">{d.value}</span>
              <div
                className="w-full rounded-t-[8px] transition-[filter,height] duration-300"
                style={{ height: h, background: `linear-gradient(180deg, ${d.color}, color-mix(in srgb, ${d.color} 55%, transparent))`, filter: hover === d.key ? 'brightness(1.08)' : undefined, opacity: d.value === 0 ? 0.25 : 1 }}
                title={d.detail}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex gap-3">
        {data.map((d) => (
          <span key={d.key} className="flex-1 text-center text-[11px] text-muted-foreground">
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ cards

export function Card({ children, className, dark = false }: { children: ReactNode; className?: string; dark?: boolean }) {
  return (
    <div
      className={cn(
        'rounded-[20px] border print:break-inside-avoid',
        dark ? 'border-transparent bg-brand text-brand-ink shadow-[0_10px_30px_-12px_rgba(6,78,59,0.55)]' : 'border-border bg-card shadow-[0_1px_2px_rgba(11,46,34,0.04)]',
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Compact KPI summary card. */
export function Kpi({
  icon,
  label,
  value,
  caption,
  tone = 'brand',
  children,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  caption?: ReactNode;
  tone?: 'brand' | 'good' | 'bad' | 'warn' | 'info';
  children?: ReactNode;
}) {
  const bg: Record<string, string> = {
    brand: 'linear-gradient(135deg, #0F8062, #064E3B)',
    good: 'linear-gradient(135deg, #22A05A, #15803D)',
    bad: 'linear-gradient(135deg, #D2573F, #B3402E)',
    warn: 'linear-gradient(135deg, #E0A33E, #C98A2B)',
    info: 'linear-gradient(135deg, #3A8DAA, #1F6F8B)',
  };
  return (
    <Card className="rounded-[12px] px-3 py-2.5 transition-shadow hover:shadow-[0_6px_18px_-10px_rgba(11,46,34,0.22)]">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-medium leading-tight text-muted-foreground">{label}</p>
          <p className="mt-0.5 text-lg font-semibold leading-none tracking-tight text-foreground tabular-nums">{value}</p>
        </div>
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[7px] text-white shadow-sm [&_svg]:h-3.5 [&_svg]:w-3.5" style={{ background: bg[tone] }}>
          {icon}
        </span>
      </div>
      {caption && <p className="mt-1.5 text-[11px] leading-snug text-muted-foreground">{caption}</p>}
      {children && <div className="mt-1.5">{children}</div>}
    </Card>
  );
}
