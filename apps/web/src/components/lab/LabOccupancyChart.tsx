import { useId, useMemo, useState } from 'react';
import { Clock3 } from 'lucide-react';
import { STUDENT_SEATS, TOTAL_SEATS } from '@/features/lab/seat-states';
import type { OccupancySample } from '@/features/lab/use-lab-status';

export type OccupancyPeriodMinutes = 15 | 30 | 60;

export interface LabOccupancyChartProps {
  history: OccupancySample[];
  periodMinutes: OccupancyPeriodMinutes;
}

const GRID_TICKS = [0, 10, 20, 30, 40] as const;
const timeFmt = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' });

function xTicksForPeriod(period: OccupancyPeriodMinutes): number[] {
  if (period === 15) return [15, 10, 5, 0];
  if (period === 60) return [60, 45, 30, 15, 0];
  return [30, 20, 10, 0];
}

function buildSmoothCurvePath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return '';
  return points
    .map((pt, i) => {
      if (i === 0) return `M${pt.x.toFixed(2)},${pt.y.toFixed(2)}`;
      const prev = points[i - 1]!;
      const mid = ((prev.x + pt.x) / 2).toFixed(2);
      return ` C${mid},${prev.y.toFixed(2)} ${mid},${pt.y.toFixed(2)} ${pt.x.toFixed(2)},${pt.y.toFixed(2)}`;
    })
    .join('');
}

function formatAgo(timestampMs: number, nowMs: number): string {
  const diffMin = Math.round((nowMs - timestampMs) / 60_000);
  if (diffMin <= 0) return 'Now';
  return `${diffMin} min ago`;
}

