import { Check, Keyboard, Lock, Tv } from 'lucide-react';
import { seatLabel, type StationStatusRow } from '@lab/shared';
import { cn } from '@/lib/utils';
import { SEAT_STATES, type Lifecycle } from '../seat-states';
import { TOTAL_SEATS } from '../use-lab-status';

function seatClasses(lifecycle: Lifecycle | undefined, isTeacher: boolean, isSelected: boolean): string {
  const base =
    'group relative flex min-h-[50px] min-w-0 select-none flex-col justify-between rounded-control border px-2 py-1.5 text-left transition-colors focus-visible:outline-none disabled:cursor-not-allowed';

  if (isSelected) {
    return cn(base, 'border-2 border-brand bg-brand-soft text-foreground');
  }

  const colors: Record<Lifecycle, string> = {
    UNCLAIMED: 'border-dashed border-hairline bg-[#F8F8F6] text-muted-foreground',
    OFFLINE: 'border-dashed border-[#D2D6D2] bg-[#F6F7F5] text-muted-foreground hover:border-brand/50',
    READY: 'border-input bg-card text-foreground hover:border-brand',
    ACTIVE: 'border-input bg-card text-foreground hover:border-brand',
    JOINING: 'border-[#FDE68A] bg-[#FFFDF4] text-foreground hover:border-brand',
    LOCKED: 'border-[#9EBFAF] bg-[#F2F7F4] text-foreground hover:border-brand',
    ERROR: 'border-[#E3ABA2] bg-[#FDF4F2] text-[#8F2617] hover:border-[#B3402E]',
  };

  if (isTeacher && !isSelected) {
    return cn(base, 'border-[1.5px] border-dashed border-brand bg-[#F4F9F6] text-foreground hover:bg-brand-soft/60');
  }

  return cn(base, lifecycle ? colors[lifecycle] : colors.UNCLAIMED);
}

function dotClass(lifecycle: Lifecycle | undefined): string {
  switch (lifecycle) {
    case 'ACTIVE':
      return 'bg-status-online';
    case 'READY':
      return 'bg-status-info';
    case 'JOINING':
      return 'bg-status-pending';
    case 'LOCKED':
      return 'bg-brand';
    case 'ERROR':
      return 'bg-status-offline';
    case 'OFFLINE':
      return 'bg-[#8B9093]';
    default:
      return 'bg-[#D0D4D0]';
  }
}

function tooltip(station: StationStatusRow | undefined, isAdmin: boolean): string {
  if (!station) return 'No station registered for this seat';
  return (
    `${station.hostname}${station.ip ? ` (${station.ip})` : ''} · ${station.appVersion ?? 'unknown version'}` +
    (station.currentUser ? ` · ${station.currentUser.fullName} (${station.currentUser.serviceNumber})` : ' · no student seated') +
    (isAdmin && station.liveClass ? ` · ${station.liveClass.title} (${station.liveClass.teacherName})` : '')
  );
}

export function SeatLegend() {
  return (
    <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[11px] text-muted-foreground">
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-[2px] border-[1.5px] border-dashed border-brand" aria-hidden />
        Teacher (T)
      </span>
      {SEAT_STATES.filter((s) => s.key !== 'NONE').map((s) => (
        <span key={s.key} className="inline-flex items-center gap-1.5">
          <span className={cn('h-2 w-2 rounded-full', s.dot)} aria-hidden />
          {s.label}
        </span>
      ))}
      <span className="inline-flex items-center gap-1">
        <Lock className="h-3 w-3" aria-hidden /> Screen lock
      </span>
      <span className="inline-flex items-center gap-1">
        <Keyboard className="h-3 w-3" aria-hidden /> Input lock
      </span>
      <span className="inline-flex items-center gap-1">
        <Tv className="h-3 w-3" aria-hidden /> Sharing
      </span>
    </div>
  );
}

/**
 * 41 numbered classroom seats (T = internal seat 1, 1–40 = internal seats 2–41).
 * Unassigned workstations live separately in UnclaimedStationsPanel so they
 * never spill extra trailing tiles into the floor grid.
 */
export function SeatGrid({
  bySeat,
  selected,
  isAdmin,
  onSeatClick,
}: {
  bySeat: ReadonlyMap<number, StationStatusRow>;
  selected: Set<string>;
  isAdmin: boolean;
  onSeatClick: (stationId: string, seatNo: number | null, shift: boolean) => void;
}) {
  return (
    <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 lg:grid-cols-8" role="group" aria-label="Classroom seat grid">
      {Array.from({ length: TOTAL_SEATS }, (_, i) => i + 1).map((seatNo) => {
        const station = bySeat.get(seatNo);
        const isTeacher = seatNo === 1;
        const isSelected = !!station && selected.has(station.stationId);
        const label = seatLabel(seatNo);
        const subText = !station
          ? 'Unassigned'
          : station.currentUser
            ? station.currentUser.fullName
            : station.lifecycle === 'OFFLINE'
              ? 'Offline'
              : station.hostname;

        return (
          <button
            key={seatNo}
            type="button"
            disabled={!station}
            aria-pressed={isSelected}
            aria-label={`Seat ${label}${isTeacher ? ' (Teacher host)' : ''}${station?.currentUser ? `, ${station.currentUser.fullName}` : ''}`}
            onClick={(e) => station && onSeatClick(station.stationId, seatNo, e.shiftKey)}
            className={seatClasses(station?.lifecycle, isTeacher, isSelected)}
            title={tooltip(station, isAdmin)}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="inline-flex items-center gap-1">
                <span className={cn('h-2 w-2 shrink-0 rounded-full', dotClass(station?.lifecycle))} aria-hidden />
                <span className={cn('text-xs font-bold leading-none tabular-nums', !station && 'text-muted-foreground')}>
                  {label}
                </span>
                {isTeacher && (
                  <span className="rounded-[3px] bg-brand px-1 py-px text-[9px] font-bold uppercase tracking-[0.04em] text-brand-ink">
                    Host
                  </span>
                )}
              </span>
              {station && (
                <span className="inline-flex shrink-0 items-center gap-0.5 text-brand">
                  {station.lock &&
                    (station.lock.screen ? (
                      <Lock className="h-2.5 w-2.5" aria-label="Screen locked" />
                    ) : (
                      <Keyboard className="h-2.5 w-2.5" aria-label="Input locked" />
                    ))}
                  {station.screenSharing && <Tv className="h-2.5 w-2.5" aria-label="Sharing to class" />}
                  {isSelected && <Check className="h-2.5 w-2.5" aria-hidden />}
                </span>
              )}
            </div>
            <span className="mt-1 block w-full truncate text-[10px] leading-tight text-muted-foreground">{subText}</span>
          </button>
        );
      })}
    </div>
  );
}
