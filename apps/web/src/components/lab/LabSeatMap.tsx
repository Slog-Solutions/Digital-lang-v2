import { useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronRight,
  CircleDot,
  LayoutGrid,
  List,
  Lock,
  MonitorCheck,
  MonitorOff,
} from 'lucide-react';
import type { StationStatusRow } from '@lab/shared';
import { cn } from '@/lib/utils';
import {
  classifyStudentSeat,
  SEAT_MAP_STATES,
  STUDENT_SEATS,
  studentDisplayToSeatNo,
  TEACHER_SEAT_NO,
  type SeatMapVisualState,
  type TeacherAvailability,
} from '@/features/lab/seat-states';
import { SeatStatusLegend, SeatSwatch } from './SeatStatusLegend';

const STATE_LABEL = Object.fromEntries(SEAT_MAP_STATES.map((s) => [s.key, s.label])) as Record<SeatMapVisualState, string>;

function seatTileClasses(state: SeatMapVisualState): string {
  switch (state) {
    case 'occupied':
      return 'border border-[#116B56] bg-[#15745D] text-white';
    case 'ready':
      return 'border border-[#C5E4D6] bg-[#E0F1E8] text-[#145C47]';
    case 'locked':
      return 'border border-[#9EBFAF] bg-[#E8F2EC] text-[#145C47]';
    case 'joining':
      return 'border border-[#E6C97A] bg-[#FFF8E6] text-[#805118]';
    case 'error':
      return 'border border-[#E3ABA2] bg-[#FCECE9] text-[#8F2617]';
    case 'offline':
      return 'lab-seat-offline-bg border border-[#DCE1DE] text-[#56645C]';
    case 'vacant':
      return 'border border-dashed border-[#AFBBB5] bg-white text-[#727F79]';
    case 'unknown':
    default:
      return 'border border-[#DCE3DF] bg-[#EDF1EF] text-[#52665C]';
  }
}

function seatSecondaryLabel(station: StationStatusRow | undefined, visual: SeatMapVisualState): string {
  if (visual === 'unknown') return 'Unavailable';
  if (!station) return 'No device';
  if (station.currentUser) return station.currentUser.fullName;
  return station.hostname;
}

function seatAriaLabel(displayNum: string, visual: SeatMapVisualState, station: StationStatusRow | undefined): string {
  const statusName = STATE_LABEL[visual];
  if (visual === 'unknown') return `Seat ${displayNum} · ${statusName}`;
  if (!station) return `Seat ${displayNum} · ${statusName}`;
  if (station.currentUser) return `Seat ${displayNum} · ${statusName} · ${station.currentUser.fullName}`;
  return `Seat ${displayNum} · ${statusName} · ${station.hostname}`;
}

export interface LabSeatMapProps {
  bySeat: ReadonlyMap<number, StationStatusRow>;
  teacher: TeacherAvailability;
  connectionLost: boolean;
  studentStateCounts: Record<SeatMapVisualState, number>;
  onSelectSeat: (seatNo: number) => void;
}

