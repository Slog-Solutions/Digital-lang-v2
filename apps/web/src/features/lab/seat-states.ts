import type { StationStatusRow } from '@lab/shared';

export type Lifecycle = StationStatusRow['lifecycle'];

export const TOTAL_SEATS = 41; // 1 teacher host (internal seat 1) + 40 student seats (internal seats 2–41)
export const TEACHER_SEAT_NO = 1;
export const FIRST_STUDENT_SEAT_NO = 2;
export const LAST_STUDENT_SEAT_NO = TOTAL_SEATS;
export const STUDENT_SEATS = TOTAL_SEATS - 1;

export type SeatMapVisualState =
  | 'occupied'
  | 'ready'
  | 'offline'
  | 'vacant'
  | 'locked'
  | 'joining'
  | 'error'
  | 'unknown';

export type TeacherAvailabilityStatus =
  | 'online'
  | 'offline'
  | 'locked'
  | 'error'
  | 'joining'
  | 'unregistered'
  | 'unknown';

export interface TeacherAvailability {
  status: TeacherAvailabilityStatus;
  online: boolean;
  label: string;
  station: StationStatusRow | undefined;
}

export interface SeatMapStateMeta {
  key: SeatMapVisualState;
  label: string;
  alwaysShowInLegend?: boolean;
}

export const SEAT_MAP_STATES: readonly SeatMapStateMeta[] = [
  { key: 'occupied', label: 'Occupied' },
  { key: 'ready', label: 'Ready' },
  { key: 'locked', label: 'Locked' },
  { key: 'joining', label: 'Joining' },
  { key: 'error', label: 'Error' },
  { key: 'offline', label: 'Offline' },
  { key: 'vacant', label: 'Unregistered' },
  { key: 'unknown', label: 'Unknown' },
] as const;

/** Legacy ClassControl / SeatInspector lifecycle metadata preserved for shared consumers. */
export const SEAT_STATES: Array<{ key: Lifecycle | 'NONE'; label: string; dot: string; color: string }> = [
  { key: 'ACTIVE', label: 'Active student', dot: 'bg-status-online', color: 'var(--color-status-online)' },
  { key: 'READY', label: 'Ready', dot: 'bg-status-info', color: 'var(--color-status-info)' },
  { key: 'JOINING', label: 'Joining', dot: 'bg-status-pending', color: 'var(--color-status-pending)' },
  { key: 'LOCKED', label: 'Locked', dot: 'bg-brand', color: 'var(--color-brand)' },
  { key: 'ERROR', label: 'Error', dot: 'bg-status-offline', color: 'var(--color-status-offline)' },
  { key: 'OFFLINE', label: 'Offline', dot: 'bg-[#8B9093]', color: '#8B9093' },
  { key: 'NONE', label: 'Not registered', dot: 'bg-[#D0D4D0]', color: '#E2E5E2' },
];

export function stateOf(lifecycle: Lifecycle | undefined) {
  return SEAT_STATES.find((s) => s.key === lifecycle) ?? SEAT_STATES[SEAT_STATES.length - 1]!;
}

/** Student display seat 01–40 -> internal DB seatNo 2–41. */
export function studentDisplayToSeatNo(displaySeat: number): number {
  return displaySeat + 1;
}

/** Internal DB seatNo 1..41 -> display string ('T' or '01'..'40'). */
export function formatSeatDisplay(seatNo: number | null): string {
  if (seatNo === null) return '?';
  if (seatNo === TEACHER_SEAT_NO) return 'T';
  return String(seatNo - 1).padStart(2, '0');
}

export function isRegisteredSeatNo(seatNo: number | null | undefined): seatNo is number {
  return typeof seatNo === 'number' && Number.isInteger(seatNo) && seatNo >= TEACHER_SEAT_NO && seatNo <= TOTAL_SEATS;
}

export function isStudentSeatNo(seatNo: number | null | undefined): seatNo is number {
  return typeof seatNo === 'number' && Number.isInteger(seatNo) && seatNo >= FIRST_STUDENT_SEAT_NO && seatNo <= LAST_STUDENT_SEAT_NO;
}

export function isStationOnline(station: Pick<StationStatusRow, 'lifecycle'>): boolean {
  return station.lifecycle !== 'OFFLINE';
}

