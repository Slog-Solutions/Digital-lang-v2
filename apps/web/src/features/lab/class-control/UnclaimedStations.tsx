import { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { seatLabel, type StationStatusRow } from '@lab/shared';
import { Button } from '@/components/ui/button';
import { NativeSelect } from '@/components/ui/native-select';
import { cn } from '@/lib/utils';
import { stateOf } from '../seat-states';

function UnclaimedStationRow({
  station,
  freeSeats,
  busy,
  onAssign,
  isAdmin,
}: {
  station: StationStatusRow;
  freeSeats: number[];
  busy: boolean;
  onAssign: (stationId: string, seatNo: number) => Promise<void>;
  isAdmin: boolean;
}) {
  const [seatNo, setSeatNo] = useState<number | undefined>(freeSeats[0]);
  const state = stateOf(station.lifecycle);

  useEffect(() => {
    if (seatNo === undefined || !freeSeats.includes(seatNo)) setSeatNo(freeSeats[0]);
  }, [freeSeats, seatNo]);

  return (
    <li className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs text-foreground">
      <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
        <span className={cn('h-2 w-2 shrink-0 rounded-full', state.dot)} title={state.label} aria-hidden />
        <span className="font-semibold">{station.hostname}</span>
        <span className="text-muted-foreground">{state.label}</span>
        {station.ip && <span className="font-mono text-muted-foreground">{station.ip}</span>}
        <span className="text-muted-foreground">{station.appVersion ?? 'unknown version'}</span>
      </div>
      {isAdmin ? (
        <div className="flex items-center gap-2">
          <NativeSelect
            compact
            value={seatNo ?? ''}
            onChange={(e) => setSeatNo(Number(e.target.value))}
            disabled={busy || freeSeats.length === 0}
            aria-label={`Seat for ${station.hostname}`}
          >
            {freeSeats.map((n) => (
              <option key={n} value={n}>
                Seat {seatLabel(n)}
              </option>
            ))}
          </NativeSelect>
          <Button size="sm" disabled={busy || seatNo === undefined} onClick={() => seatNo !== undefined && void onAssign(station.stationId, seatNo)}>
            {busy ? 'Assigning…' : 'Assign'}
          </Button>
        </div>
      ) : (
        <span className="text-muted-foreground">Administrator setup required to assign seat</span>
      )}
    </li>
  );
}

function byOnlineThenName(a: StationStatusRow, b: StationStatusRow): number {
  const offline = (r: StationStatusRow) => (r.lifecycle === 'OFFLINE' ? 1 : 0);
  return offline(a) - offline(b) || a.hostname.localeCompare(b.hostname);
}

/**
 * Unassigned stations banner kept strictly outside the 41-seat floor map.
 * Teachers can expand to inspect hardware status; Admins can assign seat numbers.
 */
export function UnclaimedStationsPanel({
  stations,
  freeSeats,
  assigningId,
  onAssign,
  isAdmin = true,
}: {
  stations: StationStatusRow[];
  freeSeats: number[];
  assigningId: string | null;
  onAssign: (stationId: string, seatNo: number) => Promise<void>;
  isAdmin?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);

  if (stations.length === 0) return null;
  return (
    <section
      aria-label="Unassigned stations"
      className="mt-4 rounded-card border border-[#FDE68A] bg-[#FEF3C7] px-4 py-2.5 text-[#78350F]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs">
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden />
          <span>
            <strong>
              {stations.length} unassigned station{stations.length === 1 ? '' : 's'}
            </strong>{' '}
            connected without a seat number (kept separate from the 41-seat floor map).
          </span>
        </div>
        <Button type="button" size="sm" variant="outline" onClick={() => setExpanded((v) => !v)}>
          {expanded ? 'Hide unassigned' : `Inspect (${stations.length})`}
        </Button>
      </div>

      {expanded && (
        <ul className="mt-2.5 divide-y divide-hairline overflow-hidden rounded-control border border-hairline bg-card">
          {[...stations].sort(byOnlineThenName).map((station) => (
            <UnclaimedStationRow
              key={station.stationId}
              station={station}
              freeSeats={freeSeats}
              busy={assigningId === station.stationId}
              onAssign={onAssign}
              isAdmin={isAdmin}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