export function LabSeatMap({
  bySeat,
  teacher,
  connectionLost,
  studentStateCounts,
  onSelectSeat,
}: LabSeatMapProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterState, setFilterState] = useState<SeatMapVisualState | null>(null);
  const [focusedDisplaySeat, setFocusedDisplaySeat] = useState<number>(1);
  const keyRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function toggleFilter(state: SeatMapVisualState): void {
    setFilterState((prev) => (prev === state ? null : state));
  }

  function handleGridKeyDown(e: React.KeyboardEvent<HTMLButtonElement>, displaySeat: number): void {
    if (e.key === 'Escape' && filterState) {
      e.preventDefault();
      setFilterState(null);
      return;
    }

    const columns =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 575px)').matches
        ? 5
        : 10;

    let next: number | null = null;
    switch (e.key) {
      case 'ArrowRight':
        next = displaySeat + 1;
        break;
      case 'ArrowLeft':
        next = displaySeat - 1;
        break;
      case 'ArrowDown':
        next = displaySeat + columns;
        break;
      case 'ArrowUp':
        next = displaySeat - columns;
        break;
      case 'Home':
        next = 1;
        break;
      case 'End':
        next = STUDENT_SEATS;
        break;
      default:
        return;
    }

    e.preventDefault();
    if (next >= 1 && next <= STUDENT_SEATS) {
      setFocusedDisplaySeat(next);
      keyRefs.current[next - 1]?.focus();
    }
  }

  const studentSeats = Array.from({ length: STUDENT_SEATS }, (_, i) => {
    const displaySeat = i + 1;
    const seatNo = studentDisplayToSeatNo(displaySeat);
    const station = bySeat.get(seatNo);
    const visual = classifyStudentSeat(station, connectionLost);
    return {
      displaySeat,
      displayNum: String(displaySeat).padStart(2, '0'),
      seatNo,
      station,
      visual,
    };
  });

  const filteredList = filterState ? studentSeats.filter((s) => s.visual === filterState) : studentSeats;

  const teacherIcon =
    teacher.status === 'locked' ? (
      <Lock className="h-4 w-4 shrink-0 stroke-[1.75] text-[#14745B]" aria-hidden />
    ) : teacher.online ? (
      <MonitorCheck className="h-4 w-4 shrink-0 stroke-[1.75] text-[#14745B]" aria-hidden />
    ) : (
      <MonitorOff
        className={cn(
          'h-4 w-4 shrink-0 stroke-[1.75]',
          teacher.status === 'error' ? 'text-[#8F2617]' : 'text-[#5B6964]',
        )}
        aria-hidden
      />
    );

  return (
    <section className="lab-split-pane lab-floor-pane" aria-labelledby="seat-map-title">
      <div className="flex min-h-[32px] items-center justify-between gap-[8px]">
        <div className="flex min-w-0 items-center gap-[14px] max-[650px]:gap-[4px]">
          <h2
            id="seat-map-title"
            className="text-[clamp(16px,1.24vw,20px)] font-[645] leading-[1.25] tracking-[-0.03em] text-[#182922] max-[650px]:text-[15px] max-[379px]:text-[14px]"
          >
            {viewMode === 'grid' ? 'Seat map' : 'Seat list'}
          </h2>

          <button
            type="button"
            id="teacher-station-btn"
            title="Inspect teacher station"
            onClick={() => onSelectSeat(TEACHER_SEAT_NO)}
            className="inline-flex items-center gap-[6px] rounded-[5px] px-[7px] py-[6px] text-[12px] min-[1470px]:text-[13.6px] min-[1750px]:text-[14.5px] min-[1001px]:max-[1200px]:text-[11px] font-[470] text-[#56665F] transition-colors duration-150 hover:bg-[#E7EEEA] hover:text-[#0B473B] max-[650px]:gap-[4px] max-[650px]:px-[4px] max-[650px]:text-[11px]"
          >
            {teacherIcon}
            <span className="truncate">{teacher.label}</span>
          </button>
        </div>

        <div
          id="switchView"
          role="group"
          aria-label="Seat view"
          className="flex gap-[2px] rounded-[7px] bg-[#F0F3F0] p-[3px]"
        >
          <button
            type="button"
            aria-label="Show grid view"
            title="Show grid view"
            aria-pressed={viewMode === 'grid'}
            onClick={() => setViewMode('grid')}
            className={cn(
              'inline-flex h-[25px] w-[31px] min-[1750px]:h-[29px] min-[1750px]:w-[35px] max-[575px]:w-[28px] items-center justify-center rounded-[5px] transition-colors duration-150',
              viewMode === 'grid'
                ? 'bg-white text-[#124C3C] shadow-[0_1px_3px_rgba(32,53,46,0.13)]'
                : 'text-[#64716C] hover:text-[#182922]',
            )}
          >
            <LayoutGrid className="h-4 w-4 stroke-[1.75]" aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Show list view"
            title="Show list view"
            aria-pressed={viewMode === 'list'}
            onClick={() => setViewMode('list')}
            className={cn(
              'inline-flex h-[25px] w-[31px] min-[1750px]:h-[29px] min-[1750px]:w-[35px] max-[575px]:w-[28px] items-center justify-center rounded-[5px] transition-colors duration-150',
              viewMode === 'list'
                ? 'bg-white text-[#124C3C] shadow-[0_1px_3px_rgba(32,53,46,0.13)]'
                : 'text-[#64716C] hover:text-[#182922]',
            )}
          >
            <List className="h-4 w-4 stroke-[1.75]" aria-hidden />
          </button>
        </div>
      </div>

      <div className="my-[clamp(15px,2.25vh,28px)] mb-[clamp(13px,1.97vh,24px)] flex flex-1 flex-col max-[790px]:mb-[1.85vh] max-[790px]:mt-[2.15vh] max-[1000px]:my-[20px] max-[650px]:mb-[10px] max-[650px]:mt-[14px]">
        {viewMode === 'grid' ? (
          <div className="lab-seat-grid" role="grid" aria-label="Student seat map (40 positions)">
            {studentSeats.map(({ displaySeat, displayNum, seatNo, station, visual }, index) => {
              const dimmed = filterState !== null && visual !== filterState;
              const label = seatAriaLabel(displayNum, visual, station);
              return (
                <button
                  key={seatNo}
                  ref={(el) => {
                    keyRefs.current[index] = el;
                  }}
                  type="button"
                  tabIndex={focusedDisplaySeat === displaySeat ? 0 : -1}
                  title={label}
                  aria-label={label}
                  onKeyDown={(e) => handleGridKeyDown(e, displaySeat)}
                  onClick={() => {
                    setFocusedDisplaySeat(displaySeat);
                    onSelectSeat(seatNo);
                  }}
                  className={cn(
                    'lab-seat-key inline-flex items-center justify-center max-[650px]:rounded-[6px]',
                    seatTileClasses(visual),
                    dimmed && 'opacity-[0.23] hover:opacity-100 focus-visible:opacity-100',
                  )}
                >
                  <span>{displayNum}</span>
                  {visual === 'locked' && (
                    <Lock className="absolute right-1 top-1 h-[10px] w-[10px] stroke-[2.2]" aria-hidden />
                  )}
                  {visual === 'joining' && (
                    <CircleDot className="absolute right-1 top-1 h-[10px] w-[10px] stroke-[2.2]" aria-hidden />
                  )}
                  {visual === 'error' && (
                    <AlertTriangle className="absolute right-1 top-1 h-[10px] w-[10px] stroke-[2.2]" aria-hidden />
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="lab-seat-list-box" role="list" aria-label="Student seat list">
            {filteredList.length === 0 ? (
              <div className="flex h-full items-center justify-center text-[13px] text-[#5B6964]">
                No seats match the selected status filter.
              </div>
            ) : (
              filteredList.map(({ displayNum, seatNo, station, visual }) => (
                <button
                  key={seatNo}
                  type="button"
                  role="listitem"
                  onClick={() => onSelectSeat(seatNo)}
                  className="grid w-full grid-cols-[1fr_1.55fr_1.7fr_auto] items-center gap-[8px] border-b border-[#EBEEEB] px-[5px] py-[9px] text-left text-[12px] transition-colors duration-150 hover:bg-[#F6F8F6]"
                >
                  <b className="font-semibold text-[#182922] tabular-nums">Seat {displayNum}</b>
                  <span className="flex items-center gap-[8px] text-[#182922]">
                    <SeatSwatch state={visual} />
                    <span>{STATE_LABEL[visual]}</span>
                  </span>
                  <span className="truncate text-[#5B6964]">{seatSecondaryLabel(station, visual)}</span>
                  <ChevronRight className="h-4 w-4 shrink-0 stroke-[1.75] text-[#5B6964]" aria-hidden />
                </button>
              ))
            )}
          </div>
        )}
      </div>

      <SeatStatusLegend counts={studentStateCounts} activeFilter={filterState} onToggleFilter={toggleFilter} />
    </section>
  );
}