export function isStudentSeatOccupied(station: Pick<StationStatusRow, 'seatNo' | 'lifecycle' | 'currentUser'>): boolean {
  return isStudentSeatNo(station.seatNo) && isStationOnline(station) && (Boolean(station.currentUser) || station.lifecycle === 'ACTIVE');
}

/** Classify a student seat (01–40, internal seatNo 2–41) for the Lab Control seat map. */
export function classifyStudentSeat(
  station: StationStatusRow | undefined,
  connectionLost: boolean,
): SeatMapVisualState {
  if (connectionLost) return 'unknown';
  if (!station) return 'vacant';
  if (station.lifecycle === 'OFFLINE') return 'offline';
  if (station.lifecycle === 'ERROR') return 'error';
  if (Boolean(station.lock) || station.lifecycle === 'LOCKED') return 'locked';
  if (station.lifecycle === 'JOINING') return 'joining';
  if (Boolean(station.currentUser) || station.lifecycle === 'ACTIVE') return 'occupied';
  return 'ready';
}

export function deriveTeacherAvailability(
  teacherStation: StationStatusRow | undefined,
  connectionLost: boolean,
): TeacherAvailability {
  if (connectionLost) {
    return { status: 'unknown', online: false, label: 'Teacher unknown', station: teacherStation };
  }
  if (!teacherStation) {
    return { status: 'unregistered', online: false, label: 'Teacher unregistered', station: undefined };
  }
  if (teacherStation.lifecycle === 'OFFLINE') {
    return { status: 'offline', online: false, label: 'Teacher offline', station: teacherStation };
  }
  if (teacherStation.lifecycle === 'ERROR') {
    return { status: 'error', online: false, label: 'Teacher error', station: teacherStation };
  }
  if (Boolean(teacherStation.lock) || teacherStation.lifecycle === 'LOCKED') {
    return { status: 'locked', online: true, label: 'Teacher locked', station: teacherStation };
  }
  if (teacherStation.lifecycle === 'JOINING') {
    return { status: 'joining', online: true, label: 'Teacher joining', station: teacherStation };
  }
  return { status: 'online', online: true, label: 'Teacher online', station: teacherStation };
}

export interface LabStats {
  bySeat: Map<number, StationStatusRow>;
  unclaimed: StationStatusRow[];
  connectedUnassigned: StationStatusRow[];
  disconnectedUnassigned: StationStatusRow[];
  freeSeats: number[];
  freeStudentSeats: number[];
  teacher: TeacherAvailability;
  /** Registered stations online across the 41 mapped positions (teacher + student seats). Never includes unassigned devices. */
  onlineCount: number;
  /** Student seats occupied across the 40 student positions (internal seats 2–41). Never exceeds 40. */
  seatedCount: number;
  /** Total connected devices (registered online stations + connected unassigned devices). */
  totalConnectedDevices: number;
  /** Registered stations currently offline across the 41 mapped positions. */
  registeredOfflineCount: number;
  /** Unregistered seat positions across the 40 student seats (and 41 total lab positions). */
  unregisteredStudentCount: number;
  unregisteredPositionCount: number;
  /** Connected unassigned devices (seatNo === null and online). */
  connectedUnassignedCount: number;
  /** Disconnected unassigned devices (seatNo === null and OFFLINE). */
  disconnectedUnassignedCount: number;
  /** Locked registered stations (online with active lock or LOCKED lifecycle). */
  lockedCount: number;
  screenLockedCount: number;
  sharingCount: number;
  /** Registered stations currently in ERROR lifecycle. */
  errorCount: number;
  /** Per-visual-state counts across the 40 student seats (sum always equals 40). */
  studentStateCounts: Record<SeatMapVisualState, number>;
}

/**
 * Single source of truth for all station, seat, and device measurements.
 * Unassigned devices (`seatNo === null`) are strictly separated from the
 * 41 mapped lab stations (`seatNo` 1–41) and 40 student seats (`seatNo` 2–41).
 */
