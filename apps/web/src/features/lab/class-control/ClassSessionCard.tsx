import { useState } from 'react';
import { Play, Square } from 'lucide-react';
import type { ClassView } from '../../../lib/classroom-api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CopyButton } from '@/components/ui/copy-button';
import { Input } from '@/components/ui/input';
import { ConfirmDialog } from './dialogs';

/** Start / end the live class in a compact strip matching BroadcastPanel's height. */
export function ClassSessionCard({
  currentClass,
  isAdmin,
  seatedCount,
  studentSeats,
  onStart,
  onEnd,
}: {
  currentClass: ClassView | null;
  isAdmin: boolean;
  seatedCount: number;
  studentSeats: number;
  onStart: (title: string) => Promise<void>;
  onEnd: () => Promise<void>;
}) {
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const live = currentClass?.state === 'ACTIVE';
  const fill = Math.min(100, Math.round((seatedCount / Math.max(1, studentSeats)) * 100));

  return (
    <section className="flex h-full flex-col justify-between gap-3 rounded-card border border-hairline bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[14px] font-bold leading-snug text-foreground">Class session</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{isAdmin ? 'Lab-wide live class' : 'Your live class'}</p>
        </div>
        <Badge variant={live ? 'success' : 'secondary'}>{live ? 'Live' : 'Standby'}</Badge>
      </div>

      {live && currentClass ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13.5px] font-bold text-foreground">{currentClass.title}</p>
            <div className="mt-1.5 flex items-center gap-2.5 text-xs text-muted-foreground tabular-nums">
              <span>
                {currentClass.memberCount} joined · {seatedCount} / {studentSeats} seated
              </span>
              <span className="h-1.5 w-24 overflow-hidden rounded-pill bg-muted">
                <span className="block h-full rounded-pill bg-brand transition-[width]" style={{ width: `${fill}%` }} />
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-control border border-[#B8D0C4] bg-brand-soft px-2.5 py-1 text-brand">
              <span className="font-mono text-sm font-bold tracking-[0.16em]">{currentClass.code}</span>
              <CopyButton value={currentClass.code} label="class code" />
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="border-[#E3B5AE] text-destructive hover:bg-[#FCECE9] hover:text-destructive"
              onClick={() => setConfirmEnd(true)}
            >
              <Square className="h-3.5 w-3.5" aria-hidden />
              End class
            </Button>
          </div>
        </div>
      ) : (
        <form
          className="flex flex-wrap items-center gap-2"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            try {
              await onStart(title.trim());
              setTitle('');
            } finally {
              setBusy(false);
            }
          }}
        >
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Class title (optional)"
            aria-label="Class title"
            className="h-9 min-w-[180px] flex-1"
          />
          <Button type="submit" size="sm" className="h-9 px-3.5" disabled={busy}>
            <Play aria-hidden />
            {busy ? 'Starting…' : 'Start class'}
          </Button>
        </form>
      )}

      <ConfirmDialog
        open={confirmEnd}
        onOpenChange={setConfirmEnd}
        title="End this class?"
        description={`This signs out all ${currentClass?.memberCount ?? 0} student${currentClass?.memberCount === 1 ? '' : 's'} and closes the broadcast room.`}
        confirmLabel="End class"
        destructive
        onConfirm={onEnd}
      />
    </section>
  );
}