export function LabOccupancyChart({ history, periodMinutes }: LabOccupancyChartProps) {
  const gradId = useId().replace(/:/g, '');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const windowData = useMemo(() => {
    const latestTs = history.length > 0 ? Math.max(Date.now(), history[history.length - 1]!.x) : Date.now();
    const windowMs = periodMinutes * 60_000;
    const startTs = latestTs - windowMs;
    const filtered = history
      .filter((s) => s.x >= startTs && s.x <= latestTs)
      .sort((a, b) => a.x - b.x);
    return { latestTs, startTs, windowMs, filtered };
  }, [history, periodMinutes]);

  const { latestTs, startTs, windowMs, filtered } = windowData;

  if (filtered.length < 2) {
    return (
      <div className="flex min-h-[92px] flex-1 flex-col items-center justify-center gap-1.5 py-[14px] text-center text-[13px] text-[#5B6964]">
        <div className="inline-flex items-center gap-2 text-[#46594F]">
          <Clock3 className="h-4 w-4 shrink-0 stroke-[1.75]" aria-hidden />
          <span>Insufficient history for the last {periodMinutes} min</span>
        </div>
        <span className="text-[11.5px] text-[#748079]">
          {filtered.length === 1
            ? '1 live reading recorded — trend line appears after the next 30 s sample.'
            : 'Readings are sampled every 30 s while the console is open.'}
        </span>
      </div>
    );
  }

  const xCoord = (ts: number) => Math.max(0, Math.min(400, ((ts - startTs) / windowMs) * 400));
  const yCoord = (val: number) => 100 - (Math.max(0, Math.min(TOTAL_SEATS, val)) * 100) / TOTAL_SEATS;

  const occupiedPoints = filtered.map((s) => ({
    x: xCoord(s.x),
    y: yCoord(Math.min(STUDENT_SEATS, s.seated)),
  }));
  const onlinePoints = filtered.map((s) => ({
    x: xCoord(s.x),
    y: yCoord(Math.min(TOTAL_SEATS, s.online)),
  }));

  const occupiedPath = buildSmoothCurvePath(occupiedPoints);
  const onlinePath = buildSmoothCurvePath(onlinePoints);
  const firstX = occupiedPoints[0]!.x.toFixed(2);
  const lastX = occupiedPoints[occupiedPoints.length - 1]!.x.toFixed(2);
  const areaPath = `${occupiedPath} L${lastX},100 L${firstX},100 Z`;

  const xTicks = xTicksForPeriod(periodMinutes);
  const spanRatio = (filtered[filtered.length - 1]!.x - filtered[0]!.x) / windowMs;
  const activeIdx = hoverIdx !== null ? Math.max(0, Math.min(filtered.length - 1, hoverIdx)) : null;
  const activeSample = activeIdx !== null ? filtered[activeIdx]! : null;
  const activeXPct = activeIdx !== null ? (occupiedPoints[activeIdx]!.x / 400) * 100 : 0;

  function inspectClientX(clientX: number, rect: DOMRect): void {
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
    const targetX = ratio * 400;
    let best = 0;
    let bestDist = Math.abs(occupiedPoints[0]!.x - targetX);
    for (let i = 1; i < occupiedPoints.length; i++) {
      const dist = Math.abs(occupiedPoints[i]!.x - targetX);
      if (dist < bestDist) {
        best = i;
        bestDist = dist;
      }
    }
    setHoverIdx(best);
  }

  return (
    <div className="relative flex flex-1 flex-col justify-center">
      <div
        className="relative min-h-[clamp(98px,14vh,158px)] flex-1 cursor-crosshair focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#238672] max-[790px]:my-0 max-[1000px]:min-h-[145px] max-[650px]:min-h-[120px]"
        style={{ margin: '6px 6px 24px 25px' }}
        role="img"
        tabIndex={0}
        aria-label={`Occupancy over the last ${periodMinutes} minutes. ${filtered.length} recorded readings since ${timeFmt.format(filtered[0]!.x)}. Use Left and Right arrow keys to inspect samples.`}
        onPointerMove={(e) => inspectClientX(e.clientX, e.currentTarget.getBoundingClientRect())}
        onPointerLeave={() => setHoverIdx(null)}
        onBlur={() => setHoverIdx(null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault();
            const current = activeIdx ?? filtered.length - 1;
            const next = Math.max(0, Math.min(filtered.length - 1, current + (e.key === 'ArrowLeft' ? -1 : 1)));
            setHoverIdx(next);
          } else if (e.key === 'Escape') {
            setHoverIdx(null);
          }
        }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 400 100"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full overflow-visible"
        >
          <defs>
            <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
              <stop stopColor="#2B9A70" stopOpacity="0.15" />
              <stop offset="1" stopColor="#2B9A70" stopOpacity="0.014" />
            </linearGradient>
          </defs>

          {GRID_TICKS.map((t) => (
            <path
              key={t}
              d={`M0 ${100 - (t * 100) / TOTAL_SEATS}h400`}
              stroke="#E1E6E2"
              strokeDasharray={t ? '3 3' : undefined}
              vectorEffect="non-scaling-stroke"
            />
          ))}

          <path d={areaPath} fill={`url(#${gradId})`} />

          <path
            d={onlinePath}
            fill="none"
            stroke="#6886B2"
            strokeWidth={2.1}
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={occupiedPath}
            fill="none"
            stroke="#14745B"
            strokeWidth={2.1}
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {GRID_TICKS.map((t) => (
          <span
            key={t}
            className="pointer-events-none absolute right-[calc(100%+10px)] -translate-y-1/2 whitespace-nowrap text-[10.8px] min-[1750px]:text-[12px] text-[#627269] tabular-nums"
            style={{ top: `${100 - (t * 100) / TOTAL_SEATS}%` }}
          >
            {t}
          </span>
        ))}

        {xTicks.map((t, i) => (
          <span
            key={t}
            className="pointer-events-none absolute bottom-[-22px] whitespace-nowrap text-[10.8px] min-[1750px]:text-[12px] text-[#627269] tabular-nums"
            style={{
              left: `${100 - (100 * t) / periodMinutes}%`,
              transform:
                i === 0
                  ? 'translateX(-18%)'
                  : i === xTicks.length - 1
                    ? 'translateX(-85%)'
                    : 'translateX(-50%)',
            }}
          >
            {t ? `${t}m ago` : 'Now'}
          </span>
        ))}

        {spanRatio < 0.85 && (
          <span className="pointer-events-none absolute left-1 top-0.5 text-[10.5px] text-[#748079]">
            Recording since {timeFmt.format(filtered[0]!.x)}
          </span>
        )}

        {activeSample && (
          <div
            className="pointer-events-none absolute top-0 z-[4] h-full border-l border-[#33624D]/55"
            style={{ left: `${activeXPct}%` }}
          >
            <div
              className="absolute bottom-[20%] whitespace-nowrap rounded-[6px] bg-[#113E33] px-[12px] py-[8px] text-[11.5px] leading-[1.65] text-white tabular-nums"
              style={activeXPct > 50 ? { right: 8 } : { left: 8 }}
            >
              <b className="font-semibold">
                {formatAgo(activeSample.x, latestTs)} · {timeFmt.format(activeSample.x)}
              </b>
              <br />
              {activeSample.seated} occupied
              <br />
              {activeSample.online} stations online
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
