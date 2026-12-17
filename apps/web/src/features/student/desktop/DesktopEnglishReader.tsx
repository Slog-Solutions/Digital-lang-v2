import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookA,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Languages,
  Pause,
  Play,
  Plus,
  Volume2,
} from 'lucide-react';
import type { ParagraphStory } from '../content/types/syllabus-data';
import { LanguageFlag } from '../dashboard/LanguageFlag';
import {
  DESKTOP_SCALE_OPTIONS,
  readDesktopNotes,
  readDesktopReadingPassage,
  readDesktopTextScale,
  writeDesktopNotes,
  writeDesktopReadingPassage,
  writeDesktopTextScale,
  type DesktopNoteEntry,
  type DesktopReadingScale,
} from '../useStudentDesktopTheme';
import { DesktopModal } from './DesktopDialogs';
import { DesktopHeader, type DesktopLessonChromeProps } from './DesktopHeader';

export interface DesktopStoryQuizAttemptSummary {
  score: number;
  total: number;
  percentage: number;
  grade: string;
}

function estimateSpeechSeconds(text: string, speed: '0.75×' | '1×' | '1.25×'): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const mult = speed === '0.75×' ? 0.75 : speed === '1.25×' ? 1.25 : 1;
  return Math.max(8, Math.round((words / 2.2) / mult));
}

