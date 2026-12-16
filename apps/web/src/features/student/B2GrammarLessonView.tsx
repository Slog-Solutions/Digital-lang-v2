import { useState, useRef, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Sparkles,
  BookOpen,
  CheckCircle2,
  XCircle,
  Clock3,
  Check,
  Award,
  AlertCircle,
  Lightbulb,
  Send,
  Timer,
  RefreshCw,
  Search,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  TrendingUp,
  Bookmark,
  CheckCheck,
  Eye,
  Sliders,
  HelpCircle,
  Layers,
  FileText,
  ListFilter,
  GraduationCap,
} from 'lucide-react';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/b2_u02_grammar).
// Original import, kept for reference:
// import {
//   B2_GRAMMAR_DATA,
//   type B2GrammarTopic,
//   type GrammarPracticeQuestion,
// } from './b2GrammarData';
import { studentTelemetry } from '../../lib/student-telemetry';
import {
  recordExerciseAttempt,
  getActiveLessonDurationSeconds,
  formatDurationCompact,
} from './resultTracker';
import { LessonContentGate } from './content/LessonContentGate';
import type { B2GrammarTopic, GrammarPracticeQuestion, B2GrammarDataContent } from './content/types/b2GrammarData';

interface B2GrammarLessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
  initialMode?: 'study' | 'assessment';
}

