import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, Eye, EyeOff, Plus } from 'lucide-react';
import { batchesApi } from '../../lib/batches-api';
import { usersApi } from '../../lib/users-api';
import { queryKeys } from '../../lib/query-keys';
import { UserRole } from '@lab/shared';
import { PageTitle } from '@/components/layout/PageTitle';
import { Panel } from '@/components/layout/Panel';
import { ConfirmDialog } from '../lab/class-control/dialogs';
import { Button } from '@/components/ui/button';
import { CopyButton } from '@/components/ui/copy-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

/**
 * Batch detail & roster management: edit batch key/joining state, assign
 * authorized teachers, enroll/unenroll students, and confirm destructive removals.
 */
export function BatchDetailPage() {
  const { id } = useParams<{ id: string }>();
  const batchId = id!;
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: batch, isLoading } = useQuery({ queryKey: queryKeys.adminBatch(batchId), queryFn: () => batchesApi.get(batchId) });
  const { data: students } = useQuery({ queryKey: queryKeys.adminBatchStudents(batchId), queryFn: () => batchesApi.listStudents(batchId) });
  const { data: allTeachers, isError: teachersError } = useQuery({ queryKey: queryKeys.users('TEACHER'), queryFn: () => usersApi.list(UserRole.TEACHER) });
  const { data: allStudents, isError: studentsError } = useQuery({ queryKey: queryKeys.users('STUDENT'), queryFn: () => usersApi.list(UserRole.STUDENT) });

  const [keyRevealed, setKeyRevealed] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [joinKey, setJoinKey] = useState('');
  const [joinOpen, setJoinOpen] = useState(true);
  const [editError, setEditError] = useState<string | null>(null);

  const [assignOpen, setAssignOpen] = useState(false);
  const [pickedTeachers, setPickedTeachers] = useState<Set<string>>(new Set());
  const [assignError, setAssignError] = useState<string | null>(null);

  const [enrollOpen, setEnrollOpen] = useState(false);
  const [pickedStudents, setPickedStudents] = useState<Set<string>>(new Set());
  const [enrollError, setEnrollError] = useState<string | null>(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [removeTeacherTarget, setRemoveTeacherTarget] = useState<{ id: string; name: string } | null>(null);
  const [removeStudentTarget, setRemoveStudentTarget] = useState<{ id: string; name: string } | null>(null);

  function invalidateAll(): void {
    void queryClient.invalidateQueries({ queryKey: queryKeys.adminBatch(batchId) });
    void queryClient.invalidateQueries({ queryKey: queryKeys.adminBatchStudents(batchId) });
    void queryClient.invalidateQueries({ queryKey: queryKeys.adminBatches });
  }

  const openEdit = useMutation({
    mutationFn: () => batchesApi.update(batchId, { name: name.trim(), code: code.trim(), joinKey: joinKey.trim(), joinOpen }),
    onSuccess: () => {
      setEditOpen(false);
      setEditError(null);
      invalidateAll();
    },
    onError: (err) => setEditError(err instanceof Error ? err.message : 'Failed to update batch'),
  });

  const assignTeachers = useMutation({
    mutationFn: () => batchesApi.assignTeachers(batchId, Array.from(pickedTeachers)),
    onSuccess: () => {
      setAssignOpen(false);
      setPickedTeachers(new Set());
      setAssignError(null);
      invalidateAll();
    },
    onError: (err) => setAssignError(err instanceof Error ? err.message : 'Failed to assign teachers'),
  });
  const unassignTeacher = useMutation({
    mutationFn: (teacherId: string) => batchesApi.unassignTeacher(batchId, teacherId),
    onSuccess: invalidateAll,
  });

  const enrollStudents = useMutation({
    mutationFn: () => batchesApi.enrollStudents(batchId, Array.from(pickedStudents)),
    onSuccess: () => {
      setEnrollOpen(false);
      setPickedStudents(new Set());
      setEnrollError(null);
      invalidateAll();
    },
    onError: (err) => setEnrollError(err instanceof Error ? err.message : 'Failed to enrol students'),
  });
  const unenrollStudent = useMutation({
    mutationFn: (studentId: string) => batchesApi.unenrollStudent(batchId, studentId),
    onSuccess: invalidateAll,
  });

  const deleteBatch = useMutation({
    mutationFn: () => batchesApi.remove(batchId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.adminBatches });
      navigate('/admin/batches');
    },
    onError: (err) => setDeleteError(err instanceof Error ? err.message : 'Failed to delete batch'),
  });

  function toggle(set: Set<string>, setSet: (s: Set<string>) => void, targetId: string): void {
    const next = new Set(set);
    if (next.has(targetId)) next.delete(targetId);
    else next.add(targetId);
    setSet(next);
  }

  const assignedTeacherIds = new Set(batch?.teachers.map((t) => t.teacherId));
  const enrolledStudentIds = new Set(students?.map((s) => s.userId));
  const assignableTeachers = allTeachers?.filter((t) => !assignedTeacherIds.has(t.id)) ?? [];
  const enrollableStudents = allStudents?.filter((s) => !enrolledStudentIds.has(s.id)) ?? [];

  if (isLoading || !batch) return <p className="text-sm text-muted-foreground">Loading batch details…</p>;

  return (
    <div>
      <PageTitle
        title={`${batch.code} — ${batch.name}`}
        subtitle="Batch roster, join key and instructor assignment"
        breadcrumbs={[{ label: 'Lab control', to: '/dashboard' }, { label: 'Batches', to: '/admin/batches' }, { label: batch.code }]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild size="sm" variant="outline">
              <Link to="/admin/batches">
                <ChevronLeft aria-hidden />
                All batches
              </Link>
            </Button>

            <Dialog
              open={editOpen}
              onOpenChange={(v) => {
                setEditOpen(v);
                if (v) {
                  setName(batch.name);
                  setCode(batch.code);
                  setJoinKey(batch.joinKey ?? '');
                  setJoinOpen(batch.joinOpen);
                  setEditError(null);
                }
              }}
            >
              <DialogTrigger asChild>
                <Button size="sm" variant="outline">
                  Edit Batch
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Edit Batch</DialogTitle>
                </DialogHeader>
                <form
                  className="space-y-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!name.trim() || !code.trim() || !joinKey.trim()) return;
                    openEdit.mutate();
                  }}
                >
                  <div className="space-y-1.5">
                    <Label htmlFor="eb-code">Batch ID</Label>
                    <Input id="eb-code" value={code} onChange={(e) => setCode(e.target.value)} required />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="eb-name">Name</Label>
                    <Input id="eb-name" value={name} onChange={(e) => setName(e.target.value)} required />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="eb-key">Batch Key</Label>
                    <Input id="eb-key" value={joinKey} onChange={(e) => setJoinKey(e.target.value)} required />
                  </div>
                  <label className="flex items-center gap-2 text-sm">
                    <Checkbox checked={joinOpen} onCheckedChange={(v) => setJoinOpen(v === true)} />
                    Accept new self-joins
                  </label>
                  {editError && (
                    <p role="alert" className="rounded-control border border-[#F5C2BA] bg-[#FCECE9] px-3 py-2 text-xs font-medium text-[#8F2617]">
                      {editError}
                    </p>
                  )}
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setEditOpen(false)} disabled={openEdit.isPending}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={openEdit.isPending || !name.trim() || !code.trim() || !joinKey.trim()}>
                      {openEdit.isPending ? 'Saving…' : 'Save changes'}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>

            <Dialog open={deleteOpen} onOpenChange={(v) => { setDeleteOpen(v); if (!v) setDeleteError(null); }}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline" className="border-[#E3B5AE] text-[#8F2617] hover:bg-[#FCECE9] hover:text-[#8F2617]">
                  Delete Batch
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Delete {batch.code}?</DialogTitle>
                </DialogHeader>
                <p className="text-sm text-muted-foreground">
                  This removes the batch, its teacher assignments and student enrollments. A batch with any class sessions cannot be deleted.
                </p>
                {deleteError && (
                  <p role="alert" className="rounded-control border border-[#F5C2BA] bg-[#FCECE9] px-3 py-2 text-xs font-medium text-[#8F2617]">
                    {deleteError}
                  </p>
                )}
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setDeleteOpen(false)} disabled={deleteBatch.isPending}>
                    Cancel
                  </Button>
                  <Button variant="destructive" onClick={() => deleteBatch.mutate()} disabled={deleteBatch.isPending}>
                    {deleteBatch.isPending ? 'Deleting…' : 'Delete batch'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        }
      />

      {/* Batch Key & Summary Strip */}
      <section className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-card border border-hairline bg-card px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant={batch.joinOpen ? 'success' : 'secondary'}>{batch.joinOpen ? 'Joining open' : 'Joining closed'}</Badge>
          <span className="text-xs text-muted-foreground">Batch key:</span>
          <div className="inline-flex items-center gap-1.5 rounded-control border border-[#B8D0C4] bg-brand-soft px-2.5 py-1 text-brand">
            <span className="font-mono text-sm font-bold tracking-wider">
              {batch.joinKey ? (keyRevealed ? batch.joinKey : '••••••••') : '—'}
            </span>
            {batch.joinKey && (
              <>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="h-6 w-6 text-brand"
                  onClick={() => setKeyRevealed((v) => !v)}
                  aria-label={keyRevealed ? 'Hide batch key' : 'Reveal batch key'}
                >
                  {keyRevealed ? <EyeOff className="h-3.5 w-3.5" aria-hidden /> : <Eye className="h-3.5 w-3.5" aria-hidden />}
                </Button>
                <CopyButton value={batch.joinKey} label="batch key" />
              </>
            )}
          </div>
        </div>
        <p className="text-xs text-muted-foreground tabular-nums">
          <strong className="font-semibold text-foreground">{batch.teachers.length}</strong> teacher{batch.teachers.length === 1 ? '' : 's'} ·{' '}
          <strong className="font-semibold text-foreground">{students?.length ?? 0}</strong> student{(students?.length ?? 0) === 1 ? '' : 's'} enrolled
        </p>
      </section>

      <div className="space-y-4">
        <Panel
          flush
          title="Assigned teachers"
          actions={
            <Dialog open={assignOpen} onOpenChange={(v) => { setAssignOpen(v); if (!v) setAssignError(null); }}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus aria-hidden />
                  Assign teachers
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Assign teachers to {batch.code}</DialogTitle>
                </DialogHeader>
                <div className="max-h-64 space-y-1 overflow-y-auto rounded-control border border-border p-2">
                  {assignableTeachers.map((t) => (
                    <label key={t.id} className="flex cursor-pointer items-center gap-2 rounded-control px-2 py-1.5 text-sm hover:bg-accent/50">
                      <Checkbox checked={pickedTeachers.has(t.id)} onCheckedChange={() => toggle(pickedTeachers, setPickedTeachers, t.id)} />
                      <span className="flex-1">{t.fullName}</span>
                      <span className="font-mono text-xs text-muted-foreground">{t.serviceNumber}</span>
                    </label>
                  ))}
                  {teachersError && (
                    <p className="p-1.5 text-xs text-destructive">Couldn&apos;t load the teacher list — try reopening this dialog.</p>
                  )}
                  {!teachersError && assignableTeachers.length === 0 && (
                    <p className="p-1.5 text-xs text-muted-foreground">All teachers are already assigned.</p>
                  )}
                </div>
                {assignError && <p className="text-sm text-destructive">{assignError}</p>}
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setAssignOpen(false)} disabled={assignTeachers.isPending}>
                    Cancel
                  </Button>
                  <Button onClick={() => assignTeachers.mutate()} disabled={assignTeachers.isPending || pickedTeachers.size === 0}>
                    {assignTeachers.isPending ? 'Assigning…' : 'Assign'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          }
        >
          <div data-flush-table>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Service No.</TableHead>
                  <TableHead>Assigned</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {batch.teachers.map((t) => (
                  <TableRow key={t.teacherId}>
                    <TableCell className="font-medium text-foreground">{t.teacher.fullName}</TableCell>
                    <TableCell className="font-mono">{t.teacher.serviceNumber}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{new Date(t.assignedAt).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-[#8F2617] hover:bg-[#FCECE9] hover:text-[#8F2617]"
                        onClick={() => setRemoveTeacherTarget({ id: t.teacherId, name: t.teacher.fullName })}
                      >
                        Remove
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {batch.teachers.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="py-6 text-center text-xs text-muted-foreground">
                      No teacher assigned yet — this batch is invisible to teachers until one is assigned.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </Panel>

        <Panel
          flush
          title="Enrolled students"
          actions={
            <Dialog open={enrollOpen} onOpenChange={(v) => { setEnrollOpen(v); if (!v) setEnrollError(null); }}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline">
                  <Plus aria-hidden />
                  Enrol students
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Enrol students in {batch.code}</DialogTitle>
                </DialogHeader>
                <div className="max-h-64 space-y-1 overflow-y-auto rounded-control border border-border p-2">
                  {enrollableStudents.map((s) => (
                    <label key={s.id} className="flex cursor-pointer items-center gap-2 rounded-control px-2 py-1.5 text-sm hover:bg-accent/50">
                      <Checkbox checked={pickedStudents.has(s.id)} onCheckedChange={() => toggle(pickedStudents, setPickedStudents, s.id)} />
                      <span className="flex-1">{s.fullName}</span>
                      <span className="font-mono text-xs text-muted-foreground">{s.serviceNumber}</span>
                    </label>
                  ))}
                  {studentsError && (
                    <p className="p-1.5 text-xs text-destructive">Couldn&apos;t load the student list — try reopening this dialog.</p>
                  )}
                  {!studentsError && enrollableStudents.length === 0 && (
                    <p className="p-1.5 text-xs text-muted-foreground">All students are already enrolled.</p>
                  )}
                </div>
                {enrollError && <p className="text-sm text-destructive">{enrollError}</p>}
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setEnrollOpen(false)} disabled={enrollStudents.isPending}>
                    Cancel
                  </Button>
                  <Button onClick={() => enrollStudents.mutate()} disabled={enrollStudents.isPending || pickedStudents.size === 0}>
                    {enrollStudents.isPending ? 'Enrolling…' : 'Enrol'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          }
        >
          <div data-flush-table>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Service No.</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead>Enrolled</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students?.map((s) => (
                  <TableRow key={s.userId}>
                    <TableCell className="font-medium text-foreground">{s.user.fullName}</TableCell>
                    <TableCell className="font-mono">{s.user.serviceNumber}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{s.source === 'SELF_JOIN' ? 'Self-joined' : 'Admin'}</Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{new Date(s.enrolledAt).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-[#8F2617] hover:bg-[#FCECE9] hover:text-[#8F2617]"
                        onClick={() => setRemoveStudentTarget({ id: s.userId, name: s.user.fullName })}
                      >
                        Remove
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {students?.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="py-6 text-center text-xs text-muted-foreground">
                      No students enrolled yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </Panel>
      </div>

      <ConfirmDialog
        open={!!removeTeacherTarget}
        onOpenChange={(v) => !v && setRemoveTeacherTarget(null)}
        title={`Remove ${removeTeacherTarget?.name ?? 'teacher'}?`}
        description={`This teacher will no longer see or manage ${batch.code}.`}
        confirmLabel="Remove teacher"
        destructive
        onConfirm={async () => {
          if (removeTeacherTarget) await unassignTeacher.mutateAsync(removeTeacherTarget.id);
        }}
      />

      <ConfirmDialog
        open={!!removeStudentTarget}
        onOpenChange={(v) => !v && setRemoveStudentTarget(null)}
        title={`Remove ${removeStudentTarget?.name ?? 'student'}?`}
        description={`Unenrols this student from ${batch.code}.`}
        confirmLabel="Remove student"
        destructive
        onConfirm={async () => {
          if (removeStudentTarget) await unenrollStudent.mutateAsync(removeStudentTarget.id);
        }}
      />
    </div>
  );
}
