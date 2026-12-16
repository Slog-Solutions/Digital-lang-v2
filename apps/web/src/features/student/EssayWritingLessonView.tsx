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
  Video as VideoIcon,
  CheckCircle2,
  XCircle,
  Clock3,
  Check,
  Award,
  AlertCircle,
  AlignLeft,
  FileText,
  Lightbulb,
  Send,
  Timer,
  RefreshCw,
  Edit3,
  Layers,
  HelpCircle,
  Copy,
  ChevronRight,
  TrendingUp,
  Bookmark,
  CheckCheck,
} from 'lucide-react';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/b1_u06_essay_writing).
// Original import, kept for reference:
// import {
//   ESSAY_WRITING_B1_DATA,
//   evaluateEssaySubmission,
//   type EssayEvaluationResult,
//   type ModelEssay,
//   type PracticeTaskTier,
// } from './essayWritingB1Data';
import {
  evaluateEnglishText,
  type GrammarIssue,
} from './grammarCheckerEngine';
import { studentTelemetry } from '../../lib/student-telemetry';
import {
  buildWrittenSubmissionDetails,
  recordExerciseAttempt,
  getActiveLessonDurationSeconds,
  formatDurationCompact,
} from './resultTracker';
import { LessonContentGate } from './content/LessonContentGate';
import { evaluateEssaySubmission } from './content/scoring/essayWriting';
import type { EssayEvaluationResult, ModelEssay, PracticeTaskTier, EssayWritingB1DataContent } from './content/types/essayWritingB1Data';

interface EssayWritingLessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
}

