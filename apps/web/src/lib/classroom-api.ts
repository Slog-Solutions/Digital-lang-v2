import { apiFetch } from './api-client';

export interface ClassView {
  id: string;
  code: string;
  title: string;
  state: 'ACTIVE' | 'ENDED';
  memberCount: number;
  /** Set when this live class was started FROM a My Classes roster
   * ("Start Live Class" on ClassDetailPage) rather than ad hoc from Lab
   * Control — see the server's LiveClass.batchId doc comment. */
  batchId: string | null;
  /** Optional server-provided ISO timestamp if available. */
  startedAt?: string | null;
}

const STARTED_AT_PREFIX = 'lab.class.startedAt.';

function recordClassStarted(classId: string): void {
  try {
    const key = `${STARTED_AT_PREFIX}${classId}`;
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, String(Date.now()));
    }
  } catch {
    // Storage unavailable — elapsed clock falls back cleanly.
  }
}

function clearClassStarted(classId: string): void {
  try {
    sessionStorage.removeItem(`${STARTED_AT_PREFIX}${classId}`);
  } catch {
    // Ignore storage errors.
  }
}

export function resolveClassStartedAtMs(currentClass: ClassView | null | undefined): number | null {
  if (!currentClass || currentClass.state !== 'ACTIVE') return null;
  if (currentClass.startedAt) {
    const parsed = Date.parse(currentClass.startedAt);
    if (!Number.isNaN(parsed)) return parsed;
  }
  try {
    const raw = sessionStorage.getItem(`${STARTED_AT_PREFIX}${currentClass.id}`);
    if (!raw) return null;
    const ms = Number(raw);
    return Number.isFinite(ms) ? ms : null;
  } catch {
    return null;
  }
}

/** Thin wrappers over /api/classroom/* (apps/server ClassroomController) —
 * the teacher/admin dashboard-side half of the classroom feature. The
 * student-seat half (sign-in/sign-out) goes through lib/station-api.ts's
 * stationApi.claim/release instead, since it's authenticated with the
 * station's own token, not a dashboard JWT. */
export const classroomApi = {
  current: () => apiFetch<ClassView | null>('/classroom/current'),
  /** `batchId` scopes it to a My Classes roster: every enrolled student
   * already signed in joins immediately, and anyone who signs in later
   * (while it stays ACTIVE) auto-joins too — no code needed for that class. */
  start: async (params: { title?: string; batchId?: string } = {}) => {
    const view = await apiFetch<ClassView>('/classroom/start', { method: 'POST', body: JSON.stringify(params) });
    recordClassStarted(view.id);
    return view;
  },
  end: async (id: string) => {
    const view = await apiFetch<ClassView>(`/classroom/${id}/end`, { method: 'POST' });
    clearClassStarted(id);
    return view;
  },
  /** ADMIN or TEACHER (own class only) — frees a seat's claimed student
   * without touching that PC. */
  releaseStudent: (stationId: string) => apiFetch<{ ok: true }>(`/classroom/stations/${stationId}/release-student`, { method: 'POST' }),
};
