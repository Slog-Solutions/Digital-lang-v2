import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Plus, Search } from 'lucide-react';
import { batchesApi, type BatchRow } from '../../lib/batches-api';
import { queryKeys } from '../../lib/query-keys';
import { PageTitle } from '@/components/layout/PageTitle';
import { Panel } from '@/components/layout/Panel';
import { Button } from '@/components/ui/button';
import { CopyButton } from '@/components/ui/copy-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

/**
 * Administrator batch listing: create batches, filter by joining status or
 * code/name, reveal/copy batch join keys, and open any batch roster.
 */
export function BatchesPage() {
  const queryClient = useQueryClient();
  const { data: batches, isLoading, isError, refetch } = useQuery({ queryKey: queryKeys.adminBatches, queryFn: batchesApi.list });

  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [joinKey, setJoinKey] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');
  const [joinFilter, setJoinFilter] = useState<'ALL' | 'OPEN' | 'CLOSED'>('ALL');

  const create = useMutation({
    mutationFn: () => batchesApi.create({ code: code.trim(), name: name.trim(), joinKey: joinKey.trim() }),
    onSuccess: () => {
      setOpen(false);
      setCode('');
      setName('');
      setJoinKey('');
      setError(null);
      void queryClient.invalidateQueries({ queryKey: queryKeys.adminBatches });
    },
    onError: (err) => setError(err instanceof Error ? err.message : 'Failed to create batch'),
  });

  function toggleReveal(id: string): void {
    setRevealed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (batches ?? []).filter((b) => {
      if (joinFilter === 'OPEN' && !b.joinOpen) return false;
      if (joinFilter === 'CLOSED' && b.joinOpen) return false;
      if (!q) return true;
      return b.code.toLowerCase().includes(q) || b.name.toLowerCase().includes(q);
    });
  }, [batches, search, joinFilter]);

  const hasFilters = joinFilter !== 'ALL' || search.trim() !== '';

  return (
    <div>
      <PageTitle
        title="Batches"
        subtitle="Create training batches, manage join keys and view teacher and student rosters"
        breadcrumbs={[{ label: 'Lab control', to: '/dashboard' }, { label: 'Batches' }]}
        actions={
          <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setError(null); }}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus aria-hidden />
                New Batch
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>New Batch</DialogTitle>
                <DialogDescription>Set a batch code and an initial join key for student enrollment.</DialogDescription>
              </DialogHeader>
              <form
                className="space-y-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (code.trim().length < 3 || !name.trim() || joinKey.trim().length < 6) return;
                  create.mutate();
                }}
              >
                <div className="space-y-1.5">
                  <Label htmlFor="nb-code">Batch ID</Label>
                  <Input id="nb-code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. ACTC-B02" required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="nb-name">Name</Label>
                  <Input id="nb-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. ACTC Batch 02" required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="nb-key">Batch Key</Label>
                  <Input id="nb-key" value={joinKey} onChange={(e) => setJoinKey(e.target.value)} placeholder="At least 6 characters" required />
                  <p className="text-xs text-muted-foreground">Read this key to students so they can join the batch.</p>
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
                  <Button type="submit" disabled={create.isPending || code.trim().length < 3 || !name.trim() || joinKey.trim().length < 6}>
                    {create.isPending ? 'Creating…' : 'Create batch'}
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
            Unable to load batches.
          </span>
          <Button type="button" size="sm" variant="outline" onClick={() => void refetch()}>
            Retry
          </Button>
        </div>
      )}

      <Panel flush>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-4 py-3">
          <p className="text-xs text-muted-foreground tabular-nums">
            <strong className="font-semibold text-foreground">{filtered.length}</strong> batch{filtered.length === 1 ? '' : 'es'} configured
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-60">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search batch code or name…"
                aria-label="Search batches"
                className="h-8 pl-8 text-xs"
              />
            </div>
            <NativeSelect
              compact
              className="w-36"
              value={joinFilter}
              onChange={(e) => setJoinFilter(e.target.value as 'ALL' | 'OPEN' | 'CLOSED')}
              aria-label="Filter by joining status"
            >
              <option value="ALL">All joining</option>
              <option value="OPEN">Open only</option>
              <option value="CLOSED">Closed only</option>
            </NativeSelect>
          </div>
        </div>

        {isLoading ? (
          <p className="px-4 py-6 text-xs text-muted-foreground">Loading batches…</p>
        ) : (
          <div data-flush-table>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Batch Key</TableHead>
                  <TableHead>Students</TableHead>
                  <TableHead>Teachers</TableHead>
                  <TableHead>Joining</TableHead>
                  <TableHead className="text-right">Roster</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((b: BatchRow) => {
                  const isRevealed = revealed.has(b.id);
                  return (
                    <TableRow key={b.id}>
                      <TableCell>
                        <Link to={`/admin/batches/${b.id}`} className="font-mono font-semibold text-brand hover:underline">
                          {b.code}
                        </Link>
                      </TableCell>
                      <TableCell className="font-medium text-foreground">{b.name}</TableCell>
                      <TableCell>
                        <div className="inline-flex items-center gap-1">
                          <span className="font-mono text-xs">{isRevealed ? b.joinKey : '••••••••'}</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => toggleReveal(b.id)}
                            aria-label={isRevealed ? `Hide key for ${b.code}` : `Reveal key for ${b.code}`}
                            title={isRevealed ? 'Hide batch key' : 'Reveal batch key'}
                          >
                            {isRevealed ? <EyeOff className="h-3.5 w-3.5" aria-hidden /> : <Eye className="h-3.5 w-3.5" aria-hidden />}
                          </Button>
                          {b.joinKey && <CopyButton value={b.joinKey} label={`batch key for ${b.code}`} />}
                        </div>
                      </TableCell>
                      <TableCell className="tabular-nums">{b._count.enrollments}</TableCell>
                      <TableCell className="tabular-nums">{b._count.teachers ?? 0}</TableCell>
                      <TableCell>
                        <Badge variant={b.joinOpen ? 'success' : 'secondary'}>{b.joinOpen ? 'Open' : 'Closed'}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button asChild size="sm" variant="outline">
                          <Link to={`/admin/batches/${b.id}`}>Manage roster &rarr;</Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="py-8 text-center text-xs text-muted-foreground">
                      {hasFilters ? (
                        <span>
                          No batches match your filter.{' '}
                          <button
                            type="button"
                            className="font-semibold text-brand hover:underline"
                            onClick={() => {
                              setSearch('');
                              setJoinFilter('ALL');
                            }}
                          >
                            Reset filters
                          </button>
                        </span>
                      ) : (
                        'No batches configured yet.'
                      )}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </Panel>
    </div>
  );
}
