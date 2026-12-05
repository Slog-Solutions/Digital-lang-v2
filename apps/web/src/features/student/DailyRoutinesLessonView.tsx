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
  Copy,
  FileText,
  Lightbulb,
  Award,
  ListOrdered,
  PenTool,
  AlertCircle,
  AlertTriangle,
  XCircle,
  ShieldCheck,
  ShieldAlert,
  Wrench,
  Eye,
  EyeOff,
  Calendar,
  Layers,
  ChevronRight,
  History,
} from 'lucide-react';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/a2_u01_daily_routines).
// Original import, kept for reference:
// import {
//   DAILY_ROUTINES_DATA,
//   ROUTINE_PRESETS,
//   evaluateMorningRoutineSubmission,
//   type DailyRoutineActivity,
//   type MorningRoutineCheckResult,
//   type RoutineTimePeriod,
//   type TimeExpressionItem,
//   type WordBankCategory,
// } from './dailyRoutinesData';
import { studentTelemetry } from '../../lib/student-telemetry';
import { evaluateEnglishText } from './grammarCheckerEngine';
import {
  buildWrittenSubmissionDetails,
  openGrammarAttemptHistory,
  recordExerciseAttempt,
  getActiveLessonDurationSeconds,
  formatDurationCompact,
  type ExerciseAttemptError,
  type WrittenTaskIssueSummary,
} from './resultTracker';
import { LessonContentGate } from './content/LessonContentGate';
import { evaluateMorningRoutineSubmission } from './content/scoring/dailyRoutines';
import type { DailyRoutineActivity, MorningRoutineCheckResult, RoutineTimePeriod, TimeExpressionItem, WordBankCategory, DailyRoutinesDataContent } from './content/types/dailyRoutinesData';

interface DailyRoutinesLessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
  initialMode?: 'study' | 'assessment';
}

