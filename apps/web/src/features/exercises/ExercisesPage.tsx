import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ActivityType } from '@lab/shared';
import { exercisesApi } from '../../lib/exercises-api';
import { contentPackagesApi } from '../../lib/content-packages-api';
import { queryKeys } from '../../lib/query-keys';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PageTitle } from '../../components/layout/PageTitle';
import { Panel } from '../../components/layout/Panel';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

// The three assessment types this pass builds real authoring for. Other
// registered ActivityTypes (round table, telephone, ...) are authored
// through the Session Builder instead — see SessionBuilderPage.
const ASSESSMENT_TYPES = [ActivityType.VOCABULARY_TEST, ActivityType.CONTENT_EXERCISE, ActivityType.PRONUNCIATION];

const EXERCISE_TYPE_LABELS: Record<string, string> = {
  [ActivityType.VOCABULARY_TEST]: 'Vocabulary test',
  [ActivityType.CONTENT_EXERCISE]: 'Content exercise',
  [ActivityType.PRONUNCIATION]: 'Pronunciation',
};

const VOICE_LABELS: Record<'en_GB' | 'en_US', string> = {
  en_GB: 'British English (en_GB)',
  en_US: 'American English (en_US)',
};

export function ExercisesPage() {
  const queryClient = useQueryClient();
  const { data: exercises, isLoading } = useQuery({ queryKey: queryKeys.exercises, queryFn: exercisesApi.list });
  const { data: packages } = useQuery({ queryKey: queryKeys.contentPackages, queryFn: contentPackagesApi.list });

  const [open, setOpen] = useState(false);
  const [type, setType] = useState<string>(ActivityType.VOCABULARY_TEST);
  const [title, setTitle] = useState('');
  const [gradeLevel, setGradeLevel] = useState('A1');
  const [contentPackageId, setContentPackageId] = useState('');
  const [sourceText, setSourceText] = useState('');
  const [voice, setVoice] = useState<'en_US' | 'en_GB'>('en_GB');
  const [error, setError] = useState<string | null>(null);

  const create = useMutation({
    mutationFn: () => {
      let config: unknown;
      if (type === ActivityType.VOCABULARY_TEST) {
        // Placeholder single item so zVocabularyTestConfig validates —
        // the real bank is built on the detail page via word-list import
        // or manual entry, then "Enable test-bank sampling" switches this
        // config over to itemBankId mode.
        config = { items: [{ prompt: title, answer: '(edit on the exercise page)' }], shuffleItems: true };
      } else if (type === ActivityType.CONTENT_EXERCISE) {
        config = { contentPackageId, gradeLevel };
      } else {
        config = { sourceText, voice };
      }
      return exercisesApi.create({ type: type as never, title, config });
    },
    onSuccess: () => {
      setOpen(false);
      setTitle('');
      void queryClient.invalidateQueries({ queryKey: queryKeys.exercises });
    },
    onError: (err) => setError(err instanceof Error ? err.message : 'Failed to create exercise'),
  });

  return (
    <div className="space-y-4">
      <PageTitle
        title="Exercises"
        subtitle="Vocabulary tests, content exercises, and pronunciation activities."
        actions={
          <Dialog
            open={open}
            onOpenChange={(next) => {
              setOpen(next);
              if (!next) setError(null);
            }}
          >
            <DialogTrigger asChild>
              <Button size="sm">New Exercise</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>New Exercise</DialogTitle>
                <DialogDescription>Choose an assessment type and configure its initial title.</DialogDescription>
              </DialogHeader>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label>Type</Label>
                  <Select value={type} onValueChange={setType}>
                    <SelectTrigger aria-label="Exercise type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ASSESSMENT_TYPES.map((t) => (
                        <SelectItem key={t} value={t}>
                          {EXERCISE_TYPE_LABELS[t] ?? t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="new-exercise-title">Title</Label>
                  <Input id="new-exercise-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Unit 3 Vocabulary Check" />
                </div>

                {type === ActivityType.CONTENT_EXERCISE && (
                  <>
                    <div className="space-y-1.5">
                      <Label>Content Package</Label>
                      <Select value={contentPackageId} onValueChange={setContentPackageId}>
                        <SelectTrigger aria-label="Content package">
                          <SelectValue placeholder="Select a package" />
                        </SelectTrigger>
                        <SelectContent>
                          {packages?.map((p) => (
                            <SelectItem key={p.id} value={p.id}>
                              {p.title}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="new-exercise-level">Grade / CEFR level</Label>
                      <Input id="new-exercise-level" value={gradeLevel} onChange={(e) => setGradeLevel(e.target.value)} />
                    </div>
                  </>
                )}

                {type === ActivityType.PRONUNCIATION && (
                  <>
                    <div className="space-y-1.5">
                      <Label htmlFor="new-exercise-source">Source text</Label>
                      <Input
                        id="new-exercise-source"
                        value={sourceText}
                        onChange={(e) => setSourceText(e.target.value)}
                        placeholder="Text the student will pronounce"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Voice</Label>
                      <Select value={voice} onValueChange={(v) => setVoice(v as 'en_US' | 'en_GB')}>
                        <SelectTrigger aria-label="Pronunciation voice">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="en_GB">{VOICE_LABELS.en_GB}</SelectItem>
                          <SelectItem value="en_US">{VOICE_LABELS.en_US}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                )}

                {type === ActivityType.VOCABULARY_TEST && (
                  <p className="text-xs text-muted-foreground">
                    Items are added on the next page (manual entry or word-list import).
                  </p>
                )}

                {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={() => create.mutate()}
                  disabled={create.isPending || !title || (type === ActivityType.CONTENT_EXERCISE && !contentPackageId)}
                >
                  {create.isPending ? 'Creating…' : 'Create'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      <Panel flush>
        {isLoading ? (
          <p className="p-4 text-sm text-muted-foreground">Loading…</p>
        ) : (
          <div data-flush-table>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {exercises?.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="py-8 text-center text-sm text-muted-foreground">
                      No exercises created yet.
                    </TableCell>
                  </TableRow>
                )}
                {exercises?.map((ex) => (
                  <TableRow key={ex.id}>
                    <TableCell>
                      <Link to={`/exercises/${ex.id}`} className="font-medium text-brand hover:underline">
                        {ex.title}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{EXERCISE_TYPE_LABELS[ex.type] ?? ex.type}</Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground tabular-nums">{ex.itemBank?._count.items ?? '—'}</TableCell>
                    <TableCell className="text-xs text-muted-foreground tabular-nums">{new Date(ex.createdAt).toLocaleDateString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Panel>
    </div>
  );
}
