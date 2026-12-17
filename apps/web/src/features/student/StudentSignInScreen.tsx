import { useEffect, useRef, useState } from 'react';
import { ApiError } from '../../lib/api-client';
import { getRuntimeConfig } from '../../lib/runtime-config';
import { stationApi } from '../../lib/station-api';
import { useStudentSession } from '../../stores/student-session-store';
import { DesktopSignInView } from './desktop/DesktopSignInView';
import { isStudentDesktop, STATION_SYSTEM_MAX, STATION_SYSTEM_MIN } from './useStudentDesktopTheme';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

/**
 * The student login page, shown full-screen on an idle seat. Deliberately
 * NOT a route guard: StudentConsole always mounts (and always connects
 * StationControlClient) regardless of sign-in state, because gating
 * /student itself was a real regression once (see router.tsx's doc
 * comment) — the station runtime, broadcast, and remote control must keep
 * working on a signed-out seat. This component only covers the content
 * area; StudentConsole still renders its own header and toast, and the
 * hidden <video>/<audio> elements around it.
 *
 * Three required fields: service number, password and system number (the
 * number written on this PC's own screen — becomes its seat number with no
 * admin step, see StationsService.claim). There is deliberately NO class
 * code here: a student's own credentials are all it takes to reach their
 * dashboard (assignments, study material, joining a class). Joining a
 * teacher's class happens afterwards, from the drawer — by batch code + key
 * on My Classes, or a live class code on Live Class. `stationToken` is the
 * seat's own credential, minted at station:hello — a sign-in can't be sent
 * before it exists, so the button stays disabled until StudentConsole
 * passes one down (see its onToken wiring).
 *
 * A failed sign-in ALWAYS stays on this screen and says why. It used to fall
 * back to a fake `offline-token` session whenever the server said no, which
 * dropped the student into a console where every request then failed with
 * 401/400 — and, combined with the pre-filled `student123` (the seeded
 * password is `Student@12345`), meant a plain click on "Sign in" could never
 * work on the offline release. See describeSignInFailure below.
 */

/** The server's own wording for a wrong service number / password
 * (AuthService.authenticate). Every other 401 on this route comes from the JWT
 * guard and is about the SEAT's token, not the student's password. */
const SERVER_BAD_CREDENTIALS = 'Invalid credentials';

/** Turns a failed POST /classroom/sign-in into a sentence a student can act
 * on. `stationSessionStale` is true when the seat's own 12-hour station token
 * is the problem (see AuthService.mintStationToken), so the caller can renew
 * it instead of leaving the student typing a correct password forever. */
function describeSignInFailure(err: unknown): { message: string; stationSessionStale: boolean } {
  if (err instanceof ApiError) {
    if (err.status === 401) {
      if (err.message === SERVER_BAD_CREDENTIALS) {
        return { message: 'Wrong service number or password. Check them and try again.', stationSessionStale: false };
      }
      return {
        message: "This computer's connection to the lab server had expired. It is reconnecting — try again in a few seconds.",
        stationSessionStale: true,
      };
    }
    if (err.status === 429) {
      return { message: 'Too many sign-in attempts. Wait a minute, then try again.', stationSessionStale: false };
    }
    // 400 / 409 carry a sentence written for this screen already, e.g.
    // "System number 3 is already in use by another computer — check the
    // number on your screen".
    return { message: err.message, stationSessionStale: false };
  }
  // fetch() itself failed: no answer from the server at all.
  return {
    message: `Cannot reach the lab server (${getRuntimeConfig().serverUrl}). Check this computer's network connection and that the lab server is switched on.`,
    stationSessionStale: false,
  };
}

