import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Mic, Star, CheckCircle2, PlayCircle, Loader2, AlertTriangle } from 'lucide-react';
import { exercisesApi } from '../../lib/exercises-api';
import { gradebookApi, type AttemptRow } from '../../lib/gradebook-api';
import { pronunciationApi, base64ToAudioUrl } from '../../lib/pronunciation-api';
import { queryKeys } from '../../lib/query-keys';
import { PageTitle } from '../../components/layout/PageTitle';
import { Panel } from '../../components/layout/Panel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

const ATTEMPT_STATUS_LABELS: Record<string, string> = {
  SCORED: 'Scored',
  SUBMITTED: 'Submitted',
  IN_PROGRESS: 'In progress',
};

const VOICE_LABELS: Record<string, string> = {
  en_GB: 'British English (en_GB)',
  en_US: 'American English (en_US)',
};

interface PronunciationConfig {
  sourceText: string;
  voice: 'en_US' | 'en_GB';
  ipaAssetId?: string;
  modelAudioAssetId?: string;
}

/** The student's 1-5 self-rating. There is no separate selfAssessedScore
 * field anywhere in the API — AttemptsService.submitPronunciation stores it
 * straight into Attempt.rawScore on the activity's native 0-5 scale (see
 * schema.prisma's Attempt comment), so it only reads as a self-score before
 * a teacher's ScoreOverride replaces rawScore with a 0-100 value. */
function selfScoreOf(attempt: AttemptRow): number | null {
  if (attempt.scoreOverride) return null;
  if (attempt.rawScore === null || attempt.maxScore !== 5) return null;
  return attempt.rawScore;
}

/** Attempt detail view used in the inline review dialog. Shows student
 * recording playback, self-score, and teacher score override. */
