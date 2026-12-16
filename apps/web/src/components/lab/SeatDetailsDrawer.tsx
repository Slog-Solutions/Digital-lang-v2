import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { getActivity, hasActivity } from '@lab/shared/activities';
import type { ActivityType, StationStatusRow } from '@lab/shared';
import {
  classifyStudentSeat,
  formatSeatDisplay,
  SEAT_MAP_STATES,
  TEACHER_SEAT_NO,
  type SeatMapVisualState,
  type TeacherAvailability,
} from '@/features/lab/seat-states';
import { DrawerDataLine, LabDrawer } from './LabDrawer';
import { SeatSwatch } from './SeatStatusLegend';

const STATE_LABEL = Object.fromEntries(SEAT_MAP_STATES.map((s) => [s.key, s.label])) as Record<SeatMapVisualState, string>;

const TEACHER_STATUS_LABEL: Record<TeacherAvailability['status'], string> = {
  online: 'Online',
  offline: 'Offline',
  locked: 'Locked',
  error: 'Connection error',
  joining: 'Joining',
  unregistered: 'Unregistered',
  unknown: 'Unknown',
};

export interface SeatDetailsDrawerProps {
  seatNo: number | null;
  bySeat: ReadonlyMap<number, StationStatusRow>;
  teacher: TeacherAvailability;
  connectionLost: boolean;
  activeClassTitle: string | null;
  isAdmin: boolean;
  unassignedDevices: StationStatusRow[];
  onAssignDeviceToSeat: (stationId: string, seatNo: number) => Promise<void>;
  onOpenConnectionDetails: () => void;
  onClose: () => void;
}

