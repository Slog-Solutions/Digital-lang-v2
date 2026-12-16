import { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  Eye,
  FileText,
  HelpCircle,
  MessageSquare,
  Search,
  Sparkles,
} from 'lucide-react';
import type {
  LearningAttemptView,
  LearningExerciseView,
  LearningLessonProgressView,
  LearningLessonView,
  LearningMediaView,
} from '@lab/shared';
import { learningApi } from '../../lib/learning-api';
import { queryKeys } from '../../lib/query-keys';
import { ContentStatus, describeContentError } from './content/ContentStatus';
import { useLessonContent } from './content/LessonContentGate';

interface ParsedLessonSection {
  id: string;
  kind: 'prose' | 'table' | 'dialogue' | 'reading' | 'translation_practice' | 'callout' | 'examples';
  heading: string;
  paragraphsEn: string[];
  paragraphsHi: string[];
  items: string[];
  table?: { headers: string[]; rows: string[][] };
  dialogue?: Array<{ speaker: string; german: string; english?: string; hindi?: string }>;
  reading?: {
    title: string;
    german: string[];
    english: string[];
    hindi: string[];
    questions: string[];
  };
  prompts?: Array<{ index: number; prompt: string; answer: string | null }>;
  answerKeyMissing?: boolean;
}

interface ParsedGermanLessonBlock {
  schemaVersion: number;
  title: string;
  subtitle: string | null;
  cefr: string;
  cefrRange: string;
  topic: string;
  skills: string[];
  objectives: string[];
  introEn: string[];
  introHi: string[];
  sections: ParsedLessonSection[];
  sourceFilename: string;
  sourceSha256: string;
  sourceSizeBytes: number;
  answerKeyStatus: 'MISSING_IN_SOURCE' | 'PRESENT' | 'PARTIAL';
}

interface GermanStructuredLessonViewProps {
  lessonKey: string;
  spaceTitle: string;
  moduleTitle?: string | null;
  contentLang: 'en' | 'hi' | 'both';
  onContentLangChange: (lang: 'en' | 'hi' | 'both') => void;
  lessonProgress?: LearningLessonProgressView;
  hasPrev: boolean;
  hasNext: boolean;
  onBackToModule: () => void;
  onPrevLesson: () => void;
  onNextLesson: () => void;
}

function ResourcePreviewPanel({ media }: { media: LearningMediaView }) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [textContent, setTextContent] = useState<string | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  const assetTarget = media.url && media.url.startsWith('/api/') ? media.url : `/api/learning/assets/${media.id}`;
  const mime = (media.mimeType ?? '').toLowerCase();

  const loadAsset = async (mode: 'preview' | 'download') => {
    setError(null);
    setLoading(true);
    try {
      const blob = await learningApi.fetchProtectedAssetBlob(assetTarget);
      if (mode === 'download') {
        const dlUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = dlUrl;
        a.download = media.title ? `${media.title.replace(/[^\w.-]+/g, '_')}.txt` : 'german-resource';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(dlUrl), 1000);
      } else if (mime.startsWith('text/')) {
        setTextContent(await blob.text());
        setPreviewOpen(true);
      } else {
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        setObjectUrl(URL.createObjectURL(blob));
        setPreviewOpen(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load private resource.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-student-border bg-student-canvas p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-student-soft text-student-primary">
            <FileText className="h-4 w-4" />
          </span>
          <div>
            <div className="text-xs font-bold text-student-ink">{media.title ?? 'Original Source Resource'}</div>
            <div className="text-[11px] text-student-muted">
              {media.mimeType ?? 'Document'} · Served offline from private server storage
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => (previewOpen ? setPreviewOpen(false) : void loadAsset('preview'))}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-student-border bg-white px-3 py-1.5 text-xs font-semibold text-student-ink hover:border-student-primary hover:text-student-primary cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>{previewOpen ? 'Hide Resource' : loading ? 'Loading...' : 'View Resource'}</span>
          </button>
          <button
            type="button"
            onClick={() => void loadAsset('download')}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-student-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-student-primary-hover cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download</span>
          </button>
        </div>
      </div>

      {error && <div className="text-xs font-medium text-red-700">{error}</div>}

      {previewOpen && (
        <div className="rounded-lg border border-student-border bg-white p-4">
          {textContent !== null ? (
            <pre className="max-h-96 overflow-auto whitespace-pre-wrap font-sans text-xs leading-relaxed text-student-ink">
              {textContent}
            </pre>
          ) : objectUrl && mime === 'application/pdf' ? (
            <object data={objectUrl} type="application/pdf" className="h-[520px] w-full rounded">
              <p className="text-xs text-student-muted">PDF preview unavailable; use Download above.</p>
            </object>
          ) : objectUrl && mime.startsWith('audio/') ? (
            <audio controls src={objectUrl} className="w-full" />
          ) : objectUrl && mime.startsWith('video/') ? (
            <video controls src={objectUrl} className="max-h-[420px] w-full rounded" />
          ) : objectUrl && mime.startsWith('image/') ? (
            <img src={objectUrl} alt={media.altText ?? media.title ?? 'Lesson visual'} className="max-h-96 rounded" />
          ) : null}
        </div>
      )}
    </div>
  );
}

