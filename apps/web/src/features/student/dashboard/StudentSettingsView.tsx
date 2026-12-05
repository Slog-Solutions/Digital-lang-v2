import { ArrowLeft, HelpCircle, LogOut, Monitor, ShieldCheck, User } from 'lucide-react';
import type { DesiredStationState } from '@lab/shared';
import type { StationControlClient } from '../../../lib/station-control-client';
import { TRANSLATION_ENABLED } from '../../../lib/features';
import type { StudentSessionUser } from '../../../stores/student-session-store';
import { TranslationBar } from '../TranslationBar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

/**
 * Student Settings & Station Details view.
 * Exposes only real backed state (student identity, assigned seat, live
 * class translation language when enabled/active, Help & Support, and
 * shared-seat sign-out).
 */
export function StudentSettingsView({
  student,
  seatText,
  snapshot,
  control,
  onBack,
  onOpenHelp,
  onSignOut,
  signingOut,
}: {
  student: StudentSessionUser;
  seatText: string | null;
  snapshot: DesiredStationState | null;
  control: StationControlClient;
  onBack: () => void;
  onOpenHelp: () => void;
  onSignOut: () => void;
  signingOut: boolean;
}) {
  const translation = snapshot?.translation ?? null;

  return (
    <div className="w-full max-w-4xl space-y-6">
      <div className="space-y-1">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-student-muted transition-colors hover:text-student-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Home</span>
        </button>
        <h1 className="text-2xl font-semibold tracking-tight text-student-ink">Settings &amp; Station Info</h1>
        <p className="text-sm text-student-muted">
          Review your current seat identity, classroom status, and help resources.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-student-border bg-student-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <User className="h-4 w-4 text-student-primary" />
              <span>Student Profile</span>
            </CardTitle>
            <CardDescription>Signed in on this lab station</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between gap-2 border-b border-student-border pb-2">
              <span className="text-student-muted">Full Name</span>
              <span className="font-medium text-student-ink">{student.fullName}</span>
            </div>
            <div className="flex justify-between gap-2 border-b border-student-border pb-2">
              <span className="text-student-muted">Service Number</span>
              <span className="font-medium text-student-ink">{student.serviceNumber}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-student-muted">Profile Changes</span>
              <span className="text-xs text-student-muted">Managed by your lab administrator</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-student-border bg-student-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Monitor className="h-4 w-4 text-student-primary" />
              <span>Lab Station Status</span>
            </CardTitle>
            <CardDescription>Physical workstation &amp; live classroom connection</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between gap-2 border-b border-student-border pb-2">
              <span className="text-student-muted">Workstation</span>
              <span className="font-medium text-student-ink">{seatText ?? 'Registering…'}</span>
            </div>
            <div className="flex justify-between gap-2 border-b border-student-border pb-2">
              <span className="text-student-muted">Live Class</span>
              <span className="font-medium text-student-ink">
                {snapshot?.liveClass ? `${snapshot.liveClass.title} (${snapshot.liveClass.teacherName})` : 'Not attached'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-student-muted">Offline Dictionary</span>
              <span className="font-medium text-student-ink">
                {snapshot?.dictionaryEnabled === false ? 'Restricted during live test' : 'Available (Ctrl+D)'}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {TRANSLATION_ENABLED && snapshot?.liveClass && translation && (
        <Card className="border-student-border bg-student-card">
          <CardHeader>
            <CardTitle className="text-base">Live Class Listening Language</CardTitle>
            <CardDescription>Saved to your user account across lab seats</CardDescription>
          </CardHeader>
          <CardContent>
            <TranslationBar
              translation={translation}
              captions={[]}
              onSelectLanguage={(lang) => control.setTranslationLanguage(lang)}
            />
          </CardContent>
        </Card>
      )}

      <Card className="border-student-border bg-student-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ShieldCheck className="h-4 w-4 text-student-primary" />
            <span>Shared Seat Privacy &amp; Learning Guide</span>
          </CardTitle>
          <CardDescription>
            Always sign out when finishing your lab session so the next learner cannot access your session.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-3">
          <Button variant="outline" onClick={onOpenHelp} className="gap-2">
            <HelpCircle className="h-4 w-4" />
            <span>Open Help &amp; Learning Guide</span>
          </Button>
          <Button variant="destructive" onClick={onSignOut} disabled={signingOut} className="gap-2">
            <LogOut className="h-4 w-4" />
            <span>{signingOut ? 'Signing out…' : 'Sign out of this station'}</span>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
