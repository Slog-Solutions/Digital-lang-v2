import { stationApi, type StudentActivityEventInput } from './station-api';
import { ApiError } from './api-client';
import { useStudentSession } from '../stores/student-session-store';
import { useAuthStore } from '../stores/auth-store';

/**
 * Student-side telemetry for the teacher's report card. Every finished test,
 * test start/abandon and module open is queued in localStorage and uploaded
 * to POST /student-activity/events with the STATION's token or the signed-in
 * student's JWT token.
 *
 * Design rules:
 *  - Never throws and never blocks the UI: a failed upload just stays queued.
 *  - Seats are shared hardware, so each queued event records which student
 *    produced it and is only uploaded while THAT student is signed in.
 *  - `clientId` makes replays harmless: the server ignores ids it has seen,
 *    so the Lingo workspace can re-enqueue its whole local history on every
 *    start and only the new rows land.
 */
const OUTBOX_KEY = 'lab_telemetry_outbox_v1';
const MAX_QUEUE = 1000;
const BATCH = 50;
const MAX_BATCH_BYTES = 900_000;
const RETRY_MS = 30_000;

interface Queued extends StudentActivityEventInput {
  owner: string;
}

function takeByteSizedBatch(mine: Queued[]): Queued[] {
  const out: Queued[] = [];
  let bytes = 0;
  for (const item of mine) {
    if (out.length >= BATCH) break;
    let size = 512;
    try {
      size = JSON.stringify(item).length;
    } catch {
      size = 1024;
    }
    if (out.length > 0 && bytes + size > MAX_BATCH_BYTES) break;
    out.push(item);
    bytes += size;
  }
  return out;
}

function stripOversizedAudio(item: Queued): Queued {
  const payload = item.payload;
  if (!payload || typeof payload !== 'object') return item;
  const written = (payload as Record<string, unknown>).writtenSubmission;
  if (!written || typeof written !== 'object') return item;
  const voices = (written as Record<string, unknown>).voiceResponses;
  if (!Array.isArray(voices)) return item;
  return {
    ...item,
    payload: {
      ...payload,
      writtenSubmission: {
        ...(written as Record<string, unknown>),
        voiceResponses: voices.map((v) => {
          if (!v || typeof v !== 'object') return v;
          const { audioDataUrl: _drop, ...rest } = v as Record<string, unknown>;
          return { ...rest, isSimulated: rest.isSimulated ?? true };
        }),
      },
    },
  };
}

let explicitToken: string | null = null;
let explicitOwner: string | null = null;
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

function getEffectiveToken(): string | null {
  if (explicitToken) return explicitToken;
  try {
    const sToken = useStudentSession.getState().token;
    if (sToken) return sToken;
    const aToken = useAuthStore.getState().accessToken;
    if (aToken) return aToken;
  } catch {
    /* safe fallback */
  }
  return null;
}

function getEffectiveOwner(): string | null {
  if (explicitOwner) return explicitOwner;
  try {
    const s = useStudentSession.getState().student;
    if (s?.serviceNumber) return s.serviceNumber;
    const a = useAuthStore.getState().user;
    if (a?.id) return a.id;
  } catch {
    /* safe fallback */
  }
  return null;
}

export const studentTelemetry = {
  /** Called whenever the station token or the signed-in student changes. */
  configure(next: { token: string | null; serviceNumber: string | null }): void {
    explicitToken = next.token;
    explicitOwner = next.serviceNumber;
    if (!timer) {
      timer = setInterval(() => void studentTelemetry.flush(), RETRY_MS);
      window.addEventListener('online', () => void studentTelemetry.flush());
    }
    void studentTelemetry.flush();
  },

  log(event: Omit<StudentActivityEventInput, 'clientId' | 'occurredAt'> & { clientId?: string; occurredAt?: string }): void {
    const owner = getEffectiveOwner();
    if (!owner) return;
    const queue = load();
    const clientId = event.clientId ?? `${event.kind}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const nextEntry: Queued = {
      ...event,
      clientId,
      occurredAt: event.occurredAt ?? new Date().toISOString(),
      owner,
      payload: {
        ...(event.payload ?? {}),
        serviceNumber: owner,
      },
    };
    const existingIdx = queue.findIndex((q) => q.clientId === clientId && q.owner === owner);
    if (existingIdx >= 0) {
      const existing = queue[existingIdx]!;
      const canUpgrade =
        nextEntry.kind === 'TEST_ATTEMPT' &&
        (nextEntry.occurredAt > existing.occurredAt ||
          JSON.stringify(nextEntry.payload ?? null).length > JSON.stringify(existing.payload ?? null).length);
      if (!canUpgrade) return;
      queue[existingIdx] = nextEntry;
    } else {
      queue.push(nextEntry);
    }
    save(queue);
    void studentTelemetry.flush();
  },

  async flush(): Promise<void> {
    const token = getEffectiveToken();
    const owner = getEffectiveOwner();
    if (flushing || !token || !owner) return;
    flushing = true;
    try {
      for (;;) {
        const queue = load();
        const mine = takeByteSizedBatch(queue.filter((q) => q.owner === owner));
        if (mine.length === 0) return;
        const events = mine.map(({ owner: _owner, ...e }) => e);
        try {
          await stationApi.postActivityEvents(token, events);
        } catch (err) {
          if (err instanceof ApiError && err.status === 413 && mine.length === 1) {
            const trimmed = stripOversizedAudio(mine[0]!);
            const { owner: _owner, ...trimmedEvent } = trimmed;
            await stationApi.postActivityEvents(token, [trimmedEvent]);
          } else {
            throw err;
          }
        }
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
