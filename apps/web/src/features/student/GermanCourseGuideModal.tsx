import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Layers,
  X,
} from 'lucide-react';
import type { LearningCourseProgressView } from '@lab/shared';
import { learningApi } from '../../lib/learning-api';
import { queryKeys } from '../../lib/query-keys';
import { ContentStatus } from './content/ContentStatus';

interface GermanCourseGuideModalProps {
  open: boolean;
  onClose: () => void;
  progress?: LearningCourseProgressView;
  onSelectLesson: (levelKey: string, lessonKey: string) => void;
}

export function GermanCourseGuideModal({
  open,
  onClose,
  progress,
  onSelectLesson,
}: GermanCourseGuideModalProps) {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.learningCurriculum('german-lab'),
    queryFn: () => learningApi.curriculumGuide('german-lab'),
    enabled: open,
    staleTime: 60_000,
  });

  if (!open) return null;

  const populatedLevels = data?.levels.filter((l) => l.populated) ?? [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="German Course Guide"
    >
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-card border border-student-border bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-student-border bg-student-primary px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <BookOpen className="h-5 w-5 shrink-0" />
            <div>
              <h2 className="text-base font-bold leading-tight">German Course Guide</h2>
              <p className="text-xs text-white/80">
                Database-driven CEFR syllabus, learning sequence, objectives &amp; assessments
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Course Guide"
            className="rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-student-canvas">
          {isLoading ? (
            <ContentStatus kind="loading" title="Loading curriculum guide" detail="Fetching modules and levels from PostgreSQL..." compact />
          ) : isError || !data ? (
            <ContentStatus
              kind="error"
              title="Could not load Course Guide"
              detail="Check your local lab server connection and try again."
              onRetry={() => void refetch()}
              compact
            />
          ) : (
            <>
              {/* Metrics Row */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {[
                  { label: 'Active Levels', value: data.summary.populatedLevels },
                  { label: 'Modules', value: data.summary.totalModules },
                  { label: 'Lessons', value: data.summary.totalLessons },
                  { label: 'Vocabulary Rows', value: data.summary.totalVocabulary.toLocaleString() },
                  { label: 'Assessments', value: data.summary.totalAssessments },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-student-border bg-white p-3.5 text-center shadow-card"
                  >
                    <div className="text-xl font-extrabold text-student-primary">{stat.value}</div>
                    <div className="text-[11px] font-semibold text-student-muted mt-0.5">{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* Completion Requirements */}
              <section className="rounded-xl border border-student-border bg-white p-5 shadow-card space-y-2.5">
                <h3 className="flex items-center gap-2 text-sm font-bold text-student-ink">
                  <Award className="h-4 w-4 text-student-primary" />
                  <span>Course Structure &amp; Completion Requirements</span>
                </h3>
                <ul className="space-y-1.5 text-xs text-student-muted">
                  {data.completionRequirements.map((req, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-student-primary shrink-0 mt-0.5" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Level-by-level curriculum */}
              <section className="space-y-3">
                <h3 className="flex items-center gap-2 text-sm font-bold text-student-ink">
                  <Layers className="h-4 w-4 text-student-primary" />
                  <span>Recommended Learning Sequence ({populatedLevels.length} Populated Levels)</span>
                </h3>

                <div className="space-y-4">
                  {populatedLevels.map((lvl) => {
                    const lvlProg = progress?.levels.find((p) => p.levelKey === lvl.key);
                    return (
                      <div
                        key={lvl.id}
                        className="rounded-xl border border-student-border bg-white p-5 shadow-card space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-student-border pb-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="rounded bg-student-soft px-2 py-0.5 text-[11px] font-bold text-student-primary">
                                {lvl.tag ?? (lvl.cefr ? `CEFR ${lvl.cefr}` : 'Guide')}
                              </span>
                              <h4 className="text-sm font-bold text-student-ink">{lvl.title}</h4>
                            </div>
                            {lvl.description ? (
                              <p className="mt-1 text-xs text-student-muted">{lvl.description}</p>
                            ) : null}
                          </div>
                          <div className="text-right text-xs font-semibold text-student-muted">
                            <div>
                              {lvl.modules.length} module{lvl.modules.length === 1 ? '' : 's'} · {lvl.lessonCount} lesson
                              {lvl.lessonCount === 1 ? '' : 's'}
                            </div>
                            {lvlProg ? (
                              <div className="text-student-primary">
                                {lvlProg.completedLessons}/{lvlProg.totalLessons} completed ({lvlProg.percentage}%)
                              </div>
                            ) : null}
                          </div>
                        </div>

                        <div className="space-y-2.5">
                          {lvl.modules.map((mod) => (
                            <div
                              key={mod.id}
                              className="rounded-lg border border-student-border/80 bg-student-canvas p-3.5 space-y-2"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="text-xs font-bold text-student-ink">{mod.title}</div>
                                <span className="text-[11px] font-medium text-student-muted">
                                  {mod.lessons.length} lessons
                                </span>
                              </div>
                              {mod.objectives.length > 0 ? (
                                <p className="text-[11px] text-student-muted">
                                  {mod.objectives.join(' ')}
                                </p>
                              ) : null}
                              <div className="flex flex-wrap gap-1.5 pt-1">
                                {mod.lessons.map((lesson) => {
                                  const st = progress?.lessons[lesson.key]?.status;
                                  return (
                                    <button
                                      key={lesson.id}
                                      type="button"
                                      onClick={() => {
                                        onSelectLesson(lvl.key, lesson.key);
                                        onClose();
                                      }}
                                      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                                        st === 'COMPLETED'
                                          ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                                          : 'border-student-border bg-white text-student-ink hover:border-student-primary hover:text-student-primary'
                                      }`}
                                    >
                                      <span>{lesson.title}</span>
                                      <ArrowRight className="h-3 w-3 opacity-60" />
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Assessments Directory */}
              {data.assessments.length > 0 && (
                <section className="rounded-xl border border-student-border bg-white p-5 shadow-card space-y-3">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-student-ink">
                    <ClipboardCheck className="h-4 w-4 text-student-primary" />
                    <span>Lesson Assessments ({data.assessments.length})</span>
                  </h3>
                  <p className="text-xs text-student-muted">
                    Each imported A2 and B1 lesson includes an integrated MCQ practice test recorded in your student progress profile.
                  </p>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