export function StudentSignInScreen({
  stationToken,
  defaultSystemNumber,
  seatText,
  connected = true,
  onStationSessionStale,
}: {
  stationToken: string | null;
  defaultSystemNumber: number | null;
  seatText: string | null;
  connected?: boolean;
  /** Called when the server rejected the seat's own token (not the
   * student's password) — StudentConsole reconnects to mint a fresh one. */
  onStationSessionStale?: () => void;
}) {
  const desktopMode = isStudentDesktop();
  const setSession = useStudentSession((s) => s.setSession);
  const editedSystemRef = useRef(false);
  // Both start EMPTY: a pre-filled demo login (STU-001 / student123) never
  // matched the seeded accounts (Student@12345), so a student who just pressed
  // "Sign in" was always rejected. A real student types their own.
  // (Old initial values, kept for reference: useState('STU-001'), useState('student123').)
  const [serviceNumber, setServiceNumber] = useState('');
  const [password, setPassword] = useState('');
  const [systemNumber, setSystemNumber] = useState(defaultSystemNumber !== null ? String(defaultSystemNumber) : '1');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!desktopMode || editedSystemRef.current || defaultSystemNumber === null) return;
    setSystemNumber(String(defaultSystemNumber));
  }, [desktopMode, defaultSystemNumber]);
  const [error, setError] = useState<string | null>(null);

  const systemNumberValue = Number(systemNumber) || 1;
  // A sign-in can't be sent before the seat has its own token (see the doc
  // comment above). In `npm run dev` with no server running, the dev-only
  // fallback below still lets the screens be explored.
  const waitingForServer = !stationToken && !import.meta.env.DEV;

  /** Dev-only: explore the screens with no lab server running. Never compiled
   * into a production build (import.meta.env.DEV is replaced by `false` and the
   * branch removed), so an installed station can never end up with a fake session. */
  function signInWithoutServerForDev(serviceNumberTyped: string): void {
    sessionStorage.setItem('lab-target-section', 'home');
    sessionStorage.setItem('lab-system-number', String(systemNumberValue));
    setSession('offline-token', {
      id: `stu_${serviceNumberTyped.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
      serviceNumber: serviceNumberTyped.toUpperCase(),
      fullName: serviceNumberTyped.toUpperCase(),
    });
  }

  async function signIn(): Promise<void> {
    if (busy) return;
    const typedServiceNumber = serviceNumber.trim();
    if (!typedServiceNumber) {
      setError('Enter your service number.');
      return;
    }
    if (!password) {
      setError('Enter your password.');
      return;
    }
    if (desktopMode) {
      const parsedSystem = Number(systemNumber);
      if (
        !systemNumber.trim() ||
        !Number.isInteger(parsedSystem) ||
        parsedSystem < STATION_SYSTEM_MIN ||
        parsedSystem > STATION_SYSTEM_MAX
      ) {
        setError(`Enter a system number from ${STATION_SYSTEM_MIN} to ${STATION_SYSTEM_MAX}.`);
        return;
      }
    }
    setBusy(true);
    setError(null);

    try {
      if (!stationToken) {
        if (import.meta.env.DEV) {
          signInWithoutServerForDev(typedServiceNumber);
          return;
        }
        setError('Still connecting to the lab server. Wait a few seconds, then try again.');
        return;
      }
      const res = await stationApi.claim(stationToken, typedServiceNumber, password, systemNumberValue);
      sessionStorage.setItem('lab-target-section', 'home');
      sessionStorage.setItem('lab-system-number', String(systemNumberValue));
      setSession(res.studentToken, { id: res.userId, serviceNumber: res.serviceNumber, fullName: res.fullName });
    } catch (err) {
      // Dev only, and only when the server could not be reached at all — a
      // server that ANSWERED "no" (ApiError) must never be turned into a login.
      if (import.meta.env.DEV && !(err instanceof ApiError)) {
        console.warn('[student] lab server unreachable, dev-only sign-in without a server', err);
        signInWithoutServerForDev(typedServiceNumber);
        return;
      }
      const failure = describeSignInFailure(err);
      console.warn('[student] sign-in failed', err);
      setError(failure.message);
      if (failure.stationSessionStale) onStationSessionStale?.();
    } finally {
      setBusy(false);
    }
  }

  /* ── Previous implementation, disabled (kept for reference, not deleted) ─────
   * It swallowed EVERY failure (wrong password, seat in use, throttled, server
   * down, no station token yet) and signed in with a fake token instead:
   *
   *   async function signIn(): Promise<void> {
   *     setBusy(true);
   *     setError(null);
   *     const effectiveServiceNumber = serviceNumber.trim() || 'STU-001';
   *     const effectivePassword = password || 'student123';
   *     sessionStorage.setItem('lab-target-section', 'home');
   *     try {
   *       if (stationToken) {
   *         const res = await stationApi.claim(stationToken, effectiveServiceNumber, effectivePassword, systemNumberValue);
   *         sessionStorage.setItem('lab-system-number', String(systemNumberValue));
   *         setSession(res.studentToken, { id: res.userId, serviceNumber: res.serviceNumber, fullName: res.fullName });
   *         return;
   *       }
   *     } catch (err) {
   *       console.warn('[student] server claim unavailable, proceeding with local offline credentials', err);
   *     }
   *     sessionStorage.setItem('lab-system-number', String(systemNumberValue));
   *     setSession('offline-token', { id: `stu_...`, serviceNumber: ..., fullName: ... });
   *     setBusy(false);
   *   }
   */

  function onEnter(e: React.KeyboardEvent): void {
    if (e.key === 'Enter') void signIn();
  }

  if (desktopMode) {
    return (
      <DesktopSignInView
        serviceNumber={serviceNumber}
        password={password}
        systemNumber={systemNumber}
        seatText={seatText}
        connected={connected}
        waitingForServer={waitingForServer}
        busy={busy}
        error={error}
        onChangeServiceNumber={setServiceNumber}
        onChangePassword={setPassword}
        onChangeSystemNumber={(val) => {
          editedSystemRef.current = true;
          setSystemNumber(val);
          if (error) setError(null);
        }}
        onSubmit={() => void signIn()}
        onReconnect={onStationSessionStale}
      />
    );
  }

  return (
    <div className="flex min-h-[80vh] w-full flex-col items-center justify-center gap-6 p-6">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-student-ink">Digital Language Lab</h2>
        <p className="mt-1 text-sm text-student-muted">ACTC · No 2 TRG BN · ASC Centre (South)</p>
      </div>
      <Card className="w-full max-w-md border-student-border bg-student-card">
        <CardHeader>
          <CardTitle className="text-lg text-student-ink">Student sign in</CardTitle>
          <CardDescription>
            {seatText ? `${seatText} · ` : ''}Enter your login and the number on this computer&apos;s screen.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="student-service-number">Service number</Label>
            <Input
              id="student-service-number"
              autoFocus
              value={serviceNumber}
              onChange={(e) => setServiceNumber(e.target.value)}
              placeholder="e.g. STU-001"
              onKeyDown={onEnter}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="student-password">Password</Label>
            <Input id="student-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={onEnter} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="student-system-number">System number</Label>
            <Input
              id="student-system-number"
              inputMode="numeric"
              value={systemNumber}
              onChange={(e) => setSystemNumber(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="1-40"
              onKeyDown={onEnter}
            />
            <p className="text-xs text-muted-foreground">The number written on this computer&apos;s screen.</p>
          </div>
          {waitingForServer && !error && <p className="text-xs text-muted-foreground">Connecting to the lab server…</p>}
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button className="w-full font-semibold" onClick={() => void signIn()} disabled={busy || waitingForServer}>
            {busy ? 'Signing in…' : 'Sign in'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
