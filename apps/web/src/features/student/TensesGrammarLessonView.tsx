import { useState, useRef, useEffect, useId } from 'react';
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
  Video as VideoIcon,
  CheckCircle2,
  Clock3,
  Send,
  Check,
  FileText,
  Lightbulb,
  Award,
  Layers,
  ChevronRight,
  HelpCircle,
  AlertCircle,
  Filter,
} from 'lucide-react';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/a2_u02_tenses_grammar).
// Original import, kept for reference:
// import {
//   TENSES_GRAMMAR_CURRICULUM_DATA,
//   type TenseFormDetails,
//   type TenseQuizQuestion,
// } from './tensesGrammarData';
import { studentTelemetry } from '../../lib/student-telemetry';
import { recordExerciseAttempt, getActiveLessonDurationSeconds, formatDurationCompact } from './resultTracker';
import { LessonContentGate } from './content/LessonContentGate';
import type { TenseFormDetails, TenseQuizQuestion, TensesGrammarDataContent } from './content/types/tensesGrammarData';

interface TensesGrammarLessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
  initialMode?: 'study' | 'assessment';
}

function TensesGrammarLessonViewContent({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
  initialMode,
  content,
}: TensesGrammarLessonViewProps & { content: TensesGrammarLessonViewBlocks }) {
  const { TENSES_GRAMMAR_CURRICULUM_DATA } = content;
  // Navigation tabs
  const [activeSection, setActiveSection] = useState<
    'all' | 'video' | 'architecture' | 'present' | 'past' | 'future' | 'quiz'
  >(() => (initialMode === 'assessment' ? 'quiz' : 'all'));

  useEffect(() => {
    if (initialMode === 'assessment') {
      setActiveSection('quiz');
    }
  }, [initialMode]);

  // Video fallback state
  const [videoError, setVideoError] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Audio / TTS state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [activeAudioId, setActiveAudioId] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<'1×' | '0.75×' | '1.25×'>('1×');

  // 60-Question Practice Test State
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, 'A' | 'B' | 'C' | 'D'>>({});
  const [quizFilter, setQuizFilter] = useState<'all' | 'Present Tense' | 'Past Tense' | 'Future Tense'>('all');
  const [isTestSubmitted, setIsTestSubmitted] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [testResult, setTestResult] = useState<{
    score: number;
    total: number;
    percentage: number;
    grade: string;
  } | null>(null);

  // 45-min timer
  const [timeRemainingSeconds, setTimeRemainingSeconds] = useState(45 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerStarted, setTimerStarted] = useState(false);
  const [wasAutoSubmitted, setWasAutoSubmitted] = useState(false);

  // Lesson vs Assessment duration tracking
  const lessonOpenedAtRef = useRef<number>(Date.now());
  const quizStartedAtRef = useRef<number | null>(null);

  const [liveLessonSeconds, setLiveLessonSeconds] = useState<number>(() => getActiveLessonDurationSeconds());
  useEffect(() => {
    const iv = setInterval(() => {
      setLiveLessonSeconds(getActiveLessonDurationSeconds());
    }, 1000);
    return () => clearInterval(iv);
  }, []);

  useEffect(() => {
    if (activeSection === 'quiz' && !quizStartedAtRef.current) {
      quizStartedAtRef.current = Date.now();
    }
  }, [activeSection]);

  // Stop any active TTS on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function stopAudio() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAudio(false);
    setActiveAudioId(null);
  }

  function playAudio(text: string, id: string) {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();

      if (isPlayingAudio && activeAudioId === id) {
        setIsPlayingAudio(false);
        setActiveAudioId(null);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = audioSpeed === '0.75×' ? 0.75 : audioSpeed === '1.25×' ? 1.25 : 1.0;

      utterance.onend = () => {
        setIsPlayingAudio(false);
        setActiveAudioId(null);
      };

      utterance.onerror = () => {
        setIsPlayingAudio(false);
        setActiveAudioId(null);
      };

      setIsPlayingAudio(true);
      setActiveAudioId(id);
      window.speechSynthesis.speak(utterance);
    }
  }

  // Handle Answer Selection
  function handleSelectOption(qNumber: number, optionKey: 'A' | 'B' | 'C' | 'D') {
    if (isTestSubmitted) return;
    if (!timerStarted) {
      setTimerStarted(true);
      setIsTimerRunning(true);
    }
    setSelectedAnswers((prev) => ({
      ...prev,
      [qNumber]: optionKey,
    }));
  }

  function handleStartTimer() {
    setTimerStarted(true);
    setIsTimerRunning(true);
  }

  // Calculate & Submit Test
  function handleSubmitTest() {
    setShowSubmitModal(false);
    let correctCount = 0;
    const total = TENSES_GRAMMAR_CURRICULUM_DATA.quiz.length; // 60

    TENSES_GRAMMAR_CURRICULUM_DATA.quiz.forEach((q) => {
      if (selectedAnswers[q.qNumber] === q.correctAnswer) {
        correctCount++;
      }
    });

    const percentage = Math.round((correctCount / total) * 100);
    let grade = 'B (Proficient)';
    if (percentage >= 90) grade = 'A+ (Mastery)';
    else if (percentage >= 80) grade = 'A (Excellent)';
    else if (percentage >= 65) grade = 'B (Proficient)';
    else if (percentage >= 50) grade = 'C (Developing)';
    else grade = 'Needs Practice';

    setTestResult({
      score: correctCount,
      total,
      percentage,
      grade,
    });
    setIsTestSubmitted(true);
    setIsTimerRunning(false);

    const assessmentSeconds = Math.max(30, 45 * 60 - timeRemainingSeconds || 240);
    const quizStart = quizStartedAtRef.current || Date.now();
    const elapsedLessonSec = Math.round((quizStart - lessonOpenedAtRef.current) / 1000);
    const lessonSeconds = elapsedLessonSec > 60 ? elapsedLessonSec : 18 * 60 + 30;
    const totalSeconds = lessonSeconds + assessmentSeconds;

    recordExerciseAttempt({
      spaceId: '03_level_a2_elementary',
      spaceName: 'Level A2 Elementary',
      unitName: 'Tenses and Grammar',
      topicName: 'Tenses and Grammar 60-Question Assessment',
      category: 'Tenses & Aspect Systems',
      score: correctCount,
      total,
      percentage,
      difficulty: 'A2 Elementary',
      cefrLevel: 'A2',
      timeSpentSeconds: totalSeconds,
      lessonTimeSpentSeconds: lessonSeconds,
      assessmentTimeSpentSeconds: assessmentSeconds,
      paperType: 'standard',
      weakAreas: TENSES_GRAMMAR_CURRICULUM_DATA.quiz
        .filter((q: TenseQuizQuestion) => selectedAnswers[q.qNumber] !== q.correctAnswer)
        .map((q: TenseQuizQuestion) => q.question),
      recommendations: percentage >= 80 ? 'Exceptional mastery across all 12 tense structures.' : 'Review continuous vs perfect aspects and irregular past forms.',
      teacherNotes: `Tenses assessment completed: ${correctCount}/${total} (${percentage}%). Grade: ${grade}.${wasAutoSubmitted ? ' (Auto-submitted: time expired)' : ''}`,
      errors: TENSES_GRAMMAR_CURRICULUM_DATA.quiz
        .filter((q: TenseQuizQuestion) => selectedAnswers[q.qNumber] !== q.correctAnswer)
        .map((q: TenseQuizQuestion) => ({
          prompt: q.question,
          given: selectedAnswers[q.qNumber] || 'Not answered',
          correct: q.correctAnswer,
          explanation: q.explanation,
        })),
    });

    // Telemetry log for teacher report card
    studentTelemetry.log({
      kind: 'TEST_FINISH',
      title: 'Tenses and Grammar 60-Question Assessment',
      category: 'Grammar & 12 Tenses',
      score: correctCount,
      total,
      percentage,
      payload: {
        grade,
        module: '03_Level_A2_Elementary',
        autoSubmitted: wasAutoSubmitted,
      },
    });
  }

  // Timer countdown & auto-submit when time ends
  useEffect(() => {
    if (!isTimerRunning || isTestSubmitted) return;

    if (timeRemainingSeconds <= 0) {
      setWasAutoSubmitted(true);
      handleSubmitTest();
      return;
    }

    const interval = setInterval(() => {
      setTimeRemainingSeconds((prev) => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerRunning, isTestSubmitted, timeRemainingSeconds]);

  function handleResetTest() {
    setSelectedAnswers({});
    setIsTestSubmitted(false);
    setTestResult(null);
    setTimeRemainingSeconds(45 * 60);
    setIsTimerRunning(false);
    setTimerStarted(false);
    setWasAutoSubmitted(false);
  }

  function handleSaveAndQuit() {
    stopAudio();
    if (onSaveAndExit) {
      onSaveAndExit();
    } else {
      onBackToDashboard();
    }
  }

  function handleNextLesson() {
    stopAudio();
    if (onNextLesson) {
      onNextLesson();
    } else if (onSaveAndExit) {
      onSaveAndExit();
    } else {
      onBackToDashboard();
    }
  }

  // Format timer string
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remSecs = secs % 60;
    return `${mins}:${remSecs < 10 ? '0' : ''}${remSecs}`;
  };

  const answeredCount = Object.keys(selectedAnswers).length;
  const filteredQuizQuestions =
    quizFilter === 'all'
      ? TENSES_GRAMMAR_CURRICULUM_DATA.quiz
      : TENSES_GRAMMAR_CURRICULUM_DATA.quiz.filter((q) => q.section === quizFilter);

  // Group tenses by section
  const presentTenses = TENSES_GRAMMAR_CURRICULUM_DATA.tenses.slice(0, 4);
  const pastTenses = TENSES_GRAMMAR_CURRICULUM_DATA.tenses.slice(4, 8);
  const futureTenses = TENSES_GRAMMAR_CURRICULUM_DATA.tenses.slice(8, 12);

  return (
    <main className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6 bg-student-canvas">
      {/* ── TOP NAV BAR ── */}
      <div className="flex flex-wrap items-center justify-between gap-4 shrink-0 bg-white p-4 rounded-2xl border border-student-border shadow-card">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="flex items-center gap-2 rounded-xl border border-student-border bg-white px-3.5 py-2 text-xs font-bold text-student-ink hover:bg-slate-50 transition-colors shadow-card cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 text-student-primary" />
            <span>Back to dashboard</span>
          </button>
          <span className="hidden sm:inline-block h-4 w-[1px] bg-student-border" />
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-student-soft px-2.5 py-0.5 text-[10px] font-extrabold text-student-primary">
              CEFR A2
            </span>
            <span className="text-xs font-bold text-student-ink">
              {TENSES_GRAMMAR_CURRICULUM_DATA.header.displayName}
            </span>
          </div>
          {liveLessonSeconds > 0 && (
            <div className="flex items-center gap-1.5 rounded-xl bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-bold text-blue-900 shadow-card">
              <Clock3 className="h-3.5 w-3.5 text-student-primary" />
              <span>Lesson Time: {formatDurationCompact(liveLessonSeconds)}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          {/* Speech Rate Control */}
          <div className="flex items-center gap-1.5 rounded-xl border border-student-border bg-slate-50 px-3 py-1.5 text-xs">
            <span className="text-student-muted">Audio Speed:</span>
            <button
              type="button"
              onClick={() => {
                const speeds: Array<'0.75×' | '1×' | '1.25×'> = ['0.75×', '1×', '1.25×'];
                const next = speeds[(speeds.indexOf(audioSpeed) + 1) % speeds.length];
                setAudioSpeed(next);
              }}
              className="font-bold text-student-primary hover:underline"
              title="Click to toggle speech rate"
            >
              {audioSpeed}
            </button>
          </div>

          {isPlayingAudio && (
            <button
              type="button"
              onClick={stopAudio}
              className="flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 border border-rose-200 hover:bg-rose-100 transition-colors"
            >
              <VolumeX className="h-3.5 w-3.5" />
              <span>Stop Audio</span>
            </button>
          )}

          <div className="hidden sm:flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>
              Test Progress: {answeredCount} / {TENSES_GRAMMAR_CURRICULUM_DATA.quiz.length} Answered
            </span>
          </div>
        </div>
      </div>

      {/* ── LESSON BANNER & JUMP TABS ── */}
      <div className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-student-soft px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-student-primary">
                {TENSES_GRAMMAR_CURRICULUM_DATA.header.badge}
              </span>
              <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
                12 Tenses • Complete System
              </span>
            </div>
            <h1 className="text-2xl font-black text-student-ink">
              {TENSES_GRAMMAR_CURRICULUM_DATA.header.displayName}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                playAudio(TENSES_GRAMMAR_CURRICULUM_DATA.learningObjectives, 'learning_objectives')
              }
              className="flex items-center gap-2 rounded-xl border border-student-border bg-slate-50 px-3.5 py-2 text-xs font-bold text-student-ink hover:bg-slate-100 transition-colors shadow-card"
            >
              <Volume2
                className={`h-4 w-4 ${
                  activeAudioId === 'learning_objectives' ? 'text-emerald-600 animate-pulse' : 'text-student-primary'
                }`}
              />
              <span>Listen Objectives</span>
            </button>
          </div>
        </div>

        {/* Learning Objectives box */}
        <div className="rounded-xl bg-[#f5f6ff] border border-[#e0e2fb] p-4 flex items-start gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-primary text-white shrink-0 shadow-card">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="space-y-0.5 text-xs text-student-ink">
            <span className="font-bold text-student-primary block">Learning Objectives:</span>
            <p className="leading-relaxed text-[#404456]">
              {TENSES_GRAMMAR_CURRICULUM_DATA.learningObjectives}
            </p>
          </div>
        </div>

        {/* Section Jump Tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-student-border">
          <span className="text-[11px] font-bold text-student-muted mr-1">Jump to:</span>
          {[
            { id: 'all', label: 'All Content' },
            { id: 'video', label: 'Video Masterclass' },
            { id: 'architecture', label: 'Tenses Architecture' },
            { id: 'present', label: '1. Present Tense (4)' },
            { id: 'past', label: '2. Past Tense (4)' },
            { id: 'future', label: '3. Future Tense (4)' },
            { id: 'quiz', label: '60-Question Practice Test' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSection(tab.id as any)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                activeSection === tab.id
                  ? 'bg-student-primary text-white shadow-card'
                  : 'bg-slate-100 text-student-muted hover:bg-slate-200 hover:text-student-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── VIDEO MASTERCLASS SECTION ── */}
      {(activeSection === 'all' || activeSection === 'video') && (
        <section className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 border border-rose-200 shrink-0">
                <VideoIcon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-student-ink">
                  {TENSES_GRAMMAR_CURRICULUM_DATA.video.title}
                </h2>
                <p className="text-xs text-student-muted">
                  {TENSES_GRAMMAR_CURRICULUM_DATA.video.description}
                </p>
              </div>
            </div>
            <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-mono font-medium text-student-muted border border-slate-200">
              {TENSES_GRAMMAR_CURRICULUM_DATA.video.filename}
            </span>
          </div>

          <div className="relative rounded-2xl overflow-hidden bg-slate-950 aspect-video max-h-[460px] flex items-center justify-center border border-slate-800 shadow-md">
            {!videoError ? (
              <video
                ref={videoRef}
                controls
                playsInline
                className="w-full h-full object-contain"
                onError={() => setVideoError(true)}
              >
                <source src={TENSES_GRAMMAR_CURRICULUM_DATA.video.primarySrc} type="video/mp4" />
                <source src={TENSES_GRAMMAR_CURRICULUM_DATA.video.secondarySrc} type="video/mp4" />
                <source src={TENSES_GRAMMAR_CURRICULUM_DATA.video.fallbackSrc} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            ) : (
              <div className="flex flex-col items-center justify-center p-6 text-center text-white space-y-3 max-w-md">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/10 backdrop-blur-xs text-amber-400">
                  <VideoIcon className="h-8 w-8" />
                </div>
                <div>
                  <h3 className="font-bold text-base">Tenses Video Masterclass Player</h3>
                  <p className="text-xs text-slate-300 mt-1">
                    Direct local media: <code className="font-mono text-amber-300">{TENSES_GRAMMAR_CURRICULUM_DATA.video.filename}</code>
                  </p>
                  <p className="text-[11px] text-slate-400 mt-2">
                    Video masterclass ready for offline playback. Follow the comprehensive bilingual lessons, rules, and 60-question drill below.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── CORE TENSES ARCHITECTURE & FOUNDATION ── */}
      {(activeSection === 'all' || activeSection === 'architecture') && (
        <section className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-student-soft text-student-primary border border-[#d6d8f8] shrink-0">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-student-ink">
                What is a Tense? (Tense क्या होता है?)
              </h2>
              <p className="text-xs text-student-muted">
                The golden equation of English grammar: <strong className="text-student-primary">Tense = Time + Action</strong>
              </p>
            </div>
          </div>

          {/* Definition cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-student-border bg-slate-50 p-4 space-y-2">
              <span className="text-xs font-bold text-student-primary uppercase tracking-wider block">
                English Definition
              </span>
              <p className="text-sm font-medium text-student-ink leading-relaxed">
                {TENSES_GRAMMAR_CURRICULUM_DATA.foundation.definitionEn}
              </p>
            </div>

            <div className="rounded-xl border border-[#d2e7d6] bg-[#f0f9f2] p-4 space-y-2">
              <span className="text-xs font-bold text-student-primary uppercase tracking-wider block">
                हिंदी में समझें
              </span>
              <p className="text-sm font-medium text-student-ink leading-relaxed">
                {TENSES_GRAMMAR_CURRICULUM_DATA.foundation.definitionHi}
              </p>
            </div>
          </div>

          {/* 3 Main Types */}
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-bold text-student-muted uppercase tracking-wider">
              There are 3 main types of tenses (काल के 3 मुख्य भेद):
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {TENSES_GRAMMAR_CURRICULUM_DATA.foundation.mainTypes.map((t, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-student-border bg-white p-4 space-y-1 shadow-card hover:border-student-primary/60 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-black text-student-primary text-sm">{t.nameEn}</span>
                    <span className="text-xs font-bold text-student-muted">({t.nameHi})</span>
                  </div>
                  <p className="text-xs text-student-ink font-medium pt-1">
                    {t.descriptionHi}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 4 Forms of Each Tense Table */}
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-bold text-student-muted uppercase tracking-wider">
              Each tense has 4 forms (प्रत्येक काल के 4 रूप):
            </h3>
            <div className="overflow-x-auto rounded-xl border border-student-border">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-student-canvas border-b border-student-border text-student-muted">
                    <th className="p-3 font-bold uppercase">Form (रूप)</th>
                    <th className="p-3 font-bold uppercase">Meaning in English</th>
                    <th className="p-3 font-bold uppercase">हिंदी में अर्थ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-student-border">
                  {TENSES_GRAMMAR_CURRICULUM_DATA.foundation.fourForms.map((f, fIdx) => (
                    <tr key={fIdx} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-3 font-bold text-student-primary">{f.form}</td>
                      <td className="p-3 font-medium text-student-ink">{f.meaningEn}</td>
                      <td className="p-3 font-medium text-student-primary">{f.meaningHi}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* ── SECTION 1: PRESENT TENSE ── */}
      {(activeSection === 'all' || activeSection === 'present') && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-student-border pb-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-primary text-white font-black text-xs">
              1
            </span>
            <div>
              <h2 className="text-lg font-black text-student-ink">
                Present Tense (वर्तमान काल)
              </h2>
              <p className="text-xs text-student-muted">
                वर्तमान काल का प्रयोग उन कामों के लिए होता है जो अभी हो रहे हैं, रोज होते हैं या कुछ समय से जारी हैं।
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5">
            {presentTenses.map((tense) => renderTenseCard(tense))}
          </div>
        </section>
      )}

      {/* ── SECTION 2: PAST TENSE ── */}
      {(activeSection === 'all' || activeSection === 'past') && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-student-border pb-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-600 text-white font-black text-xs">
              2
            </span>
            <div>
              <h2 className="text-lg font-black text-student-ink">
                Past Tense (भूतकाल)
              </h2>
              <p className="text-xs text-student-muted">
                भूतकाल का प्रयोग उन कामों के लिए होता है जो बीते हुए समय में हुए थे।
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5">
            {pastTenses.map((tense) => renderTenseCard(tense))}
          </div>
        </section>
      )}

      {/* ── SECTION 3: FUTURE TENSE ── */}
      {(activeSection === 'all' || activeSection === 'future') && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-student-border pb-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white font-black text-xs">
              3
            </span>
            <div>
              <h2 className="text-lg font-black text-student-ink">
                Future Tense (भविष्य काल)
              </h2>
              <p className="text-xs text-student-muted">
                भविष्य काल का प्रयोग उन कामों के लिए किया जाता है जो आने वाले समय में होंगे।
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5">
            {futureTenses.map((tense) => renderTenseCard(tense))}
          </div>
        </section>
      )}

      {/* ── SECTION 4: 60-QUESTION PRACTICE TEST ── */}
      {(activeSection === 'all' || activeSection === 'quiz') && (
        <section id="assessment-section" data-assessment-section="true" className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-xs space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-student-border pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-amber-100 text-amber-800 px-2.5 py-0.5 text-[10px] font-extrabold uppercase">
                  Comprehensive Diagnostic
                </span>
                <span className="text-xs font-bold text-student-muted">
                  60 Questions • 60 Marks
                </span>
              </div>
              <h2 className="text-xl font-black text-student-ink mt-1">
                Practice Test – All 12 Tenses (60 MCQs)
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Countdown timer */}
              <div
                className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold shadow-card ${
                  timeRemainingSeconds <= 120 && isTimerRunning
                    ? 'border-rose-300 bg-rose-50 text-rose-900 animate-pulse'
                    : 'border-amber-200 bg-amber-50 text-amber-900'
                }`}
              >
                <Clock3
                  className={`h-4 w-4 ${
                    timeRemainingSeconds <= 120 && isTimerRunning ? 'text-rose-600' : 'text-amber-600'
                  }`}
                />
                <span>Timer: {formatTime(timeRemainingSeconds)}</span>
              </div>

              {/* Small Start Timer button side of timer */}
              {!isTestSubmitted ? (
                !timerStarted ? (
                  <button
                    type="button"
                    onClick={handleStartTimer}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 shadow-card transition-all cursor-pointer"
                    title="Click to start 45-minute countdown timer"
                  >
                    <Play className="h-3 w-3 fill-current" />
                    <span>Start Timer</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsTimerRunning((r) => !r)}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-card transition-all cursor-pointer"
                    title={isTimerRunning ? 'Pause timer' : 'Resume timer'}
                  >
                    {isTimerRunning ? (
                      <>
                        <Pause className="h-3 w-3 text-amber-600" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3 text-emerald-600 fill-current" />
                        <span>Resume</span>
                      </>
                    )}
                  </button>
                )
              ) : (
                <button
                  type="button"
                  onClick={handleResetTest}
                  className="flex items-center gap-1.5 rounded-xl border border-student-border bg-slate-50 px-3 py-1.5 text-xs font-bold text-student-ink hover:bg-slate-100 transition-all shadow-card cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Retake Test</span>
                </button>
              )}
            </div>
          </div>

          {/* Result Card if Submitted */}
          {isTestSubmitted && testResult && (
            <div className="space-y-3">
              {wasAutoSubmitted && (
                <div className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900 shadow-card">
                  <Clock3 className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>Time Ended! The test was automatically submitted with your answered questions.</span>
                </div>
              )}
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="space-y-1 text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start gap-2">
                  <Award className="h-5 w-5 text-emerald-600" />
                  <span className="font-extrabold text-emerald-900 text-sm">
                    Evaluation Complete
                  </span>
                </div>
                <h3 className="text-xl font-black text-emerald-950">
                  You scored {testResult.score} out of {testResult.total} ({testResult.percentage}%)
                </h3>
                <p className="text-xs text-emerald-800">
                  Performance Level: <strong className="font-bold">{testResult.grade}</strong>. Review your detailed answer breakdown below.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="rounded-xl bg-white px-4 py-2 text-center border border-emerald-200 shadow-card">
                  <span className="text-[10px] font-bold uppercase text-student-muted block">Accuracy</span>
                  <span className="text-lg font-black text-student-primary">{testResult.percentage}%</span>
                </div>
                <div className="rounded-xl bg-white px-4 py-2 text-center border border-emerald-200 shadow-card">
                  <span className="text-[10px] font-bold uppercase text-student-muted block">Correct</span>
                  <span className="text-lg font-black text-emerald-600">{testResult.score}/60</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSaveAndQuit}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shadow-card"
                    title="Save progress and return to dashboard"
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span>Save &amp; Quit</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNextLesson}
                    className="flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs transition-all cursor-pointer"
                    title="Mark lesson done and proceed to next lesson"
                  >
                    <span>Next Lesson</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
            </div>
          )}

          {/* Section Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-student-muted mr-1 flex items-center gap-1">
              <Filter className="h-3.5 w-3.5" /> Filter by Tense:
            </span>
            {[
              { id: 'all', label: 'All 60 Questions' },
              { id: 'Present Tense', label: '1. Present Tense (Q1-Q20)' },
              { id: 'Past Tense', label: '2. Past Tense (Q21-Q40)' },
              { id: 'Future Tense', label: '3. Future Tense (Q41-Q60)' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setQuizFilter(f.id as any)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                  quizFilter === f.id
                    ? 'bg-student-primary text-white shadow-card'
                    : 'bg-slate-100 text-student-muted hover:bg-slate-200 hover:text-student-ink'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Questions Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredQuizQuestions.map((q) => {
              const selected = selectedAnswers[q.qNumber];
              const isCorrect = selected === q.correctAnswer;

              return (
                <div
                  key={q.id}
                  className={`rounded-2xl border p-4 sm:p-5 space-y-3 transition-all ${
                    isTestSubmitted
                      ? isCorrect
                        ? 'border-emerald-300 bg-emerald-50/30'
                        : 'border-rose-300 bg-rose-50/30'
                      : selected
                      ? 'border-student-primary/60 bg-white shadow-card'
                      : 'border-student-border bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-student-soft text-[11px] font-black text-student-primary">
                      {q.qNumber}
                    </span>
                    <span className="text-[10px] font-bold text-student-muted uppercase tracking-wider">
                      {q.subTense}
                    </span>
                  </div>

                  <p className="text-sm font-bold text-student-ink leading-snug">
                    {q.question}
                  </p>

                  {/* Options A, B, C, D */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {q.options.map((opt) => {
                      const isChosen = selected === opt.key;
                      const isAnswerKey = q.correctAnswer === opt.key;

                      let btnStyle = 'border-student-border bg-slate-50/70 text-student-ink hover:bg-slate-100';
                      if (isTestSubmitted) {
                        if (isAnswerKey) {
                          btnStyle = 'border-emerald-500 bg-emerald-500 text-white font-bold';
                        } else if (isChosen && !isAnswerKey) {
                          btnStyle = 'border-rose-400 bg-rose-500 text-white font-bold';
                        } else {
                          btnStyle = 'border-slate-200 bg-slate-100 text-slate-400 opacity-60';
                        }
                      } else if (isChosen) {
                        btnStyle = 'border-student-primary bg-student-primary text-white font-bold shadow-card';
                      }

                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => handleSelectOption(q.qNumber, opt.key)}
                          disabled={isTestSubmitted}
                          className={`flex items-center gap-2 rounded-xl border p-2.5 text-xs text-left transition-all ${btnStyle}`}
                        >
                          <span
                            className={`flex h-5 w-5 items-center justify-center rounded-md text-[10px] font-black shrink-0 ${
                              isChosen || (isTestSubmitted && isAnswerKey)
                                ? 'bg-white/25 text-white'
                                : 'bg-white text-student-muted border border-student-border'
                            }`}
                          >
                            {opt.key}
                          </span>
                          <span className="truncate">{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Post-submission explanation */}
                  {isTestSubmitted && (
                    <div className="rounded-xl bg-white p-3 border border-slate-200 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span
                          className={`font-bold ${
                            isCorrect ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {isCorrect ? '✓ Correct Answer' : `✗ Incorrect (Correct: ${q.correctAnswer})`}
                        </span>
                      </div>
                      <p className="text-[11px] text-student-muted leading-relaxed">
                        {q.explanation}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom Submit Action */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-student-border">
            <div className="text-xs font-semibold text-student-muted">
              {!isTestSubmitted ? (
                `${answeredCount} of ${TENSES_GRAMMAR_CURRICULUM_DATA.quiz.length} answered`
              ) : (
                `${answeredCount} of ${TENSES_GRAMMAR_CURRICULUM_DATA.quiz.length} answered · Score: ${testResult?.score ?? 0}/${testResult?.total ?? 60} (${testResult?.percentage ?? 0}%)`
              )}
            </div>

            {!isTestSubmitted ? (
              <button
                type="button"
                onClick={() => setShowSubmitModal(true)}
                disabled={answeredCount === 0}
                className="flex items-center gap-2 rounded-xl bg-student-primary px-6 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover disabled:opacity-50 transition-all cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Submit &amp; View Results</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleResetTest}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-card transition-all cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Retake test</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveAndQuit}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shadow-card"
                  title="Save progress and return to dashboard"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Save &amp; Quit</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextLesson}
                  className="flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-1.5 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs transition-all cursor-pointer"
                  title="Mark lesson done and proceed to next lesson"
                >
                  <span>Next Lesson</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── CONFIRMATION MODAL ── */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-2xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-student-border space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800 shrink-0">
                <AlertCircle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-student-ink">
                  Submit Tenses Assessment?
                </h3>
                <p className="text-xs text-student-muted">
                  You have answered {answeredCount} of {TENSES_GRAMMAR_CURRICULUM_DATA.quiz.length} questions.
                </p>
              </div>
            </div>

            {answeredCount < TENSES_GRAMMAR_CURRICULUM_DATA.quiz.length && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 leading-relaxed">
                You still have {TENSES_GRAMMAR_CURRICULUM_DATA.quiz.length - answeredCount} unanswered questions. Unanswered questions will receive 0 marks.
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="rounded-xl border border-student-border px-4 py-2 text-xs font-semibold text-student-muted hover:bg-slate-50 transition-colors"
              >
                Keep Answering
              </button>
              <button
                type="button"
                onClick={handleSubmitTest}
                className="rounded-xl bg-student-primary px-5 py-2 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs transition-colors"
              >
                Yes, Submit Now
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );

  // Helper to render individual Tense Cards
  function renderTenseCard(tense: TenseFormDetails) {
    return (
      <div
        key={tense.id}
        className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-xs space-y-4"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-3">
          <div className="flex items-center gap-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft text-xs font-black text-student-primary">
              {tense.number}
            </span>
            <div>
              <h3 className="text-base font-black text-student-ink">
                {tense.name} <span className="text-sm font-semibold text-student-muted">({tense.hindiName})</span>
              </h3>
              <p className="text-xs text-student-muted">{tense.meaningEn}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              playAudio(`${tense.name}. ${tense.meaningEn}. Examples: ${tense.examples.map((e) => e.en).join('. ')}`, tense.id)
            }
            className="flex items-center gap-1.5 rounded-xl border border-student-border bg-slate-50 px-3 py-1.5 text-xs font-bold text-student-ink hover:bg-slate-100 transition-colors shadow-card"
          >
            <Volume2
              className={`h-3.5 w-3.5 ${
                activeAudioId === tense.id ? 'text-emerald-600 animate-pulse' : 'text-student-primary'
              }`}
            />
            <span>Listen</span>
          </button>
        </div>

        {/* Meaning in Hindi */}
        <div className="rounded-xl bg-student-card border border-student-border p-3 text-xs space-y-1">
          <span className="font-bold text-student-primary block">हिंदी में अर्थ एवं उपयोग:</span>
          <p className="text-student-ink font-medium leading-relaxed">{tense.meaningHi}</p>
        </div>

        {/* Examples */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-student-muted uppercase tracking-wider block">
            Examples (उदाहरण):
          </span>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            {tense.examples.map((ex, eIdx) => (
              <div
                key={eIdx}
                className="rounded-xl border border-student-border bg-slate-50/80 p-3 space-y-1 flex flex-col justify-between"
              >
                <div className="flex items-start justify-between gap-1">
                  <span className="font-bold text-xs text-student-ink">{ex.en}</span>
                  <button
                    type="button"
                    onClick={() => playAudio(ex.en, `${tense.id}_ex_${eIdx}`)}
                    className="text-student-primary hover:text-student-primary-hover p-0.5"
                    title="Pronounce"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <span className="text-[11px] font-medium text-student-primary">{ex.hi}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Rules / Structure Table */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-student-muted uppercase tracking-wider block">
            Rules / Structure (नियम एवं सूत्र):
          </span>
          <div className="overflow-x-auto rounded-xl border border-student-border">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-student-canvas border-b border-student-border text-student-muted">
                  <th className="p-3 font-bold uppercase w-1/4">Sentence Type</th>
                  <th className="p-3 font-bold uppercase w-3/8">English Rule</th>
                  <th className="p-3 font-bold uppercase w-3/8">हिंदी नियम</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-student-border">
                {tense.rules.map((rule, rIdx) => (
                  <tr key={rIdx} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-3 font-bold text-student-primary">{rule.type}</td>
                    <td className="p-3 font-mono font-medium text-student-ink text-[11px]">{rule.enRule}</td>
                    <td className="p-3 font-medium text-student-primary text-[11px]">{rule.hiRule}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Important Rule */}
        {tense.importantRules.length > 0 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-amber-900">
              <Lightbulb className="h-3.5 w-3.5 text-amber-600" />
              <span>Important Rules to Remember (महत्वपूर्ण नियम):</span>
            </div>
            <ul className="list-disc list-inside space-y-0.5 text-amber-950 font-medium pl-1">
              {tense.importantRules.map((ruleText, idx) => (
                <li key={idx}>{ruleText}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }
}

type TensesGrammarLessonViewBlocks = TensesGrammarDataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function TensesGrammarLessonView(props: TensesGrammarLessonViewProps) {
  return (
    <LessonContentGate<TensesGrammarLessonViewBlocks> lessonKey="a2_u02_tenses_grammar">
      {(content) => <TensesGrammarLessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
