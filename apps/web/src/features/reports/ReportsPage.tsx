import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { exercisesApi } from '../../lib/exercises-api';
import { dictionaryReportsApi } from '../../lib/dictionary-reports-api';
import { getRuntimeConfig } from '../../lib/runtime-config';
import { useAuthStore } from '../../stores/auth-store';
import { queryKeys } from '../../lib/query-keys';
import { PageTitle } from '@/components/layout/PageTitle';
import { Panel } from '@/components/layout/Panel';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

async function downloadReport(path: string, filename: string): Promise<void> {
  const { serverUrl } = getRuntimeConfig();
  const token = useAuthStore.getState().accessToken;
  const res = await fetch(`${serverUrl}/api${path}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  if (!res.ok) throw new Error(`Report generation failed (${res.status})`);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function ReportsPage() {
  const { data: exercises } = useQuery({ queryKey: queryKeys.exercises, queryFn: exercisesApi.list });
  const [exerciseId, setExerciseId] = useState('');
  const [busy, setBusy] = useState<'xlsx' | 'pdf' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const query = exerciseId ? `?exerciseId=${exerciseId}` : '';

  async function download(kind: 'xlsx' | 'pdf'): Promise<void> {
    setBusy(kind);
    setError(null);
    try {
      await downloadReport(`/reports/attempts.${kind}${query}`, `attempts-report.${kind}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Download failed');
    } finally {
      setBusy(null);
    }
  }

  return (
    <div>
      <PageTitle
        title="Reports"
        subtitle="Export attempt results and convert top student dictionary lookups into vocabulary practice"
        breadcrumbs={[{ label: 'Lab control', to: '/dashboard' }, { label: 'Reports' }]}
      />

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
        <Panel title="Attempts Report" description="Every student, exercise, score and audited override">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="rep-ex">Exercise scope</Label>
              <Select value={exerciseId || 'all'} onValueChange={(v) => setExerciseId(v === 'all' ? '' : v)}>
                <SelectTrigger id="rep-ex" className="max-w-md">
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
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => void download('xlsx')} disabled={busy !== null}>
                {busy === 'xlsx' ? 'Generating…' : 'Download XLSX'}
              </Button>
              <Button variant="outline" onClick={() => void download('pdf')} disabled={busy !== null}>
                {busy === 'pdf' ? 'Generating…' : 'Download PDF'}
              </Button>
            </div>
            {error && (
              <p role="alert" className="rounded-control border border-[#F5C2BA] bg-[#FCECE9] px-3 py-2 text-xs font-medium text-[#8F2617]">
                {error}
              </p>
            )}
          </div>
        </Panel>

        <DictionaryLookupsReport />
      </div>
    </div>
  );
}

function DictionaryLookupsReport() {
  const queryClient = useQueryClient();
  const [days, setDays] = useState(7);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [title, setTitle] = useState('');
  const [exported, setExported] = useState<{ exerciseId: string; itemCount: number } | null>(null);

  const { data: words, isError } = useQuery({
    queryKey: queryKeys.dictionaryTopWords(days),
    queryFn: () => dictionaryReportsApi.topWords(days),
  });

  const exportMutation = useMutation({
    mutationFn: () => dictionaryReportsApi.exportToItemBank(title.trim(), Array.from(picked)),
    onSuccess: (result) => {
      setExported(result);
      setPicked(new Set());
      setTitle('');
      void queryClient.invalidateQueries({ queryKey: queryKeys.exercises });
    },
  });

  function togglePick(word: string): void {
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(word)) next.delete(word);
      else next.add(word);
      return next;
    });
  }

  return (
    <Panel title="Dictionary Lookups" description="Top looked-up vocabulary words (exportable to a Vocabulary Test)">
      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="dict-days">Time window</Label>
          <Select value={String(days)} onValueChange={(v) => setDays(Number(v))}>
            <SelectTrigger id="dict-days" className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="max-h-60 divide-y divide-hairline overflow-y-auto rounded-control border border-hairline">
          {words?.length === 0 && <p className="px-3 py-4 text-xs text-muted-foreground">No lookups recorded in this period.</p>}
          {words?.map((row) => (
            <label key={row.word} className="flex cursor-pointer items-center gap-2.5 px-3 py-2 text-sm hover:bg-muted/40">
              <Checkbox checked={picked.has(row.word)} onCheckedChange={() => togglePick(row.word)} />
              <span className="flex-1 font-medium text-foreground">{row.word}</span>
              <span className="text-xs text-muted-foreground tabular-nums">{row.count}&times;</span>
            </label>
          ))}
          {isError && <p className="px-3 py-3 text-xs text-destructive">Could not load the dictionary report.</p>}
        </div>

        {picked.size > 0 && (
          <div className="space-y-2 border-t border-hairline pt-3">
            <Label htmlFor="dict-export-title">New Vocabulary Test title</Label>
            <div className="flex flex-wrap gap-2">
              <Input
                id="dict-export-title"
                className="min-w-[200px] flex-1"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Words the class struggled with"
                maxLength={120}
              />
              <Button size="sm" disabled={!title.trim() || exportMutation.isPending} onClick={() => exportMutation.mutate()}>
                {exportMutation.isPending ? 'Adding…' : `Add ${picked.size} word${picked.size === 1 ? '' : 's'}`}
              </Button>
            </div>
            {exportMutation.isError && (
              <p className="text-xs text-destructive">
                {exportMutation.error instanceof Error ? exportMutation.error.message : 'Export failed'}
              </p>
            )}
          </div>
        )}

        {exported && (
          <p className="rounded-control border border-[#B8DEC6] bg-[#E7F4EC] px-3 py-2 text-xs font-medium text-[#0F5A2E]">
            Created a Vocabulary Test with {exported.itemCount} word(s) — find it under Exercises.
          </p>
        )}
      </div>
    </Panel>
  );
}
