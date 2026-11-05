import { stationApi, type StudentActivityEventInput } from './station-api';

/**
 * Student-side telemetry for the teacher's report card. Every finished test,
 * test start/abandon and module open is queued in localStorage and uploaded
 * to POST /student-activity/events with the STATION's token (a seat has no
 * human login — see station-api.ts).
 *
 * Design rules:
 *  - Never throws and never blocks the UI: a failed upload just stays queued.
 *  - Seats are shared hardware, so each queued event records which student
 *    produced it and is only uploaded while THAT student is signed in. The
 *    server attributes an upload to whoever holds the seat, so without this
 *    a backlog could be credited to the next person to sit down.
 *  - `clientId` makes replays harmless: the server ignores ids it has seen,
 *    so the Lingo workspace can re-enqueue its whole local history on every
 *    start and only the new rows land.
 */
const OUTBOX_KEY = 'lab_telemetry_outbox_v1';
const MAX_QUEUE = 1000;
const BATCH = 50;
const RETRY_MS = 30_000;

interface Queued extends StudentActivityEventInput {
  owner: string;
}

let token: string | null = null;
let owner: string | null = null;
let flushing = false;
let timer: ReturnType<typeof setInterval> | null = null;

function load(): Queued[] {
  try {
    const raw = localStorage.getItem(OUTBOX_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as Queued[]) : [];
  } catch {
    return [];
  }
}

function save(queue: Queued[]): void {
  try {
    localStorage.setItem(OUTBOX_KEY, JSON.stringify(queue.slice(-MAX_QUEUE)));
  } catch {
    /* storage full or blocked — telemetry is best-effort */
  }
}

export const studentTelemetry = {
  /** Called whenever the station token or the signed-in student changes. */
  configure(next: { token: string | null; serviceNumber: string | null }): void {
    token = next.token;
    owner = next.serviceNumber;
    if (!timer) {
      timer = setInterval(() => void studentTelemetry.flush(), RETRY_MS);
      window.addEventListener('online', () => void studentTelemetry.flush());
    }
    void studentTelemetry.flush();
  },

  log(event: Omit<StudentActivityEventInput, 'clientId' | 'occurredAt'> & { clientId?: string; occurredAt?: string }): void {
    if (!owner) return;
    const queue = load();
    const clientId = event.clientId ?? `${event.kind}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    if (queue.some((q) => q.clientId === clientId && q.owner === owner)) return;
    queue.push({ ...event, clientId, occurredAt: event.occurredAt ?? new Date().toISOString(), owner });
    save(queue);
    void studentTelemetry.flush();
  },

  async flush(): Promise<void> {
    if (flushing || !token || !owner) return;
    flushing = true;
    try {
      for (;;) {
        const queue = load();
        const mine = queue.filter((q) => q.owner === owner).slice(0, BATCH);
        if (mine.length === 0) return;
        const events = mine.map(({ owner: _owner, ...e }) => e);
        await stationApi.postActivityEvents(token, events);
        const sent = new Set(mine.map((q) => q.clientId));
        save(load().filter((q) => !(q.owner === owner && sent.has(q.clientId))));
      }
    } catch {
      /* offline, 4xx, or no student claimed yet — stays queued for the next tick */
    } finally {
      flushing = false;
    }
  },
};