export function SeatDetailsDrawer({
  seatNo,
  bySeat,
  teacher,
  connectionLost,
  activeClassTitle,
  isAdmin,
  unassignedDevices,
  onAssignDeviceToSeat,
  onOpenConnectionDetails,
  onClose,
}: SeatDetailsDrawerProps) {
  const [assignMode, setAssignMode] = useState(false);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [assignBusy, setAssignBusy] = useState(false);
  const [assignError, setAssignError] = useState<string | null>(null);

  const open = seatNo !== null;
  const isTeacher = seatNo === TEACHER_SEAT_NO;
  const station = seatNo !== null ? bySeat.get(seatNo) : undefined;
  const displayNum = seatNo !== null ? formatSeatDisplay(seatNo) : '';

  const visualState: SeatMapVisualState = isTeacher
    ? connectionLost
      ? 'unknown'
      : teacher.status === 'unregistered'
        ? 'vacant'
        : teacher.status === 'offline'
          ? 'offline'
          : teacher.status === 'locked'
            ? 'locked'
            : teacher.status === 'error'
              ? 'error'
              : teacher.status === 'joining'
                ? 'joining'
                : 'ready'
    : classifyStudentSeat(station, connectionLost);

  const assignableDevices = unassignedDevices.filter((d) => d.lifecycle !== 'OFFLINE');
  const canAssignFromSeat = !connectionLost && !isTeacher && !station && isAdmin && assignableDevices.length > 0;

  function resetAndClose(): void {
    setAssignMode(false);
    setAssignError(null);
    setSelectedDeviceId('');
    onClose();
  }

  function enterAssignMode(): void {
    setAssignError(null);
    setSelectedDeviceId(assignableDevices[0]?.stationId ?? '');
    setAssignMode(true);
  }

  async function handleConfirmAssign(): Promise<void> {
    if (seatNo === null || !selectedDeviceId) return;
    setAssignBusy(true);
    setAssignError(null);
    try {
      await onAssignDeviceToSeat(selectedDeviceId, seatNo);
      setAssignMode(false);
    } catch (err) {
      setAssignError(err instanceof Error ? err.message : 'Could not assign device');
    } finally {
      setAssignBusy(false);
    }
  }

  if (assignMode && seatNo !== null) {
    return (
      <LabDrawer
        open={open}
        onOpenChange={(next) => !next && resetAndClose()}
        title="Assign a device"
        onBack={() => {
          setAssignMode(false);
          setAssignError(null);
        }}
      >
        <p className="mb-[22px] text-[13px] leading-[1.7] text-[#5B6964]">
          Assign a connected workstation to this unregistered student seat.
        </p>

        <DrawerDataLine label="Student seat" value={`Seat ${displayNum}`} />

        <label className="my-[18px] flex flex-col gap-[7px] text-[12px] font-[550] text-[#182922]">
          <span>Device</span>
          <select
            value={selectedDeviceId}
            disabled={assignBusy || assignableDevices.length === 0}
            onChange={(e) => setSelectedDeviceId(e.target.value)}
            className="w-full rounded-[7px] border border-[#D9E2DC] bg-[#F8FAF8] px-[12px] py-[10px] text-[14px] text-[#182922]"
          >
            {assignableDevices.map((d) => (
              <option key={d.stationId} value={d.stationId}>
                {d.hostname}
                {d.ip ? ` (${d.ip})` : ''}
              </option>
            ))}
          </select>
        </label>

        {assignError && (
          <p role="alert" className="mb-3 rounded-[7px] border border-[#F5C2BA] bg-[#FCECE9] px-3 py-2 text-[12.5px] text-[#8F2617]">
            {assignError}
          </p>
        )}

        <div className="mt-[25px] flex flex-wrap items-center gap-[12px]">
          <button
            type="button"
            disabled={assignBusy || !selectedDeviceId}
            onClick={() => void handleConfirmAssign()}
            className="inline-flex min-h-[40px] items-center justify-center gap-[10px] rounded-[8px] bg-[#0B473B] px-[16px] py-[9px] text-[13px] font-[560] text-white transition-colors duration-150 hover:bg-[#0D5D4C] disabled:opacity-55"
          >
            {assignBusy ? 'Assigning…' : 'Assign device'}
          </button>
          <button
            type="button"
            disabled={assignBusy}
            onClick={() => setAssignMode(false)}
            className="inline-flex min-h-[40px] items-center justify-center rounded-[8px] border border-[#D5DFD8] bg-white px-[16px] py-[9px] text-[13px] font-[560] text-[#182922] transition-colors duration-150 hover:bg-[#F4F7F5]"
          >
            Cancel
          </button>
        </div>
      </LabDrawer>
    );
  }

  const title = isTeacher ? 'Teacher station' : seatNo !== null ? `Seat ${displayNum}` : '';
  const statusText = isTeacher ? TEACHER_STATUS_LABEL[teacher.status] : STATE_LABEL[visualState];
  const workstation = connectionLost ? 'Unavailable' : station ? station.hostname : 'No device';
  const studentName = connectionLost
    ? 'Unknown'
    : station?.currentUser
      ? station.currentUser.fullName
      : 'No one signed in';
  const className = station?.liveClass?.title ?? (station?.currentUser ? activeClassTitle : null);
  const connectionText = connectionLost
    ? 'Unknown'
    : !station
      ? 'Not registered'
      : station.lifecycle === 'OFFLINE'
        ? 'Offline'
        : station.ip
          ? `Online · ${station.ip}`
          : 'Online';

  return (
    <LabDrawer open={open} onOpenChange={(next) => !next && resetAndClose()} title={title}>
      {isTeacher && (
        <p className="mb-[22px] text-[13px] leading-[1.7] text-[#5B6964]">
          The teacher host counts toward the 41 mapped stations and stays separate from the 40 student seats.
        </p>
      )}

      <div>
        {isTeacher && <DrawerDataLine label="Station" value="T · Host" />}
        <DrawerDataLine
          label={isTeacher ? 'Status' : 'Seat status'}
          value={
            <>
              <SeatSwatch state={visualState} />
              <span>{statusText}</span>
            </>
          }
        />
        <DrawerDataLine label="Workstation" value={<span className="font-mono">{workstation}</span>} />
        <DrawerDataLine label="Connection status" value={connectionText} />

        {!isTeacher && <DrawerDataLine label="Student" value={studentName} />}

        {!isTeacher && !connectionLost && station?.currentUser && (
          <>
            <DrawerDataLine
              label="Service number"
              value={<span className="font-mono tabular-nums">{station.currentUser.serviceNumber}</span>}
            />
            {className && <DrawerDataLine label="Current class" value={className} />}
          </>
        )}

        {!connectionLost && station?.lock && (
          <DrawerDataLine
            label="Lock state"
            value={station.lock.screen ? 'Screen locked' : 'Keyboard & mouse locked'}
          />
        )}

        {!connectionLost && station?.activityType && hasActivity(station.activityType as ActivityType) && (
          <DrawerDataLine label="Activity" value={getActivity(station.activityType as ActivityType).label} />
        )}
      </div>

      <div className="mt-[25px] flex flex-wrap items-center gap-[12px]">
        {connectionLost ? (
          <button
            type="button"
            onClick={() => {
              resetAndClose();
              onOpenConnectionDetails();
            }}
            className="inline-flex min-h-[40px] items-center justify-center gap-[10px] rounded-[8px] bg-[#0B473B] px-[16px] py-[9px] text-[13px] font-[560] text-white transition-colors duration-150 hover:bg-[#0D5D4C]"
          >
            Connection details
          </button>
        ) : canAssignFromSeat ? (
          <button
            type="button"
            onClick={enterAssignMode}
            className="inline-flex min-h-[40px] items-center justify-center gap-[10px] rounded-[8px] bg-[#0B473B] px-[16px] py-[9px] text-[13px] font-[560] text-white transition-colors duration-150 hover:bg-[#0D5D4C]"
          >
            Assign a device
          </button>
        ) : (
          <Link
            to="/class-control"
            onClick={resetAndClose}
            className="inline-flex min-h-[40px] items-center justify-center gap-[10px] rounded-[8px] bg-[#0B473B] px-[16px] py-[9px] text-[13px] font-[560] text-white transition-colors duration-150 hover:bg-[#0D5D4C]"
          >
            <span>Open class control</span>
            <ArrowRight className="h-[17px] w-[17px] stroke-[2]" aria-hidden />
          </Link>
        )}

        <button
          type="button"
          onClick={resetAndClose}
          className="inline-flex min-h-[40px] items-center justify-center rounded-[8px] border border-[#D5DFD8] bg-white px-[16px] py-[9px] text-[13px] font-[560] text-[#182922] transition-colors duration-150 hover:bg-[#F4F7F5]"
        >
          Close
        </button>
      </div>
    </LabDrawer>
  );
}