function EssayWritingLessonViewContent({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
  content,
}: EssayWritingLessonViewProps & { content: EssayWritingLessonViewBlocks }) {
  const { ESSAY_WRITING_B1_DATA } = content;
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
  // ── Speech Synthesis State ──
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [currentAudioText, setCurrentAudioText] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<0.75 | 1 | 1.25>(1);

  // ── Video State ──
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);

  // ── Section 4 Filter Pill State ──
  const [activeLinkingCategory, setActiveLinkingCategory] = useState<string>('all');

  // ── Section 5 Model Essay Selected Tab ──
  const [selectedModelEssayId, setSelectedModelEssayId] = useState<string>('technology');
  const [showHindiTranslation, setShowHindiTranslation] = useState<boolean>(true);

  // ── Section 8 Test State ──
  const [essayText, setEssayText] = useState<string>('');
  const [testEvaluation, setTestEvaluation] = useState<EssayEvaluationResult | null>(null);
  const [essayCheckDetails, setEssayCheckDetails] = useState<{
    isEssay: boolean;
    reason: string;
    grammarAccuracy: number;
    grammarIssues: GrammarIssue[];
    wasAutoSubmitted: boolean;
  } | null>(null);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [hasSubmittedTest, setHasSubmittedTest] = useState<boolean>(false);

  // ── Test Countdown Timer (25 minutes) ──
  const [timerSecondsLeft, setTimerSecondsLeft] = useState<number>(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isSubmittingRef = useRef<boolean>(false);

  // ── Speech Synthesis Helpers ──
  const stopAudio = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAudio(false);
    setCurrentAudioText(null);
  };

  const speakText = (text: string, rate: number = audioSpeed) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    if (isPlayingAudio && currentAudioText === text) {
      setIsPlayingAudio(false);
      setCurrentAudioText(null);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = rate;

    const voices = window.speechSynthesis.getVoices();
    const naturalVoice =
      voices.find(
        (v) =>
          (v.lang.startsWith('en-US') || v.lang.startsWith('en-GB') || v.lang.startsWith('en')) &&
          (v.name.includes('Natural') ||
            v.name.includes('Neural') ||
            v.name.includes('Google') ||
            v.name.includes('Samantha'))
      ) || voices.find((v) => v.lang.startsWith('en'));

    if (naturalVoice) {
      utterance.voice = naturalVoice;
    }

    utterance.onend = () => {
      setIsPlayingAudio(false);
      setCurrentAudioText(null);
    };
    utterance.onerror = () => {
      setIsPlayingAudio(false);
      setCurrentAudioText(null);
    };

    setCurrentAudioText(text);
    setIsPlayingAudio(true);
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    return () => {
      stopAudio();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // ── Timer Effect ──
  useEffect(() => {
    if (!isTimerRunning || hasSubmittedTest) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setTimerSecondsLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          setIsTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimerRunning, hasSubmittedTest]);

  // Automatically submit essay when countdown reaches 00:00
  useEffect(() => {
    if (timerSecondsLeft === 0 && !hasSubmittedTest && !isEvaluating) {
      submitEssay(true);
    }
  }, [timerSecondsLeft, hasSubmittedTest, isEvaluating]);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // ── Video Controls ──
  const toggleVideoPlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play().then(() => setIsVideoPlaying(true)).catch(() => {});
    } else {
      videoRef.current.pause();
      setIsVideoPlaying(false);
    }
  };

  const handleVideoTimeUpdate = () => {
    if (!videoRef.current) return;
    const cur = videoRef.current.currentTime;
    const dur = videoRef.current.duration || 1;
    setVideoProgress((cur / dur) * 100);
    setVideoDuration(dur);
  };

  const handleVideoSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!videoRef.current) return;
    const seekPercent = parseFloat(e.target.value);
    const dur = videoRef.current.duration || 1;
    videoRef.current.currentTime = (seekPercent / 100) * dur;
    setVideoProgress(seekPercent);
  };

  const toggleVideoMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setIsVideoMuted(videoRef.current.muted);
  };

  const restartVideo = () => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = 0;
    videoRef.current.play().then(() => setIsVideoPlaying(true)).catch(() => {});
  };

  // ── Live Editor Metrics ──
  const liveMetrics = useMemo(() => {
    const trimmed = essayText.trim();
    const words = trimmed.length > 0 ? trimmed.split(/\s+/).filter(Boolean) : [];
    const wordCount = words.length;

    const paragraphs = trimmed
      .split(/\n+/)
      .map((p) => p.trim())
      .filter((p) => p.length > 0);
    const paragraphCount = paragraphs.length;

    const sentences = trimmed
      .split(/[.!?]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    const sentenceCount = sentences.length;

    const targetMin = ESSAY_WRITING_B1_DATA.testSpec.targetWordCountMin;
    const targetMax = ESSAY_WRITING_B1_DATA.testSpec.targetWordCountMax;
    const inTargetRange = wordCount >= targetMin && wordCount <= targetMax;

    return {
      wordCount,
      paragraphCount,
      sentenceCount,
      inTargetRange,
      targetMin,
      targetMax,
    };
  }, [essayText]);

  // ── Verify whether submitted text is a valid essay & check grammar ──
  const verifyIsEssay = (text: string, baseEval: EssayEvaluationResult) => {
    const clean = text.trim();
    const words = clean ? clean.split(/\s+/).filter(Boolean) : [];
    const wordCount = words.length;
    const uniqueWordCount = new Set(words.map((w) => w.toLowerCase().replace(/[^a-z']/g, '')).filter(Boolean)).size;
    const sentences = clean.split(/[.!?]+/).filter((s) => s.trim().length > 3);

    const hasMinLength = wordCount >= 60;
    const hasEssayStructure = baseEval.paragraphCount >= 2 || sentences.length >= 4;
    const hasLexicalVariety = wordCount === 0 || uniqueWordCount >= Math.min(25, Math.floor(wordCount * 0.35));
    const isEssay = hasMinLength && hasEssayStructure && hasLexicalVariety;

    let reason = '';
    if (wordCount < 60) {
      reason = `Not an essay: Only ${wordCount} words submitted. A structured essay requires at least 60+ words across Introduction, Body, and Conclusion.`;
    } else if (!hasEssayStructure) {
      reason = 'Not an essay: Missing multi-paragraph / multi-sentence essay structure (Introduction, Body paragraphs, and Conclusion).';
    } else if (!hasLexicalVariety) {
      reason = 'Not an essay: Detected repetitive words instead of meaningful essay paragraphs.';
    } else {
      reason = `Valid essay verified: ${wordCount} words organized into ${baseEval.paragraphCount} paragraph(s) and ${sentences.length} sentence(s).`;
    }

    return { isEssay, reason };
  };

  // ── Test Submit Handler ──
  const submitEssay = (forceOnTimeout = false) => {
    if (isSubmittingRef.current || hasSubmittedTest || isEvaluating) return;
    if (!forceOnTimeout && liveMetrics.wordCount < 30) return;
    isSubmittingRef.current = true;
    setIsEvaluating(true);
    setIsTimerRunning(false);

    const draftToEvaluate = essayText;
    const elapsedSeconds = Math.max(1, 25 * 60 - timerSecondsLeft);

    setTimeout(() => {
      const baseEvaluation = evaluateEssaySubmission(draftToEvaluate);
      const essayVerification = verifyIsEssay(draftToEvaluate, baseEvaluation);
      const grammarReport = evaluateEnglishText(draftToEvaluate);

      const evaluation: EssayEvaluationResult = essayVerification.isEssay
        ? baseEvaluation
        : {
            ...baseEvaluation,
            totalScore: Math.min(baseEvaluation.totalScore, draftToEvaluate.trim() ? 8 : 0),
            percentage: Math.round((Math.min(baseEvaluation.totalScore, draftToEvaluate.trim() ? 8 : 0) / ESSAY_WRITING_B1_DATA.testSpec.maxMarks) * 100),
            grade: 'Not an Essay (Needs Practice)',
          };

      setTestEvaluation(evaluation);
      setEssayCheckDetails({
        isEssay: essayVerification.isEssay,
        reason: essayVerification.reason,
        grammarAccuracy: grammarReport.accuracyPercentage,
        grammarIssues: grammarReport.issues,
        wasAutoSubmitted: forceOnTimeout,
      });
      setHasSubmittedTest(true);
      setIsEvaluating(false);
      setIsTimerRunning(false);
      isSubmittingRef.current = false;

      const grammarDetails = buildWrittenSubmissionDetails({
        taskType: 'B1 Essay Writing Assessment',
        prompt: ESSAY_WRITING_B1_DATA.testSpec.topicEnglish,
        submittedText: draftToEvaluate,
        extraStrengths: evaluation.strengths,
        extraImprovements: essayVerification.isEssay
          ? evaluation.suggestions
          : [essayVerification.reason, ...evaluation.suggestions],
      });

      recordExerciseAttempt({
        spaceId: '04_level_b1_intermediate',
        spaceName: 'Level B1 Intermediate',
        unitName: 'Essay Writing',
        topicName: `Essay Writing: ${ESSAY_WRITING_B1_DATA.testSpec.topicEnglish}`,
        category: 'Writing Task',
        score: evaluation.totalScore,
        total: ESSAY_WRITING_B1_DATA.testSpec.maxMarks,
        percentage: evaluation.percentage,
        grade: evaluation.grade,
        difficulty: 'B1 Intermediate',
        cefrLevel: 'B1',
        timeSpentSeconds: elapsedSeconds,
        paperType: 'comprehension',
        errors: grammarDetails.errors,
        weakAreas: grammarDetails.writtenSubmission.improvements?.slice(0, 5) || evaluation.suggestions,
        recommendations: evaluation.strengths.join(' ') || 'Format into Introduction, Body, and Conclusion with connectors.',
        teacherNotes: `${forceOnTimeout ? 'Auto-submitted when timer expired: ' : 'Essay submission evaluated: '}${evaluation.totalScore}/${ESSAY_WRITING_B1_DATA.testSpec.maxMarks} marks (${evaluation.percentage}%, ${essayVerification.isEssay ? 'Valid Essay' : 'Not an Essay'}, ${grammarReport.accuracyPercentage}% grammar accuracy).`,
        writtenSubmission: grammarDetails.writtenSubmission,
      });

      // Log telemetry event
      try {
        studentTelemetry.log({
          kind: 'TEST_FINISH',
          title: `Essay Writing Assessment: ${ESSAY_WRITING_B1_DATA.testSpec.topicEnglish}`,
          category: 'Essay Writing',
          score: evaluation.totalScore,
          total: ESSAY_WRITING_B1_DATA.testSpec.maxMarks,
          percentage: evaluation.percentage,
          payload: {
            wordCount: evaluation.wordCount,
            paragraphCount: evaluation.paragraphCount,
            grade: evaluation.grade,
            isEssay: essayVerification.isEssay,
            grammarAccuracy: grammarReport.accuracyPercentage,
            autoSubmitted: forceOnTimeout,
            scores: evaluation.scores,
            studentId: studentId || 'anonymous',
            studentName: studentName || 'Student',
          },
        });
      } catch {
        // ignore telemetry errors
      }
    }, 700);
  };

  const handleSubmitTest = () => submitEssay(false);

  const handleResetTest = () => {
    isSubmittingRef.current = false;
    setEssayText('');
    setTestEvaluation(null);
    setEssayCheckDetails(null);
    setHasSubmittedTest(false);
    setTimerSecondsLeft(25 * 60);
    setIsTimerRunning(false);
  };

  const handleSaveAndQuit = () => {
    stopAudio();
    if (onSaveAndExit) {
      onSaveAndExit();
    } else {
      onBackToDashboard();
    }
  };

  const handleNextLesson = () => {
    stopAudio();
    if (onNextLesson) {
      onNextLesson();
    } else if (onSaveAndExit) {
      onSaveAndExit();
    } else {
      onBackToDashboard();
    }
  };

  // Active Model Essay
  const activeModelEssay =
    ESSAY_WRITING_B1_DATA.modelEssays.find((e) => e.id === selectedModelEssayId) ||
    ESSAY_WRITING_B1_DATA.modelEssays[0];

  // Filtered linking phrases
  const filteredPhrases = useMemo(() => {
    if (activeLinkingCategory === 'all') return ESSAY_WRITING_B1_DATA.linkingPhrases;
    return ESSAY_WRITING_B1_DATA.linkingPhrases.filter(
      (p) => p.usageCategory === activeLinkingCategory
    );
  }, [activeLinkingCategory]);

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-student-canvas pb-24 text-student-ink">
      {/* ── TOP STICKY BAR ── */}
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
                {ESSAY_WRITING_B1_DATA.level}
              </span>
              <h1 className="text-sm font-bold text-student-ink">
                {ESSAY_WRITING_B1_DATA.title}
              </h1>
              <span className="text-xs text-student-muted">
                ({ESSAY_WRITING_B1_DATA.hindiTitle})
              </span>
            </div>
          </div>
        </div>

        {/* Right side controls: Lesson Time, Audio speed & Test Anchor */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Active Lesson Duration */}
          <div className="flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-3 py-1.5 text-xs font-bold text-student-primary shadow-card">
            <Clock3 className="h-3.5 w-3.5 text-student-primary" />
            <span>Lesson Time: {formatDurationCompact(liveLessonSeconds)}</span>
          </div>

          {/* Audio speed toggle */}
          <div className="flex items-center gap-1 rounded-xl border border-student-border bg-student-canvas p-1 text-xs">
            <Volume2 className="h-3.5 w-3.5 text-student-muted ml-1" />
            <span className="text-[11px] font-medium text-student-muted mr-1">Speed:</span>
            {([0.75, 1, 1.25] as const).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => setAudioSpeed(spd)}
                className={`rounded-lg px-2 py-0.5 text-[11px] font-bold transition-all cursor-pointer ${
                  audioSpeed === spd
                    ? 'bg-student-primary text-white shadow-xs'
                    : 'text-student-muted hover:text-student-ink'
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
              className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-1 text-xs font-bold text-red-600 hover:bg-red-100 transition-all animate-pulse cursor-pointer"
            >
              <VolumeX className="h-3.5 w-3.5" />
              <span>Stop Audio</span>
            </button>
          )}

          <a
            href="#essay-test-section"
            className="flex items-center gap-1.5 rounded-xl bg-student-primary px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover transition-all cursor-pointer"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Go to Essay Test (30M)</span>
          </a>
        </div>
      </div>

      <div className="mx-auto max-w-6xl space-y-8 px-6 pt-6">
        {/* ── HERO BANNER ── */}
        <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#1e243b] via-[#2d294e] to-[#402a5c] p-6 text-white shadow-xl">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur-md text-student-soft">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                <span>B1 Intermediate • Formal Writing & Composition Workshop</span>
              </div>
              <h2 className="text-2xl font-black tracking-tight text-white md:text-3xl">
                {ESSAY_WRITING_B1_DATA.title}{' '}
                <span className="text-lg font-bold text-student-soft">
                  ({ESSAY_WRITING_B1_DATA.hindiTitle})
                </span>
              </h2>
              <p className="text-sm font-medium text-student-soft/90 leading-relaxed">
                {ESSAY_WRITING_B1_DATA.subtitle}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-student-soft/80">
                <span className="flex items-center gap-1.5">
                  <Layers className="h-4 w-4 text-emerald-400" />
                  3-Part Layout (Intro, Body, Conclusion)
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCheck className="h-4 w-4 text-amber-400" />
                  17 Essential Linking Phrases
                </span>
                <span className="flex items-center gap-1.5">
                  <Award className="h-4 w-4 text-cyan-400" />
                  30-Mark Evaluated Test
                </span>
              </div>
            </div>

            {/* Quick jump anchor card */}
            <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-md border border-white/10 text-center shrink-0">
              <div className="text-xs uppercase font-bold text-student-soft tracking-wider">
                Official Writing Test
              </div>
              <div className="text-3xl font-black text-amber-300 mt-1">30 Marks</div>
              <div className="text-[11px] text-student-soft/80 mt-0.5">25 Min • 150–180 Words</div>
              <a
                href="#essay-test-section"
                className="mt-3 block rounded-xl bg-white px-4 py-1.5 text-xs font-bold text-student-ink hover:bg-student-soft transition-all cursor-pointer"
              >
                Start Writing Now
              </a>
            </div>
          </div>
        </div>

        {/* ── SECTION 0: VIDEO MASTERCLASS PLACEHOLDER ── */}
        <div className="overflow-hidden rounded-2xl border border-student-border bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-student-border px-5 py-3.5 bg-student-canvas">
            <div className="flex items-center gap-2.5">
              <div className="rounded-lg bg-student-primary/10 p-2 text-student-primary">
                <VideoIcon className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-student-ink">
                  {ESSAY_WRITING_B1_DATA.video.title}
                </h3>
                <p className="text-xs text-student-muted">
                  {ESSAY_WRITING_B1_DATA.video.description}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-student-soft px-2.5 py-1 text-[11px] font-bold text-student-primary border border-student-primary/25">
              Masterclass Video
            </span>
          </div>

          <div className="relative aspect-video w-full bg-[#12131a] overflow-hidden">
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              src={ESSAY_WRITING_B1_DATA.video.primarySrc}
              onTimeUpdate={handleVideoTimeUpdate}
              onEnded={() => setIsVideoPlaying(false)}
            />

            {/* Overlay if not playing */}
            {!isVideoPlaying && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 backdrop-blur-xs transition-all">
                <button
                  type="button"
                  onClick={toggleVideoPlay}
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-student-primary text-white shadow-xl hover:scale-110 hover:bg-student-primary-hover transition-all cursor-pointer"
                >
                  <Play className="h-7 w-7 ml-1" />
                </button>
                <p className="mt-3 text-xs font-semibold text-white/90">
                  Click to Play Essay Writing Masterclass
                </p>
              </div>
            )}

            {/* Video Controls bar */}
            <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/80 via-black/40 to-transparent p-4 flex items-center gap-3 text-white">
              <button
                type="button"
                onClick={toggleVideoPlay}
                className="text-white hover:text-student-soft transition-colors cursor-pointer"
              >
                {isVideoPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              </button>
              <button
                type="button"
                onClick={restartVideo}
                className="text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
              </button>

              <input
                type="range"
                min="0"
                max="100"
                value={videoProgress}
                onChange={handleVideoSeek}
                className="flex-1 h-1.5 bg-white/30 rounded-lg appearance-none cursor-pointer accent-student-primary"
              />

              <button
                type="button"
                onClick={toggleVideoMute}
                className="text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                {isVideoMuted ? <VolumeX className="h-4 w-4 text-red-400" /> : <Volume2 className="h-4 w-4 text-white" />}
              </button>
            </div>
          </div>
        </div>

        {/* ── SECTION 1: WHAT IS ESSAY WRITING? ── */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-student-primary" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-student-primary">
              1. What is Essay Writing? (निबंध लेखन क्या है?)
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* English Explanation */}
            <div className="rounded-2xl border border-student-primary/25 bg-white p-6 shadow-sm flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-student-primary/25">
                  <span className="text-xs font-bold text-student-primary uppercase tracking-wider">
                    English Explanation
                  </span>
                  <button
                    type="button"
                    onClick={() => speakText(ESSAY_WRITING_B1_DATA.definition.explanationEnglish)}
                    className="text-student-primary hover:underline text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    Listen
                  </button>
                </div>
                <p className="text-sm text-student-ink leading-relaxed font-medium">
                  {ESSAY_WRITING_B1_DATA.definition.explanationEnglish}
                </p>
              </div>
            </div>

            {/* Hindi Explanation */}
            <div className="rounded-2xl border border-amber-100 bg-[#fffdf8] p-6 shadow-sm flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-amber-50">
                  <span className="text-xs font-bold text-amber-800 uppercase tracking-wider">
                    हिंदी में समझें
                  </span>
                  <span className="text-[11px] text-amber-700 font-medium">स्पष्टीकरण</span>
                </div>
                <p className="text-sm text-[#4a3b1a] leading-relaxed font-medium">
                  {ESSAY_WRITING_B1_DATA.definition.explanationHindi}
                </p>
              </div>
            </div>
          </div>

          {/* Example Breakdown: My School */}
          <div className="rounded-2xl border border-student-border bg-white p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-500" />
                <h4 className="text-xs font-black uppercase tracking-wider text-student-ink">
                  Example / उदाहरण: Topic: {ESSAY_WRITING_B1_DATA.definition.example.topicEnglish} ({ESSAY_WRITING_B1_DATA.definition.example.topicHindi})
                </h4>
              </div>
              <span className="text-[11px] text-student-muted font-medium">
                Sentences combine into a full essay
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {ESSAY_WRITING_B1_DATA.definition.example.sentences.map((sent, sIdx) => (
                <div
                  key={sIdx}
                  className="rounded-xl border border-student-border bg-student-canvas p-3 hover:border-student-primary/40 transition-all"
                >
                  <div className="flex items-start justify-between gap-1">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-student-primary/10 text-[10px] font-black text-student-primary">
                      {sIdx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakText(sent.en)}
                      className="text-student-muted hover:text-student-primary p-0.5 cursor-pointer"
                    >
                      <Volume2 className="h-3 w-3" />
                    </button>
                  </div>
                  <p className="text-xs font-bold text-student-ink mt-1.5">{sent.en}</p>
                  <p className="text-[11px] text-student-muted mt-0.5">{sent.hi}</p>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-student-soft/70 p-3 border border-student-primary/25 flex items-center justify-between">
              <p className="text-xs font-bold text-student-primary">
                {ESSAY_WRITING_B1_DATA.definition.example.closingNoteEnglish}
              </p>
              <p className="text-xs text-student-primary">
                {ESSAY_WRITING_B1_DATA.definition.example.closingNoteHindi}
              </p>
            </div>
          </div>
        </div>

        {/* ── SECTION 2: STRUCTURE OF AN ESSAY ── */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-student-primary" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-student-primary">
                2. Structure of an Essay / निबंध की संरचना
              </h3>
            </div>
            <span className="text-xs text-student-muted font-medium">
              3 Essential Pillars: Introduction • Body • Conclusion
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {ESSAY_WRITING_B1_DATA.structure.parts.map((part) => (
              <div
                key={part.partNumber}
                className="rounded-2xl border border-student-border bg-white p-5 shadow-sm hover:border-student-primary/40 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-student-border">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-student-primary text-xs font-black text-white">
                        {part.partNumber}
                      </span>
                      <h4 className="text-sm font-black text-student-ink">
                        Part {part.partNumber}: {part.nameEnglish} ({part.nameHindi})
                      </h4>
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase text-student-primary tracking-wider">
                      English:
                    </span>
                    <p className="text-xs text-student-ink font-medium leading-relaxed mt-0.5">
                      {part.explanationEnglish}
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase text-amber-700 tracking-wider">
                      हिंदी:
                    </span>
                    <p className="text-xs text-student-muted font-medium leading-relaxed mt-0.5">
                      {part.explanationHindi}
                    </p>
                  </div>

                  {/* Sample Box */}
                  <div className="rounded-xl border border-student-primary/25 bg-student-soft/50 p-3 mt-2">
                    <div className="flex items-center justify-between text-[10px] font-black uppercase text-student-primary mb-1">
                      <span>Example: {part.sampleTopic}</span>
                      <button
                        type="button"
                        onClick={() => speakText(part.sampleTextEnglish)}
                        className="hover:underline flex items-center gap-0.5 cursor-pointer"
                      >
                        <Volume2 className="h-3 w-3" />
                        Listen
                      </button>
                    </div>
                    <p className="text-xs font-semibold text-student-ink italic">
                      "{part.sampleTextEnglish}"
                    </p>
                    <p className="text-[11px] text-student-muted mt-1">
                      "{part.sampleTextHindi}"
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── SECTION 3: 10 IMPORTANT RULES OF ESSAY WRITING ── */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <CheckCheck className="h-4 w-4 text-student-primary" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-student-primary">
              3. Important Rules of Essay Writing / निबंध लेखन के महत्वपूर्ण नियम
            </h3>
          </div>

          <div className="overflow-hidden rounded-2xl border border-student-border bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-student-canvas border-b border-student-border text-student-ink font-bold">
                    <th className="py-3 px-4 w-12 text-center">#</th>
                    <th className="py-3 px-4 w-1/3">Rule / नियम</th>
                    <th className="py-3 px-4">Explanation / व्याख्या</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-student-border">
                  {ESSAY_WRITING_B1_DATA.rules.map((rule) => (
                    <tr key={rule.id} className="hover:bg-student-canvas transition-colors">
                      <td className="py-3 px-4 text-center font-black text-student-primary">
                        {rule.id}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-student-ink block">{rule.ruleEnglish}</span>
                        <span className="text-[11px] text-student-muted block">{rule.ruleHindi}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-medium text-student-ink block">
                          {rule.explanationEnglish}
                        </span>
                        <span className="text-[11px] text-student-muted block">
                          {rule.explanationHindi}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* ── SECTION 4: USEFUL WORDS & PHRASES (LINKING WORDS) ── */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-student-primary" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-student-primary">
                4. Useful Words and Phrases for Essay Writing (जोड़ने वाले शब्द)
              </h3>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-student-border bg-white p-1 text-xs">
              {[
                { id: 'all', label: 'All 17' },
                { id: 'beginning', label: 'Beginning' },
                { id: 'addition', label: 'Addition / Examples' },
                { id: 'contrast', label: 'Contrast' },
                { id: 'cause_effect', label: 'Cause & Effect' },
                { id: 'opinion', label: 'Opinion' },
                { id: 'conclusion', label: 'Conclusion' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveLinkingCategory(tab.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                    activeLinkingCategory === tab.id
                      ? 'bg-student-primary text-white shadow-xs'
                      : 'text-student-muted hover:text-student-ink'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Phrases Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
            {filteredPhrases.map((phrase, pIdx) => (
              <div
                key={pIdx}
                className="group relative flex flex-col justify-between rounded-xl border border-student-border bg-white p-3 hover:border-student-primary hover:shadow-xs transition-all"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-student-ink group-hover:text-student-primary transition-colors">
                      {phrase.phrase}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakText(phrase.phrase)}
                      className="text-student-muted hover:text-student-primary cursor-pointer"
                      title="Pronounce"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="text-[11px] text-student-muted font-medium mt-1">
                    {phrase.hindiMeaning}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Before & After Linking Words Comparison */}
          <div className="rounded-2xl border border-student-primary/25 bg-white p-5 shadow-xs space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-student-primary">
              Example of Connecting Sentences / वाक्यों को जोड़ने का उदाहरण
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Without linking */}
              <div className="rounded-xl border border-red-200 bg-red-50/40 p-4 space-y-2">
                <span className="rounded-md bg-red-100 px-2 py-0.5 text-[10px] font-black uppercase text-red-800 tracking-wider">
                  Without Linking Words (कटा-कटा वाक्य)
                </span>
                <ul className="text-xs font-semibold text-student-ink space-y-1 list-disc list-inside">
                  {ESSAY_WRITING_B1_DATA.linkingWordsExample.withoutLinking.sentencesEnglish.map(
                    (s, i) => (
                      <li key={i}>{s}</li>
                    )
                  )}
                </ul>
                <p className="text-[11px] text-student-muted pt-1 border-t border-red-100">
                  व्यायाम स्वास्थ्य के लिए अच्छा है। व्यायाम हमें सक्रिय बनाता है। व्यायाम तनाव कम करता है।
                </p>
              </div>

              {/* With linking */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-2">
                <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-black uppercase text-emerald-800 tracking-wider">
                  With Linking Words (प्राकृतिक प्रवाह)
                </span>
                <p className="text-xs font-bold text-emerald-950 leading-relaxed">
                  "{ESSAY_WRITING_B1_DATA.linkingWordsExample.withLinking.english}"
                </p>
                <p className="text-[11px] text-student-muted pt-1 border-t border-emerald-100">
                  "{ESSAY_WRITING_B1_DATA.linkingWordsExample.withLinking.hindi}"
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── SECTION 5: COMPLETE MODEL ESSAYS ── */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-student-primary" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-student-primary">
                5. Complete Essay Examples / निबंध के संपूर्ण उदाहरण
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowHindiTranslation(!showHindiTranslation)}
                className="rounded-xl border border-student-border bg-white px-3 py-1.5 text-xs font-bold text-student-muted hover:bg-student-canvas transition-all cursor-pointer"
              >
                {showHindiTranslation ? 'Hide Hindi Translation' : 'Show Hindi Translation'}
              </button>
            </div>
          </div>

          {/* Model Essay Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {ESSAY_WRITING_B1_DATA.modelEssays.map((essay) => (
              <button
                key={essay.id}
                type="button"
                onClick={() => setSelectedModelEssayId(essay.id)}
                className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                  selectedModelEssayId === essay.id
                    ? 'border-student-primary bg-student-primary text-white shadow-md'
                    : 'border-student-border bg-white text-student-muted hover:border-student-primary/40'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-[10px] font-black uppercase tracking-wider ${
                    selectedModelEssayId === essay.id ? 'text-white/80' : 'text-student-muted'
                  }`}>
                    {essay.level.split(' / ')[0]}
                  </span>
                  <span className={`text-[10px] font-bold ${
                    selectedModelEssayId === essay.id ? 'text-white/90' : 'text-student-primary'
                  }`}>
                    ~{essay.wordCount} words
                  </span>
                </div>
                <h4 className={`text-sm font-bold ${
                  selectedModelEssayId === essay.id ? 'text-white' : 'text-student-ink'
                }`}>
                  {essay.titleEnglish}
                </h4>
                <p className={`text-xs mt-0.5 ${
                  selectedModelEssayId === essay.id ? 'text-white/80' : 'text-student-muted'
                }`}>
                  {essay.titleHindi}
                </p>
              </button>
            ))}
          </div>

          {/* Active Model Essay Full Display */}
          <div className="rounded-3xl border border-student-border bg-white p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-4">
              <div>
                <span className="rounded-md bg-student-soft px-2 py-0.5 text-[10px] font-black uppercase text-student-primary tracking-wider">
                  {activeModelEssay.level}
                </span>
                <h3 className="text-lg font-black text-student-ink mt-1">
                  {activeModelEssay.titleEnglish}{' '}
                  <span className="text-sm font-bold text-student-muted">
                    ({activeModelEssay.titleHindi})
                  </span>
                </h3>
              </div>

              <button
                type="button"
                onClick={() =>
                  speakText(
                    `${activeModelEssay.introductionEnglish} ${activeModelEssay.bodyEnglish} ${activeModelEssay.conclusionEnglish}`
                  )
                }
                className="flex items-center gap-2 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover transition-all cursor-pointer"
              >
                <Volume2 className="h-4 w-4" />
                <span>Listen to Full Essay</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* English Essay */}
              <div className="space-y-4">
                <span className="text-xs font-black uppercase text-student-primary tracking-wider block">
                  English Essay
                </span>

                <div className="rounded-xl border border-student-primary/25 bg-student-canvas p-4 space-y-1">
                  <span className="text-[10px] font-black uppercase text-student-primary tracking-wider">
                    Introduction
                  </span>
                  <p className="text-xs text-student-ink font-medium leading-relaxed">
                    {activeModelEssay.introductionEnglish}
                  </p>
                </div>

                <div className="rounded-xl border border-student-primary/25 bg-student-canvas p-4 space-y-1">
                  <span className="text-[10px] font-black uppercase text-student-primary tracking-wider">
                    Body Paragraphs
                  </span>
                  <p className="text-xs text-student-ink font-medium leading-relaxed whitespace-pre-line">
                    {activeModelEssay.bodyEnglish}
                  </p>
                </div>

                <div className="rounded-xl border border-student-primary/25 bg-student-canvas p-4 space-y-1">
                  <span className="text-[10px] font-black uppercase text-student-primary tracking-wider">
                    Conclusion
                  </span>
                  <p className="text-xs text-student-ink font-medium leading-relaxed">
                    {activeModelEssay.conclusionEnglish}
                  </p>
                </div>
              </div>

              {/* Hindi Translation */}
              {showHindiTranslation && (
                <div className="space-y-4">
                  <span className="text-xs font-black uppercase text-amber-800 tracking-wider block">
                    पूरा हिंदी अनुवाद
                  </span>

                  <div className="rounded-xl border border-amber-100 bg-[#fffdf8] p-4 space-y-1">
                    <span className="text-[10px] font-black uppercase text-amber-800 tracking-wider">
                      परिचय
                    </span>
                    <p className="text-xs text-[#4a3b1a] font-medium leading-relaxed">
                      {activeModelEssay.introductionHindi}
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-100 bg-[#fffdf8] p-4 space-y-1">
                    <span className="text-[10px] font-black uppercase text-amber-800 tracking-wider">
                      मुख्य भाग
                    </span>
                    <p className="text-xs text-[#4a3b1a] font-medium leading-relaxed whitespace-pre-line">
                      {activeModelEssay.bodyHindi}
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-100 bg-[#fffdf8] p-4 space-y-1">
                    <span className="text-[10px] font-black uppercase text-amber-800 tracking-wider">
                      निष्कर्ष
                    </span>
                    <p className="text-xs text-[#4a3b1a] font-medium leading-relaxed">
                      {activeModelEssay.conclusionHindi}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── SECTION 6: COMMON ESSAY WRITING MISTAKES ── */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-student-primary" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-student-primary">
              6. Common Essay Writing Mistakes / निबंध लेखन में सामान्य गलतियाँ
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {ESSAY_WRITING_B1_DATA.commonMistakes.map((mistake) => (
              <div
                key={mistake.id}
                className="rounded-2xl border border-student-border bg-white p-4 shadow-xs flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs text-red-600 font-bold line-through">
                    <XCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{mistake.incorrect}</span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-emerald-700 font-bold">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>{mistake.correct}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakText(mistake.correct)}
                      className="text-student-muted hover:text-emerald-700 p-0.5 cursor-pointer"
                    >
                      <Volume2 className="h-3 w-3" />
                    </button>
                  </div>

                  <p className="text-[11px] text-student-muted font-medium">
                    {mistake.hindiMeaning}
                  </p>
                </div>

                <p className="text-[10px] text-student-muted italic mt-2 pt-2 border-t border-student-border">
                  {mistake.explanation}
                </p>
              </div>
            ))}
          </div>

          {/* Remember Reminders Box */}
          <div className="rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-amber-900 mb-2">
              Remember / याद रखें:
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-amber-900 font-medium">
              {ESSAY_WRITING_B1_DATA.reminders.map((rem, rIdx) => (
                <div key={rIdx} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-amber-600 shrink-0" />
                  <span>{rem}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── SECTION 7: PRACTICE TASKS ── */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bookmark className="h-4 w-4 text-student-primary" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-student-primary">
                7. Essay Writing Practice Tasks / निबंध लेखन अभ्यास
              </h3>
            </div>
            <span className="text-xs text-student-muted font-medium">
              15 Prompts across 3 Tiers
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {ESSAY_WRITING_B1_DATA.practiceTiers.map((tier, tIdx) => (
              <div
                key={tIdx}
                className="rounded-2xl border border-student-border bg-white p-5 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between pb-2 border-b border-student-border mb-3">
                    <h4 className="text-xs font-black uppercase text-student-primary tracking-wider">
                      {tier.tierName}
                    </h4>
                    <span className="rounded-md bg-student-soft px-2 py-0.5 text-[10px] font-bold text-student-primary">
                      {tier.wordCountRange}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {tier.topics.map((top) => (
                      <div
                        key={top.id}
                        className="rounded-xl bg-student-canvas p-2.5 border border-student-border hover:border-student-primary/40 transition-all flex items-start gap-2"
                      >
                        <span className="flex h-5 w-5 items-center justify-center rounded-md bg-student-primary/10 text-[10px] font-black text-student-primary shrink-0 mt-0.5">
                          {top.id}
                        </span>
                        <div>
                          <p className="text-xs font-bold text-student-ink">{top.titleEnglish}</p>
                          <p className="text-[11px] text-student-muted">{top.titleHindi}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── SECTION 8: ESSAY WRITING TEST (OFFICIAL ASSESSMENT) ── */}
        <div id="essay-test-section" className="space-y-6 scroll-mt-20">
          <div className="rounded-3xl border border-student-primary/30 bg-white p-6 shadow-md space-y-6">
            {/* Assessment Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-student-border pb-5">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-red-500 px-2.5 py-0.5 text-xs font-black text-white uppercase tracking-wider">
                    Official Exam
                  </span>
                  <span className="text-xs font-black uppercase tracking-wider text-student-primary">
                    {ESSAY_WRITING_B1_DATA.testSpec.titleEnglish} / {ESSAY_WRITING_B1_DATA.testSpec.titleHindi}
                  </span>
                </div>
                <h3 className="text-xl font-black text-student-ink">
                  Topic: {ESSAY_WRITING_B1_DATA.testSpec.topicEnglish}{' '}
                  <span className="text-base font-bold text-student-muted">
                    ({ESSAY_WRITING_B1_DATA.testSpec.topicHindi})
                  </span>
                </h3>
              </div>

              {/* Assessment badges: Max Marks & Timer */}
              <div className="flex items-center gap-3">
                <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2 text-center">
                  <div className="text-lg font-black text-amber-900">
                    {ESSAY_WRITING_B1_DATA.testSpec.maxMarks}
                  </div>
                  <div className="text-[10px] font-bold uppercase text-amber-700 tracking-wider">
                    Max Marks
                  </div>
                </div>

                <div className="rounded-2xl border border-student-primary/25 bg-student-soft px-4 py-2 text-center">
                  <div className="text-lg font-black text-student-primary flex items-center gap-1 justify-center">
                    <Timer className="h-4 w-4" />
                    <span>{formatTimer(timerSecondsLeft)}</span>
                  </div>
                  <div className="flex items-center justify-center gap-1.5 mt-0.5">
                    {!hasSubmittedTest && timerSecondsLeft > 0 ? (
                      !isTimerRunning ? (
                        <button
                          type="button"
                          onClick={() => setIsTimerRunning(true)}
                          className="text-[10px] font-bold text-student-primary hover:underline cursor-pointer"
                        >
                          Start
                        </button>
                      ) : (
                        <span className="text-[10px] font-bold text-emerald-700">Running</span>
                      )
                    ) : (
                      <span className="text-[10px] font-bold text-student-muted">
                        {hasSubmittedTest ? 'Submitted' : 'Time Up'}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Exam Instructions */}
            <div className="rounded-2xl border border-student-primary/25 bg-student-soft/50 p-4 space-y-1.5">
              <span className="text-xs font-black uppercase text-student-primary tracking-wider block">
                Instructions / निर्देश:
              </span>
              <ul className="text-xs text-student-ink space-y-1 list-disc list-inside">
                {ESSAY_WRITING_B1_DATA.testSpec.instructions.map((ins, iIdx) => (
                  <li key={iIdx}>{ins}</li>
                ))}
              </ul>
            </div>

            {/* Essay Editor Area */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <label htmlFor="essay-input" className="font-bold text-student-ink">
                  Write your essay here / अपना निबंध यहाँ लिखें:
                </label>

                {/* Metrics ribbon */}
                <div className="flex items-center gap-3">
                  <span
                    className={`font-black rounded-lg px-2.5 py-1 text-xs border ${
                      liveMetrics.inTargetRange
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                        : liveMetrics.wordCount > liveMetrics.targetMax
                        ? 'border-amber-300 bg-amber-50 text-amber-800'
                        : 'border-student-border bg-student-canvas text-student-muted'
                    }`}
                  >
                    Words: {liveMetrics.wordCount} / Target: {liveMetrics.targetMin}–{liveMetrics.targetMax}
                  </span>
                  <span className="text-xs text-student-muted font-medium">
                    Paragraphs: {liveMetrics.paragraphCount}/3
                  </span>
                </div>
              </div>

              <textarea
                id="essay-input"
                rows={11}
                value={essayText}
                onChange={(e) => {
                  setEssayText(e.target.value);
                  if (!isTimerRunning && timerSecondsLeft === 25 * 60) {
                    setIsTimerRunning(true);
                  }
                }}
                disabled={hasSubmittedTest || isEvaluating || timerSecondsLeft === 0}
                placeholder="Type your essay here... Start with an Introduction paragraph on the importance of education, follow with body paragraphs detailing career opportunities and societal benefits, and conclude with a meaningful summary."
                className="w-full rounded-2xl border border-student-border p-4 text-sm text-student-ink focus:border-student-primary focus:ring-3 focus:ring-student-primary/20 focus:outline-hidden disabled:bg-student-canvas disabled:cursor-not-allowed leading-relaxed font-sans"
              />
            </div>

            {/* Test Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2">
                {hasSubmittedTest && (
                  <button
                    type="button"
                    onClick={handleResetTest}
                    className="flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-4 py-2 text-xs font-bold text-student-muted hover:bg-student-canvas transition-all cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Retake Assessment</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!hasSubmittedTest ? (
                  <button
                    type="button"
                    disabled={liveMetrics.wordCount < 40 || isEvaluating}
                    onClick={handleSubmitTest}
                    className="flex items-center gap-2 rounded-xl bg-student-primary px-6 py-2.5 text-xs font-black text-white shadow-md hover:bg-student-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
                  >
                    {isEvaluating ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        <span>Evaluating Essay...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>
                          Submit Essay for AI Evaluation (
                          {liveMetrics.wordCount < 40
                            ? `Write at least 40 words, currently ${liveMetrics.wordCount}`
                            : 'Ready'}
                          )
                        </span>
                      </>
                    )}
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleSaveAndQuit}
                      className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shadow-card"
                      title="Save progress and return to dashboard"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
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
                  </>
                )}
              </div>
            </div>

            {/* ── TEST EVALUATION RESULT CARD ── */}
            {testEvaluation && (
              <div className="rounded-3xl border border-emerald-200 bg-linear-to-br from-emerald-50/50 via-white to-student-soft/30 p-6 shadow-sm space-y-6">
                {essayCheckDetails?.wasAutoSubmitted && (
                  <div className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900">
                    <Timer className="h-4 w-4 text-amber-600 shrink-0" />
                    <span>Time expired (25:00) — Your essay was automatically submitted and evaluated.</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-student-border pb-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Award className="h-5 w-5 text-emerald-600" />
                      <h4 className="text-base font-black text-student-ink">
                        Essay Evaluation Report Card / मूल्यांकन रिपोर्ट
                      </h4>
                    </div>
                    <p className="text-xs text-student-muted">
                      Automated assessment based on word count, 3-part layout, transitional devices, and grammar hygiene.
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="rounded-2xl bg-emerald-600 px-5 py-2 text-white text-center shadow-xs">
                      <div className="text-2xl font-black">
                        {testEvaluation.totalScore} / 30
                      </div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-100">
                        Total Score ({testEvaluation.percentage}%)
                      </div>
                    </div>
                    <div className="rounded-2xl border border-student-primary/25 bg-white px-4 py-2 text-center shadow-xs">
                      <div className="text-sm font-black text-student-primary">
                        {testEvaluation.grade}
                      </div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-student-muted">
                        Proficiency Band
                      </div>
                    </div>
                  </div>
                </div>

                {/* Score Breakdown Bars */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="rounded-2xl border border-student-border bg-white p-3.5 shadow-xs">
                    <div className="flex items-center justify-between text-xs font-bold text-student-muted mb-1">
                      <span>Word Count</span>
                      <span className="text-student-ink">{testEvaluation.scores.wordCountScore}/6</span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-student-primary rounded-full transition-all"
                        style={{ width: `${(testEvaluation.scores.wordCountScore / 6) * 100}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-student-muted block mt-1.5 font-medium">
                      {testEvaluation.wordCount} words written
                    </span>
                  </div>

                  <div className="rounded-2xl border border-student-border bg-white p-3.5 shadow-xs">
                    <div className="flex items-center justify-between text-xs font-bold text-student-muted mb-1">
                      <span>3-Part Layout</span>
                      <span className="text-student-ink">{testEvaluation.scores.structureScore}/8</span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all"
                        style={{ width: `${(testEvaluation.scores.structureScore / 8) * 100}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-student-muted block mt-1.5 font-medium">
                      {testEvaluation.paragraphCount} paragraphs detected
                    </span>
                  </div>

                  <div className="rounded-2xl border border-student-border bg-white p-3.5 shadow-xs">
                    <div className="flex items-center justify-between text-xs font-bold text-student-muted mb-1">
                      <span>Linking Devices</span>
                      <span className="text-student-ink">{testEvaluation.scores.vocabularyScore}/8</span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-amber-500 rounded-full transition-all"
                        style={{ width: `${(testEvaluation.scores.vocabularyScore / 8) * 100}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-student-muted block mt-1.5 font-medium">
                      {testEvaluation.detectedLinkingWords.length} transitions found
                    </span>
                  </div>

                  <div className="rounded-2xl border border-student-border bg-white p-3.5 shadow-xs">
                    <div className="flex items-center justify-between text-xs font-bold text-student-muted mb-1">
                      <span>Grammar Hygiene</span>
                      <span className="text-student-ink">{testEvaluation.scores.grammarScore}/8</span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-cyan-500 rounded-full transition-all"
                        style={{ width: `${(testEvaluation.scores.grammarScore / 8) * 100}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-student-muted block mt-1.5 font-medium">
                      Punctuation & Syntax
                    </span>
                  </div>
                </div>

                {/* Essay Verification & Grammatical Error Check */}
                {essayCheckDetails && (
                  <div className="space-y-3">
                    <div
                      className={`rounded-2xl border p-4 text-xs ${
                        essayCheckDetails.isEssay
                          ? 'border-emerald-200 bg-emerald-50/60 text-emerald-950'
                          : 'border-rose-200 bg-rose-50/70 text-rose-950'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-black flex items-center gap-1.5">
                          {essayCheckDetails.isEssay ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <XCircle className="h-4 w-4 text-rose-600" />
                          )}
                          <span>Essay Structure Verification</span>
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold border ${
                            essayCheckDetails.isEssay
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                              : 'bg-rose-100 text-rose-800 border-rose-200'
                          }`}
                        >
                          {essayCheckDetails.isEssay ? '✓ Valid Essay' : '✗ Not an Essay'}
                        </span>
                      </div>
                      <p className="leading-relaxed">{essayCheckDetails.reason}</p>
                    </div>

                    <div className="rounded-2xl border border-student-border bg-white p-4 text-xs">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-student-ink">
                          Grammatical Error Check ({essayCheckDetails.grammarIssues.length} issue
                          {essayCheckDetails.grammarIssues.length === 1 ? '' : 's'})
                        </span>
                        <span className="font-bold text-student-primary">
                          Grammar Accuracy: {essayCheckDetails.grammarAccuracy}%
                        </span>
                      </div>
                      {essayCheckDetails.grammarIssues.length === 0 ? (
                        <p className="text-emerald-700 font-semibold flex items-center gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>No grammatical errors detected in your essay.</span>
                        </p>
                      ) : (
                        <ul className="space-y-2">
                          {essayCheckDetails.grammarIssues.slice(0, 6).map((issue) => (
                            <li
                              key={issue.id}
                              className="rounded-lg border border-amber-200 bg-amber-50/50 p-2.5 space-y-0.5"
                            >
                              <div className="font-bold text-student-ink">
                                {issue.type}: {issue.message}
                              </div>
                              <div className="text-[11px] text-student-muted">
                                Found: <span className="line-through text-rose-700 font-semibold">{issue.originalText}</span>{' '}
                                → Suggested: <span className="text-emerald-700 font-bold">{issue.suggestedReplacement}</span>
                              </div>
                              <p className="text-[11px] text-student-muted">{issue.hindiExplanation}</p>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                )}

                {/* Strengths & Actionable Tips */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Strengths */}
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900 uppercase tracking-wider">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      <span>Key Strengths (खूबियाँ)</span>
                    </div>
                    <ul className="text-xs text-emerald-950 space-y-1 list-disc list-inside font-medium">
                      {testEvaluation.strengths.map((str, sIdx) => (
                        <li key={sIdx}>{str}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Suggestions */}
                  <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 uppercase tracking-wider">
                      <Lightbulb className="h-4 w-4 text-amber-600" />
                      <span>Coaching Tips for Improvement (सुधार के उपाय)</span>
                    </div>
                    {testEvaluation.suggestions.length > 0 ? (
                      <ul className="text-xs text-amber-950 space-y-1 list-disc list-inside font-medium">
                        {testEvaluation.suggestions.map((sug, suIdx) => (
                          <li key={suIdx}>{sug}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-amber-950 italic">
                        Flawless submission! You met all criteria and formatted your essay cleanly.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── END OF PAGE ACTIONS (Shown after essay is submitted) ── */}
        {hasSubmittedTest && (
          <div className="mt-8 mb-4 flex flex-wrap items-center justify-end gap-2.5 pt-4 border-t border-student-border">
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
    </div>
  );
}


type EssayWritingLessonViewBlocks = EssayWritingB1DataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function EssayWritingLessonView(props: EssayWritingLessonViewProps) {
  return (
    <LessonContentGate<EssayWritingLessonViewBlocks> lessonKey="b1_u06_essay_writing">
      {(content) => <EssayWritingLessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