export function GermanStructuredLessonView({
  lessonKey,
  spaceTitle,
  moduleTitle,
  contentLang,
  onContentLangChange,
  lessonProgress,
  hasPrev,
  hasNext,
  onBackToModule,
  onPrevLesson,
  onNextLesson,
}: GermanStructuredLessonViewProps) {
  const queryClient = useQueryClient();
  const openedAtRef = useRef<number>(Date.now());
  const [tableFilter, setTableFilter] = useState('');
  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  const [practiceNotes, setPracticeNotes] = useState<Record<string, string>>({});
  const [latestSubmission, setLatestSubmission] = useState<LearningAttemptView | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const lessonQuery = useLessonContent('german-lab', lessonKey);
  const lesson: LearningLessonView | undefined = lessonQuery.data;

  const exercisesQuery = useQuery({
    queryKey: ['learning', 'exercises', lesson?.id ?? 'none'],
    queryFn: () => learningApi.exercises(lesson!.id),
    enabled: Boolean(lesson?.id),
    staleTime: 60_000,
  });

  const attemptsQuery = useQuery({
    queryKey: queryKeys.learningAttempts(lesson?.id ?? 'none'),
    queryFn: () => learningApi.lessonAttempts(lesson!.id),
    enabled: Boolean(lesson?.id),
  });

  // Mark IN_PROGRESS when student opens this lesson (never marks COMPLETED on open)
  useEffect(() => {
    openedAtRef.current = Date.now();
    setAnswers({});
    setLatestSubmission(null);
    setSubmitError(null);
    setTableFilter('');
  }, [lessonKey]);

  const accessLoggedRef = useRef<string | null>(null);
  useEffect(() => {
    if (!lesson?.id || accessLoggedRef.current === lesson.id) return;
    accessLoggedRef.current = lesson.id;
    learningApi
      .accessLesson(lesson.id)
      .then(() => {
        void queryClient.invalidateQueries({ queryKey: queryKeys.learningProgress('german-lab') });
      })
      .catch(() => {
        // Non-fatal if previewing on unclaimed station
      });
  }, [lesson?.id, queryClient]);

  const completeMutation = useMutation({
    mutationFn: async () => {
      if (!lesson?.id) throw new Error('Lesson not ready');
      const elapsedSec = Math.max(1, Math.round((Date.now() - openedAtRef.current) / 1000));
      return learningApi.completeLesson(lesson.id, elapsedSec);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.learningProgress('german-lab') });
    },
  });

  const submitQuizMutation = useMutation({
    mutationFn: async (ex: LearningExerciseView) => {
      if (!lesson?.id) throw new Error('Lesson not ready');
      const durationSec = Math.max(1, Math.round((Date.now() - openedAtRef.current) / 1000));
      return ex.id
        ? learningApi.submitExercise(ex.id, { answers, durationSec })
        : learningApi.submitExerciseByLessonKey(lesson.id, ex.key, { answers, durationSec });
    },
    onSuccess: (attempt) => {
      setLatestSubmission(attempt);
      setSubmitError(null);
      void queryClient.invalidateQueries({ queryKey: queryKeys.learningAttempts(lesson?.id ?? 'none') });
      void queryClient.invalidateQueries({ queryKey: queryKeys.learningProgress('german-lab') });
    },
    onError: (err) => {
      setSubmitError(err instanceof Error ? err.message : 'Failed to submit test answers.');
    },
  });

  const parsedBlock = useMemo<ParsedGermanLessonBlock | null>(() => {
    if (!lesson) return null;
    const found = lesson.blocks.find((b) => b.key === 'GERMAN_STRUCTURED_LESSON') ?? lesson.blocks[0];
    return (found?.data as ParsedGermanLessonBlock | undefined) ?? null;
  }, [lesson]);

  if (lessonQuery.isLoading) {
    return (
      <ContentStatus
        kind="loading"
        title="Loading German lesson"
        detail="Retrieving lesson structure, tables, exercises, and quiz from PostgreSQL..."
      />
    );
  }

  if (lessonQuery.isError || !lesson) {
    const msg = describeContentError(lessonQuery.error);
    return (
      <ContentStatus
        kind="error"
        title={msg.title}
        detail={msg.detail}
        onRetry={() => void lessonQuery.refetch()}
      />
    );
  }

  const exercises = exercisesQuery.data ?? [];
  const primaryQuiz = exercises[0] ?? null;
  const pastAttempts = attemptsQuery.data ?? [];
  const effectiveAttempt = latestSubmission ?? pastAttempts[0] ?? null;
  const status = lessonProgress?.status ?? 'NOT_STARTED';
  const showEn = contentLang === 'en' || contentLang === 'both';
  const showHi = contentLang === 'hi' || contentLang === 'both';
  const filterLower = tableFilter.trim().toLowerCase();

  return (
    <div className="space-y-6 pb-8">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToModule}
          className="inline-flex items-center gap-2 rounded-xl border border-student-border bg-white px-3.5 py-2 text-xs font-semibold text-student-ink hover:border-student-primary/40 hover:text-student-primary transition-colors shadow-card cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to {moduleTitle || spaceTitle}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-xl border border-student-border bg-white p-1 shadow-card">
            {(['en', 'hi', 'both'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => onContentLangChange(lang)}
                className={`rounded-lg px-3 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                  contentLang === lang
                    ? 'bg-student-primary text-white'
                    : 'text-student-muted hover:text-student-ink'
                }`}
              >
                {lang === 'en' ? 'English' : lang === 'hi' ? 'Hindi' : 'EN + HI'}
              </button>
            ))}
          </div>

          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold ${
              status === 'COMPLETED'
                ? 'bg-emerald-100 text-emerald-900'
                : status === 'IN_PROGRESS'
                  ? 'bg-amber-100 text-amber-900'
                  : 'bg-student-soft text-student-primary'
            }`}
          >
            {status === 'COMPLETED' ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Completed</span>
              </>
            ) : status === 'IN_PROGRESS' ? (
              <>
                <Clock className="h-3.5 w-3.5" />
                <span>In Progress</span>
              </>
            ) : (
              <span>Not Started</span>
            )}
          </span>
        </div>
      </div>

      {/* Hero Lesson Header */}
      <div className="rounded-card border border-student-border bg-white p-6 shadow-card space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-student-border pb-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-student-soft px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                CEFR {parsedBlock?.cefrRange ?? lesson.cefr ?? 'DE'}
              </span>
              {moduleTitle ? (
                <span className="rounded bg-student-canvas px-2.5 py-0.5 text-[11px] font-semibold text-student-muted">
                  {moduleTitle}
                </span>
              ) : null}
              {(parsedBlock?.skills ?? []).map((sk) => (
                <span key={sk} className="rounded border border-student-border px-2 py-0.5 text-[10px] font-semibold uppercase text-student-muted">
                  {sk}
                </span>
              ))}
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-student-ink">
              {parsedBlock?.title ?? lesson.title}
            </h1>
            {parsedBlock?.subtitle ? (
              <p className="text-xs font-medium text-student-muted">{parsedBlock.subtitle}</p>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => completeMutation.mutate()}
            disabled={completeMutation.isPending}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer shrink-0 ${
              status === 'COMPLETED'
                ? 'border border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                : 'bg-student-primary text-white hover:bg-student-primary-hover shadow-xs'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>
              {completeMutation.isPending
                ? 'Saving...'
                : status === 'COMPLETED'
                  ? 'Lesson Completed'
                  : 'Mark as Complete'}
            </span>
          </button>
        </div>

        {/* Objectives */}
        {(parsedBlock?.objectives ?? lesson.objectives).length > 0 && (
          <div className="rounded-xl border border-student-primary/20 bg-student-soft/50 p-4 space-y-1.5">
            <div className="text-xs font-bold uppercase tracking-wider text-student-primary">Learning Objectives</div>
            <ul className="space-y-1 text-xs text-student-ink">
              {(parsedBlock?.objectives ?? lesson.objectives).map((obj, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-student-primary shrink-0 mt-0.5" />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Intro prose */}
        {parsedBlock && (parsedBlock.introEn.length > 0 || parsedBlock.introHi.length > 0) && (
          <div className="space-y-2 text-sm text-student-ink leading-relaxed">
            {showEn && parsedBlock.introEn.map((p, i) => <p key={`ien-${i}`}>{p}</p>)}
            {showHi &&
              parsedBlock.introHi.map((p, i) => (
                <p key={`ihi-${i}`} className="text-student-primary/90 font-medium">
                  {p}
                </p>
              ))}
          </div>
        )}
      </div>

      {/* Filter bar for vocabulary/grammar tables */}
      {parsedBlock && parsedBlock.sections.some((s) => s.kind === 'table') && (
        <div className="flex items-center gap-2 rounded-xl border border-student-border bg-white px-4 py-2.5 shadow-card">
          <Search className="h-4 w-4 text-student-muted shrink-0" />
          <input
            type="search"
            value={tableFilter}
            onChange={(e) => setTableFilter(e.target.value)}
            placeholder="Filter vocabulary, phrases, or grammar rows in this lesson..."
            className="w-full bg-transparent text-xs text-student-ink placeholder:text-student-muted focus:outline-none"
          />
          {tableFilter && (
            <button
              type="button"
              onClick={() => setTableFilter('')}
              className="text-[11px] font-semibold text-student-primary hover:underline cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      )}

      {/* Structured Sections */}
      {parsedBlock?.sections.map((sec) => {
        if (sec.kind === 'table' && sec.table) {
          const filteredRows = filterLower
            ? sec.table.rows.filter((row) => row.some((c) => c.toLowerCase().includes(filterLower)))
            : sec.table.rows;
          if (filterLower && filteredRows.length === 0) return null;

          return (
            <section
              key={sec.id}
              className="rounded-card border border-student-border bg-white p-5 shadow-card space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-student-ink">{sec.heading}</h2>
                <span className="text-[11px] font-semibold text-student-muted">
                  {filteredRows.length} row{filteredRows.length === 1 ? '' : 's'}
                </span>
              </div>
              <div className="overflow-x-auto rounded-lg border border-student-border">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="bg-student-soft text-student-primary">
                    <tr>
                      {sec.table.headers.map((h, i) => (
                        <th key={i} className="px-3.5 py-2.5 font-bold border-b border-student-border">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRows.map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        className={rIdx % 2 === 0 ? 'bg-white' : 'bg-student-canvas/70'}
                      >
                        {sec.table!.headers.map((_, cIdx) => (
                          <td
                            key={cIdx}
                            className={`px-3.5 py-2 border-b border-student-border/60 align-top ${
                              cIdx === 0 ? 'font-semibold text-student-ink' : 'text-student-ink/90'
                            }`}
                          >
                            {row[cIdx] ?? ''}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          );
        }

        if (filterLower) return null;

        if (sec.kind === 'dialogue') {
          return (
            <section
              key={sec.id}
              className="rounded-card border border-student-border bg-white p-5 shadow-card space-y-4"
            >
              <h2 className="flex items-center gap-2 text-sm font-bold text-student-ink">
                <MessageSquare className="h-4 w-4 text-student-primary" />
                <span>{sec.heading}</span>
              </h2>
              {sec.dialogue && sec.dialogue.length > 0 ? (
                <div className="space-y-2.5">
                  {sec.dialogue.map((turn, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-student-border bg-student-canvas p-3.5 space-y-1"
                    >
                      <span className="inline-block rounded bg-student-soft px-2 py-0.5 text-[10px] font-bold uppercase text-student-primary">
                        {turn.speaker}
                      </span>
                      <p className="text-sm font-semibold text-student-ink">{turn.german}</p>
                      {showEn && turn.english ? (
                        <p className="text-xs text-student-muted">{turn.english}</p>
                      ) : null}
                      {showHi && turn.hindi ? (
                        <p className="text-xs text-student-primary/90">{turn.hindi}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-2 text-xs leading-relaxed text-student-ink">
                  {showEn && sec.paragraphsEn.map((p, i) => <p key={i}>{p}</p>)}
                  {showHi && sec.paragraphsHi.map((p, i) => <p key={i} className="text-student-primary/90">{p}</p>)}
                </div>
              )}
            </section>
          );
        }

        if (sec.kind === 'reading') {
          return (
            <section
              key={sec.id}
              className="rounded-card border border-student-border bg-white p-5 shadow-card space-y-4"
            >
              <h2 className="flex items-center gap-2 text-sm font-bold text-student-ink">
                <BookOpen className="h-4 w-4 text-student-primary" />
                <span>{sec.heading}</span>
              </h2>
              {sec.reading ? (
                <div className="space-y-4">
                  <div className="rounded-xl border border-student-primary/20 bg-student-soft/40 p-4 space-y-2">
                    <h3 className="text-sm font-bold text-student-primary">{sec.reading.title}</h3>
                    {sec.reading.german.map((p, i) => (
                      <p key={i} className="text-sm leading-relaxed text-student-ink">
                        {p}
                      </p>
                    ))}
                  </div>
                  {showEn && sec.reading.english.length > 0 && (
                    <div className="rounded-xl border border-student-border bg-student-canvas p-4 space-y-1.5">
                      <div className="text-[11px] font-bold uppercase text-student-muted">English Translation</div>
                      {sec.reading.english.map((p, i) => (
                        <p key={i} className="text-xs leading-relaxed text-student-ink">
                          {p}
                        </p>
                      ))}
                    </div>
                  )}
                  {showHi && sec.reading.hindi.length > 0 && (
                    <div className="rounded-xl border border-student-border bg-student-canvas p-4 space-y-1.5">
                      <div className="text-[11px] font-bold uppercase text-student-muted">Hindi Translation</div>
                      {sec.reading.hindi.map((p, i) => (
                        <p key={i} className="text-xs leading-relaxed text-student-ink">
                          {p}
                        </p>
                      ))}
                    </div>
                  )}
                  {sec.reading.questions.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <div className="text-xs font-bold text-student-ink">Comprehension Questions</div>
                      <ul className="space-y-1 text-xs text-student-ink">
                        {sec.reading.questions.map((q, i) => (
                          <li key={i} className="rounded-lg bg-student-canvas px-3 py-2">
                            {q}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2 text-xs text-student-ink">
                  {showEn && sec.paragraphsEn.map((p, i) => <p key={i}>{p}</p>)}
                  {showHi && sec.paragraphsHi.map((p, i) => <p key={i}>{p}</p>)}
                </div>
              )}
            </section>
          );
        }

        if (sec.kind === 'translation_practice') {
          return (
            <section
              key={sec.id}
              className="rounded-card border border-student-border bg-white p-5 shadow-card space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-sm font-bold text-student-ink">
                  <Sparkles className="h-4 w-4 text-student-primary" />
                  <span>{sec.heading}</span>
                </h2>
                {sec.answerKeyMissing && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800 border border-amber-200">
                    <HelpCircle className="h-3 w-3" />
                    <span>Self-practice prompts (no answer key in source)</span>
                  </span>
                )}
              </div>
              {showEn && sec.paragraphsEn.length > 0 && (
                <div className="space-y-1 text-xs text-student-muted">
                  {sec.paragraphsEn.map((p, i) => <p key={i}>{p}</p>)}
                </div>
              )}
              {sec.prompts && sec.prompts.length > 0 && (
                <div className="space-y-2.5">
                  {sec.prompts.map((p) => (
                    <div
                      key={p.index}
                      className="rounded-xl border border-student-border bg-student-canvas p-3 space-y-2"
                    >
                      <div className="text-xs font-semibold text-student-ink">
                        {p.index}. {p.prompt}
                      </div>
                      <input
                        type="text"
                        value={practiceNotes[`${sec.id}-${p.index}`] ?? ''}
                        onChange={(e) =>
                          setPracticeNotes((prev) => ({
                            ...prev,
                            [`${sec.id}-${p.index}`]: e.target.value,
                          }))
                        }
                        placeholder="Type your German translation draft here to practise..."
                        className="w-full rounded-lg border border-student-border bg-white px-3 py-1.5 text-xs text-student-ink focus:border-student-primary focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        }

        // prose, callout, or examples
        return (
          <section
            key={sec.id}
            className={`rounded-card border p-5 shadow-card space-y-2.5 ${
              sec.kind === 'callout'
                ? 'border-student-primary/30 bg-student-soft/45'
                : 'border-student-border bg-white'
            }`}
          >
            <h2 className="text-sm font-bold text-student-ink">{sec.heading}</h2>
            {showEn && sec.paragraphsEn.length > 0 && (
              <div className="space-y-1.5 text-xs sm:text-sm leading-relaxed text-student-ink">
                {sec.paragraphsEn.map((p, i) => <p key={i}>{p}</p>)}
              </div>
            )}
            {showHi && sec.paragraphsHi.length > 0 && (
              <div className="space-y-1.5 text-xs sm:text-sm leading-relaxed text-student-primary/90">
                {sec.paragraphsHi.map((p, i) => <p key={i}>{p}</p>)}
              </div>
            )}
            {sec.items.length > 0 && (
              <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-student-ink">
                {sec.items.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        );
      })}

      {/* Original Private Learning Resource Viewer */}
      {lesson.media.length > 0 && !filterLower && (
        <section className="rounded-card border border-student-border bg-white p-5 shadow-card space-y-3">
          <h2 className="text-sm font-bold text-student-ink">Lesson Source Resource</h2>
          {lesson.media.map((m) => (
            <ResourcePreviewPanel key={m.id} media={m} />
          ))}
        </section>
      )}

      {/* Interactive Assessment / MCQ Test */}
      {primaryQuiz && !filterLower && (
        <section className="rounded-card border border-student-border bg-white p-6 shadow-card space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-student-border pb-4">
            <div>
              <div className="flex items-center gap-2">
                <ClipboardCheck className="h-5 w-5 text-student-primary" />
                <h2 className="text-base font-bold text-student-ink">
                  {primaryQuiz.title ?? 'Practice Assessment'}
                </h2>
              </div>
              {primaryQuiz.instructions ? (
                <p className="mt-1 text-xs text-student-muted">{primaryQuiz.instructions}</p>
              ) : null}
            </div>

            <span className="rounded-full bg-student-soft px-3 py-1 text-xs font-bold text-student-primary">
              {Object.keys(answers).length} / {primaryQuiz.questions.length} answered
            </span>
          </div>

          {parsedBlock?.answerKeyStatus === 'MISSING_IN_SOURCE' && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
              <span>
                Your submitted responses are recorded in PostgreSQL for completion and teacher review. Automatic answer scoring is unavailable because the source document did not supply an answer key.
              </span>
            </div>
          )}

          <div className="space-y-4">
            {primaryQuiz.questions.map((q, qIdx) => {
              const selectedVal = answers[q.key];
              const qResult = effectiveAttempt?.results.find((r) => r.questionKey === q.key);

              return (
                <div
                  key={q.key}
                  className="rounded-xl border border-student-border bg-student-canvas p-4 space-y-2.5"
                >
                  <div className="text-xs sm:text-sm font-semibold text-student-ink">
                    {qIdx + 1}. {q.prompt}
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {(Array.isArray(q.options) ? q.options.map(String) : []).map((opt, optIdx) => {
                      const active = selectedVal === optIdx;
                      const letter = String.fromCharCode(65 + optIdx);
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.key]: optIdx }))}
                          className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-xs transition-all cursor-pointer ${
                            active
                              ? 'border-student-primary bg-student-soft font-semibold text-student-primary'
                              : 'border-student-border bg-white text-student-ink hover:border-student-primary/50'
                          }`}
                        >
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold ${
                              active
                                ? 'border-student-primary bg-student-primary text-white'
                                : 'border-student-border text-student-muted'
                            }`}
                          >
                            {letter}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                  {qResult && qResult.correct !== null && (
                    <div
                      className={`text-[11px] font-semibold ${
                        qResult.correct ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {qResult.correct ? 'Correct' : 'Incorrect'}
                      {qResult.explanation ? ` — ${qResult.explanation}` : ''}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {submitError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
              {submitError}
            </div>
          )}

          {effectiveAttempt && (
            <div className="rounded-xl border border-student-primary/30 bg-student-soft p-4 space-y-1">
              <div className="text-xs font-bold text-student-primary">
                {effectiveAttempt.graded && effectiveAttempt.scorePercent !== null
                  ? `Latest Attempt Score: ${effectiveAttempt.scorePercent}% (${effectiveAttempt.correctCount}/${effectiveAttempt.totalQuestions} correct)`
                  : `Practice submitted — not graded (${effectiveAttempt.answeredCount}/${effectiveAttempt.totalQuestions} questions answered)`}
              </div>
              <div className="text-[11px] text-student-muted">
                Submitted {new Date(effectiveAttempt.submittedAt).toLocaleString()}
                {!effectiveAttempt.graded ? ' · Saved to PostgreSQL for teacher review (no answer key supplied)' : ''}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => setAnswers({})}
              className="rounded-xl border border-student-border bg-white px-4 py-2 text-xs font-semibold text-student-muted hover:text-student-ink cursor-pointer"
            >
              Clear Selections
            </button>
            <button
              type="button"
              onClick={() => submitQuizMutation.mutate(primaryQuiz)}
              disabled={submitQuizMutation.isPending || Object.keys(answers).length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-student-primary px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover disabled:opacity-50 cursor-pointer"
            >
              <ClipboardCheck className="h-4 w-4" />
              <span>{submitQuizMutation.isPending ? 'Submitting...' : 'Submit Assessment Answers'}</span>
            </button>
          </div>
        </section>
      )}

      {/* Bottom Lesson Navigation Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-student-border bg-white p-4 shadow-card">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={onPrevLesson}
            className="inline-flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-3.5 py-2 text-xs font-semibold text-student-ink hover:border-student-primary disabled:opacity-40 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Previous Lesson</span>
          </button>
          <button
            type="button"
            onClick={onBackToModule}
            className="rounded-xl border border-student-border bg-student-canvas px-3.5 py-2 text-xs font-semibold text-student-ink hover:border-student-primary cursor-pointer"
          >
            Back to Module
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => completeMutation.mutate()}
            disabled={completeMutation.isPending}
            className="inline-flex items-center gap-1.5 rounded-xl bg-student-soft px-4 py-2 text-xs font-bold text-student-primary hover:bg-student-primary hover:text-white transition-colors cursor-pointer"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{status === 'COMPLETED' ? 'Completed' : 'Mark as Complete'}</span>
          </button>
          <button
            type="button"
            disabled={!hasNext}
            onClick={onNextLesson}
            className="inline-flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover disabled:opacity-40 cursor-pointer"
          >
            <span>Next Lesson</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