function AttemptReviewDialog({
  attempt,
  onClose,
}: {
  attempt: AttemptRow | null;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [newScore, setNewScore] = useState('');
  const [reason, setReason] = useState('');
  const [overrideError, setOverrideError] = useState<string | null>(null);
  const urlRef = useRef<string | null>(null);

  // Load student recording as blob URL when dialog opens
  useEffect(() => {
    if (!attempt) return;
    // Clean up previous blob
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
      setAudioUrl(null);
    }

    // First try loading the full attempt details to find recordings
    setAudioLoading(true);
    gradebookApi
      .getAttempt(attempt.id)
      .then((full: unknown) => {
        const f = full as {
          // Server orders these newest-first (gradebook.service.ts's
          // getAttempt) — a student can Improvise (re-record) any number
          // of times before submitting, so the newest READY one is the
          // take that was actually submitted, not necessarily [0].
          recordings?: Array<{ id: string; status: string }>;
        };
        const recordingId = f.recordings?.find((r) => r.status === 'ready')?.id;
        if (!recordingId) {
          setAudioLoading(false);
          return;
        }
        return gradebookApi
          .fetchRecordingBlob(recordingId)
          .then((url) => {
            urlRef.current = url;
            setAudioUrl(url);
          })
          .catch(() => {
            setAudioError('Could not load recording.');
          })
          .finally(() => setAudioLoading(false));
      })
      .catch(() => {
        setAudioLoading(false);
        setAudioError('Could not load attempt details.');
      });

    // Prefill score from current rawScore
    const pct =
      attempt.rawScore !== null && attempt.maxScore
        ? Math.round((attempt.rawScore / attempt.maxScore) * 100)
        : attempt.rawScore !== null
          ? Math.round(attempt.rawScore * 20) // 1-5 self score → 0-100%
          : '';
    setNewScore(String(pct));

    return () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, [attempt?.id]);

  const override = useMutation({
    mutationFn: () => gradebookApi.override(attempt!.id, Number(newScore), reason),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['gradebook'] });
      void queryClient.invalidateQueries({ queryKey: ['pronunciation'] });
      onClose();
    },
    onError: (err) => setOverrideError(err instanceof Error ? err.message : 'Override failed'),
  });

  if (!attempt) return null;

  const selfScore = selfScoreOf(attempt);
  const existingOverride = attempt.scoreOverride;

  return (
    <Dialog open={!!attempt} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mic className="h-4 w-4 text-brand" />
            Review — {attempt.student.fullName}
          </DialogTitle>
          <DialogDescription>{attempt.student.serviceNumber}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2 rounded-control border border-border bg-muted/30 px-4 py-3">
            <div className="flex items-center gap-1.5">
              <PlayCircle className="h-4 w-4 text-muted-foreground" />
              <p className="text-sm font-medium">Student Recording</p>
            </div>
            {audioLoading && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading recording…
              </div>
            )}
            {audioError && (
              <div className="flex items-center gap-1.5 text-xs text-status-pending">
                <AlertTriangle className="h-3.5 w-3.5" /> {audioError}
              </div>
            )}
            {audioUrl && <audio controls src={audioUrl} className="w-full h-10" />}
            {!audioLoading && !audioUrl && !audioError && (
              <p className="text-xs text-muted-foreground">No recording available.</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-sm">
              <Star className="h-4 w-4 fill-[#B88224] text-[#B88224]" />
              <span className="text-muted-foreground">Student self-score:</span>
              {selfScore !== null ? (
                <span className="font-semibold tabular-nums">{selfScore}/5</span>
              ) : (
                <span className="text-muted-foreground">—</span>
              )}
            </div>
            {existingOverride && (
              <Badge variant="warning">
                Teacher score: {existingOverride.newScore}%
              </Badge>
            )}
            <Badge variant={attempt.status === 'SCORED' ? 'success' : 'secondary'}>
              {ATTEMPT_STATUS_LABELS[attempt.status] ?? attempt.status}
            </Badge>
          </div>

          {/* Teacher score override */}
          <div className="space-y-3 border-t border-border pt-3">
            <p className="text-sm font-medium">Assign Teacher Score</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="teacher-score">Score (0 – 100)</Label>
                <Input
                  id="teacher-score"
                  type="number"
                  min={0}
                  max={100}
                  value={newScore}
                  onChange={(e) => setNewScore(e.target.value)}
                  placeholder="e.g. 75"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="override-reason">Reason / feedback (required)</Label>
              <Textarea
                id="override-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Good intonation, slight vowel error on 'fox'."
                rows={3}
              />
            </div>
            {overrideError && <p className="text-sm text-destructive">{overrideError}</p>}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={() => override.mutate()}
            disabled={override.isPending || !reason.trim() || newScore === ''}
          >
            {override.isPending ? 'Saving…' : 'Save Teacher Score'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Ser 7 — Teacher review page for a single pronunciation exercise.
 * Lists every student attempt, shows self-assessment, playback button,
 * and lets the teacher assign a score via an audited ScoreOverride. */
export function PronunciationReviewPage() {
  const { id } = useParams<{ id: string }>();
  const [reviewTarget, setReviewTarget] = useState<AttemptRow | null>(null);
  const [modelAudioUrl, setModelAudioUrl] = useState<string | null>(null);
  const [ipaText, setIpaText] = useState<string | null>(null);
  const modelUrlRef = useRef<string | null>(null);

  const { data: exercise, isLoading: exLoading } = useQuery({
    queryKey: queryKeys.exercise(id!),
    queryFn: () => exercisesApi.get(id!),
  });

  const { data: attempts, isLoading: attLoading } = useQuery({
    queryKey: queryKeys.pronunciationAttempts(id!),
    queryFn: () => gradebookApi.listAttempts({ exerciseId: id! }),
    enabled: Boolean(id),
  });

  const { data: assignments } = useQuery({
    queryKey: queryKeys.gradebookAssignments({ exerciseId: id }),
    queryFn: () => gradebookApi.listAssignments({ exerciseId: id! }),
    enabled: Boolean(id),
  });

  // Load model audio + IPA for preview in the header. Most exercises now
  // come from the one-step form (PronunciationAuthoringPage), which never
  // pre-generates these — so absent both asset ids, fall back to the same
  // on-demand pipeline the student's "Listen to pronunciation" button uses,
  // rather than showing an empty preview.
  useEffect(() => {
    if (!exercise) return;
    const cfg = exercise.config as Partial<PronunciationConfig>;

    if (cfg.ipaAssetId) {
      gradebookApi
        .fetchMediaAssetText(cfg.ipaAssetId)
        .then((t) => setIpaText(t.trim()))
        .catch(() => setIpaText(null));
    }

    if (cfg.modelAudioAssetId) {
      if (modelUrlRef.current) URL.revokeObjectURL(modelUrlRef.current);
      gradebookApi
        .fetchMediaAssetBlob(cfg.modelAudioAssetId)
        .then((url) => {
          modelUrlRef.current = url;
          setModelAudioUrl(url);
        })
        .catch(() => setModelAudioUrl(null));
    }

    if (!cfg.ipaAssetId && !cfg.modelAudioAssetId && cfg.sourceText) {
      pronunciationApi
        .speak(cfg.sourceText, cfg.voice ?? 'en_GB')
        .then((res) => {
          if (res.ipa) setIpaText(res.ipa);
          if (res.audioBase64) {
            if (modelUrlRef.current) URL.revokeObjectURL(modelUrlRef.current);
            const url = base64ToAudioUrl(res.audioBase64);
            modelUrlRef.current = url;
            setModelAudioUrl(url);
          }
        })
        .catch(() => void 0); // preview is a nicety — grading doesn't depend on it
    }

    return () => {
      if (modelUrlRef.current) URL.revokeObjectURL(modelUrlRef.current);
    };
  }, [exercise?.id]);

  if (exLoading || !exercise) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading exercise…
      </div>
    );
  }

  const cfg = exercise.config as PronunciationConfig;
  const submittedAttempts = attempts?.filter((a) => a.status !== 'IN_PROGRESS') ?? [];
  const scoredCount = submittedAttempts.filter((a) => a.status === 'SCORED').length;
  const submittedStudentIds = new Set(submittedAttempts.map((a) => a.studentId));
  const notYetSubmitted = (assignments ?? []).filter((a) => !submittedStudentIds.has(a.studentId));

  return (
    <div className="space-y-4">
      <PageTitle
        title={exercise.title}
        subtitle="Student attempt review — Annexure-I Ser 7"
        breadcrumbs={[
          { label: 'Pronunciation', to: '/pronunciation' },
          { label: exercise.title },
        ]}
        actions={
          <>
            <Badge variant="outline">{VOICE_LABELS[cfg.voice] ?? cfg.voice}</Badge>
            <Badge variant="secondary" className="tabular-nums">
              {scoredCount}/{submittedAttempts.length} scored
            </Badge>
          </>
        }
      />

      <Panel title="Exercise Content" bodyClassName="space-y-4">
          <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">Source Text</p>
            <p className="text-base font-medium leading-relaxed text-foreground">{cfg.sourceText}</p>
          </div>

          {ipaText && (
            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">IPA Transcription</p>
              <p className="font-mono text-sm text-muted-foreground">{ipaText}</p>
            </div>
          )}

          {modelAudioUrl && (
            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Model Audio ({VOICE_LABELS[cfg.voice] ?? cfg.voice})
              </p>
              <audio controls src={modelAudioUrl} className="h-10 w-full max-w-sm" />
            </div>
          )}
      </Panel>

      {notYetSubmitted.length > 0 && (
        <Panel
          title={`Waiting on ${notYetSubmitted.length} ${notYetSubmitted.length === 1 ? 'student' : 'students'}`}
          bodyClassName="flex flex-wrap gap-2"
        >
            {notYetSubmitted.map((a) => (
              <Badge key={a.id} variant="secondary">
                {a.student.fullName}
                {a.dueAt && ` · due ${new Date(a.dueAt).toLocaleDateString()}`}
              </Badge>
            ))}
        </Panel>
      )}

      <Panel
        title="Student Attempts"
        description='Click "Review" to hear a student’s recording and assign a teacher score.'
        flush
      >
          {attLoading ? (
            <div className="flex items-center gap-2 px-4 py-6 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading attempts…
            </div>
          ) : submittedAttempts.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-center">
              <Mic className="h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">No submitted attempts yet.</p>
              <p className="text-xs text-muted-foreground">
                Students must be assigned this exercise and submit their recording.
              </p>
            </div>
          ) : (
            <div data-flush-table>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Self Score</TableHead>
                    <TableHead>Teacher Score</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {submittedAttempts.map((a) => {
                    const selfScoreRaw = selfScoreOf(a);
                    const teacherScore = a.scoreOverride?.newScore;
                    return (
                      <TableRow key={a.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium text-foreground">{a.student.fullName}</p>
                            <p className="text-xs text-muted-foreground">{a.student.serviceNumber}</p>
                          </div>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground tabular-nums">
                          {a.submittedAt ? new Date(a.submittedAt).toLocaleString() : '—'}
                        </TableCell>
                        <TableCell>
                          {selfScoreRaw !== undefined && selfScoreRaw !== null ? (
                            <div className="flex items-center gap-1">
                              {Array.from({ length: 5 }, (_, i) => (
                                <Star
                                  key={i}
                                  className={`h-3.5 w-3.5 ${
                                    i < selfScoreRaw
                                      ? 'fill-[#B88224] text-[#B88224]'
                                      : 'text-muted-foreground/30'
                                  }`}
                                />
                              ))}
                              <span className="ml-1 text-xs text-muted-foreground tabular-nums">{selfScoreRaw}/5</span>
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {teacherScore !== undefined ? (
                            <div className="flex items-center gap-1.5 tabular-nums">
                              <CheckCircle2 className="h-4 w-4 text-status-online" />
                              <span className="font-medium text-foreground">{teacherScore}%</span>
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground">Not scored</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant={a.status === 'SCORED' ? 'success' : 'secondary'}>
                            {ATTEMPT_STATUS_LABELS[a.status] ?? a.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant={a.status === 'SCORED' ? 'outline' : 'default'}
                            onClick={() => setReviewTarget(a)}
                            className="gap-1.5"
                          >
                            <PlayCircle className="h-3.5 w-3.5" />
                            {a.status === 'SCORED' ? 'Re-review' : 'Review'}
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
      </Panel>

      <AttemptReviewDialog attempt={reviewTarget} onClose={() => setReviewTarget(null)} />
    </div>
  );
}
