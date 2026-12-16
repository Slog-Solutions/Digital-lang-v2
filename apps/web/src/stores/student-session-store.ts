import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface StudentSessionUser {
  id: string;
  serviceNumber: string;
  fullName: string;
}

interface StudentSessionState {
  token: string | null;
  student: StudentSessionUser | null;
  setSession: (token: string, student: StudentSessionUser) => void;
  clear: () => void;
}

/**
 * A student's own signed-in identity at a seat (POST /classroom/sign-in —
 * see StationsService.claim's doc comment on why that route mints a real
 * STUDENT JWT). Deliberately a separate store from useAuthStore
 * (apps/web/src/stores/auth-store.ts), which holds a dashboard ADMIN/
 * TEACHER/STUDENT session for the browser dev-testing login path: a real
 * seat needs both a station identity (this seat) and, layered on top of
 * it, whichever student is currently signed in.
 *
 * Persisted to sessionStorage, not localStorage like lab-auth — a lab
 * seat is shared hardware. sessionStorage survives a renderer reload
 * (so a student mid-assignment doesn't lose their session on an
 * accidental refresh) but is cleared when the Electron window/tab
 * actually closes, so the next student at the seat starts signed out.
 */
/** Older builds of StudentSignInScreen stored this placeholder whenever the
 * server refused a sign-in, so the student looked signed in while every
 * request failed. It is never a real credential. */
const FAKE_OFFLINE_TOKEN = 'offline-token';

export const useStudentSession = create<StudentSessionState>()(
  persist(
    (set) => ({
      token: null,
      student: null,
      setSession: (token, student) => set({ token, student }),
      clear: () => set({ token: null, student: null }),
    }),
    {
      name: 'lab-student-session',
      storage: createJSONStorage(() => sessionStorage),
      // sessionStorage outlives a renderer reload, so a fake session saved by an
      // older build must not be resumed on an installed station: drop it and
      // let the seat start signed out. (`npm run dev` still allows it — see
      // StudentSignInScreen.signInWithoutServerForDev.)
      merge: (persisted, current) => {
        const saved = persisted as Partial<StudentSessionState> | undefined;
        if (!import.meta.env.DEV && saved?.token === FAKE_OFFLINE_TOKEN) return current;
        return { ...current, ...saved };
      },
    },
  ),
);
