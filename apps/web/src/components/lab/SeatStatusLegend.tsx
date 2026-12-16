import { cn } from '@/lib/utils';
import { SEAT_MAP_STATES, type SeatMapVisualState } from '@/features/lab/seat-states';

export function SeatSwatch({ state, className }: { state: SeatMapVisualState; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-block h-[11px] w-[11px] shrink-0 rounded-[3px]',
        state === 'occupied' && 'bg-[#15745D]',
        state === 'ready' && 'border border-[#AFCFC0] bg-[#E0F1E8]',
        state === 'locked' && 'border border-[#9EBFAF] bg-[#E6EFEA]',
        state === 'joining' && 'border border-[#D9B664] bg-[#FFF8E6]',
        state === 'error' && 'border border-[#D99B92] bg-[#FCECE9]',
        state === 'offline' && 'lab-seat-offline-bg border border-[#BBC4BF]',
        state === 'vacant' && 'border border-dashed border-[#AFBBB5] bg-white',
        state === 'unknown' && 'border border-[#DCE3DF] bg-[#EDF1EF]',
        className,
      )}
    />
  );
}

export interface SeatStatusLegendProps {
  counts: Record<SeatMapVisualState, number>;
  activeFilter: SeatMapVisualState | null;
  onToggleFilter: (state: SeatMapVisualState) => void;
}

export function SeatStatusLegend({ counts, activeFilter, onToggleFilter }: SeatStatusLegendProps) {
  const visible = SEAT_MAP_STATES.filter((s) => counts[s.key] > 0);

  return (
    <div
      aria-label="Filter student seats by status"
      className="-mx-1 mt-auto flex flex-wrap items-center gap-[clamp(5px,1.06vw,24px)] max-[1200px]:min-[1001px]:gap-[3px] max-[1000px]:gap-[14px] max-[650px]:gap-x-[8px] max-[650px]:gap-y-[3px] max-[575px]:grid max-[575px]:grid-cols-2"
    >
      {visible.map((s) => {
        const pressed = activeFilter === s.key;
        return (
          <button
            key={s.key}
            type="button"
            aria-pressed={pressed}
            title={`Highlight ${s.label.toLowerCase()} seats`}
            onClick={() => onToggleFilter(s.key)}
            className={cn(
              'inline-flex items-center gap-[6px] rounded-[5px] px-[4px] py-[5px] text-[12.4px] min-[1470px]:text-[13.6px] min-[1750px]:text-[14.5px] font-[460] text-[#52605A] transition-colors duration-150',
              'max-[1200px]:min-[1001px]:gap-[4px] max-[1200px]:min-[1001px]:text-[11px] max-[650px]:text-[11.5px] max-[575px]:justify-start',
              pressed ? 'bg-[#E8F2EB] text-[#182922]' : 'hover:bg-[#E8F2EB] hover:text-[#182922]',
            )}
          >
            <SeatSwatch state={s.key} />
            <span>{s.label}</span>
            <b className="font-[650] text-[#2A3832] tabular-nums">{counts[s.key]}</b>
          </button>
        );
      })}
    </div>
  );
}
