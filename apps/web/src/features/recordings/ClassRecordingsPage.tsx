import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Loader2, Play, Trash2 } from 'lucide-react';
import type { ClassRecordingView } from '@lab/shared';
import { classRecordingsApi } from '../../lib/class-recordings-api';
import { queryKeys } from '../../lib/query-keys';
import { useAuthStore } from '../../stores/auth-store';
import { PageTitle } from '@/components/layout/PageTitle';
import { Panel } from '@/components/layout/Panel';
import { ConfirmDialog } from '../lab/class-control/dialogs';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

function formatDuration(ms: number | null): string {
  if (ms === null) return '—';
  const totalSeconds = Math.round(ms / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
}

function formatSize(bytes: number | null): string {
  if (bytes === null) return '—';
  const mb = bytes / (1024 * 1024);
  return mb >= 1024 ? `${(mb / 1024).toFixed(2)} GB` : `${mb.toFixed(1)} MB`;
}

function StatusBadge({ status }: { status: ClassRecordingView['status'] }) {
  if (status === 'ready') return <Badge variant="success">Ready</Badge>;
  if (status === 'recording') return <Badge variant="warning">Recording…</Badge>;
  if (status === 'failed') return <Badge variant="destructive">Failed — nothing captured</Badge>;
  return <Badge variant="outline">Incomplete</Badge>;
}

function hasPlayableFile(status: ClassRecordingView['status']): boolean {
  return status === 'ready' || status === 'incomplete';
}

export function ClassRecordingsPage() {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();
  const { data: recordings, isLoading } = useQuery({
    queryKey: queryKeys.classRecordings,
    queryFn: classRecordingsApi.list,
    refetchInterval: 15_000,
  });
  const [playing, setPlaying] = useState<ClassRecordingView | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ClassRecordingView | null>(null);

  const remove = useMutation({
    mutationFn: classRecordingsApi.remove,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.classRecordings }),
  });

  async function download(recording: ClassRecordingView): Promise<void> {
    const url = await classRecordingsApi.fetchBlobUrl(recording.id);
    const a = document.createElement('a');
    a.href = url;
    const date = new Date(recording.createdAt).toISOString().slice(0, 10);
    const name = (recording.classTitle ?? 'class').replace(/[^\w-]+/g, '-');
    a.download = `${name}-${date}.webm`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  return (
    <div>
      <PageTitle
        title="Recordings"
        subtitle="Recordings of your live broadcasts saved from Class Control"
        breadcrumbs={[{ label: 'Lab control', to: '/dashboard' }, { label: 'Recordings' }]}
      />

      <Panel flush>
        {isLoading ? (
          <p className="px-4 py-6 text-xs text-muted-foreground">Loading recordings…</p>
        ) : !recordings?.length ? (
          <p className="px-4 py-6 text-xs text-muted-foreground">No recordings yet — start a broadcast and click Record on Class Control.</p>
        ) : (
          <div data-flush-table>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Class</TableHead>
                  {user?.role === 'ADMIN' && <TableHead>Teacher</TableHead>}
                  <TableHead>Recorded</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Size</TableHead>
                  <TableHead>Audio</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recordings.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium text-foreground">{r.classTitle ?? 'Lab-wide broadcast'}</TableCell>
                    {user?.role === 'ADMIN' && <TableCell className="text-xs text-muted-foreground">{r.teacherName}</TableCell>}
                    <TableCell className="text-xs text-muted-foreground tabular-nums">{new Date(r.createdAt).toLocaleString()}</TableCell>
                    <TableCell className="text-xs text-muted-foreground tabular-nums">{formatDuration(r.durationMs)}</TableCell>
                    <TableCell className="text-xs text-muted-foreground tabular-nums">{formatSize(r.sizeBytes)}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{r.withAudio ? 'With audio' : 'No audio'}</Badge>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={r.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <Button size="sm" variant="outline" disabled={!hasPlayableFile(r.status)} onClick={() => setPlaying(r)}>
                          <Play aria-hidden /> Play
                        </Button>
                        <Button size="sm" variant="outline" disabled={!hasPlayableFile(r.status)} onClick={() => void download(r)}>
                          <Download aria-hidden /> Download
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-[#8F2617] hover:bg-[#FCECE9] hover:text-[#8F2617]"
                          aria-label={`Delete recording ${r.classTitle ?? 'broadcast'}`}
                          onClick={() => setDeleteTarget(r)}
                        >
                          <Trash2 aria-hidden />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Panel>

      <RecordingPlayerDialog recording={playing} onClose={() => setPlaying(null)} />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(v) => !v && setDeleteTarget(null)}
        title="Delete this recording?"
        description={`Deletes "${deleteTarget?.classTitle ?? 'Lab-wide broadcast'}". This cannot be undone.`}
        confirmLabel="Delete recording"
        destructive
        onConfirm={async () => {
          if (deleteTarget) await remove.mutateAsync(deleteTarget.id);
        }}
      />
    </div>
  );
}

function RecordingPlayerDialog({ recording, onClose }: { recording: ClassRecordingView | null; onClose: () => void }) {
  const [state, setState] = useState<{ url?: string; failed?: boolean }>({});

  useEffect(() => {
    if (!recording) return;
    let cancelled = false;
    let created: string | null = null;
    setState({});
    classRecordingsApi
      .fetchBlobUrl(recording.id)
      .then((url) => {
        if (cancelled) {
          URL.revokeObjectURL(url);
          return;
        }
        created = url;
        setState({ url });
      })
      .catch(() => {
        if (!cancelled) setState({ failed: true });
      });
    return () => {
      cancelled = true;
      if (created) URL.revokeObjectURL(created);
    };
  }, [recording]);

  return (
    <Dialog open={recording !== null} onOpenChange={(open) => !open && onClose()}>
      {recording && (
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{recording.classTitle ?? 'Lab-wide broadcast'}</DialogTitle>
          </DialogHeader>
          {state.url ? (
            <video
              controls
              autoPlay
              src={state.url}
              className="w-full rounded-control bg-black"
              style={{ maxHeight: '60vh' }}
              onLoadedMetadata={(e) => {
                const el = e.currentTarget;
                if (el.duration === Infinity || Number.isNaN(el.duration)) {
                  el.currentTime = 1e101;
                  const onTimeUpdate = () => {
                    el.currentTime = 0;
                    el.removeEventListener('timeupdate', onTimeUpdate);
                  };
                  el.addEventListener('timeupdate', onTimeUpdate);
                }
              }}
            />
          ) : state.failed ? (
            <p className="rounded-control border border-[#F5C2BA] bg-[#FCECE9] px-3 py-2 text-xs font-medium text-[#8F2617]">
              Could not load this recording.
            </p>
          ) : (
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Loading…
            </p>
          )}
        </DialogContent>
      )}
    </Dialog>
  );
}
