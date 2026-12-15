import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, Plus, Search } from 'lucide-react';
import { UserRole } from '@lab/shared';
import { usersApi, type UserRow } from '../../lib/users-api';
import { queryKeys } from '../../lib/query-keys';
import { PageTitle } from '@/components/layout/PageTitle';
import { Panel } from '@/components/layout/Panel';
import { ConfirmDialog } from '../lab/class-control/dialogs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

const ROLE_TABS = ['ALL', UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT] as const;

const ROLE_LABELS: Record<UserRole, { label: string; variant: 'default' | 'info' | 'outline' }> = {
  [UserRole.ADMIN]: { label: 'Administrator', variant: 'default' },
  [UserRole.TEACHER]: { label: 'Teacher', variant: 'info' },
  [UserRole.STUDENT]: { label: 'Student', variant: 'outline' },
};

/**
 * Administrator user management: create accounts, filter by role/status,
 * search by service number/name/rank, reset passwords, and deactivate/reactivate
 * with confirmation on deactivation.
 */
export function UsersPage() {
  const queryClient = useQueryClient();
  const [roleFilter, setRoleFilter] = useState<(typeof ROLE_TABS)[number]>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'DEACTIVATED'>('ALL');
  const [search, setSearch] = useState('');

  const { data: users, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.users(roleFilter === 'ALL' ? undefined : roleFilter),
    queryFn: () => usersApi.list(roleFilter === 'ALL' ? undefined : roleFilter),
  });

  const [open, setOpen] = useState(false);
  const [serviceNumber, setServiceNumber] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.STUDENT);
  const [rank, setRank] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [resetTarget, setResetTarget] = useState<UserRow | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [resetError, setResetError] = useState<string | null>(null);
  const [deactivateTarget, setDeactivateTarget] = useState<UserRow | null>(null);

  function invalidateAll(): void {
    void queryClient.invalidateQueries({ queryKey: ['users'] });
  }

  const create = useMutation({
    mutationFn: () => usersApi.create({ serviceNumber: serviceNumber.trim(), fullName: fullName.trim(), role, password, rank: rank.trim() || undefined }),
    onSuccess: () => {
      setOpen(false);
      setServiceNumber('');
      setFullName('');
      setRank('');
      setPassword('');
      setError(null);
      invalidateAll();
    },
    onError: (err) => setError(err instanceof Error ? err.message : 'Failed to create account'),
  });

  const toggleActive = useMutation({
    mutationFn: (u: UserRow) => usersApi.setActive(u.id, !u.active),
    onSuccess: invalidateAll,
  });

  const resetPassword = useMutation({
    mutationFn: () => usersApi.resetPassword(resetTarget!.id, newPassword),
    onSuccess: () => {
      setResetTarget(null);
      setNewPassword('');
      setResetError(null);
    },
    onError: (err) => setResetError(err instanceof Error ? err.message : 'Failed to reset password'),
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (users ?? []).filter((u) => {
      if (statusFilter === 'ACTIVE' && !u.active) return false;
      if (statusFilter === 'DEACTIVATED' && u.active) return false;
      if (!q) return true;
      return (
        u.serviceNumber.toLowerCase().includes(q) ||
        u.fullName.toLowerCase().includes(q) ||
        (u.rank ?? '').toLowerCase().includes(q)
      );
    });
  }, [users, statusFilter, search]);

  const hasFilters = statusFilter !== 'ALL' || search.trim() !== '' || roleFilter !== 'ALL';

  return (
    <div>
      <PageTitle
        title="Users"
        subtitle="Create administrator, teacher and student accounts, reset passwords and manage access"
        breadcrumbs={[{ label: 'Lab control', to: '/dashboard' }, { label: 'Users' }]}
        actions={
          <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setError(null); }}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus aria-hidden />
                New Account
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>New Account</DialogTitle>
                <DialogDescription>Create credentials for an administrator, instructor or student account.</DialogDescription>
              </DialogHeader>
              <form
                className="space-y-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!serviceNumber.trim() || !fullName.trim() || password.length < 8) return;
                  create.mutate();
                }}
              >
                <div className="space-y-1.5">
                  <Label htmlFor="new-user-role">Role</Label>
                  <Select value={role} onValueChange={(v) => setRole(v as UserRole)}>
                    <SelectTrigger id="new-user-role">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={UserRole.ADMIN}>Administrator</SelectItem>
                      <SelectItem value={UserRole.TEACHER}>Teacher</SelectItem>
                      <SelectItem value={UserRole.STUDENT}>Student</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="new-user-sno">Service Number</Label>
                  <Input id="new-user-sno" value={serviceNumber} onChange={(e) => setServiceNumber(e.target.value)} placeholder="e.g. STU-041" required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="new-user-name">Full Name</Label>
                  <Input id="new-user-name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="new-user-rank">Rank (optional)</Label>
                  <Input id="new-user-rank" value={rank} onChange={(e) => setRank(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="new-user-pw">Initial Password</Label>
                  <Input id="new-user-pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 8 characters" minLength={8} required />
                </div>
                {error && (
                  <p role="alert" className="rounded-control border border-[#F5C2BA] bg-[#FCECE9] px-3 py-2 text-xs font-medium text-[#8F2617]">
                    {error}
                  </p>
                )}
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={create.isPending}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={create.isPending || !serviceNumber.trim() || !fullName.trim() || password.length < 8}>
                    {create.isPending ? 'Creating…' : 'Create account'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      {isError && (
        <div role="alert" className="mb-4 flex items-center justify-between gap-3 rounded-control border border-[#F5C2BA] bg-[#FCECE9] px-4 py-2.5 text-xs font-medium text-[#8F2617]">
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />
            Unable to load accounts.
          </span>
          <Button type="button" size="sm" variant="outline" onClick={() => void refetch()}>
            Retry
          </Button>
        </div>
      )}

      <Panel flush>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-4 py-3">
          <Tabs value={roleFilter} onValueChange={(v) => setRoleFilter(v as (typeof ROLE_TABS)[number])}>
            <TabsList>
              {ROLE_TABS.map((r) => (
                <TabsTrigger key={r} value={r}>
                  {r === 'ALL' ? 'All' : ROLE_LABELS[r].label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-60">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search service no., name, rank…"
                aria-label="Search accounts"
                className="h-8 pl-8 text-xs"
              />
            </div>
            <NativeSelect
              compact
              className="w-36"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'ALL' | 'ACTIVE' | 'DEACTIVATED')}
              aria-label="Filter by status"
            >
              <option value="ALL">All statuses</option>
              <option value="ACTIVE">Active only</option>
              <option value="DEACTIVATED">Deactivated</option>
            </NativeSelect>
          </div>
        </div>

        {isLoading ? (
          <p className="px-4 py-6 text-xs text-muted-foreground">Loading accounts…</p>
        ) : (
          <div data-flush-table>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Service No.</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Rank</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((u) => {
                  const roleMeta = ROLE_LABELS[u.role];
                  return (
                    <TableRow key={u.id}>
                      <TableCell className="font-mono font-semibold text-foreground">{u.serviceNumber}</TableCell>
                      <TableCell className="font-medium text-foreground">{u.fullName}</TableCell>
                      <TableCell>
                        <Badge variant={roleMeta.variant}>{roleMeta.label}</Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{u.rank ?? '—'}</TableCell>
                      <TableCell>
                        <Badge variant={u.active ? 'success' : 'secondary'}>{u.active ? 'Active' : 'Deactivated'}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <Button size="sm" variant="outline" onClick={() => setResetTarget(u)}>
                            Reset password
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className={u.active ? 'text-[#8F2617] hover:bg-[#FCECE9] hover:text-[#8F2617]' : 'text-brand'}
                            onClick={() => (u.active ? setDeactivateTarget(u) : toggleActive.mutate(u))}
                            disabled={toggleActive.isPending}
                          >
                            {u.active ? 'Deactivate' : 'Reactivate'}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="py-8 text-center text-xs text-muted-foreground">
                      {hasFilters ? (
                        <span>
                          No accounts match your filter criteria.{' '}
                          <button
                            type="button"
                            className="font-semibold text-brand hover:underline"
                            onClick={() => {
                              setRoleFilter('ALL');
                              setStatusFilter('ALL');
                              setSearch('');
                            }}
                          >
                            Reset filters
                          </button>
                        </span>
                      ) : (
                        'No accounts created yet.'
                      )}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </Panel>

      <Dialog open={!!resetTarget} onOpenChange={(openState) => { if (!openState) { setResetTarget(null); setResetError(null); setNewPassword(''); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset Password — {resetTarget?.fullName}</DialogTitle>
            <DialogDescription>Set a new password for {resetTarget?.serviceNumber}.</DialogDescription>
          </DialogHeader>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (newPassword.length < 8) return;
              resetPassword.mutate();
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="reset-user-pw">New password</Label>
              <Input id="reset-user-pw" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Min 8 characters" minLength={8} required />
            </div>
            {resetError && (
              <p role="alert" className="rounded-control border border-[#F5C2BA] bg-[#FCECE9] px-3 py-2 text-xs font-medium text-[#8F2617]">
                {resetError}
              </p>
            )}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setResetTarget(null)} disabled={resetPassword.isPending}>
                Cancel
              </Button>
              <Button type="submit" disabled={resetPassword.isPending || newPassword.length < 8}>
                {resetPassword.isPending ? 'Saving…' : 'Update password'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deactivateTarget}
        onOpenChange={(v) => !v && setDeactivateTarget(null)}
        title={`Deactivate ${deactivateTarget?.serviceNumber ?? 'account'}?`}
        description={`${deactivateTarget?.fullName ?? 'This user'} will not be able to sign into any workstation until reactivated.`}
        confirmLabel="Deactivate"
        destructive
        onConfirm={async () => {
          if (deactivateTarget) await toggleActive.mutateAsync(deactivateTarget);
        }}
      />
    </div>
  );
}