function B2GrammarLessonViewContent({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
  initialMode = 'study',
  content,
}: B2GrammarLessonViewProps & { content: B2GrammarLessonViewBlocks }) {
  const { B2_GRAMMAR_DATA } = content;
  // ── Navigation & Active Topic ──
  const [activeTopicIdx, setActiveTopicIdx] = useState<number>(0);
  const [topicSearchQuery, setTopicSearchQuery] = useState<string>('');
  const [activeViewMode, setActiveViewMode] = useState<'study' | 'diagnostic'>(
    initialMode === 'assessment' ? 'diagnostic' : 'study'
  );

  // ── Speech Synthesis State ──
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [currentAudioText, setCurrentAudioText] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<0.75 | 1 | 1.25>(1);

  // ── Practice Quiz State (Per Topic: topicId -> { qId: selectedOption }) ──
  const [quizAnswers, setQuizAnswers] = useState<Record<number, Record<number, string>>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<Record<number, boolean>>({});
  const [topicRemainingSeconds, setTopicRemainingSeconds] = useState<Record<number, number>>({});
  const [topicTimerRunning, setTopicTimerRunning] = useState<Record<number, boolean>>({});

  // ── Active Lesson Duration Timer ──
  const [liveLessonSeconds, setLiveLessonSeconds] = useState<number>(() =>
    getActiveLessonDurationSeconds()
  );

  useEffect(() => {
    const id = setInterval(() => {
      setLiveLessonSeconds(getActiveLessonDurationSeconds());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // ── Diagnostic 19-Question Exam State ──
  const [diagnosticAnswers, setDiagnosticAnswers] = useState<Record<number, string>>({});
  const [diagnosticSubmitted, setDiagnosticSubmitted] = useState<boolean>(false);

  const activeTopic = B2_GRAMMAR_DATA.topics[activeTopicIdx] || B2_GRAMMAR_DATA.topics[0];

  // Filtered topics for search
  const filteredTopics = useMemo(() => {
    if (!topicSearchQuery.trim()) return B2_GRAMMAR_DATA.topics;
    const q = topicSearchQuery.toLowerCase();
    return B2_GRAMMAR_DATA.topics.filter(
      (t) =>
        t.titleEnglish.toLowerCase().includes(q) ||
        t.titleHindi.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.number.toString().includes(q)
    );
  }, [topicSearchQuery]);

  // Deterministic option jumbler so the correct answer is not always the first option
  const jumbleOptions = (options: string[] | undefined, seedA: number, seedB: number): string[] => {
    if (!options || options.length <= 1) return options || [];
    const arr = [...options];
    let seed = (seedA * 2654435761 + seedB * 2246822519) >>> 0;
    for (let i = arr.length - 1; i > 0; i--) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const j = seed % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  // Diagnostic questions: 1 representative question from each of the 19 topics
  const diagnosticQuestions = useMemo(() => {
    return B2_GRAMMAR_DATA.topics.map((t) => {
      // Pick question 1 or 2 from each topic
      const q = t.practiceQuestions[0] || t.practiceQuestions[1];
      return {
        ...q,
        options: jumbleOptions(q.options, t.id + 31, q.id + 7),
        topicNumber: t.number,
        topicTitle: t.titleEnglish,
      };
    });
  }, []);

  // ── Speech Synthesis Controller ──
  const stopAudio = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAudio(false);
    setCurrentAudioText(null);
  };

  const speakText = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (isPlayingAudio && currentAudioText === text) {
      stopAudio();
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = audioSpeed;

    utterance.onstart = () => {
      setIsPlayingAudio(true);
      setCurrentAudioText(text);
    };

    utterance.onend = () => {
      setIsPlayingAudio(false);
      setCurrentAudioText(null);
    };

    utterance.onerror = () => {
      setIsPlayingAudio(false);
      setCurrentAudioText(null);
    };

    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  // ── Quiz Submission Handlers ──
  const handleSelectOption = (topicId: number, questionId: number, option: string) => {
    if (quizSubmitted[topicId] || !topicTimerRunning[topicId]) return; // locked until timer starts or after submission
    setQuizAnswers((prev) => ({
      ...prev,
      [topicId]: {
        ...(prev[topicId] || {}),
        [questionId]: option,
      },
    }));
  };

  const handleSubmitTopicQuiz = (topic: B2GrammarTopic, autoSubmitted = false) => {
    if (quizSubmitted[topic.id]) return;
    const topicAnswers = quizAnswers[topic.id] || {};
    let correctCount = 0;
    topic.practiceQuestions.forEach((q) => {
      if (topicAnswers[q.id] === q.correctAnswer) {
        correctCount++;
      }
    });

    setTopicTimerRunning((prev) => ({ ...prev, [topic.id]: false }));
    setQuizSubmitted((prev) => ({ ...prev, [topic.id]: true }));

    const total = topic.practiceQuestions.length;
    const pct = Math.round((correctCount / total) * 100);
    const remaining = topicRemainingSeconds[topic.id] ?? 420;
    const spent = Math.max(1, 420 - remaining);
    recordExerciseAttempt({
      spaceId: '05_level_b2_upper_intermediate',
      spaceName: 'Level B2 Upper Intermediate',
      unitName: 'Grammar',
      topicName: `B2 Grammar: ${topic.titleEnglish}`,
      category: 'Advanced Grammar & Syntax',
      score: correctCount,
      total,
      percentage: pct,
      difficulty: 'B2 Upper-Intermediate',
      cefrLevel: 'B2',
      timeSpentSeconds: spent,
      weakAreas: topic.practiceQuestions
        .filter((q) => topicAnswers[q.id] !== q.correctAnswer)
        .map((q) => q.question),
      recommendations: pct >= 80 ? 'Mastery of target grammar pattern verified.' : 'Review grammar rules and model usage examples.',
      teacherNotes: `${autoSubmitted ? 'Auto-submitted on timer end: ' : ''}Grammar quiz on Topic ${topic.number} (${topic.titleEnglish}) completed: ${correctCount}/${total} (${pct}%).`,
      errors: topic.practiceQuestions
        .filter((q) => topicAnswers[q.id] !== q.correctAnswer)
        .map((q) => ({
          prompt: q.question,
          given: topicAnswers[q.id] || 'Not answered',
          correct: q.correctAnswer,
          explanation: q.explanation,
        })),
    });

    try {
      studentTelemetry.log({
        kind: 'TEST_FINISH',
        title: `B2 Grammar: Topic ${topic.number} - ${topic.titleEnglish}`,
        category: 'Grammar & Syntax',
        score: correctCount,
        total: topic.practiceQuestions.length,
        percentage: Math.round((correctCount / topic.practiceQuestions.length) * 100),
        payload: {
          topicNumber: topic.number,
          topicId: topic.id,
          topicTitle: topic.titleEnglish,
          score: correctCount,
          total: topic.practiceQuestions.length,
          studentId: studentId || 'anonymous',
          studentName: studentName || 'Student',
        },
      });
    } catch {
      // ignore
    }
  };

  const handleResetTopicQuiz = (topicId: number) => {
    setQuizAnswers((prev) => ({ ...prev, [topicId]: {} }));
    setQuizSubmitted((prev) => ({ ...prev, [topicId]: false }));
    setTopicRemainingSeconds((prev) => ({ ...prev, [topicId]: 420 }));
    setTopicTimerRunning((prev) => ({ ...prev, [topicId]: false }));
  };

  // 7-minute countdown for the currently active topic quiz
  const activeTopicId = activeTopic.id;
  const activeTopicRemaining = topicRemainingSeconds[activeTopicId] ?? 420;
  const isActiveTimerRunning = Boolean(topicTimerRunning[activeTopicId]);

  useEffect(() => {
    if (!isActiveTimerRunning || quizSubmitted[activeTopicId]) return;
    const interval = setInterval(() => {
      setTopicRemainingSeconds((prev) => {
        const current = prev[activeTopicId] ?? 420;
        if (current <= 1) {
          return { ...prev, [activeTopicId]: 0 };
        }
        return { ...prev, [activeTopicId]: current - 1 };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isActiveTimerRunning, activeTopicId, quizSubmitted]);

  useEffect(() => {
    if (isActiveTimerRunning && activeTopicRemaining <= 0 && !quizSubmitted[activeTopicId]) {
      handleSubmitTopicQuiz(activeTopic, true);
    }
  }, [isActiveTimerRunning, activeTopicRemaining, activeTopicId, quizSubmitted]);

  const completedQuizCount = B2_GRAMMAR_DATA.topics.filter((t) =>
    Boolean(quizSubmitted[t.id])
  ).length;
  const allQuizzesSubmitted = completedQuizCount === B2_GRAMMAR_DATA.topics.length;
  const isTopicUnlocked = (idx: number) =>
    idx === 0 || B2_GRAMMAR_DATA.topics.slice(0, idx).every((t) => Boolean(quizSubmitted[t.id]));

  const handleSaveAndQuit = () => {
    stopAudio();
    (onSaveAndExit || onBackToDashboard)();
  };

  const handleNextLesson = () => {
    stopAudio();
    if (onNextLesson) {
      onNextLesson();
    } else {
      (onSaveAndExit || onBackToDashboard)();
    }
  };

  // ── Diagnostic Exam Handlers ──
  const handleSelectDiagnosticOption = (qId: number, option: string) => {
    if (diagnosticSubmitted) return;
    setDiagnosticAnswers((prev) => ({ ...prev, [qId]: option }));
  };

  const handleSubmitDiagnostic = () => {
    let score = 0;
    diagnosticQuestions.forEach((q) => {
      if (diagnosticAnswers[q.id] === q.correctAnswer) {
        score++;
      }
    });

    setDiagnosticSubmitted(true);

    const total = diagnosticQuestions.length;
    const pct = Math.round((score / total) * 100);
    recordExerciseAttempt({
      spaceId: '05_level_b2_upper_intermediate',
      spaceName: 'Level B2 Upper Intermediate',
      unitName: 'Grammar',
      topicName: 'B2 Grammar Comprehensive Exit Diagnostic',
      category: 'Diagnostic Assessment',
      score,
      total,
      percentage: pct,
      difficulty: 'B2 Upper-Intermediate',
      cefrLevel: 'B2',
      timeSpentSeconds: 300,
      paperType: 'procedural',
      weakAreas: diagnosticQuestions
        .filter((q) => diagnosticAnswers[q.id] !== q.correctAnswer)
        .map((q) => q.question),
      recommendations: pct >= 80 ? 'B2 upper-intermediate grammar proficiency certified.' : 'Targeted remediation required on flagged grammar aspects.',
      teacherNotes: `B2 exit diagnostic finished: ${score}/${total} questions correct (${pct}%).`,
      errors: diagnosticQuestions
        .filter((q) => diagnosticAnswers[q.id] !== q.correctAnswer)
        .map((q) => ({
          prompt: q.question,
          given: diagnosticAnswers[q.id] || 'Not answered',
          correct: q.correctAnswer,
          explanation: q.explanation,
        })),
    });

    try {
      studentTelemetry.log({
        kind: 'TEST_FINISH',
        title: 'B2 Grammar: 19-Topic Comprehensive Diagnostic Assessment',
        category: 'Grammar Assessment',
        score,
        total: diagnosticQuestions.length,
        percentage: Math.round((score / diagnosticQuestions.length) * 100),
        payload: {
          score,
          total: diagnosticQuestions.length,
          studentId: studentId || 'anonymous',
          studentName: studentName || 'Student',
        },
      });
    } catch {
      // ignore
    }
  };

  const handleResetDiagnostic = () => {
    setDiagnosticAnswers({});
    setDiagnosticSubmitted(false);
  };

  // Active topic quiz stats
  const activeTopicAnswers = quizAnswers[activeTopic.id] || {};
  const isActiveTopicSubmitted = Boolean(quizSubmitted[activeTopic.id]);
  const activeTopicScore = useMemo(() => {
    let score = 0;
    activeTopic.practiceQuestions.forEach((q) => {
      if (activeTopicAnswers[q.id] === q.correctAnswer) score++;
    });
    return score;
  }, [activeTopic, activeTopicAnswers]);

  // Diagnostic score
  const diagnosticScore = useMemo(() => {
    let score = 0;
    diagnosticQuestions.forEach((q) => {
      if (diagnosticAnswers[q.id] === q.correctAnswer) score++;
    });
    return score;
  }, [diagnosticQuestions, diagnosticAnswers]);

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-student-canvas pb-24 text-student-ink">
      {/* ── STICKY TOP APP BAR ── */}
      <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-student-sidebar-border dark-nav-bar bg-student-sidebar text-student-sidebar-ink px-6 py-3.5 shadow-xs backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              stopAudio();
              onBackToDashboard();
            }}
            className="flex items-center gap-2 rounded-xl border border-student-border bg-white px-3.5 py-1.5 text-xs font-semibold text-student-muted hover:bg-student-canvas hover:text-student-ink transition-all cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Dashboard</span>
          </button>
          <div className="h-4 w-px bg-student-border" />
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-student-primary/10 px-2 py-0.5 text-[10px] font-bold tracking-wider text-student-primary uppercase">
                {B2_GRAMMAR_DATA.level}
              </span>
              <h1 className="text-sm font-bold text-student-ink">
                {B2_GRAMMAR_DATA.title}
              </h1>
              <span className="text-xs text-student-muted">
                ({B2_GRAMMAR_DATA.hindiTitle})
              </span>
            </div>
          </div>
        </div>

        {/* Mode Switcher & Audio Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Active Lesson Duration */}
          <div className="flex items-center gap-1.5 rounded-xl border border-student-border bg-student-canvas px-3 py-1 text-xs font-bold text-student-ink">
            <Clock3 className="h-3.5 w-3.5 text-student-primary" />
            <span>Lesson Time: {formatDurationCompact(liveLessonSeconds)}</span>
          </div>

          <div className="flex items-center rounded-xl bg-student-canvas p-1">
            <button
              type="button"
              onClick={() => {
                stopAudio();
                setActiveViewMode('study');
              }}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition-all ${
                activeViewMode === 'study'
                  ? 'bg-white text-student-ink shadow-xs'
                  : 'text-student-muted hover:text-student-ink'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>19 Topics (Study)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                stopAudio();
                setActiveViewMode('diagnostic');
              }}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition-all ${
                activeViewMode === 'diagnostic'
                  ? 'bg-white text-student-primary shadow-xs'
                  : 'text-student-muted hover:text-student-ink'
              }`}
            >
              <GraduationCap className="h-3.5 w-3.5" />
              <span>Diagnostic Test (19Q)</span>
            </button>
          </div>

          <div className="h-4 w-px bg-student-border" />

          {/* Voice speed selector */}
          <div className="flex items-center gap-1 bg-student-canvas rounded-lg p-0.5 text-[11px] font-medium text-student-muted">
            <span className="px-1 text-[10px] text-student-muted">Speed:</span>
            {([0.75, 1, 1.25] as const).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => setAudioSpeed(spd)}
                className={`rounded px-1.5 py-0.5 transition-all ${
                  audioSpeed === spd
                    ? 'bg-white font-bold text-student-primary shadow-card'
                    : 'hover:text-student-ink'
                }`}
              >
                {spd}×
              </button>
            ))}
          </div>

          {isPlayingAudio && (
            <button
              type="button"
              onClick={stopAudio}
              className="flex items-center gap-1.5 rounded-lg bg-red-50 border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-100 transition-colors"
            >
              <VolumeX className="h-3.5 w-3.5" />
              <span>Stop Audio</span>
            </button>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-6 py-6 space-y-8">
        {/* ── VIEW MODE 1: STUDY ALL 19 TOPICS ── */}
        {activeViewMode === 'study' ? (
          <>
            {/* TOPIC DROPDOWN SELECTOR (1 BY 1) */}
            <div className="rounded-2xl border border-student-border bg-white p-4 shadow-xs">
              <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-primary/10 text-xs font-bold text-student-primary">
                    {activeTopic.number}
                  </span>
                  <div>
                    <h2 className="text-sm font-bold text-student-ink">
                      Topic {activeTopic.number} of {B2_GRAMMAR_DATA.topics.length}: {activeTopic.titleEnglish}
                    </h2>
                    <p className="text-xs text-student-muted">
                      {activeTopic.titleHindi} · {activeTopic.category} · {completedQuizCount}/{B2_GRAMMAR_DATA.topics.length} quizzes completed
                    </p>
                  </div>
                </div>

                {/* Topic Dropdown */}
                <div className="relative w-full md:w-80">
                  <select
                    aria-label="Select Grammar Topic"
                    value={activeTopicIdx}
                    onChange={(e) => {
                      const nextIdx = Number(e.target.value);
                      if (!isTopicUnlocked(nextIdx)) return;
                      stopAudio();
                      setActiveTopicIdx(nextIdx);
                    }}
                    className="w-full appearance-none rounded-xl border border-student-border bg-student-canvas pl-3 pr-9 py-2 text-xs font-semibold text-student-ink focus:border-student-primary focus:bg-white focus:outline-none transition-all cursor-pointer"
                  >
                    {B2_GRAMMAR_DATA.topics.map((topic, idx) => {
                      const hasCompleted = Boolean(quizSubmitted[topic.id]);
                      const unlocked = isTopicUnlocked(idx);
                      return (
                        <option key={topic.id} value={idx} disabled={!unlocked}>
                          #{topic.number}. {topic.titleEnglish}{' '}
                          {hasCompleted ? '✓' : !unlocked ? '🔒 (Locked)' : ''}
                        </option>
                      );
                    })}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-2.5 h-4 w-4 text-student-muted" />
                </div>
              </div>

              {/* Prev / Next Topic Quick Bar */}
              <div className="flex items-center justify-between border-t border-student-border pt-3 mt-3 text-xs">
                <button
                  type="button"
                  disabled={activeTopicIdx <= 0}
                  onClick={() => {
                    stopAudio();
                    if (activeTopicIdx > 0) setActiveTopicIdx(activeTopicIdx - 1);
                  }}
                  className="flex items-center gap-1 font-semibold text-student-muted hover:text-student-primary disabled:opacity-40 disabled:hover:text-student-muted transition-colors"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Previous Topic</span>
                </button>
                <span className="text-[11px] text-student-muted">
                  Topic {activeTopic.number} of {B2_GRAMMAR_DATA.topics.length}
                </span>
                <button
                  type="button"
                  disabled={
                    activeTopicIdx >= B2_GRAMMAR_DATA.topics.length - 1 ||
                    !isTopicUnlocked(activeTopicIdx + 1)
                  }
                  onClick={() => {
                    stopAudio();
                    if (
                      activeTopicIdx < B2_GRAMMAR_DATA.topics.length - 1 &&
                      isTopicUnlocked(activeTopicIdx + 1)
                    ) {
                      setActiveTopicIdx(activeTopicIdx + 1);
                    }
                  }}
                  className="flex items-center gap-1 font-semibold text-student-muted hover:text-student-primary disabled:opacity-40 disabled:hover:text-student-muted transition-colors"
                >
                  <span>Next Topic</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* ── TOPIC HERO & EXPLANATION ── */}
            <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-student-border pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                      TOPIC {activeTopic.number}
                    </span>
                    <span className="rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                      {activeTopic.category}
                    </span>
                  </div>
                  <h2 className="text-2xl font-extrabold text-student-ink mt-2">
                    {activeTopic.titleEnglish}
                  </h2>
                  <p className="text-sm font-semibold text-student-primary">
                    {activeTopic.titleHindi}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => speakText(`${activeTopic.titleEnglish}. ${activeTopic.explanationEnglish}`)}
                  className="shrink-0 flex items-center gap-2 rounded-xl bg-student-primary/10 border border-student-primary/20 px-3.5 py-2 text-xs font-bold text-student-primary hover:bg-student-primary/20 transition-all cursor-pointer self-start sm:self-center"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Listen to Explanation</span>
                </button>
              </div>

              {/* Dual Language Explanation Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-student-border bg-student-canvas p-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-student-muted mb-2 uppercase tracking-wider">
                    <BookOpen className="h-3.5 w-3.5 text-student-primary" />
                    <span>English Explanation</span>
                  </div>
                  <p className="text-sm text-student-ink leading-relaxed">
                    {activeTopic.explanationEnglish}
                  </p>
                </div>

                <div className="rounded-xl border border-amber-200/60 bg-amber-50/40 p-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-900 mb-2 uppercase tracking-wider">
                    <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                    <span>हिंदी व्याख्या</span>
                  </div>
                  <p className="text-sm text-student-ink leading-relaxed">
                    {activeTopic.explanationHindi}
                  </p>
                </div>
              </div>

              {/* ── TABLES IF ANY ── */}
              {activeTopic.tables && activeTopic.tables.length > 0 && (
                <div className="space-y-4 pt-2">
                  {activeTopic.tables.map((table, tIdx) => (
                    <div key={tIdx} className="rounded-xl border border-student-border overflow-hidden bg-white">
                      <div className="bg-student-canvas px-4 py-2.5 flex items-center justify-between border-b border-student-border">
                        <h4 className="text-xs font-bold text-student-ink">
                          {table.titleEnglish}
                        </h4>
                        {table.titleHindi && (
                          <span className="text-xs font-medium text-student-muted">
                            {table.titleHindi}
                          </span>
                        )}
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-student-canvas text-student-muted border-b border-student-border">
                              {table.columns.map((col, cIdx) => (
                                <th key={cIdx} className="px-4 py-2.5 font-bold">
                                  {col}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-student-border">
                            {table.rows.map((row, rIdx) => (
                              <tr key={rIdx} className="hover:bg-student-canvas transition-colors">
                                {row.map((cell, cIdx) => (
                                  <td key={cIdx} className={`px-4 py-2.5 ${cIdx === 0 ? 'font-semibold text-student-primary' : 'text-student-ink'}`}>
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      {table.footerNote && (
                        <div className="bg-student-canvas px-4 py-2 text-[11px] text-student-muted border-t border-student-border">
                          💡 {table.footerNote}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* ── EXAMPLES WITH NATIVE SPEECH AUDIO ── */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-student-ink flex items-center gap-2">
                    <Lightbulb className="h-4 w-4 text-[#aa6c25]" />
                    <span>Examples (उदाहरण)</span>
                  </h3>
                  <span className="text-xs text-student-muted">
                    Click <Volume2 className="inline h-3.5 w-3.5 text-student-primary" /> to listen
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {activeTopic.examples.map((eg) => {
                    const isSpeakingThis = isPlayingAudio && currentAudioText === eg.english;
                    return (
                      <div
                        key={eg.id}
                        className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 transition-all ${
                          isSpeakingThis
                            ? 'border-student-primary bg-student-soft/30 shadow-xs'
                            : 'border-student-border bg-white hover:border-[#ccd0dc]'
                        }`}
                      >
                        <div className="space-y-1">
                          <p className="text-sm font-semibold text-student-ink">
                            {eg.english}
                          </p>
                          <p className="text-xs text-student-muted">
                            {eg.hindi}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => speakText(eg.english)}
                          className={`shrink-0 flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                            isSpeakingThis
                              ? 'bg-student-primary text-white'
                              : 'bg-student-canvas text-student-muted hover:bg-student-primary hover:text-white'
                          }`}
                          title="Listen in native English"
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ── RULES & COMMON PITFALLS ── */}
              <div className="space-y-3 pt-2">
                <h3 className="text-sm font-bold text-student-ink flex items-center gap-2">
                  <Bookmark className="h-4 w-4 text-student-primary" />
                  <span>Grammar Rules & Usage (नियम)</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {activeTopic.rules.map((rule) => (
                    <div
                      key={rule.ruleNumber}
                      className="rounded-xl border border-student-border bg-student-canvas p-4 space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-student-primary text-[10px] font-bold text-white">
                          {rule.ruleNumber}
                        </span>
                        <h4 className="text-xs font-bold text-student-ink">
                          {rule.titleEnglish}
                        </h4>
                      </div>
                      <p className="text-xs font-medium text-student-muted">
                        {rule.titleHindi}
                      </p>

                      {/* Correct / Wrong contrasts */}
                      {(rule.correctExample || rule.wrongExample) && (
                        <div className="pt-1.5 space-y-1 text-xs">
                          {rule.wrongExample && (
                            <div className="flex items-center gap-2 text-red-600 bg-red-50/60 rounded-md px-2 py-1">
                              <XCircle className="h-3.5 w-3.5 shrink-0" />
                              <span className="font-mono">{rule.wrongExample}</span>
                            </div>
                          )}
                          {rule.correctExample && (
                            <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50/60 rounded-md px-2 py-1">
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                              <span className="font-mono">{rule.correctExample}</span>
                            </div>
                          )}
                        </div>
                      )}

                      {rule.note && (
                        <p className="text-[11px] text-student-muted italic pt-1">
                          Note: {rule.note}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* ── IMPORTANT DIFFERENCE CALLOUT IF PRESENT ── */}
              {activeTopic.importantDifference && (
                <div className="rounded-xl border border-student-primary/25 bg-student-soft/40 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-student-primary uppercase tracking-wider">
                    <Sparkles className="h-4 w-4 text-student-primary" />
                    <span>{activeTopic.importantDifference.title}</span>
                  </div>
                  <p className="text-sm font-semibold text-student-ink">
                    {activeTopic.importantDifference.english}
                  </p>
                  <p className="text-xs text-student-muted">
                    {activeTopic.importantDifference.hindi}
                  </p>
                  {activeTopic.importantDifference.exampleEnglish && (
                    <div className="mt-2 bg-white/80 rounded-lg p-2.5 border border-student-primary/25 text-xs text-student-ink space-y-0.5">
                      <p className="font-medium text-student-primary">
                        {activeTopic.importantDifference.exampleEnglish}
                      </p>
                      {activeTopic.importantDifference.exampleHindi && (
                        <p className="text-student-muted">
                          {activeTopic.importantDifference.exampleHindi}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* ── PRACTICE QUIZ SECTION (10 QUESTIONS) ── */}
            <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-student-border pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-student-primary text-xs font-bold text-white">
                      ✓
                    </span>
                    <h3 className="text-lg font-bold text-student-ink">
                      Topic {activeTopic.number} Practice Questions (10 अभ्यास प्रश्न)
                    </h3>
                  </div>
                  <p className="text-xs text-student-muted mt-0.5">
                    Select the best option for each question to test your mastery.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {/* 7-Minute Topic Quiz Timer */}
                  {!isActiveTopicSubmitted && (
                    <div
                      className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold ${
                        activeTopicRemaining <= 60
                          ? 'border-red-200 bg-red-50 text-red-700 animate-pulse'
                          : 'border-student-border bg-student-canvas text-student-ink'
                      }`}
                    >
                      <Timer className="h-3.5 w-3.5 text-student-primary" />
                      <span>{formatDurationCompact(activeTopicRemaining)}</span>
                      {!isActiveTimerRunning && (
                        <button
                          type="button"
                          onClick={() =>
                            setTopicTimerRunning((prev) => ({ ...prev, [activeTopic.id]: true }))
                          }
                          className="ml-1 inline-flex items-center gap-1 rounded-lg bg-student-primary px-2 py-0.5 text-[11px] font-bold text-white hover:bg-student-primary-hover transition-all cursor-pointer"
                        >
                          <Play className="h-2.5 w-2.5" />
                          <span>Start Timer</span>
                        </button>
                      )}
                    </div>
                  )}

                  {isActiveTopicSubmitted && (
                    <div className="flex flex-wrap items-center gap-2.5">
                      <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 text-xs font-bold text-emerald-800">
                        <Award className="h-4 w-4 text-emerald-600" />
                        <span>
                          Score: {activeTopicScore} / {activeTopic.practiceQuestions.length} (
                          {Math.round((activeTopicScore / activeTopic.practiceQuestions.length) * 100)}%)
                        </span>
                      </div>
                      {activeTopicIdx < B2_GRAMMAR_DATA.topics.length - 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            stopAudio();
                            setActiveTopicIdx(activeTopicIdx + 1);
                          }}
                          className="flex items-center gap-1.5 rounded-xl bg-student-primary px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover transition-all cursor-pointer"
                        >
                          <span>Move to Next Topic</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {!isActiveTopicSubmitted && !isActiveTimerRunning && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-xs font-semibold text-amber-800 flex items-center gap-2">
                  <Timer className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>Press &quot;Start Timer&quot; above to unlock and start this 7-minute topic quiz.</span>
                </div>
              )}

              {/* 10 Questions Cards */}
              <div className={`space-y-4 ${!isActiveTopicSubmitted && !isActiveTimerRunning ? 'opacity-65 pointer-events-none select-none' : ''}`}>
                {activeTopic.practiceQuestions.map((q, idx) => {
                  const userAnswer = activeTopicAnswers[q.id];
                  const isCorrect = userAnswer === q.correctAnswer;
                  const isAnswered = userAnswer !== undefined;

                  return (
                    <div
                      key={q.id}
                      className={`rounded-xl border p-4 transition-all ${
                        isActiveTopicSubmitted
                          ? isCorrect
                            ? 'border-emerald-200 bg-emerald-50/20'
                            : 'border-red-200 bg-red-50/20'
                          : isAnswered
                          ? 'border-student-primary/40 bg-student-soft/10'
                          : 'border-student-border bg-white'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-student-canvas text-xs font-bold text-student-muted">
                            {idx + 1}
                          </span>
                          <span className="text-sm font-semibold text-student-ink">
                            {q.question}
                          </span>
                        </div>

                        {isActiveTopicSubmitted && (
                          <div className="shrink-0">
                            {isCorrect ? (
                              <span className="flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                                <CheckCircle2 className="h-3.5 w-3.5" /> Correct
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 rounded-md bg-red-100 px-2 py-0.5 text-[11px] font-bold text-red-800">
                                <XCircle className="h-3.5 w-3.5" /> Incorrect
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Options */}
                      {q.options && q.options.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 pt-1">
                          {jumbleOptions(q.options, activeTopic.id, q.id).map((opt) => {
                            const isThisSelected = userAnswer === opt;
                            const isThisCorrect = opt === q.correctAnswer;

                            let btnStyle = 'border-student-border bg-white text-student-ink hover:bg-student-canvas';

                            if (isActiveTopicSubmitted) {
                              if (isThisCorrect) {
                                btnStyle = 'border-emerald-500 bg-emerald-500 text-white font-bold';
                              } else if (isThisSelected && !isThisCorrect) {
                                btnStyle = 'border-red-400 bg-red-500 text-white font-bold';
                              } else {
                                btnStyle = 'border-student-border bg-white text-student-muted opacity-60';
                              }
                            } else if (isThisSelected) {
                              btnStyle = 'border-student-primary bg-student-primary text-white font-bold shadow-xs';
                            }

                            return (
                              <button
                                key={opt}
                                type="button"
                                disabled={isActiveTopicSubmitted || !isActiveTimerRunning}
                                onClick={() => handleSelectOption(activeTopic.id, q.id, opt)}
                                className={`rounded-xl border px-3 py-2 text-xs text-left transition-all cursor-pointer disabled:cursor-not-allowed ${btnStyle}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* Explanation Feedback Card after Submit */}
                      {isActiveTopicSubmitted && (
                        <div className="mt-3 rounded-lg bg-white border border-student-border p-3 text-xs space-y-1">
                          <p className="font-semibold text-student-primary">
                            Correct Answer: <span className="font-bold underline">{q.correctAnswer}</span>
                          </p>
                          <p className="text-student-muted">
                            {q.explanation}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Bottom Submit Bar */}
              <div className="flex items-center justify-between border-t border-student-border pt-4">
                <span className="text-xs text-student-muted">
                  {Object.keys(activeTopicAnswers).length} of {activeTopic.practiceQuestions.length} answered
                </span>
                {!isActiveTopicSubmitted && (
                  <button
                    type="button"
                    onClick={() => handleSubmitTopicQuiz(activeTopic)}
                    disabled={!isActiveTimerRunning || Object.keys(activeTopicAnswers).length === 0}
                    className="flex items-center gap-2 rounded-xl bg-student-primary px-6 py-2 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                  >
                    <CheckCheck className="h-4 w-4" />
                    <span>Submit Topic {activeTopic.number} Quiz</span>
                  </button>
                )}
              </div>
            </div>
          </>
        ) : (
          /* ── VIEW MODE 2: 19-QUESTION COMPREHENSIVE DIAGNOSTIC ── */
          <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-student-border pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-student-primary px-2.5 py-0.5 text-[11px] font-bold text-white">
                    COMPREHENSIVE B2 EXAM
                  </span>
                  <span className="rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                    19 Topics · 19 Questions
                  </span>
                </div>
                <h2 className="text-xl font-bold text-student-ink mt-2">
                  19-Topic Grammar Diagnostic Assessment (समग्र व्याकरण मूल्यांकन)
                </h2>
                <p className="text-xs text-student-muted mt-0.5">
                  One challenge question from every grammar topic to verify your CEFR B2 Upper-Intermediate syntax mastery.
                </p>
              </div>

              {diagnosticSubmitted ? (
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2 text-xs font-bold text-emerald-800">
                    <Award className="h-4 w-4 text-emerald-600" />
                    <span>
                      Score: {diagnosticScore} / {diagnosticQuestions.length} (
                      {Math.round((diagnosticScore / diagnosticQuestions.length) * 100)}%)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetDiagnostic}
                    className="flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-3 py-1.5 text-xs font-semibold text-student-muted hover:bg-student-canvas transition-all cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Retake</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitDiagnostic}
                  disabled={Object.keys(diagnosticAnswers).length === 0}
                  className="flex items-center gap-2 rounded-xl bg-student-primary px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover disabled:opacity-40 transition-all cursor-pointer"
                >
                  <CheckCheck className="h-4 w-4" />
                  <span>
                    Submit Assessment ({Object.keys(diagnosticAnswers).length}/{diagnosticQuestions.length})
                  </span>
                </button>
              )}
            </div>

            {/* 19 Questions */}
            <div className="space-y-4">
              {diagnosticQuestions.map((q, idx) => {
                const userAnswer = diagnosticAnswers[q.id];
                const isCorrect = userAnswer === q.correctAnswer;
                const isAnswered = userAnswer !== undefined;

                return (
                  <div
                    key={q.id}
                    className={`rounded-xl border p-4 transition-all ${
                      diagnosticSubmitted
                        ? isCorrect
                          ? 'border-emerald-200 bg-emerald-50/20'
                          : 'border-red-200 bg-red-50/20'
                        : isAnswered
                        ? 'border-student-primary/40 bg-student-soft/10'
                        : 'border-student-border bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-student-primary text-[10px] font-bold text-white">
                            {idx + 1}
                          </span>
                          <span className="text-[11px] font-bold text-student-primary uppercase tracking-wider">
                            Topic {q.topicNumber}: {q.topicTitle}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-student-ink pl-7">
                          {q.question}
                        </p>
                      </div>

                      {diagnosticSubmitted && (
                        <div className="shrink-0">
                          {isCorrect ? (
                            <span className="flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Correct
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 rounded-md bg-red-100 px-2 py-0.5 text-[11px] font-bold text-red-800">
                              <XCircle className="h-3.5 w-3.5" /> Incorrect
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Options */}
                    {q.options && q.options.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 pt-2 pl-7">
                        {q.options.map((opt) => {
                          const isThisSelected = userAnswer === opt;
                          const isThisCorrect = opt === q.correctAnswer;

                          let btnStyle = 'border-student-border bg-white text-student-ink hover:bg-student-canvas';

                          if (diagnosticSubmitted) {
                            if (isThisCorrect) {
                              btnStyle = 'border-emerald-500 bg-emerald-500 text-white font-bold';
                            } else if (isThisSelected && !isThisCorrect) {
                              btnStyle = 'border-red-400 bg-red-500 text-white font-bold';
                            } else {
                              btnStyle = 'border-student-border bg-white text-student-muted opacity-60';
                            }
                          } else if (isThisSelected) {
                            btnStyle = 'border-student-primary bg-student-primary text-white font-bold shadow-xs';
                          }

                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={diagnosticSubmitted}
                              onClick={() => handleSelectDiagnosticOption(q.id, opt)}
                              className={`rounded-xl border px-3 py-2 text-xs text-left transition-all cursor-pointer ${btnStyle}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {diagnosticSubmitted && (
                      <div className="mt-3 ml-7 rounded-lg bg-white border border-student-border p-3 text-xs space-y-1">
                        <p className="font-semibold text-student-primary">
                          Correct Answer: <span className="font-bold underline">{q.correctAnswer}</span>
                        </p>
                        <p className="text-student-muted">{q.explanation}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between border-t border-student-border pt-4">
              <span className="text-xs text-student-muted">
                {Object.keys(diagnosticAnswers).length} of {diagnosticQuestions.length} answered
              </span>
              {diagnosticSubmitted ? (
                <button
                  type="button"
                  onClick={handleResetDiagnostic}
                  className="flex items-center gap-2 rounded-xl border border-student-border bg-white px-5 py-2 text-xs font-semibold text-student-muted hover:bg-student-canvas transition-all cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Retake Diagnostic Exam</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitDiagnostic}
                  disabled={Object.keys(diagnosticAnswers).length === 0}
                  className="flex items-center gap-2 rounded-xl bg-student-primary px-6 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover disabled:opacity-40 transition-all cursor-pointer"
                >
                  <CheckCheck className="h-4 w-4" />
                  <span>Submit Diagnostic Exam</span>
                </button>
              )}
            </div>
          </div>
        )}

        {activeTopicIdx === B2_GRAMMAR_DATA.topics.length - 1 &&
          isActiveTopicSubmitted &&
          allQuizzesSubmitted && (
          <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-student-border pt-5 pb-4">
            <button
              type="button"
              onClick={handleSaveAndQuit}
              className="inline-flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-4 py-2 text-xs font-bold text-student-ink shadow-card hover:border-student-primary hover:text-student-primary transition-all cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>Save & Quit</span>
            </button>
            <button
              type="button"
              onClick={handleNextLesson}
              className="inline-flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover transition-all cursor-pointer"
            >
              <span>Next Lesson</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}


type B2GrammarLessonViewBlocks = B2GrammarDataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function B2GrammarLessonView(props: B2GrammarLessonViewProps) {
  return (
    <LessonContentGate<B2GrammarLessonViewBlocks> lessonKey="b2_u02_grammar">
      {(content) => <B2GrammarLessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
