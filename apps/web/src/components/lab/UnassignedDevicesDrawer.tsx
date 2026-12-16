import { useMemo, useState } from 'react';
import { ChevronRight, Monitor, MonitorOff } from 'lucide-react';
import type { StationStatusRow } from '@lab/shared';
import { formatSeatDisplay, TEACHER_SEAT_NO } from '@/features/lab/seat-states';
import { DrawerDataLine, LabDrawer } from './LabDrawer';

export interface UnassignedDevicesDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isAdmin: boolean;
  registeredOnlineCount: number;
  connectedUnassigned: StationStatusRow[];
  disconnectedUnassigned: StationStatusRow[];
  totalConnectedDevices: number;
  freeSeats: number[];
  bySeat: ReadonlyMap<number, StationStatusRow>;
  onAssignSeat: (stationId: string, seatNo: number) => Promise<void>;
}

function formatSeatOptionLabel(seatNo: number): string {
  if (seatNo === TEACHER_SEAT_NO) return 'Teacher station (T)';
  return `Seat ${formatSeatDisplay(seatNo)}`;
}

export function UnassignedDevicesDrawer({
  open,
  onOpenChange,
  isAdmin,
  registeredOnlineCount,
  connectedUnassigned,
  disconnectedUnassigned,
  totalConnectedDevices,
  freeSeats,
  bySeat,
  onAssignSeat,
}: UnassignedDevicesDrawerProps) {
  const [selectedDevice, setSelectedDevice] = useState<StationStatusRow | null>(null);
  const [selectedSeatNo, setSelectedSeatNo] = useState<number | ''>('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);

  // Present student seats (01–40, internal 2–41) first; include Teacher (T) last if unassigned
  const availableSeats = useMemo(() => {
    const studentFree = freeSeats.filter((n) => n >= 2 && !bySeat.has(n));
    const teacherFree = freeSeats.filter((n) => n === TEACHER_SEAT_NO && !bySeat.has(n));
    return [...studentFree, ...teacherFree];
  }, [freeSeats, bySeat]);

  const sortedConnected = useMemo(
    () => [...connectedUnassigned].sort((a, b) => a.hostname.localeCompare(b.hostname)),
    [connectedUnassigned],
  );
  const sortedDisconnected = useMemo(
    () => [...disconnectedUnassigned].sort((a, b) => a.hostname.localeCompare(b.hostname)),
    [disconnectedUnassigned],
  );

  function handleClose(next: boolean): void {
    if (!next) {
      setSelectedDevice(null);
      setSelectedSeatNo('');
      setFeedback(null);
    }
    onOpenChange(next);
  }

  function startAssign(device: StationStatusRow): void {
    setFeedback(null);
    setSelectedDevice(device);
    setSelectedSeatNo(availableSeats[0] ?? '');
  }

  async function handleConfirm(): Promise<void> {
    if (!selectedDevice || selectedSeatNo === '' || !isAdmin) return;
    if (bySeat.has(selectedSeatNo)) {
      setFeedback({ tone: 'error', text: `${formatSeatOptionLabel(selectedSeatNo)} is already registered.` });
      return;
    }

    setBusy(true);
    setFeedback(null);
    try {
      await onAssignSeat(selectedDevice.stationId, selectedSeatNo);
      const seatName = formatSeatOptionLabel(selectedSeatNo);
      setFeedback({ tone: 'ok', text: `${selectedDevice.hostname} assigned to ${seatName}.` });
      setSelectedDevice(null);
      setSelectedSeatNo('');
    } catch (err) {
      setFeedback({
        tone: 'error',
        text: err instanceof Error ? err.message : 'Failed to assign device to seat.',
      });
    } finally {
      setBusy(false);
    }
  }

  if (selectedDevice) {
    return (
      <LabDrawer
        open={open}
        onOpenChange={handleClose}
        title="Assign a device"
        onBack={() => {
          setSelectedDevice(null);
          setFeedback(null);
        }}
      >
        <p className="mb-[22px] text-[13px] leading-[1.7] text-[#5B6964]">
          Choose an available seat position for this workstation. Existing occupied or registered seats are protected.
        </p>

        <DrawerDataLine label="Workstation" value={<span className="font-mono">{selectedDevice.hostname}</span>} />
        {selectedDevice.ip && <DrawerDataLine label="IP address" value={<span className="font-mono">{selectedDevice.ip}</span>} />}

        <label className="my-[18px] flex flex-col gap-[7px] text-[12px] font-[550] text-[#182922]">
          <span>Available seat</span>
          <select
            value={selectedSeatNo}
            disabled={busy || availableSeats.length === 0}
            onChange={(e) => setSelectedSeatNo(e.target.value ? Number(e.target.value) : '')}
            className="w-full rounded-[7px] border border-[#D9E2DC] bg-[#F8FAF8] px-[12px] py-[10px] text-[14px] text-[#182922]"
          >
            {availableSeats.length === 0 ? (
              <option value="">No unregistered seats available</option>
            ) : (
              availableSeats.map((n) => (
                <option key={n} value={n}>
                  {formatSeatOptionLabel(n)}
                </option>
              ))
            )}
          </select>
        </label>

        {feedback && (
          <p
            role={feedback.tone === 'error' ? 'alert' : 'status'}
            className={
              feedback.tone === 'error'
                ? 'mb-3 rounded-[7px] border border-[#F5C2BA] bg-[#FCECE9] px-3 py-2 text-[12.5px] text-[#8F2617]'
                : 'mb-3 rounded-[7px] border border-[#C5E4D6] bg-[#E5F5EA] px-3 py-2 text-[12.5px] text-[#09624A]'
            }
          >
            {feedback.text}
          </p>
        )}

        <div className="mt-[25px] flex flex-wrap items-center gap-[12px]">
          <button
            type="button"
            disabled={busy || selectedSeatNo === '' || availableSeats.length === 0}
            onClick={() => void handleConfirm()}
            className="inline-flex min-h-[40px] items-center justify-center rounded-[8px] bg-[#0B473B] px-[16px] py-[9px] text-[13px] font-[560] text-white transition-colors duration-150 hover:bg-[#0D5D4C] disabled:opacity-55"
          >
            {busy ? 'Assigning…' : 'Assign device'}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => setSelectedDevice(null)}
            className="inline-flex min-h-[40px] items-center justify-center rounded-[8px] border border-[#D5DFD8] bg-white px-[16px] py-[9px] text-[13px] font-[560] text-[#182922] transition-colors duration-150 hover:bg-[#F4F7F5]"
          >
            Cancel
          </button>
        </div>
      </LabDrawer>
    );
  }

  const connectedCount = sortedConnected.length;

  return (
    <LabDrawer open={open} onOpenChange={handleClose} title="Unassigned devices">
      <p className="mb-[22px] text-[13px] leading-[1.7] text-[#5B6964]">
        {connectedCount > 0
          ? `${connectedCount} connected ${connectedCount === 1 ? 'device is' : 'devices are'} outside the numbered seat map.`
          : 'All connected devices have a seat.'}
        {!isAdmin ? ' Administrators can assign them to seats.' : ''}
      </p>

      {feedback && (
        <p
          role={feedback.tone === 'error' ? 'alert' : 'status'}
          className={
            feedback.tone === 'error'
              ? 'mb-4 rounded-[7px] border border-[#F5C2BA] bg-[#FCECE9] px-3 py-2 text-[12.5px] text-[#8F2617]'
              : 'mb-4 rounded-[7px] border border-[#C5E4D6] bg-[#E5F5EA] px-3 py-2 text-[12.5px] text-[#09624A]'
          }
        >
          {feedback.text}
        </p>
      )}

      <div>
        <DrawerDataLine label="Assigned and online" value={<span className="tabular-nums">{registeredOnlineCount}</span>} />
        <DrawerDataLine label="Unassigned and online" value={<span className="tabular-nums">{connectedCount}</span>} />
        <DrawerDataLine label="Total devices online" value={<span className="tabular-nums">{totalConnectedDevices}</span>} />
        <DrawerDataLine label="Available student seats" value={<span className="tabular-nums">{freeSeats.filter((n) => n >= 2).length}</span>} />
        {sortedDisconnected.length > 0 && (
          <DrawerDataLine label="Disconnected unassigned" value={<span className="tabular-nums">{sortedDisconnected.length}</span>} />
        )}
      </div>

      {connectedCount > 0 && (
        <div className="mt-[22px]">
          <h3 className="mb-[10px] text-[15px] font-[635] tracking-[-0.025em] text-[#182922]">Available devices</h3>
          <div>
            {sortedConnected.map((device) =>
              isAdmin && availableSeats.length > 0 ? (
                <button
                  key={device.stationId}
                  type="button"
                  onClick={() => startAssign(device)}
                  className="flex w-full items-center justify-start gap-[12px] border-t border-[#EBEEEB] px-[7px] py-[13px] text-left text-[13px] transition-colors duration-150 hover:bg-[#F6F8F6]"
                >
                  <Monitor className="h-[18px] w-[18px] shrink-0 stroke-[1.75] text-[#0B473B]" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-[#182922]">{device.hostname}</span>
                    <small className="mt-[3px] block text-[12px] text-[#5B6964]">
                      Online{device.ip ? ` · ${device.ip}` : ''} · Assign to a seat
                    </small>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 stroke-[1.75] text-[#5B6964]" aria-hidden />
                </button>
              ) : (
                <DrawerDataLine
                  key={device.stationId}
                  label={device.hostname}
                  value={`Online${device.ip ? ` · ${device.ip}` : ''}`}
                />
              ),
            )}
          </div>
        </div>
      )}

      {sortedDisconnected.length > 0 && (
        <div className="mt-[22px]">
          <h3 className="mb-[10px] text-[15px] font-[635] tracking-[-0.025em] text-[#182922]">Offline unassigned</h3>
          <div>
            {sortedDisconnected.map((device) => (
              <div
                key={device.stationId}
                className="flex items-center justify-between gap-[12px] border-t border-[#EBEEEB] py-[13px] text-[13px] text-[#5B6964]"
              >
                <span className="inline-flex min-w-0 items-center gap-[10px]">
                  <MonitorOff className="h-[16px] w-[16px] shrink-0 stroke-[1.75] text-[#727F79]" aria-hidden />
                  <span className="truncate font-medium text-[#182922]">{device.hostname}</span>
                </span>
                <span className="shrink-0 text-[12px]">Offline</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {connectedCount === 0 && (
        <div className="mt-[25px] flex items-center gap-[12px]">
          <button
            type="button"
            onClick={() => handleClose(false)}
            className="inline-flex min-h-[40px] items-center justify-center rounded-[8px] bg-[#0B473B] px-[16px] py-[9px] text-[13px] font-[560] text-white transition-colors duration-150 hover:bg-[#0D5D4C]"
          >
            Done
          </button>
        </div>
      )}
    </LabDrawer>
  );
}