export function computeLabStats(
  stations: readonly StationStatusRow[],
  options: { connectionLost?: boolean } = {},
): LabStats {
  const connectionLost = options.connectionLost ?? false;
  const dedupedById = new Map<string, StationStatusRow>();
  for (const row of stations) {
    dedupedById.set(row.stationId, row);
  }
  const uniqueStations = Array.from(dedupedById.values());

  const bySeat = new Map<number, StationStatusRow>();
  const unclaimed: StationStatusRow[] = [];

  for (const row of uniqueStations) {
    if (isRegisteredSeatNo(row.seatNo)) {
      const existing = bySeat.get(row.seatNo);
      // Prefer online station if duplicate seatNo ever appeared transiently
      if (!existing || (!isStationOnline(existing) && isStationOnline(row))) {
        bySeat.set(row.seatNo, row);
      }
    } else if (row.seatNo === null) {
      unclaimed.push(row);
    }
  }

  const registeredStations = Array.from(bySeat.values());
  const registeredOnline = registeredStations.filter(isStationOnline);
  const registeredOffline = registeredStations.filter((r) => !isStationOnline(r));

  const connectedUnassigned = unclaimed.filter(isStationOnline);
  const disconnectedUnassigned = unclaimed.filter((r) => !isStationOnline(r));

  const studentSeated = registeredStations.filter(isStudentSeatOccupied);
  const lockedRegistered = registeredStations.filter(
    (r) => isStationOnline(r) && (Boolean(r.lock) || r.lifecycle === 'LOCKED'),
  );
  const screenLockedRegistered = registeredStations.filter((r) => isStationOnline(r) && Boolean(r.lock?.screen));
  const sharingRegistered = registeredStations.filter((r) => isStationOnline(r) && Boolean(r.screenSharing));
  const errorRegistered = registeredStations.filter((r) => r.lifecycle === 'ERROR');

  const freeSeats = Array.from({ length: TOTAL_SEATS }, (_, i) => i + 1).filter((n) => !bySeat.has(n));
  const freeStudentSeats = freeSeats.filter((n) => n >= FIRST_STUDENT_SEAT_NO);
  const teacher = deriveTeacherAvailability(bySeat.get(TEACHER_SEAT_NO), connectionLost);

  const studentStateCounts: Record<SeatMapVisualState, number> = {
    occupied: 0,
    ready: 0,
    offline: 0,
    vacant: 0,
    locked: 0,
    joining: 0,
    error: 0,
    unknown: 0,
  };

  let registeredStudentSeats = 0;
  for (let displaySeat = 1; displaySeat <= STUDENT_SEATS; displaySeat++) {
    const seatNo = studentDisplayToSeatNo(displaySeat);
    const station = bySeat.get(seatNo);
    if (station) registeredStudentSeats += 1;
    const visualState = classifyStudentSeat(station, connectionLost);
    studentStateCounts[visualState] += 1;
  }

  return {
    bySeat,
    unclaimed,
    connectedUnassigned,
    disconnectedUnassigned,
    freeSeats,
    freeStudentSeats,
    teacher,
    onlineCount: registeredOnline.length,
    seatedCount: studentSeated.length,
    totalConnectedDevices: registeredOnline.length + connectedUnassigned.length,
    registeredOfflineCount: registeredOffline.length,
    unregisteredStudentCount: STUDENT_SEATS - registeredStudentSeats,
    unregisteredPositionCount: TOTAL_SEATS - registeredStations.length,
    connectedUnassignedCount: connectedUnassigned.length,
    disconnectedUnassignedCount: disconnectedUnassigned.length,
    lockedCount: lockedRegistered.length,
    screenLockedCount: screenLockedRegistered.length,
    sharingCount: sharingRegistered.length,
    errorCount: errorRegistered.length,
    studentStateCounts,
  };
}

/** Seat counts by state over the whole 41-seat lab (registered seats only + unregistered positions). */
export function countSeatStates(stations: StationStatusRow[], totalSeats: number) {
  const bySeat = new Map<number, StationStatusRow>();
  for (const r of stations) {
    if (isRegisteredSeatNo(r.seatNo) && !bySeat.has(r.seatNo)) {
      bySeat.set(r.seatNo, r);
    }
  }
  const seated = Array.from(bySeat.values());
  return SEAT_STATES.map((s) => ({
    ...s,
    count:
      s.key === 'NONE'
        ? Math.max(0, totalSeats - seated.length)
        : s.key === 'ACTIVE'
          ? seated.filter((r) => isStationOnline(r) && (Boolean(r.currentUser) || r.lifecycle === 'ACTIVE')).length
          : seated.filter((r) => r.lifecycle === s.key && !(s.key === 'READY' && r.currentUser)).length,
  }));
}
