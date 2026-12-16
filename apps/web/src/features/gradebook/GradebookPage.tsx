import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { gradebookApi, type AttemptRow } from '../../lib/gradebook-api';
import { exercisesApi } from '../../lib/exercises-api';
import { queryKeys } from '../../lib/query-keys';
import { PageTitle } from '@/components/layout/PageTitle';
import { Panel } from '@/components/layout/Panel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

const ATTEMPT_STATUS_META: Record<string, { label: string; variant: 'success' | 'info' | 'secondary' }> = {
  SCORED: { label: 'Scored', variant: 'success' },
  SUBMITTED: { label: 'Submitted', variant: 'info' },
  IN_PROGRESS: { label: 'In progress', variant: 'secondary' },
};

/**
 * Audited gradebook across all exercises. Every manual score edit records a
 * ScoreOverride with reason via gradebookApi.override().
 */
export function GradebookPage() {
  const queryClient = useQueryClient();
  const [exerciseId, setExerciseId] = useState<string>('');
  const [status, setStatus] = useState<string>('');
  const { data: exercises } = useQuery({ queryKey: queryKeys.exercises, queryFn: exercisesApi.list });
  const filter = { exerciseId: exerciseId || undefined, status: status || undefined };
  const { data: attempts, isLoading } = useQuery({
    queryKey: queryKeys.gradebookAttempts(filter),
    queryFn: () => gradebookApi.listAttempts(filter),
  });

  const [overrideTarget, setOverrideTarget] = useState<AttemptRow | null>(null);
  const [newScore, setNewScore] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  const override = useMutation({
    mutationFn: () => gradebookApi.override(overrideTarget!.id, Number(newScore), reason.trim()),
    onSuccess: () => {
      setOverrideTarget(null);
      setNewScore('');
      setReason('');
      setError(null);
      void queryClient.invalidateQueries({ queryKey: ['gradebook'] });
    },
    onError: (err) => setError(err instanceof Error ? err.message : 'Override failed'),
  });

  const hasFilters = Boolean(exerciseId || status);

  return (
    <div>
      <PageTitle
        title="Gradebook"
        subtitle="Every student attempt across exercises — edits are recorded as audited score overrides"
        breadcrumbs={[{ label: 'Lab control', to: '/dashboard' }, { label: 'Gradebook' }]}
      />

      <Panel flush>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <Select value={exerciseId || 'all'} onValueChange={(v) => setExerciseId(v === 'all' ? '' : v)}>
              <SelectTrigger className="h-8 w-64 text-xs" aria-label="Filter by exercise">
                <SelectValue placeholder="All exercises" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All exercises</SelectItem>
                {exercises?.map((ex) => (
                  <SelectItem key={ex.id} value={ex.id}>
                    {ex.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={status || 'all'} onValueChange={(v) => setStatus(v === 'all' ? '' : v)}>
              <SelectTrigger className="h-8 w-44 text-xs" aria-label="Filter by status">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="IN_PROGRESS">In progress</SelectItem>
                <SelectItem value="SUBMITTED">Submitted</SelectItem>
                <SelectItem value="SCORED">Scored</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {attempts && (
            <span className="text-xs text-muted-foreground tabular-nums">
              {attempts.length} attempt{attempts.length === 1 ? '' : 's'}
            </span>
          )}
        </div>

        {isLoading ? (
          <p className="px-4 py-6 text-xs text-muted-foreground">Loading gradebook attempts…</p>
        ) : (
          <div data-flush-table>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Exercise</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {attempts?.map((a) => {
                  const pct = a.rawScore !== null && a.maxScore ? Math.round((a.rawScore / a.maxScore) * 100) : null;
                  const meta = ATTEMPT_STATUS_META[a.status] ?? { label: a.status, variant: 'secondary' as const };
                  return (
                    <TableRow key={a.id}>
                      <TableCell>
                        <p className="font-medium text-foreground">{a.student.fullName}</p>
                        <p className="font-mono text-[11px] text-muted-foreground">{a.student.serviceNumber}</p>
                      </TableCell>
                      <TableCell className="max-w-[260px] truncate">{a.exercise.title}</TableCell>
                      <TableCell className="tabular-nums">
                        {pct !== null ? <span className="font-semibold">{pct}%</span> : '—'}
                        {a.scoreOverride && (
                          <Badge variant="warning" className="ml-2">
                            Overridden
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={meta.variant}>{meta.label}</Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground tabular-nums">
                        {a.submittedAt ? new Date(a.submittedAt).toLocaleString() : '—'}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setOverrideTarget(a);
                            setNewScore(String(pct ?? ''));
                            setReason('');
                            setError(null);
                          }}
                        >
                          Edit score
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {attempts && attempts.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="py-8 text-center text-xs text-muted-foreground">
                      {hasFilters ? (
                        <span>
                          No attempts match these filters.{' '}
                          <button
                            type="button"
                            className="font-semibold text-brand hover:underline"
                            onClick={() => {
                              setExerciseId('');
                              setStatus('');
                            }}
                          >
                            Reset filters
                          </button>
                        </span>
                      ) : (
                        'No student attempts recorded yet. Student submissions will appear here once exercises are started.'
                      )}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </Panel>

      <Dialog open={!!overrideTarget} onOpenChange={(open) => { if (!open) { setOverrideTarget(null); setError(null); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Score — {overrideTarget?.student.fullName}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="gb-score">New score (%)</Label>
              <Input id="gb-score" type="number" min={0} max={100} value={newScore} onChange={(e) => setNewScore(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="gb-reason">Reason (required — audit trail)</Label>
              <Textarea id="gb-reason" value={reason} onChange={(e) => setReason(e.target.value)} rows={3} />
            </div>
            {error && (
              <p role="alert" className="rounded-control border border-[#F5C2BA] bg-[#FCECE9] px-3 py-2 text-xs font-medium text-[#8F2617]">
                {error}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOverrideTarget(null)} disabled={override.isPending}>
              Cancel
            </Button>
            <Button onClick={() => override.mutate()} disabled={override.isPending || !reason.trim() || newScore === ''}>
              {override.isPending ? 'Saving…' : 'Save override'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