function formatSec(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export function DesktopEnglishReader({
  studentId,
  desktopChrome,
  story,
  allStories,
  storyIndex,
  completedStories,
  savedAttempt,
  onSelectStory,
  onBackHome,
  onOpenSyllabus,
  onOpenDictionary,
  showHindi,
  onToggleHindi,
  isPlayingAudio,
  playingAudioKey,
  audioSpeed,
  onCycleAudioSpeed,
  onPlayAudio,
  onStopAudio,
  quizAnswers,
  onSelectQuizAnswer,
  onSubmitQuizAttempt,
  onResetQuiz,
}: {
  studentId: string;
  desktopChrome: DesktopLessonChromeProps;
  story: ParagraphStory;
  allStories: ParagraphStory[];
  storyIndex: number;
  completedStories: string[];
  savedAttempt?: DesktopStoryQuizAttemptSummary;
  onSelectStory: (idx: number) => void;
  onBackHome: () => void;
  onOpenSyllabus: () => void;
  onOpenDictionary: () => void;
  showHindi: boolean;
  onToggleHindi: () => void;
  isPlayingAudio: boolean;
  playingAudioKey: string | null;
  audioSpeed: '0.75×' | '1×' | '1.25×';
  onCycleAudioSpeed: () => void;
  onPlayAudio: (text: string, passageIdx: number, lang: 'en' | 'hi', audioKey: string) => void;
  onStopAudio: () => void;
  quizAnswers: Record<number, number>;
  onSelectQuizAnswer: (questionIdx: number, optionIdx: number) => void;
  onSubmitQuizAttempt: () => { score: number; total: number; percentage: number };
  onResetQuiz: () => void;
}) {
  const totalPassages = Math.max(1, story.englishParagraphs.length);
  const [passageIdx, setPassageIdx] = useState<number>(() =>
    Math.min(totalPassages - 1, readDesktopReadingPassage(studentId, story.id)),
  );
  const [textScale, setTextScale] = useState<DesktopReadingScale>(() => readDesktopTextScale(studentId));
  const [notes, setNotes] = useState<DesktopNoteEntry[]>(() => readDesktopNotes(studentId, 'english_reading'));
  const [noteDraft, setNoteDraft] = useState('');
  const [notesModalOpen, setNotesModalOpen] = useState(false);
  const [storiesModalOpen, setStoriesModalOpen] = useState(false);

  // Quiz modal state
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizStep, setQuizStep] = useState(0);
  const [quizEvaluated, setQuizEvaluated] = useState<{ score: number; total: number; percentage: number } | null>(null);

  // Elapsed audio display synced cleanly to real offline speech start/stop
  const [elapsedSec, setElapsedSec] = useState(0);

  // Sync passage index when switching stories or student
  useEffect(() => {
    setPassageIdx(Math.min(Math.max(1, story.englishParagraphs.length) - 1, readDesktopReadingPassage(studentId, story.id)));
    setNotes(readDesktopNotes(studentId, 'english_reading'));
  }, [studentId, story.id, story.englishParagraphs.length]);

  const currentEnglishText = story.englishParagraphs[passageIdx] ?? '';
  const currentHindiText = story.hindiParagraphs[passageIdx] ?? '';
  const estimatedDurationSec = useMemo(
    () => estimateSpeechSeconds(currentEnglishText, audioSpeed),
    [currentEnglishText, audioSpeed],
  );
  const currentAudioKey = `para-${passageIdx}-en`;
  const isPlayingCurrentEn = isPlayingAudio && playingAudioKey === currentAudioKey;

  useEffect(() => {
    if (!isPlayingCurrentEn) {
      setElapsedSec(0);
      return;
    }
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => Math.min(estimatedDurationSec, +(prev + 0.25).toFixed(2)));
    }, 250);
    return () => window.clearInterval(timer);
  }, [isPlayingCurrentEn, estimatedDurationSec]);

  function selectPassage(nextIdx: number): void {
    const clamped = Math.max(0, Math.min(totalPassages - 1, nextIdx));
    if (isPlayingAudio) onStopAudio();
    setPassageIdx(clamped);
    writeDesktopReadingPassage(studentId, story.id, clamped);
  }

  function cycleTextSize(): void {
    const curIdx = DESKTOP_SCALE_OPTIONS.indexOf(textScale);
    const next = DESKTOP_SCALE_OPTIONS[(curIdx + 1) % DESKTOP_SCALE_OPTIONS.length] ?? 1;
    setTextScale(next);
    writeDesktopTextScale(studentId, next);
  }

  function addNote(): void {
    const clean = noteDraft.trim();
    if (!clean) return;
    const entry: DesktopNoteEntry = {
      id: `${Date.now()}`,
      text: clean,
      createdAt: new Date().toISOString(),
      contextLabel: `${story.title} · Passage ${passageIdx + 1}`,
    };
    const next = [entry, ...notes];
    setNotes(next);
    writeDesktopNotes(studentId, 'english_reading', next);
    setNoteDraft('');
  }

  function openQuiz(): void {
    if (isPlayingAudio) onStopAudio();
    setQuizStep(0);
    setQuizEvaluated(null);
    onResetQuiz();
    setQuizOpen(true);
  }

  function stepDirection(delta: -1 | 1): void {
    if (delta === -1) {
      if (passageIdx > 0) selectPassage(passageIdx - 1);
      return;
    }
    if (passageIdx < totalPassages - 1) {
      selectPassage(passageIdx + 1);
    } else {
      openQuiz();
    }
  }

  // Keyboard navigation in reading view (never steals focus from inputs or dialogs)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        !target ||
        /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) ||
        target.isContentEditable ||
        quizOpen ||
        notesModalOpen ||
        storiesModalOpen
      ) {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepDirection(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepDirection(-1);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onStopAudio();
        onBackHome();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const completedSet = useMemo(() => new Set(completedStories), [completedStories]);
  const isStoryCompleted = completedSet.has(story.id) || completedSet.has(`story_${story.id}`) || Boolean(savedAttempt);

  const activeQuestion = story.quiz[quizStep];
  const selectedQuizChoice = activeQuestion ? quizAnswers[quizStep] : undefined;
  const hasAnsweredCurrent = selectedQuizChoice !== undefined;
  const playPct = estimatedDurationSec > 0 ? Math.min(100, (elapsedSec / estimatedDurationSec) * 100) : 0;

  return (
    <div className="student-desktop sd-lesson-shell h-full w-full overflow-y-auto">
      <div className="sd-main">
        <DesktopHeader
          mode="lesson"
          onBackHome={() => {
            onStopAudio();
            onBackHome();
          }}
          breadcrumb={{
            language: 'English',
            flag: <LanguageFlag code="en" className="h-full w-full" />,
            lessonTitle: 'Pre-A1 · Reading',
            onLanguageClick: () => {
              onStopAudio();
              onOpenSyllabus();
            },
          }}
          {...desktopChrome}
        />

        <article className="sd-workspace">
          <div className="sd-lesson-heading">
            <div>
              <small className="sd-lesson-eyebrow">
                Passage {passageIdx + 1} of {totalPassages}
              </small>
              <h2>{story.title}</h2>
            </div>

            <div className="sd-lesson-tools">
              <button
                type="button"
                className="sd-btn sd-iconbtn"
                title="Open dictionary (Ctrl+D)"
                aria-label="Open dictionary (Ctrl+D)"
                onClick={onOpenDictionary}
              >
                <BookA className="sd-icon" />
              </button>
              <button
                type="button"
                className="sd-btn sd-secondary"
                title="Adjust reading text size"
                aria-label="Change text size"
                onClick={cycleTextSize}
              >
                Aa
              </button>
              <button
                type="button"
                className="sd-btn sd-secondary"
                aria-pressed={showHindi}
                onClick={onToggleHindi}
              >
                <Languages className="sd-icon" />
                <span>{showHindi ? 'Hide Hindi' : 'Show Hindi'}</span>
              </button>
            </div>
          </div>

          <div className="sd-learn-grid">
            {/* Reading Paper Card */}
            <section className="sd-card sd-paper" aria-label={`Passage ${passageIdx + 1}`}>
              <div className="sd-reading-body" style={{ ['--sd-scale' as string]: String(textScale) }}>
                <h3>Passage {passageIdx + 1}</h3>
                <p className="sd-reading-en">{currentEnglishText}</p>
                {showHindi && currentHindiText && (
                  <p className="sd-reading-hindi" lang="hi">
                    {currentHindiText}
                  </p>
                )}
              </div>

              {/* Real Offline Audio Player */}
              <div className="sd-player">
                <button
                  type="button"
                  className="sd-btn sd-listen-btn"
                  onClick={() => {
                    if (isPlayingCurrentEn) {
                      onStopAudio();
                    } else {
                      onPlayAudio(currentEnglishText, passageIdx, 'en', currentAudioKey);
                    }
                  }}
                >
                  {isPlayingCurrentEn ? <Pause className="sd-icon" /> : <Play className="sd-icon" />}
                  <span>{isPlayingCurrentEn ? 'Pause' : 'Listen'}</span>
                </button>

                <div className="sd-seek" aria-hidden="true">
                  <span className="sd-seek-fill" style={{ width: `${playPct}%` }} />
                </div>

                <small>
                  {formatSec(elapsedSec)} / {formatSec(estimatedDurationSec)}
                </small>

                <button
                  type="button"
                  className="sd-btn sd-rate-btn"
                  aria-label="Change playback speed"
                  onClick={onCycleAudioSpeed}
                >
                  {audioSpeed}
                </button>

                {showHindi && currentHindiText && (
                  <button
                    type="button"
                    className="sd-btn sd-secondary !min-h-8 !py-1 !px-2.5 text-xs"
                    title="Listen in Hindi"
                    onClick={() => {
                      const hiKey = `para-${passageIdx}-hi`;
                      if (isPlayingAudio && playingAudioKey === hiKey) onStopAudio();
                      else onPlayAudio(currentHindiText, passageIdx, 'hi', hiKey);
                    }}
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>हिन्दी</span>
                  </button>
                )}
              </div>

              {/* Passage Footer */}
              <div className="sd-lesson-nav">
                <button
                  type="button"
                  className="sd-btn sd-secondary"
                  disabled={passageIdx === 0}
                  onClick={() => stepDirection(-1)}
                >
                  <ChevronLeft className="sd-icon" />
                  <span>Previous</span>
                </button>

                <div className="sd-dots">
                  {story.englishParagraphs.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      className={`sd-btn sd-circle ${passageIdx === i ? 'sel' : ''}`}
                      aria-label={`Passage ${i + 1}`}
                      aria-current={passageIdx === i ? 'step' : undefined}
                      onClick={() => selectPassage(i)}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="sd-btn sd-primary"
                  onClick={() => stepDirection(1)}
                >
                  <span>{passageIdx === totalPassages - 1 ? 'Check understanding' : 'Next passage'}</span>
                  <ArrowRight className="sd-icon" />
                </button>
              </div>
            </section>

            {/* Right Sidebar: Story passages + Notebook */}
            <aside className="sd-lesson-aside">
              <section className="sd-card sd-outline" aria-label="Story passages">
                <div className="sd-panel-top">
                  <h2>Story passages</h2>
                  <small>
                    {passageIdx + 1}/{totalPassages}
                  </small>
                </div>

                <div>
                  {story.englishParagraphs.map((para, i) => {
                    const isHere = i === passageIdx;
                    const isDone = i < passageIdx || isStoryCompleted;
                    return (
                      <button
                        key={i}
                        type="button"
                        className={`sd-btn sd-chapter ${isHere ? 'here' : ''}`}
                        onClick={() => selectPassage(i)}
                      >
                        <span className="sd-chapter-num">
                          {isDone && !isHere ? <Check className="h-3.5 w-3.5" /> : i + 1}
                        </span>
                        <span className="sd-chapter-title">{para}</span>
                        {isHere && <BookOpen className="sd-icon ml-auto" />}
                      </button>
                    );
                  })}

                  <button type="button" className="sd-btn sd-chapter quiz" onClick={openQuiz}>
                    <ClipboardCheck className="sd-icon" />
                    <span>Reading questions</span>
                    {savedAttempt && <small className="ml-auto">{savedAttempt.percentage}%</small>}
                  </button>
                </div>

                <div className="mt-3 pt-2.5 border-t border-[#e9eee9] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    className="sd-btn sd-text-link"
                    onClick={() => setStoriesModalOpen(true)}
                  >
                    <span>More stories ({storyIndex + 1}/{allStories.length})</span>
                    <ChevronRight className="sd-icon" />
                  </button>
                  <button type="button" className="sd-btn sd-text-link" onClick={onOpenSyllabus}>
                    <span>All units</span>
                  </button>
                </div>
              </section>

              <section className="sd-card sd-notebook" aria-label="Notebook">
                <div className="sd-panel-top">
                  <h2>Notebook</h2>
                  <button
                    type="button"
                    className="sd-btn sd-text-link"
                    onClick={() => setNotesModalOpen(true)}
                  >
                    <span>{notes.length > 0 ? 'View all' : 'Open'}</span>
                    <ArrowUpRight className="sd-icon" />
                  </button>
                </div>

                <div className="sd-note-field">
                  <textarea
                    aria-label="Write a note"
                    maxLength={360}
                    placeholder="Write a note…"
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        addNote();
                      }
                    }}
                  />
                  <div className="sd-note-bar">
                    <small>{notes.length > 0 ? `${notes.length} saved` : 'This lesson'}</small>
                    <button type="button" className="sd-btn sd-text-link" onClick={addNote}>
                      <Plus className="sd-icon" />
                      <span>Add note</span>
                    </button>
                  </div>
                </div>

                {notes[0] && <p className="sd-latest-note">{notes[0].text}</p>}
              </section>
            </aside>
          </div>
        </article>
      </div>

      {/* Comprehension Quiz Modal */}
      <DesktopModal
        open={quizOpen}
        title={quizEvaluated ? 'Reading complete' : 'Reading questions'}
        onClose={() => setQuizOpen(false)}
      >
        {quizEvaluated ? (
          <div>
            <h2>
              {quizEvaluated.score} of {quizEvaluated.total} correct ({quizEvaluated.percentage}%)
            </h2>
            <p className="mt-1">
              {story.title} · Pre-A1
              {story.englishMoral ? ` — “${story.englishMoral}”` : ''}
            </p>
            <div className="sd-modal-actions">
              <button
                type="button"
                className="sd-btn sd-secondary"
                onClick={() => {
                  setQuizStep(0);
                  setQuizEvaluated(null);
                  onResetQuiz();
                }}
              >
                Try again
              </button>
              <button
                type="button"
                className="sd-btn sd-primary"
                onClick={() => {
                  setQuizOpen(false);
                  onBackHome();
                }}
              >
                Home
              </button>
            </div>
          </div>
        ) : activeQuestion ? (
          <div>
            <small>
              Question {quizStep + 1} of {story.quiz.length}
            </small>
            <h3 className="mt-3 mb-4 text-[var(--sd-sec)] font-semibold">{activeQuestion.question}</h3>

            <div>
              {activeQuestion.options.map((opt, oIdx) => {
                const isSelected = selectedQuizChoice === oIdx;
                const isRight = oIdx === activeQuestion.correctIndex;
                let cls = 'sd-btn sd-choice';
                if (hasAnsweredCurrent) {
                  if (isRight) cls += ' correct';
                  else if (isSelected) cls += ' incorrect';
                }
                return (
                  <button
                    key={oIdx}
                    type="button"
                    disabled={hasAnsweredCurrent}
                    className={cls}
                    onClick={() => onSelectQuizAnswer(quizStep, oIdx)}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {hasAnsweredCurrent && (
              <>
                <p className="mt-4 text-sm font-medium text-[#182a24]" role="status">
                  {selectedQuizChoice === activeQuestion.correctIndex
                    ? 'Correct! '
                    : `Answer · ${activeQuestion.options[activeQuestion.correctIndex]}. `}
                  {activeQuestion.explanation}
                </p>
                <div className="sd-modal-actions">
                  <button
                    type="button"
                    className="sd-btn sd-primary"
                    onClick={() => {
                      if (quizStep + 1 < story.quiz.length) {
                        setQuizStep((s) => s + 1);
                      } else {
                        const res = onSubmitQuizAttempt();
                        setQuizEvaluated(res);
                      }
                    }}
                  >
                    {quizStep + 1 >= story.quiz.length ? 'See score' : 'Next question'}
                  </button>
                </div>
              </>
            )}
          </div>
        ) : null}
      </DesktopModal>

      {/* Notes Modal */}
      <DesktopModal open={notesModalOpen} title="English notebook" onClose={() => setNotesModalOpen(false)}>
        {notes.length === 0 ? (
          <p>No notes yet. Add a note alongside the lesson.</p>
        ) : (
          notes.map((entry) => (
            <div key={entry.id} className="sd-saved">
              <small>{entry.contextLabel ?? 'Saved note'}</small>
              <p>{entry.text}</p>
            </div>
          ))
        )}
        <div className="sd-modal-actions">
          <button type="button" className="sd-btn sd-secondary" onClick={() => setNotesModalOpen(false)}>
            Done
          </button>
        </div>
      </DesktopModal>

      {/* Story Picker Modal */}
      <DesktopModal open={storiesModalOpen} title="Pre-A1 reading stories" onClose={() => setStoriesModalOpen(false)}>
        <div className="divide-y divide-[#e9eee9]">
          {allStories.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              className="sd-btn w-full justify-between py-3 px-1 hover:bg-[#f8faf8] rounded-md"
              onClick={() => {
                onStopAudio();
                onSelectStory(idx);
                setStoriesModalOpen(false);
              }}
            >
              <span className="sd-row-desc">
                <strong>{s.title}</strong>
                <small>{s.hindiTitle} · {s.englishParagraphs.length} passages</small>
              </span>
              {idx === storyIndex ? <small className="text-[#0b493c] font-semibold">Current</small> : <ChevronRight className="sd-icon text-[#74857d]" />}
            </button>
          ))}
        </div>
      </DesktopModal>
    </div>
  );
}