function DailyRoutinesLessonViewContent({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
  initialMode = 'study',
  content,
}: DailyRoutinesLessonViewProps & { content: DailyRoutinesLessonViewBlocks }) {
  const { DAILY_ROUTINES_DATA, ROUTINE_PRESETS } = content;
  // Navigation tabs
  const [activeSection, setActiveSection] = useState<'all' | 'video' | 'vocab' | 'passage' | 'morning' | 'writing'>(
    initialMode === 'assessment' ? 'writing' : 'all'
  );

  // Audio / TTS state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [activeAudioId, setActiveAudioId] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<'1×' | '0.75×' | '1.25×'>('1×');

  // Active routine period state (morning, afternoon, evening, night)
  const [selectedRoutinePeriod, setSelectedRoutinePeriod] = useState<RoutineTimePeriod>('morning');
  const currentPreset = ROUTINE_PRESETS[selectedRoutinePeriod];

  // Active lesson duration tracking
  const lessonOpenedAtRef = useRef<number>(Date.now());
  const [liveLessonSeconds, setLiveLessonSeconds] = useState<number>(() => {
    const active = getActiveLessonDurationSeconds();
    return active > 0 ? active : 1;
  });
  useEffect(() => {
    const iv = setInterval(() => {
      const active = getActiveLessonDurationSeconds();
      if (active > 0) {
        setLiveLessonSeconds(active);
      } else {
        setLiveLessonSeconds(Math.max(1, Math.round((Date.now() - lessonOpenedAtRef.current) / 1000)));
      }
    }, 1000);
    return () => clearInterval(iv);
  }, []);

  function handleSaveAndQuit() {
    stopAudio();
    if (onSaveAndExit) onSaveAndExit();
    else onBackToDashboard();
  }

  function handleNextLesson() {
    stopAudio();
    if (onNextLesson) onNextLesson();
    else if (onSaveAndExit) onSaveAndExit();
    else onBackToDashboard();
  }

  // Vocabulary learned tracker (stored locally for session)
  const [learnedVocab, setLearnedVocab] = useState<Record<string, boolean>>({});

  // Writing practice state
  const [writtenText, setWrittenText] = useState('');
  const [showSample, setShowSample] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submissionFeedback, setSubmissionFeedback] = useState<{
    wordCount: number;
    sentenceCount: number;
    connectorsFound: string[];
    grade: string;
    score: number;
    total: number;
    percentage: number;
    grammarAccuracy: number;
    grammarScore: number;
    issueCount: number;
    issues: WrittenTaskIssueSummary[];
    correctedText: string;
    routineCheck: MorningRoutineCheckResult;
  } | null>(null);

  // Video fallback state
  const [videoError, setVideoError] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Stop any active TTS when unmounting or switching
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
      const speedNum = audioSpeed === '0.75×' ? 0.75 : audioSpeed === '1.25×' ? 1.25 : 1.0;
      utterance.rate = speedNum;

      utterance.onstart = () => {
        setIsPlayingAudio(true);
        setActiveAudioId(id);
      };

      utterance.onend = () => {
        setIsPlayingAudio(false);
        setActiveAudioId(null);
      };

      utterance.onerror = () => {
        setIsPlayingAudio(false);
        setActiveAudioId(null);
      };

      window.speechSynthesis.speak(utterance);
    }
  }

  function toggleVocabLearned(id: string) {
    setLearnedVocab((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }

  // Word count calculations
  const words = writtenText.trim().length > 0 ? writtenText.trim().split(/\s+/) : [];
  const wordCount = words.length;
  const sentences = writtenText
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const sentenceCount = sentences.length;

  function insertWordBankItem(item: string) {
    if (!textareaRef.current) {
      setWrittenText((prev) => (prev ? `${prev} ${item}` : item));
      return;
    }
    const textarea = textareaRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const before = writtenText.substring(0, start);
    const after = writtenText.substring(end);
    const needsLeadingSpace = before.length > 0 && !before.endsWith(' ') && !before.endsWith('\n');
    const needsTrailingSpace = !after.startsWith(' ');

    const inserted = `${needsLeadingSpace ? ' ' : ''}${item}${needsTrailingSpace ? ' ' : ''}`;
    const newText = before + inserted + after;
    setWrittenText(newText);

    setTimeout(() => {
      textarea.focus();
      const newCursor = start + inserted.length;
      textarea.setSelectionRange(newCursor, newCursor);
    }, 10);
  }

  function handleSubmitWriting() {
    if (!writtenText.trim()) {
      return;
    }

    // Evaluate connectors used
    const allConnectors = (currentPreset.wordBank[0]?.items || []).map((i) =>
      i.replace(',', '').toLowerCase().trim()
    );
    const lowerText = writtenText.toLowerCase();
    const connectorsFound = allConnectors.filter((c) => lowerText.includes(c));

    // 1. Run English grammar/spell check & validate routine
    const prelimReport = evaluateEnglishText(writtenText);
    const routineCheck = evaluateMorningRoutineSubmission(writtenText, prelimReport.correctedText, selectedRoutinePeriod, ROUTINE_PRESETS);

    // 2. Compute 20-mark rubric breakdown
    const rawRoutineScore = routineCheck.isRoutine
      ? Math.max(3, Math.min(6, Math.round((routineCheck.confidenceScore / 100) * 6)))
      : 0;
    const rawWordScore = routineCheck.isRoutine ? Math.min(5, Math.round((wordCount / 30) * 5)) : 0;
    const rawConnectorScore = routineCheck.isRoutine
      ? connectorsFound.length >= 3
        ? 4
        : connectorsFound.length === 2
          ? 3
          : connectorsFound.length === 1
            ? 2
            : 0
      : 0;
    const baseGrammarScore = Math.round((prelimReport.accuracyPercentage / 100) * 5);
    const grammarPenalty = prelimReport.issues.length >= 6 ? 2 : prelimReport.issues.length >= 3 ? 1 : 0;
    const rawGrammarScore = Math.max(0, baseGrammarScore - grammarPenalty);
    const effectiveGrammarScore = routineCheck.isRoutine
      ? rawGrammarScore
      : prelimReport.accuracyPercentage < 40 || wordCount < 5
        ? 0
        : Math.min(3, Math.max(1, Math.round(rawGrammarScore / 2)));

    const totalMarks = 20;
    const score = Math.min(
      totalMarks,
      rawRoutineScore + rawWordScore + rawConnectorScore + effectiveGrammarScore
    );
    const pct = Math.min(100, Math.round((score / totalMarks) * 100));

    let grade = 'Proficient (A2)';
    if (!routineCheck.isRoutine) {
      grade = 'Not a Routine';
    } else if (pct >= 85 && prelimReport.issues.length <= 1) {
      grade = 'Exemplary Mastery (A2+)';
    } else if (pct >= 65) {
      grade = 'Proficient (A2)';
    } else if (wordCount < 30) {
      grade = 'Developing (Need more details)';
    } else {
      grade = 'Needs Grammar Review (A2)';
    }

    const grammarDetails = buildWrittenSubmissionDetails({
      taskType: `${currentPreset.label} Routine Writing Practice`,
      prompt: currentPreset.prompt,
      submittedText: writtenText,
      connectorsUsed: connectorsFound,
      rubricBreakdown: [
        { label: `Routine Relevance (${currentPreset.label} Actions & Time)`, score: rawRoutineScore, maxScore: 6 },
        { label: 'Word Target (30+ words)', score: rawWordScore, maxScore: 5 },
        { label: 'Sequence Connectors', score: rawConnectorScore, maxScore: 4 },
        { label: 'Grammar & Accuracy', score: effectiveGrammarScore, maxScore: 5 },
      ],
      extraStrengths: [
        ...(routineCheck.isRoutine
          ? [
              `Verified ${currentPreset.label.toLowerCase()} routine (${routineCheck.detectedActivities.length} routine actions${
                routineCheck.detectedTimeExpressions.length > 0
                  ? `, ${routineCheck.detectedTimeExpressions.length} time cues`
                  : ''
              })`,
            ]
          : []),
        ...(routineCheck.isRoutine && connectorsFound.length >= 2
          ? [`Used ${connectorsFound.length} routine sequence connectors cleanly`]
          : []),
      ],
      extraImprovements: [
        ...(!routineCheck.isRoutine ? [routineCheck.reason] : []),
        ...(wordCount < 30 ? ['Target minimum 30 words to describe a complete daily routine'] : []),
      ],
      routineCheck,
    });

    if (!routineCheck.isRoutine) {
      const routineError: ExerciseAttemptError = {
        prompt: `Task Relevance Check (${currentPreset.label} Routine)`,
        given: writtenText.length > 90 ? `${writtenText.slice(0, 90)}...` : writtenText,
        correct: `Write about ${currentPreset.label.toLowerCase()} actions and habits using chronological time connectors.`,
        section: 'Routine Check',
        explanation: routineCheck.reason,
      };
      grammarDetails.errors = [routineError, ...grammarDetails.errors];
      const relevanceIssue: WrittenTaskIssueSummary = {
        ruleName: `Off-Topic / Not a ${currentPreset.label} Routine`,
        category: 'Task Relevance',
        original: writtenText.length > 80 ? `${writtenText.slice(0, 80)}...` : writtenText,
        suggestion: `Describe your ${currentPreset.label.toLowerCase()} routine step-by-step using sequence connectors.`,
        explanation: routineCheck.reason,
      };
      grammarDetails.writtenSubmission.issues = [
        relevanceIssue,
        ...(grammarDetails.writtenSubmission.issues || []),
      ];
      grammarDetails.writtenSubmission.issueCount = grammarDetails.writtenSubmission.issues.length;
    }

    const detectedIssues = grammarDetails.writtenSubmission.issues || [];
    const feedback = {
      wordCount,
      sentenceCount,
      connectorsFound,
      grade,
      score,
      total: totalMarks,
      percentage: pct,
      grammarAccuracy: grammarDetails.report.accuracyPercentage,
      grammarScore: grammarDetails.report.overallScore,
      issueCount: detectedIssues.length,
      issues: detectedIssues,
      correctedText: grammarDetails.writtenSubmission.correctedText || prelimReport.correctedText,
      routineCheck,
    };

    setSubmissionFeedback(feedback);
    setIsSubmitted(true);

    const weakAreasList = [
      ...(!routineCheck.isRoutine ? [`Not a ${currentPreset.label.toLowerCase()} routine`] : []),
      ...(grammarDetails.writtenSubmission.improvements || []),
    ].slice(0, 5);

    recordExerciseAttempt({
      spaceId: '03_level_a2_elementary',
      spaceName: 'A2 Elementary',
      unitName: 'Daily Routines',
      topicName: `Daily Routines — Write Your ${currentPreset.label} Routine`,
      category: 'Writing Task',
      score,
      total: totalMarks,
      percentage: pct,
      grade,
      difficulty: 'A2 Elementary',
      cefrLevel: 'A2',
      timeSpentSeconds: 120,
      paperType: 'comprehension',
      errors: grammarDetails.errors,
      weakAreas: weakAreasList,
      recommendations: !routineCheck.isRoutine
        ? routineCheck.reason
        : pct >= 80 && grammarDetails.errors.length === 0
          ? `Well-organized sequence of ${currentPreset.label.toLowerCase()} routines with accurate grammar and spelling.`
          : 'Review the flagged grammar/spelling errors and include time connectors (First, Then, After that, Finally).',
      teacherNotes: `Routine Check: ${routineCheck.verdict}. Score: ${score}/${totalMarks} (${pct}%), Grammar Accuracy: ${grammarDetails.report.accuracyPercentage}%, Errors flagged: ${grammarDetails.errors.length}. Grade: ${grade}.`,
      writtenSubmission: grammarDetails.writtenSubmission,
    });

    // Send telemetry for student activity reports
    studentTelemetry.log({
      kind: 'PRACTICE',
      title: 'A2 Daily Routines Writing Practice',
      category: 'Writing Exercise',
      score: pct,
      total: 100,
      percentage: pct,
      durationSec: 120,
      payload: {
        spaceId: DAILY_ROUTINES_DATA.header.level,
        unitName: DAILY_ROUTINES_DATA.header.unitName,
        wordCount,
        sentenceCount,
        connectorsFound,
        writtenSubmission: grammarDetails.writtenSubmission,
      },
    });
  }

  const learnedCount = Object.values(learnedVocab).filter(Boolean).length;
  const totalVocabCount = DAILY_ROUTINES_DATA.section1.activities.length;

  return (
    <main className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 flex flex-col gap-6 h-full bg-student-canvas">
      {/* ── TOP HEADER / NAVIGATION BAR ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              stopAudio();
              onBackToDashboard();
            }}
            className="flex items-center gap-2 rounded-xl border border-student-border bg-white px-4 py-2 text-xs font-bold text-student-ink hover:bg-slate-50 transition-colors shadow-card cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 text-student-primary" />
            <span>Back to dashboard</span>
          </button>
          <button
            type="button"
            onClick={handleSaveAndQuit}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition-colors shadow-card cursor-pointer"
            title="Save progress and return to dashboard"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>Save &amp; Quit</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* Audio speed pill */}
          <div className="flex items-center gap-1 rounded-xl border border-student-border bg-white px-3 py-1.5 text-xs font-semibold text-student-muted shadow-card">
            <Volume2 className="h-3.5 w-3.5 text-student-primary" />
            <span className="text-[11px]">Speech:</span>
            <button
              type="button"
              onClick={() => {
                const speeds: Array<'0.75×' | '1×' | '1.25×'> = ['0.75×', '1×', '1.25×'];
                const next = speeds[(speeds.indexOf(audioSpeed) + 1) % speeds.length];
                setAudioSpeed(next);
              }}
              className="text-[11px] font-bold text-student-primary hover:underline cursor-pointer"
              title="Click to toggle speech rate"
            >
              {audioSpeed}
            </button>
          </div>

          {isPlayingAudio && (
            <button
              type="button"
              onClick={stopAudio}
              className="flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 border border-rose-200 hover:bg-rose-100 transition-colors cursor-pointer"
            >
              <VolumeX className="h-3.5 w-3.5" />
              <span>Stop Audio</span>
            </button>
          )}

          <div className="hidden sm:flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Vocab Mastered: {learnedCount} / {totalVocabCount}</span>
          </div>

          {/* Active Lesson Duration Timer */}
          <div className="flex items-center gap-1.5 rounded-xl bg-blue-50 border border-blue-200 px-3 py-1.5 text-xs font-bold text-blue-900 shadow-card">
            <Clock3 className="h-3.5 w-3.5 text-student-primary" />
            <span>Lesson Time: {formatDurationCompact(liveLessonSeconds)}</span>
          </div>
        </div>
      </div>

      {/* ── LESSON BANNER & OBJECTIVES ── */}
      <div className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-student-soft px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-student-primary">
                {DAILY_ROUTINES_DATA.header.badge}
              </span>
              <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 border border-amber-200">
                CEFR A2
              </span>
            </div>
            <h1 className="text-2xl font-black text-student-ink">
              {DAILY_ROUTINES_DATA.header.displayName}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => playAudio(DAILY_ROUTINES_DATA.learningObjectives, 'learning_objectives')}
              className="flex items-center gap-2 rounded-xl border border-student-border bg-slate-50 px-3.5 py-2 text-xs font-bold text-student-ink hover:bg-slate-100 transition-colors shadow-card"
            >
              <Volume2 className={`h-4 w-4 ${activeAudioId === 'learning_objectives' ? 'text-emerald-600 animate-pulse' : 'text-student-primary'}`} />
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
            <span className="font-bold text-student-primary block">Lesson Objectives:</span>
            <p className="leading-relaxed text-[#404456]">
              {DAILY_ROUTINES_DATA.learningObjectives}
            </p>
          </div>
        </div>

        {/* Section Jump Tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-student-border">
          <span className="text-[11px] font-bold text-student-muted mr-1">Jump to:</span>
          {[
            { id: 'all', label: 'All Content' },
            { id: 'video', label: 'Video Masterclass' },
            { id: 'vocab', label: '1. Vocabulary (12)' },
            { id: 'passage', label: '2. Typical Routine' },
            { id: 'morning', label: '3. Morning Steps (6)' },
            { id: 'writing', label: '4. Writing Practice' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSection(tab.id as any)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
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
                  {DAILY_ROUTINES_DATA.video.title}
                </h2>
                <p className="text-xs text-student-muted">
                  {DAILY_ROUTINES_DATA.video.description}
                </p>
              </div>
            </div>
            <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-mono font-medium text-student-muted border border-slate-200">
              {DAILY_ROUTINES_DATA.video.filename}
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
                <source src={DAILY_ROUTINES_DATA.video.primarySrc} type="video/mp4" />
                <source src={DAILY_ROUTINES_DATA.video.secondarySrc} type="video/mp4" />
                <source src={DAILY_ROUTINES_DATA.video.fallbackSrc} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            ) : (
              <div className="flex flex-col items-center justify-center p-6 text-center text-white space-y-3 max-w-md">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/10 backdrop-blur-xs text-amber-400">
                  <VideoIcon className="h-8 w-8" />
                </div>
                <h3 className="text-base font-bold text-white">
                  Daily Routine Video Masterclass
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Video file (<code className="text-amber-300">{DAILY_ROUTINES_DATA.video.filename}</code>) is configured for offline streaming at{' '}
                  <span className="font-mono text-[11px] text-slate-400">{DAILY_ROUTINES_DATA.video.primarySrc}</span>.
                </p>
                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setVideoError(false);
                      if (videoRef.current) videoRef.current.load();
                    }}
                    className="flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover transition-all"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Retry Video Stream</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSection('vocab')}
                    className="flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20 transition-all"
                  >
                    <span>Continue to Vocabulary</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── SECTION 1: LEARN DAILY ROUTINE VOCABULARY (12 ACTIONS) ── */}
      {(activeSection === 'all' || activeSection === 'vocab') && (
        <section className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-student-soft text-xs font-bold text-student-primary">
                  1
                </span>
                <h2 className="text-lg font-black text-student-ink">
                  {DAILY_ROUTINES_DATA.section1.title}
                </h2>
              </div>
              <p className="text-xs text-student-muted mt-0.5">
                {DAILY_ROUTINES_DATA.section1.subtitle}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-student-muted">
                {learnedCount} of {DAILY_ROUTINES_DATA.section1.activities.length} checked
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {DAILY_ROUTINES_DATA.section1.activities.map((act) => {
              const isLearned = !!learnedVocab[act.id];
              const isPlaying = activeAudioId === act.id;

              return (
                <div
                  key={act.id}
                  className={`group relative flex flex-col justify-between rounded-2xl border bg-white p-3.5 transition-all shadow-card hover:shadow-md ${
                    isPlaying
                      ? 'border-student-primary ring-2 ring-student-primary/30 bg-[#f8f9ff]'
                      : isLearned
                      ? 'border-emerald-300 bg-emerald-50/20'
                      : 'border-student-border hover:border-student-primary/60'
                  }`}
                >
                  <div className="space-y-3">
                    {/* Image Container with Fallback */}
                    <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-100 border border-student-border">
                      <img
                        src={act.imageUrl}
                        alt={act.alt}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        onError={(e) => {
                          // Graceful fallback to icon box if external image link has issues
                          const target = e.currentTarget;
                          target.style.display = 'none';
                          if (target.parentElement) {
                            const fallback = document.createElement('div');
                            fallback.className = 'w-full h-full flex flex-col items-center justify-center bg-slate-100 text-3xl';
                            fallback.innerHTML = `<span>${act.icon}</span><span class="text-xs font-bold text-slate-500 mt-1">${act.title}</span>`;
                            target.parentElement.appendChild(fallback);
                          }
                        }}
                      />
                      {/* Top emoji pill */}
                      <div className="absolute top-2 left-2 rounded-lg bg-white/95 backdrop-blur-xs px-2 py-0.5 text-xs font-bold shadow-card flex items-center gap-1 text-student-ink">
                        <span>{act.icon}</span>
                        <span className="text-[11px] font-semibold">{act.title}</span>
                      </div>

                      {/* Mastered tick button */}
                      <button
                        type="button"
                        onClick={() => toggleVocabLearned(act.id)}
                        className={`absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-lg shadow-card transition-all ${
                          isLearned
                            ? 'bg-emerald-600 text-white'
                            : 'bg-white/90 text-slate-400 hover:text-emerald-600 hover:bg-white'
                        }`}
                        title={isLearned ? 'Mark as not learned' : 'Mark as learned'}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Content */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-student-ink">
                          {act.title}
                        </h3>
                        <span className="text-base">{act.icon}</span>
                      </div>
                      <p className="text-xs font-semibold text-student-primary bg-student-soft/60 px-2.5 py-1.5 rounded-lg border border-[#e3e4fa]">
                        "{act.sentence}"
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-3 mt-2 flex items-center justify-between border-t border-student-border">
                    <button
                      type="button"
                      onClick={() => playAudio(act.sentence, act.id)}
                      className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-all ${
                        isPlaying
                          ? 'bg-student-primary text-white shadow-card animate-pulse'
                          : 'bg-slate-100 text-student-ink hover:bg-student-soft hover:text-student-primary'
                      }`}
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>{isPlaying ? 'Playing...' : 'Pronounce'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleVocabLearned(act.id)}
                      className={`text-[11px] font-bold transition-colors ${
                        isLearned ? 'text-emerald-600' : 'text-student-muted hover:text-student-ink'
                      }`}
                    >
                      {isLearned ? '✓ Learned' : '+ Learn'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── SECTION 2: A TYPICAL DAILY ROUTINE PASSAGE & TIME EXPRESSIONS ── */}
      {(activeSection === 'all' || activeSection === 'passage') && (
        <section className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-xs space-y-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-student-soft text-xs font-bold text-student-primary">
                2
              </span>
              <h2 className="text-lg font-black text-student-ink">
                {DAILY_ROUTINES_DATA.section2.title}
              </h2>
            </div>
            <p className="text-xs text-student-muted mt-0.5">
              {DAILY_ROUTINES_DATA.section2.instruction}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left side: The Passage Card */}
            <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-student-border bg-student-canvas p-5 space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-student-border pb-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-student-primary" />
                    <h3 className="text-sm font-bold text-student-ink">
                      {DAILY_ROUTINES_DATA.section2.passageTitle}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => playAudio(DAILY_ROUTINES_DATA.section2.passageText, 'routine_passage')}
                    className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                      activeAudioId === 'routine_passage'
                        ? 'bg-emerald-600 text-white shadow-card animate-pulse'
                        : 'bg-student-primary text-white hover:bg-student-primary-hover shadow-card'
                    }`}
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>{activeAudioId === 'routine_passage' ? 'Reading Aloud...' : 'Listen to Story'}</span>
                  </button>
                </div>

                <div className="rounded-xl bg-white p-4 border border-student-border shadow-card">
                  <p className="text-sm text-student-ink leading-relaxed font-normal select-text">
                    I wake up at 6 o'clock in the morning.{' '}
                    <span className="font-bold text-student-primary bg-student-soft px-1.5 py-0.5 rounded">First,</span> I brush my teeth and wash my face.{' '}
                    <span className="font-bold text-student-primary bg-student-soft px-1.5 py-0.5 rounded">Then,</span> I take a shower and get dressed. I have breakfast at 8 o'clock.{' '}
                    <span className="font-bold text-student-primary bg-student-soft px-1.5 py-0.5 rounded">After breakfast,</span> I go to college and attend my classes. I have lunch in the afternoon.{' '}
                    <span className="font-bold text-student-primary bg-student-soft px-1.5 py-0.5 rounded">In the evening,</span> I play games or go for a walk. I have dinner with my family.{' '}
                    <span className="font-bold text-student-primary bg-student-soft px-1.5 py-0.5 rounded">Before going to bed,</span> I read a book.{' '}
                    <span className="font-bold text-student-primary bg-student-soft px-1.5 py-0.5 rounded">Finally,</span> I go to sleep at 10 o'clock.
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-amber-50 p-3 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                <Lightbulb className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <p>
                  <strong>Notice the sequence:</strong> Morning actions are connected with <em>First, Then, After breakfast, In the evening</em> and <em>Finally</em>. These connectors make your speech flow naturally.
                </p>
              </div>
            </div>

            {/* Right side: Useful Time Expressions */}
            <div className="lg:col-span-5 rounded-2xl border border-student-border bg-white p-5 space-y-3">
              <div className="flex items-center gap-2 border-b border-student-border pb-2.5">
                <Clock3 className="h-4 w-4 text-student-primary" />
                <h3 className="text-sm font-bold text-student-ink">
                  {DAILY_ROUTINES_DATA.section2.timeExpressionsTitle}
                </h3>
              </div>

              <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                {DAILY_ROUTINES_DATA.section2.timeExpressions.map((te, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-xl border border-student-border bg-slate-50/70 p-2.5 hover:bg-white hover:border-student-primary/40 hover:shadow-card transition-all"
                  >
                    <div className="space-y-0.5 pr-2">
                      <span className="inline-block rounded bg-student-soft px-2 py-0.5 text-[11px] font-bold text-student-primary">
                        {te.expression}
                      </span>
                      <p className="text-xs text-student-ink italic font-medium">
                        "{te.example}"
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => playAudio(te.example, `te_${idx}`)}
                      className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-all shrink-0 ${
                        activeAudioId === `te_${idx}`
                          ? 'bg-student-primary text-white border-student-primary animate-pulse'
                          : 'border-slate-200 bg-white text-student-muted hover:text-student-primary hover:border-student-primary'
                      }`}
                      title={`Listen: "${te.example}"`}
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── SECTION 3: MORNING ROUTINE (6 STEP-BY-STEP ACTIONS) ── */}
      {(activeSection === 'all' || activeSection === 'morning') && (
        <section className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-xs space-y-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-student-soft text-xs font-bold text-student-primary">
                3
              </span>
              <h2 className="text-lg font-black text-student-ink">
                {DAILY_ROUTINES_DATA.section3.title}
              </h2>
            </div>
            <p className="text-xs text-student-muted mt-0.5">
              {DAILY_ROUTINES_DATA.section3.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
            {DAILY_ROUTINES_DATA.section3.activities.map((act, index) => {
              const isPlaying = activeAudioId === act.id;

              return (
                <div
                  key={act.id}
                  className={`group relative flex flex-col justify-between rounded-2xl border bg-white p-3 transition-all shadow-card hover:shadow-md ${
                    isPlaying
                      ? 'border-student-primary ring-2 ring-student-primary/30 bg-[#f8f9ff]'
                      : 'border-student-border hover:border-student-primary/60'
                  }`}
                >
                  <div className="space-y-2.5">
                    {/* Step number badge */}
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-student-primary px-2 py-0.5 text-[10px] font-extrabold text-white shadow-card">
                        Step {index + 1}
                      </span>
                      <span className="text-base">{act.icon}</span>
                    </div>

                    {/* Image */}
                    <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-slate-100 border border-student-border">
                      <img
                        src={act.imageUrl}
                        alt={act.alt}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        onError={(e) => {
                          const target = e.currentTarget;
                          target.style.display = 'none';
                          if (target.parentElement) {
                            const fallback = document.createElement('div');
                            fallback.className = 'w-full h-full flex flex-col items-center justify-center bg-slate-100 text-3xl';
                            fallback.innerHTML = `<span>${act.icon}</span>`;
                            target.parentElement.appendChild(fallback);
                          }
                        }}
                      />
                    </div>

                    {/* Title & sentence */}
                    <div>
                      <h4 className="text-xs font-bold text-student-ink line-clamp-1">
                        {act.title}
                      </h4>
                      <p className="text-[11px] font-semibold text-student-primary mt-0.5">
                        "{act.sentence}"
                      </p>
                    </div>
                  </div>

                  {/* Audio button */}
                  <div className="pt-2 mt-2 border-t border-student-border">
                    <button
                      type="button"
                      onClick={() => playAudio(act.sentence, act.id)}
                      className={`w-full flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-bold transition-all ${
                        isPlaying
                          ? 'bg-student-primary text-white shadow-card animate-pulse'
                          : 'bg-slate-100 text-student-ink hover:bg-student-soft hover:text-student-primary'
                      }`}
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>{isPlaying ? 'Playing...' : 'Listen'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── SECTION 4: WRITE YOUR ROUTINE EXERCISE ── */}
      {(activeSection === 'all' || activeSection === 'writing') && (
        <section className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-student-soft text-xs font-bold text-student-primary">
                  4
                </span>
                <h2 className="text-lg font-black text-student-ink">
                  {currentPreset.title}
                </h2>
              </div>
              <p className="text-xs text-student-muted mt-0.5">
                {currentPreset.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Routine Dropdown (Morning, Afternoon, Evening, Night) */}
              <div className="flex items-center gap-1.5 rounded-xl border border-student-primary/25 bg-student-soft/70 px-3 py-1.5 shadow-card">
                <span className="text-xs font-bold text-student-primary-hover">Routine:</span>
                <select
                  value={selectedRoutinePeriod}
                  onChange={(e) => {
                    setSelectedRoutinePeriod(e.target.value as RoutineTimePeriod);
                    setIsSubmitted(false);
                  }}
                  className="bg-transparent text-xs font-extrabold text-student-primary border-none outline-none cursor-pointer pr-1"
                >
                  <option value="morning">🌅 Morning Routine</option>
                  <option value="afternoon">☀️ Afternoon Routine</option>
                  <option value="evening">🌇 Evening Routine</option>
                  <option value="night">🌙 Night Routine</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => setShowSample(!showSample)}
                className="flex items-center gap-1.5 rounded-xl border border-student-border bg-slate-50 px-3.5 py-1.5 text-xs font-bold text-student-ink hover:bg-slate-100 transition-colors shadow-card cursor-pointer"
              >
                {showSample ? <EyeOff className="h-3.5 w-3.5 text-student-primary" /> : <Eye className="h-3.5 w-3.5 text-student-primary" />}
                <span>{showSample ? 'Hide Sample' : 'View Sample'}</span>
              </button>
            </div>
          </div>

          {/* Prompt card */}
          <div className="rounded-xl bg-student-canvas border border-[#dcdcfa] p-4 flex items-start gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-primary text-white shrink-0 shadow-card">
              <PenTool className="h-4 w-4" />
            </div>
            <div className="space-y-1 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-student-primary">{currentPreset.label} Writing Prompt:</span>
                <span className="rounded bg-student-soft px-2 py-0.5 text-[10px] font-extrabold text-student-primary-hover">
                  {currentPreset.emoji} {currentPreset.label}
                </span>
              </div>
              <p className="text-student-ink leading-relaxed">
                {currentPreset.prompt}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1 text-student-muted font-medium">
                <span>🎯 Goal: 30–150 words</span>
                <span>•</span>
                <span>📝 Recommended: 4+ sentences</span>
                <span>•</span>
                <span>⏰ Simple Present Tense</span>
              </div>
            </div>
          </div>

          {/* Sample routine accordion */}
          {showSample && (
            <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                  <Lightbulb className="h-4 w-4 text-amber-600" />
                  Model Sample Routine ({currentPreset.label})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(currentPreset.sampleRoutine);
                    alert(`${currentPreset.label} sample routine copied to clipboard!`);
                  }}
                  className="flex items-center gap-1 text-[11px] font-bold text-amber-800 hover:text-amber-950 underline cursor-pointer"
                >
                  <Copy className="h-3 w-3" />
                  Copy sample
                </button>
              </div>
              <p className="text-xs text-student-ink italic leading-relaxed bg-white/70 p-3 rounded-lg border border-amber-100">
                "{currentPreset.sampleRoutine}"
              </p>
            </div>
          )}

          {/* Word Bank Chips */}
          <div className="space-y-3 rounded-xl border border-student-border bg-[#fcfdff] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-student-ink">
                Interactive Word Bank for {currentPreset.label} Routine (Click to insert)
              </span>
              <span className="text-[11px] text-student-muted">
                Click words to add
              </span>
            </div>

            {currentPreset.wordBank.map((cat, idx) => (
              <div key={idx} className="space-y-1.5">
                <span className="text-[11px] font-bold text-student-muted flex items-center gap-1">
                  <span>{cat.icon}</span>
                  <span>{cat.category}:</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {cat.items.map((item, itemIdx) => (
                    <button
                      key={itemIdx}
                      type="button"
                      onClick={() => insertWordBankItem(item)}
                      className="rounded-lg border border-student-border bg-white px-2.5 py-1 text-xs font-semibold text-student-ink hover:border-student-primary hover:bg-student-soft hover:text-student-primary transition-all shadow-card cursor-pointer"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Textarea & Live Meters */}
          <div className="space-y-3">
            <div className="relative">
              <textarea
                ref={textareaRef}
                value={writtenText}
                onChange={(e) => {
                  setWrittenText(e.target.value);
                  if (isSubmitted) setIsSubmitted(false);
                }}
                rows={6}
                placeholder={currentPreset.placeholder}
                className="w-full rounded-2xl border border-student-border p-4 text-sm text-student-ink placeholder-slate-400 focus:border-student-primary focus:outline-hidden focus:ring-2 focus:ring-student-primary/20 transition-all font-sans leading-relaxed"
              />
            </div>

            {/* Word count and stats footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-student-muted">Words:</span>
                  <span
                    className={`font-bold px-2 py-0.5 rounded ${
                      wordCount >= 30 && wordCount <= 150
                        ? 'bg-emerald-100 text-emerald-800'
                        : wordCount > 150
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-100 text-student-muted'
                    }`}
                  >
                    {wordCount} / 30–150
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-student-muted">Sentences:</span>
                  <span className="font-bold text-student-ink">{sentenceCount}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setWrittenText('');
                    setIsSubmitted(false);
                  }}
                  className="rounded-xl border border-student-border bg-white px-3 py-1.5 text-xs font-semibold text-student-muted hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => playAudio(writtenText, 'student_writing')}
                  disabled={!writtenText.trim()}
                  className="flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-3.5 py-1.5 text-xs font-bold text-student-ink hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5 text-student-primary" />
                  <span>Listen to My Text</span>
                </button>
                <button
                  type="button"
                  onClick={handleSubmitWriting}
                  disabled={wordCount === 0}
                  data-task-submitted={isSubmitted ? 'true' : undefined}
                  className="flex items-center gap-2 rounded-xl bg-student-primary px-5 py-2 text-xs font-bold text-white hover:bg-student-primary-hover disabled:opacity-40 shadow-xs transition-all cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{isSubmitted ? 'Update Routine' : 'Submit Routine'}</span>
                </button>

                {isSubmitted && (
                  <>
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
                  </>
                )}
              </div>
            </div>

            {/* Submission confirmation & evaluation banner */}
            {isSubmitted && submissionFeedback && (
              <div
                className={`rounded-2xl border p-5 space-y-4 ${
                  submissionFeedback.routineCheck.isRoutine
                    ? 'border-emerald-300 bg-emerald-50/75'
                    : 'border-rose-300 bg-rose-50/80'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    {submissionFeedback.routineCheck.isRoutine ? (
                      <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0" />
                    ) : (
                      <ShieldAlert className="h-5 w-5 text-rose-600 shrink-0" />
                    )}
                    <div>
                      <h4
                        className={`text-sm font-bold ${
                          submissionFeedback.routineCheck.isRoutine ? 'text-emerald-950' : 'text-rose-950'
                        }`}
                      >
                        {submissionFeedback.routineCheck.isRoutine
                          ? `${currentPreset.label} Routine Verified & Saved to Attempt History!`
                          : `Submitted Text Is Not a ${currentPreset.label} Routine — Saved to Attempt History`}
                      </h4>
                      <p className="text-xs text-[#4b5165] mt-0.5">
                        {submissionFeedback.routineCheck.reason}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-md px-2.5 py-0.5 text-xs font-bold shadow-card border ${
                        submissionFeedback.routineCheck.isRoutine
                          ? 'bg-white border-emerald-200 text-emerald-800'
                          : 'bg-white border-rose-200 text-rose-700'
                      }`}
                    >
                      Score: {submissionFeedback.score}/{submissionFeedback.total} ({submissionFeedback.percentage}%)
                    </span>
                    <span className="rounded-md bg-white border border-slate-200 px-2.5 py-0.5 text-xs font-bold text-student-ink shadow-card">
                      Accuracy: {submissionFeedback.grammarAccuracy}%
                    </span>
                    <span
                      className={`rounded-md px-2.5 py-0.5 text-xs font-bold text-white shadow-card ${
                        submissionFeedback.routineCheck.isRoutine ? 'bg-emerald-600' : 'bg-rose-600'
                      }`}
                    >
                      {submissionFeedback.grade}
                    </span>
                  </div>
                </div>

                {/* Routine Verification Details */}
                <div
                  className={`rounded-xl border p-3.5 bg-white/95 space-y-2 ${
                    submissionFeedback.routineCheck.isRoutine ? 'border-emerald-200' : 'border-rose-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-student-ink flex items-center gap-1.5">
                      {submissionFeedback.routineCheck.isRoutine ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-600" />
                      )}
                      Routine Check Verdict: {submissionFeedback.routineCheck.verdict}
                    </span>
                    <span className="font-semibold text-student-muted">
                      Routine Confidence: {submissionFeedback.routineCheck.confidenceScore}%
                    </span>
                  </div>

                  {submissionFeedback.routineCheck.detectedActivities.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="font-semibold text-emerald-800">Detected routine actions:</span>
                      {submissionFeedback.routineCheck.detectedActivities.map((act) => (
                        <span
                          key={act}
                          className="rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-800"
                        >
                          {act}
                        </span>
                      ))}
                    </div>
                  )}

                  {submissionFeedback.routineCheck.detectedTimeExpressions.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="font-semibold text-student-primary">Time / frequency cues:</span>
                      {submissionFeedback.routineCheck.detectedTimeExpressions.map((cue) => (
                        <span
                          key={cue}
                          className="rounded-md bg-student-soft border border-student-primary/25 px-2 py-0.5 text-[11px] font-semibold text-student-primary-hover"
                        >
                          {cue}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                  <div className="rounded-xl bg-white p-3 border border-slate-200/80">
                    <span className="text-student-muted block font-medium">Total Score</span>
                    <span className="text-base font-extrabold text-student-ink">
                      {submissionFeedback.score} / {submissionFeedback.total}
                    </span>
                  </div>
                  <div className="rounded-xl bg-white p-3 border border-slate-200/80">
                    <span className="text-student-muted block font-medium">Total Words</span>
                    <span className="text-base font-extrabold text-student-ink">
                      {submissionFeedback.wordCount} words
                    </span>
                  </div>
                  <div className="rounded-xl bg-white p-3 border border-slate-200/80">
                    <span className="text-student-muted block font-medium">Sentences Formed</span>
                    <span className="text-base font-extrabold text-student-ink">
                      {submissionFeedback.sentenceCount} sentences
                    </span>
                  </div>
                  <div className="rounded-xl bg-white p-3 border border-slate-200/80">
                    <span className="text-student-muted block font-medium">Errors Found</span>
                    <span
                      className={`text-base font-extrabold ${
                        submissionFeedback.issueCount === 0 ? 'text-emerald-700' : 'text-rose-600'
                      }`}
                    >
                      {submissionFeedback.issueCount} {submissionFeedback.issueCount === 1 ? 'error' : 'errors'}
                    </span>
                  </div>
                </div>

                {submissionFeedback.connectorsFound.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-emerald-900">
                    <span className="font-semibold">Detected connectors:</span>
                    <span className="font-mono bg-white px-2 py-0.5 rounded border border-emerald-200">
                      {submissionFeedback.connectorsFound.join(', ')}
                    </span>
                  </div>
                )}

                {/* Grammar, Spelling & Task Errors List */}
                <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-student-ink flex items-center gap-1.5">
                      {submissionFeedback.issues.length > 0 ? (
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      )}
                      Grammar & Routine Check Report ({submissionFeedback.issues.length}{' '}
                      {submissionFeedback.issues.length === 1 ? 'issue' : 'issues'})
                    </h5>
                    <span className="text-[11px] font-medium text-student-muted">
                      Recorded in Grammar & Test Bank → Attempt History
                    </span>
                  </div>

                  {submissionFeedback.issues.length === 0 ? (
                    <p className="text-xs text-emerald-700 font-medium">
                      No grammar, spelling, capitalization, or punctuation errors detected. Great job!
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                      {submissionFeedback.issues.map((issue, idx) => (
                        <div
                          key={`${issue.ruleName}-${idx}`}
                          className="rounded-lg border border-amber-200/80 bg-amber-50/40 px-3 py-2 text-xs space-y-1"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <span className="font-bold text-student-ink">
                              {idx + 1}. {issue.ruleName}
                            </span>
                            <span className="rounded bg-white border border-amber-200 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800">
                              {issue.category}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-[11px]">
                            <span className="rounded bg-rose-50 px-1.5 py-0.5 font-mono text-rose-700 line-through">
                              {issue.original}
                            </span>
                            <span className="text-student-muted font-bold">→</span>
                            <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-mono text-emerald-800 font-semibold">
                              {issue.suggestion}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#4b5165] leading-relaxed">{issue.explanation}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {submissionFeedback.correctedText.trim() !== writtenText.trim() && (
                    <div className="pt-2 border-t border-slate-100 space-y-1.5">
                      <span className="text-[11px] font-bold text-student-primary-hover flex items-center gap-1.5">
                        <Wrench className="h-3.5 w-3.5" />
                        Auto-Corrected Version
                      </span>
                      <p className="rounded-lg bg-slate-50 border border-slate-200 p-2.5 text-xs text-student-ink leading-relaxed whitespace-pre-wrap">
                        {submissionFeedback.correctedText}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-emerald-200/60">
                  <span className="text-[11px] font-medium text-[#4b5165]">
                    Your written answer, score ({submissionFeedback.score}/{submissionFeedback.total}), and errors are saved in Attempt History.
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        stopAudio();
                        openGrammarAttemptHistory();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-card cursor-pointer"
                    >
                      <History className="h-3.5 w-3.5" />
                      <span>View in Attempt History</span>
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
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </main>
  );
}


type DailyRoutinesLessonViewBlocks = DailyRoutinesDataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function DailyRoutinesLessonView(props: DailyRoutinesLessonViewProps) {
  return (
    <LessonContentGate<DailyRoutinesLessonViewBlocks> lessonKey="a2_u01_daily_routines">
      {(content) => <DailyRoutinesLessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
