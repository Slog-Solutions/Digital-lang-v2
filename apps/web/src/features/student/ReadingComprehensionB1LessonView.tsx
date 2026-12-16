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
  Lightbulb,
  Timer,
  RefreshCw,
  Edit3,
  ChevronRight,
  ChevronLeft,
  Star,
  Layers,
  Eye,
  Type,
  HelpCircle,
  Compass,
  Zap,
  Lock,
  Send,
} from 'lucide-react';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/b1_u05_reading_comp).
// Original import, kept for reference:
// import {
//   READING_COMPREHENSION_B1_DATA,
//   type ReadingExercise,
//   type ReadingQuestion,
// } from './readingComprehensionB1Data';
import { studentTelemetry } from '../../lib/student-telemetry';
import {
  recordExerciseAttempt,
  getActiveLessonDurationSeconds,
  formatDurationCompact,
} from './resultTracker';
import { LessonContentGate } from './content/LessonContentGate';
import type { ReadingExercise, ReadingQuestion, ReadingComprehensionB1DataContent } from './content/types/readingComprehensionB1Data';

interface ReadingComprehensionB1LessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
}

function ReadingComprehensionB1LessonViewContent({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
  content,
}: ReadingComprehensionB1LessonViewProps & { content: ReadingComprehensionB1LessonViewBlocks }) {
  const { READING_COMPREHENSION_B1_DATA } = content;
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

  // ── Exercise selection & sequential unlocking (Ex 1 by 1) ──
  const [activeExerciseIndex, setActiveExerciseIndex] = useState(0);
  const [maxUnlockedExIdx, setMaxUnlockedExIdx] = useState(0);
  const currentExercise = READING_COMPREHENSION_B1_DATA.exercises[activeExerciseIndex];

  // ── 60-Minute Assessment Timer & Combined Submission State ──
  const TOTAL_ASSESSMENT_SECONDS = 60 * 60;
  const [timeRemainingSeconds, setTimeRemainingSeconds] = useState(TOTAL_ASSESSMENT_SECONDS);
  const [timerStarted, setTimerStarted] = useState(false);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [isTestSubmitted, setIsTestSubmitted] = useState(false);
  const [wasAutoSubmitted, setWasAutoSubmitted] = useState(false);

  // ── Reader display preferences ──
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'xlarge'>('normal');
  const [viewMode, setViewMode] = useState<'sideBySide' | 'tabbed'>('sideBySide');
  const [activeTabLang, setActiveTabLang] = useState<'en' | 'hi'>('en');

  // ── Quiz user state ──
  // userAnswers: { [exerciseId: number]: { [questionId: number]: 'A' | 'B' | 'C' | 'D' } }
  const [userAnswers, setUserAnswers] = useState<Record<number, Record<number, 'A' | 'B' | 'C' | 'D'>>>({});
  const userAnswersRef = useRef(userAnswers);
  userAnswersRef.current = userAnswers;
  const timeRemainingRef = useRef(timeRemainingSeconds);
  timeRemainingRef.current = timeRemainingSeconds;

  // ── Audio Speech State ──
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [currentAudioText, setCurrentAudioText] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<0.75 | 1 | 1.25>(1);

  // ── Video Player State ──
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);

  // ── Speech synthesis helper ──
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

    // Pick a natural English voice if present
    const voices = window.speechSynthesis.getVoices();
    const naturalVoice = voices.find(
      (v) => (v.lang.startsWith('en-US') || v.lang.startsWith('en-GB') || v.lang.startsWith('en')) &&
        (v.name.includes('Natural') || v.name.includes('Neural') || v.name.includes('Google') || v.name.includes('Samantha'))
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
    };
  }, []);

  // When changing exercise, stop speech
  useEffect(() => {
    stopAudio();
  }, [activeExerciseIndex]);

  // ── Video handlers ──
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

  // ── 60-Minute Countdown Timer & Auto-Submit ──
  const handleStartTimer = () => {
    setTimerStarted(true);
    setIsTimerRunning(true);
  };

  useEffect(() => {
    if (!isTimerRunning || isTestSubmitted) return;
    const interval = setInterval(() => {
      setTimeRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setWasAutoSubmitted(true);
          handleSubmitCombinedAssessment(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerRunning, isTestSubmitted]);

  const formatCountdown = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // ── Quiz Selection Handler ──
  const handleSelectOption = (exerciseId: number, questionId: number, optionKey: 'A' | 'B' | 'C' | 'D') => {
    if (!timerStarted || isTestSubmitted) return; // lock before Start Timer or after final submit
    setUserAnswers((prev) => ({
      ...prev,
      [exerciseId]: {
        ...(prev[exerciseId] || {}),
        [questionId]: optionKey,
      },
    }));
  };

  // ── Combined 50-Mark Assessment Submission Handler ──
  const handleSubmitCombinedAssessment = (auto = false) => {
    const latestAnswers = userAnswersRef.current;
    let totalScore = 0;
    let totalQuestions = 0;
    const errors: Array<{ prompt: string; given: string; correct: string; explanation: string }> = [];
    const weakAreas: string[] = [];

    READING_COMPREHENSION_B1_DATA.exercises.forEach((ex) => {
      const exAnswers = latestAnswers[ex.id] || {};
      ex.questions.forEach((q) => {
        totalQuestions++;
        const given = exAnswers[q.id];
        if (given === q.correctKey) {
          totalScore++;
        } else {
          weakAreas.push(`Ex ${ex.id}: ${q.questionEnglish}`);
          errors.push({
            prompt: `Ex ${ex.id} Q${q.questionNumber}: ${q.questionEnglish}`,
            given: given || 'Not answered',
            correct: q.correctKey,
            explanation: q.explanationEnglish,
          });
        }
      });
    });

    setIsTestSubmitted(true);
    setIsTimerRunning(false);
    setMaxUnlockedExIdx(READING_COMPREHENSION_B1_DATA.exercises.length - 1);

    const pct = totalQuestions > 0 ? Math.round((totalScore / totalQuestions) * 100) : 0;
    const grade =
      pct >= 85
        ? 'A (Mastery)'
        : pct >= 70
        ? 'B (Proficient)'
        : pct >= 50
        ? 'C (Developing)'
        : 'Needs Practice';
    const timeSpent = Math.max(1, TOTAL_ASSESSMENT_SECONDS - timeRemainingRef.current);

    recordExerciseAttempt({
      spaceId: '04_level_b1_intermediate',
      spaceName: 'Level B1 Intermediate',
      unitName: 'Reading Comprehension',
      topicName: 'B1 Reading Comprehension — Combined Assessment (50 Marks)',
      category: 'Reading Comprehension',
      score: totalScore,
      total: totalQuestions,
      percentage: pct,
      grade,
      difficulty: 'B1 Intermediate',
      cefrLevel: 'B1',
      timeSpentSeconds: timeSpent,
      weakAreas: weakAreas.slice(0, 8),
      recommendations:
        pct >= 80
          ? 'Accurate comprehension of narrative and informational texts.'
          : 'Practice scanning for specific factual details and inference questions.',
      teacherNotes: `B1 Reading Comprehension combined assessment completed: ${totalScore}/${totalQuestions} (${pct}%). Grade: ${grade}.${auto ? ' (Auto-submitted: 60m time expired)' : ''}`,
      errors,
    });

    // Log telemetry
    try {
      studentTelemetry.log({
        kind: 'TEST_FINISH',
        title: 'B1 Reading Comprehension — Combined Assessment (50 Marks)',
        category: 'Reading Comprehension',
        score: totalScore,
        total: totalQuestions,
        percentage: pct,
        payload: {
          correctAnswers: totalScore,
          totalQuestions,
          autoSubmitted: auto,
          timeSpentSeconds: timeSpent,
          studentId: studentId || 'anonymous',
          studentName: studentName || 'Student',
        },
      });
    } catch {
      // ignore telemetry failure
    }
  };

  const handleResetAll = () => {
    stopAudio();
    setUserAnswers({});
    setIsTestSubmitted(false);
    setWasAutoSubmitted(false);
    setTimerStarted(false);
    setIsTimerRunning(false);
    setTimeRemainingSeconds(TOTAL_ASSESSMENT_SECONDS);
    setActiveExerciseIndex(0);
    setMaxUnlockedExIdx(0);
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

  // ── Overall Progress Stats (50 Marks Combined) ──
  const overallStats = useMemo(() => {
    let completedExercisesCount = 0;
    let totalScore = 0;
    let totalAnsweredQuestions = 0;
    const totalQuestions = READING_COMPREHENSION_B1_DATA.exercises.reduce(
      (sum, ex) => sum + ex.questions.length,
      0
    );

    READING_COMPREHENSION_B1_DATA.exercises.forEach((ex) => {
      const exAnswers = userAnswers[ex.id] || {};
      const answeredInEx = ex.questions.filter((q) => exAnswers[q.id] !== undefined).length;
      if (answeredInEx === ex.questions.length) {
        completedExercisesCount++;
      }
      totalAnsweredQuestions += answeredInEx;
      ex.questions.forEach((q) => {
        if (exAnswers[q.id] === q.correctKey) {
          totalScore++;
        }
      });
    });

    const percentage = totalQuestions > 0 ? Math.round((totalScore / totalQuestions) * 100) : 0;
    return {
      completedCount: completedExercisesCount,
      totalExercises: READING_COMPREHENSION_B1_DATA.exercises.length,
      totalScore,
      totalAnsweredQuestions,
      totalQuestions,
      percentage,
    };
  }, [userAnswers]);

  // Compute active exercise score if submitted
  const currentExSubmitted = isTestSubmitted;
  const currentExAnswers = userAnswers[currentExercise.id] || {};
  const currentExScore = useMemo(() => {
    if (!currentExSubmitted) return 0;
    return currentExercise.questions.filter((q) => currentExAnswers[q.id] === q.correctKey).length;
  }, [currentExSubmitted, currentExercise, currentExAnswers]);

  const allQuestionsAnsweredInCurrentEx = currentExercise.questions.every(
    (q) => currentExAnswers[q.id] !== undefined
  );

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
            className="flex items-center gap-2 rounded-xl border border-student-border bg-white px-3.5 py-1.5 text-xs font-semibold text-student-muted hover:bg-student-canvas hover:text-student-ink transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Dashboard</span>
          </button>
          <div className="h-4 w-px bg-student-border" />
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-student-primary/10 px-2 py-0.5 text-[10px] font-bold tracking-wider text-student-primary uppercase">
                {READING_COMPREHENSION_B1_DATA.level}
              </span>
              <h1 className="text-sm font-bold text-student-ink">
                {READING_COMPREHENSION_B1_DATA.title}
              </h1>
              <span className="text-xs text-student-muted">
                ({READING_COMPREHENSION_B1_DATA.hindiTitle})
              </span>
            </div>
          </div>
        </div>

        {/* Right side controls: Lesson Time, 60-min Timer, Audio speed & Combined Score/Progress */}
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
                className={`rounded-lg px-2 py-0.5 text-[11px] font-bold transition-all ${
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
              className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-1 text-xs font-bold text-red-600 hover:bg-red-100 transition-all animate-pulse"
            >
              <VolumeX className="h-3.5 w-3.5" />
              <span>Stop Audio</span>
            </button>
          )}

          {/* Combined Progress & Score Badge (50 Marks) */}
          <div className="flex items-center gap-2 rounded-xl bg-student-primary/10 px-3 py-1.5 border border-student-primary/20">
            <Award className="h-4 w-4 text-student-primary" />
            <span className="text-xs font-bold text-student-primary">
              Answered: {overallStats.totalAnsweredQuestions}/{overallStats.totalQuestions}
            </span>
            {isTestSubmitted && (
              <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-black text-student-primary shadow-xs">
                Score: {overallStats.totalScore}/{overallStats.totalQuestions} ({overallStats.percentage}%)
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl space-y-8 px-6 pt-6">
        {/* ── HERO BANNER ── */}
        <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#1e2238] via-[#2a2f4c] to-[#3a3768] p-6 text-white shadow-xl">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur-md text-student-soft">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                <span>B1 Intermediate • 10 Extensive Comprehension Workshops</span>
              </div>
              <h2 className="text-2xl font-black tracking-tight text-white md:text-3xl">
                {READING_COMPREHENSION_B1_DATA.title}
              </h2>
              <p className="text-sm font-medium text-student-soft/90 leading-relaxed">
                {READING_COMPREHENSION_B1_DATA.subtitle}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-student-soft/80">
                <span className="flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4 text-emerald-400" />
                  10 Bilingual Passages
                </span>
                <span className="flex items-center gap-1.5">
                  <HelpCircle className="h-4 w-4 text-amber-400" />
                  50 Comprehensive MCQs
                </span>
                <span className="flex items-center gap-1.5">
                  <Volume2 className="h-4 w-4 text-cyan-400" />
                  Text-to-Speech English Narration
                </span>
              </div>
            </div>

            {/* Quick stats ring */}
            <div className="flex flex-row md:flex-col items-center justify-center gap-4 rounded-2xl bg-white/10 p-4 backdrop-blur-md border border-white/10 shrink-0">
              <div className="text-center">
                <div className="text-2xl font-black text-amber-300">
                  {overallStats.completedCount}/10
                </div>
                <div className="text-[11px] text-student-soft font-medium">Exercises Answered</div>
              </div>
              <div className="h-px w-full bg-white/10 hidden md:block" />
              <div className="text-center">
                <div className="text-2xl font-black text-emerald-300">
                  {isTestSubmitted
                    ? `${overallStats.totalScore}/${overallStats.totalQuestions}`
                    : `${overallStats.totalAnsweredQuestions}/${overallStats.totalQuestions}`}
                </div>
                <div className="text-[11px] text-student-soft font-medium">
                  {isTestSubmitted ? `Final Score (${overallStats.percentage}%)` : 'Questions Answered'}
                </div>
              </div>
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
                  {READING_COMPREHENSION_B1_DATA.video.title}
                </h3>
                <p className="text-xs text-student-muted">
                  {READING_COMPREHENSION_B1_DATA.video.description}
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
              src={READING_COMPREHENSION_B1_DATA.video.primarySrc}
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
                  Click to Play Reading Comprehension Masterclass
                </p>
              </div>
            )}

            {/* Video Controls bar */}
            <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/80 via-black/40 to-transparent p-4 flex items-center gap-3 text-white">
              <button
                type="button"
                onClick={toggleVideoPlay}
                className="text-white hover:text-student-soft transition-colors"
              >
                {isVideoPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              </button>
              <button
                type="button"
                onClick={restartVideo}
                className="text-white/80 hover:text-white transition-colors"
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
                className="text-white/80 hover:text-white transition-colors"
              >
                {isVideoMuted ? <VolumeX className="h-4 w-4 text-red-400" /> : <Volume2 className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* ── SECTION 1: READING STRATEGIES CHEAT SHEET ── */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-student-primary" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-student-primary">
              4 Proven Reading Strategies (सटीक पठन तकनीकें)
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {READING_COMPREHENSION_B1_DATA.readingStrategies.map((strategy, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-student-border bg-white p-4 shadow-xs hover:border-student-primary/40 hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-student-primary/10 text-xs font-black text-student-primary">
                    {idx + 1}
                  </div>
                  <h4 className="text-xs font-bold text-student-ink">{strategy.name}</h4>
                </div>
                <p className="text-[11px] text-student-muted leading-relaxed">
                  {strategy.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ── SECTION 2: EXERCISE NAVIGATOR PILLS ── */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-student-primary" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-student-primary">
                Select Reading Exercise (अभ्यास चुनें - 1 से 10)
              </h3>
            </div>
            <span className="text-xs font-medium text-student-muted">
              Click any exercise pill to read and solve
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
            {READING_COMPREHENSION_B1_DATA.exercises.map((ex, idx) => {
              const isSelected = activeExerciseIndex === idx;
              const isUnlocked = isTestSubmitted || idx <= maxUnlockedExIdx;
              const exAns = userAnswers[ex.id] || {};
              const answeredCount = ex.questions.filter((q) => exAns[q.id] !== undefined).length;
              const isDone = isTestSubmitted || answeredCount === ex.questions.length;
              const exScore = ex.questions.filter((q) => exAns[q.id] === q.correctKey).length;

              return (
                <button
                  key={ex.id}
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => isUnlocked && setActiveExerciseIndex(idx)}
                  title={!isUnlocked ? `Complete Exercise ${ex.id - 1} to unlock` : ex.titleEnglish}
                  className={`group relative flex flex-col items-center justify-center rounded-xl p-2.5 text-center transition-all border ${
                    !isUnlocked
                      ? 'border-slate-200 bg-slate-100/80 text-slate-400 opacity-60 cursor-not-allowed'
                      : isSelected
                      ? 'border-student-primary bg-student-primary text-white shadow-md shadow-student-primary/25 scale-105 cursor-pointer'
                      : isDone
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100/70 cursor-pointer'
                      : 'border-student-border bg-white text-student-muted hover:border-student-primary/40 hover:bg-student-canvas cursor-pointer'
                  }`}
                >
                  <span className={`text-[10px] font-black uppercase tracking-wider flex items-center gap-0.5 ${
                    !isUnlocked ? 'text-slate-400' : isSelected ? 'text-white/80' : 'text-student-muted'
                  }`}>
                    {!isUnlocked && <Lock className="h-2.5 w-2.5" />}
                    <span>Ex {ex.id}</span>
                  </span>
                  <span className={`text-xs font-bold truncate max-w-full mt-0.5 ${
                    !isUnlocked ? 'text-slate-400' : isSelected ? 'text-white' : 'text-student-ink'
                  }`}>
                    {ex.titleEnglish.split(' ')[0]}
                  </span>

                  {/* Badge */}
                  <div className="mt-1">
                    {!isUnlocked ? (
                      <span className="text-[10px] font-medium text-slate-400">Locked</span>
                    ) : isTestSubmitted ? (
                      <span className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.2 text-[10px] font-black ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-emerald-200 text-emerald-800'
                      }`}>
                        <Check className="h-2.5 w-2.5" />
                        {exScore}/5
                      </span>
                    ) : (
                      <span className={`text-[10px] font-medium ${
                        isSelected ? 'text-white/80' : answeredCount === 5 ? 'text-emerald-700 font-bold' : 'text-[#a1a6b7]'
                      }`}>
                        {answeredCount}/5 Qs
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── SECTION 3: ACTIVE EXERCISE DISPLAY ── */}
        <div className="space-y-6">
          {/* Active Exercise Header Card */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-student-border bg-white p-5 shadow-xs">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-student-primary px-2.5 py-1 text-xs font-black text-white shadow-xs">
                  Exercise {currentExercise.id} of 10
                </span>
                <span className="rounded-lg bg-student-soft px-2.5 py-1 text-xs font-bold text-student-primary border border-student-primary/25">
                  {currentExercise.category}
                </span>
                <span className="text-xs text-student-muted font-medium flex items-center gap-1">
                  <Clock3 className="h-3.5 w-3.5" />
                  ~{currentExercise.wordCount} words • 3 min read
                </span>
              </div>
              <h2 className="text-xl font-black text-student-ink">
                {currentExercise.titleEnglish}{' '}
                <span className="text-base font-bold text-student-muted">
                  ({currentExercise.titleHindi})
                </span>
              </h2>
            </div>

            {/* Reading preferences toolbar & 60-minute assessment timer */}
            <div className="flex flex-wrap items-center gap-2">
              {/* 60-Minute Assessment Timer & Start Timer Button */}
              <div
                className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold ${
                  isTestSubmitted
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : timeRemainingSeconds <= 300 && timerStarted
                    ? 'border-rose-300 bg-rose-50 text-rose-700 animate-pulse'
                    : timerStarted
                    ? 'border-amber-200 bg-amber-50 text-amber-800'
                    : 'border-student-border bg-student-canvas text-student-muted'
                }`}
              >
                <Timer className="h-3.5 w-3.5" />
                <span className="font-mono">{formatCountdown(timeRemainingSeconds)}</span>
                {!timerStarted && !isTestSubmitted && (
                  <button
                    type="button"
                    onClick={handleStartTimer}
                    className="ml-1 flex items-center gap-1 rounded-lg bg-student-primary px-2.5 py-1 text-[11px] font-bold text-white hover:bg-student-primary-hover transition-all cursor-pointer shadow-card"
                  >
                    <Play className="h-3 w-3 fill-current" />
                    <span>Start Timer</span>
                  </button>
                )}
              </div>

              {/* Font size toggles */}
              <div className="flex items-center rounded-xl border border-student-border bg-student-canvas p-1">
                <Type className="h-3.5 w-3.5 text-student-muted ml-1 mr-1.5" />
                <button
                  type="button"
                  onClick={() => setFontSize('normal')}
                  className={`rounded-lg px-2 py-0.5 text-xs font-bold transition-all ${
                    fontSize === 'normal'
                      ? 'bg-white text-student-primary shadow-xs'
                      : 'text-student-muted hover:text-student-ink'
                  }`}
                >
                  A
                </button>
                <button
                  type="button"
                  onClick={() => setFontSize('large')}
                  className={`rounded-lg px-2 py-0.5 text-xs font-bold transition-all ${
                    fontSize === 'large'
                      ? 'bg-white text-student-primary shadow-xs'
                      : 'text-student-muted hover:text-student-ink'
                  }`}
                >
                  A+
                </button>
                <button
                  type="button"
                  onClick={() => setFontSize('xlarge')}
                  className={`rounded-lg px-2 py-0.5 text-xs font-bold transition-all ${
                    fontSize === 'xlarge'
                      ? 'bg-white text-student-primary shadow-xs'
                      : 'text-student-muted hover:text-student-ink'
                  }`}
                >
                  A++
                </button>
              </div>

              {/* View layout mode */}
              <div className="flex items-center rounded-xl border border-student-border bg-student-canvas p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setViewMode('sideBySide')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                    viewMode === 'sideBySide'
                      ? 'bg-student-primary text-white shadow-xs'
                      : 'text-student-muted hover:text-student-ink'
                  }`}
                >
                  Side by Side
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('tabbed')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                    viewMode === 'tabbed'
                      ? 'bg-student-primary text-white shadow-xs'
                      : 'text-student-muted hover:text-student-ink'
                  }`}
                >
                  Tabbed View
                </button>
              </div>

              {/* Audio Listen Button */}
              <button
                type="button"
                onClick={() => speakText(currentExercise.englishPassage)}
                className={`flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all ${
                  isPlayingAudio && currentAudioText === currentExercise.englishPassage
                    ? 'bg-red-500 text-white shadow-md animate-pulse'
                    : 'bg-student-primary text-white hover:bg-student-primary-hover shadow-xs'
                }`}
              >
                {isPlayingAudio && currentAudioText === currentExercise.englishPassage ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    <span>Pause Narration</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Listen Aloud</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* ── PASSAGE DISPLAY (SIDE-BY-SIDE OR TABBED) ── */}
          {viewMode === 'tabbed' ? (
            <div className="rounded-2xl border border-student-border bg-white shadow-sm overflow-hidden">
              <div className="flex border-b border-student-border bg-student-canvas">
                <button
                  type="button"
                  onClick={() => setActiveTabLang('en')}
                  className={`flex items-center gap-2 px-6 py-3 text-xs font-bold border-b-2 transition-all ${
                    activeTabLang === 'en'
                      ? 'border-student-primary bg-white text-student-primary'
                      : 'border-transparent text-student-muted hover:text-student-ink'
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>English Passage</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTabLang('hi')}
                  className={`flex items-center gap-2 px-6 py-3 text-xs font-bold border-b-2 transition-all ${
                    activeTabLang === 'hi'
                      ? 'border-student-primary bg-white text-student-primary'
                      : 'border-transparent text-student-muted hover:text-student-ink'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>हिंदी अनुवाद (Hindi Translation)</span>
                </button>
              </div>
              <div className="p-6">
                <div
                  className={`whitespace-pre-line text-student-ink leading-relaxed font-sans ${
                    fontSize === 'normal'
                      ? 'text-sm'
                      : fontSize === 'large'
                      ? 'text-base'
                      : 'text-lg'
                  }`}
                >
                  {activeTabLang === 'en'
                    ? currentExercise.englishPassage
                    : currentExercise.hindiTranslation}
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* English Passage Card */}
              <div className="rounded-2xl border border-student-primary/25 bg-white p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-student-primary/25 mb-4">
                    <div className="flex items-center gap-2 text-xs font-bold text-student-primary">
                      <BookOpen className="h-4 w-4" />
                      <span>English Passage</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakText(currentExercise.englishPassage)}
                      className="text-[11px] font-semibold text-student-primary hover:underline flex items-center gap-1"
                    >
                      <Volume2 className="h-3 w-3" />
                      Listen
                    </button>
                  </div>
                  <p
                    className={`whitespace-pre-line text-student-ink leading-relaxed font-sans ${
                      fontSize === 'normal'
                        ? 'text-sm leading-6'
                        : fontSize === 'large'
                        ? 'text-base leading-7'
                        : 'text-lg leading-8'
                    }`}
                  >
                    {currentExercise.englishPassage}
                  </p>
                </div>
              </div>

              {/* Hindi Translation Card */}
              <div className="rounded-2xl border border-amber-100 bg-[#fffdf8] p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-amber-50 mb-4">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-800">
                      <Eye className="h-4 w-4" />
                      <span>हिंदी अनुवाद (Hindi Translation)</span>
                    </div>
                    <span className="text-[11px] font-medium text-amber-700/70">
                      Line-by-line alignment
                    </span>
                  </div>
                  <p
                    className={`whitespace-pre-line text-[#4a3b1a] leading-relaxed font-sans ${
                      fontSize === 'normal'
                        ? 'text-sm leading-6'
                        : fontSize === 'large'
                        ? 'text-base leading-7'
                        : 'text-lg leading-8'
                    }`}
                  >
                    {currentExercise.hindiTranslation}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Key Vocabulary & Reading Tips */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Key Vocabulary */}
            <div className="rounded-2xl border border-student-border bg-white p-4 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-bold text-student-primary mb-3">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Key Vocabulary for Exercise {currentExercise.id}</span>
              </div>
              <div className="space-y-2">
                {currentExercise.keyVocabulary.map((vocab, vIdx) => (
                  <div
                    key={vIdx}
                    className="flex items-baseline justify-between gap-2 rounded-xl bg-student-canvas px-3 py-2 border border-student-border"
                  >
                    <div>
                      <span className="text-xs font-black text-student-ink">
                        {vocab.word}
                      </span>
                      <span className="text-xs text-student-muted ml-2">
                        ({vocab.meaningHindi})
                      </span>
                      <p className="text-[11px] text-student-muted italic mt-0.5">
                        "{vocab.example}"
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakText(vocab.word)}
                      className="text-student-muted hover:text-student-primary p-1 transition-colors"
                      title="Pronounce word"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Reading Tips */}
            <div className="rounded-2xl border border-amber-200/80 bg-amber-50/60 p-4 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-900 mb-3">
                <Lightbulb className="h-3.5 w-3.5 text-amber-600" />
                <span>Examiner's Clues & Scanning Tips</span>
              </div>
              <ul className="space-y-2 text-xs text-amber-900/90">
                {currentExercise.readingTips.map((tip, tIdx) => (
                  <li key={tIdx} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* ── SECTION 4: 5 COMPREHENSION QUESTIONS FOR THIS EXERCISE ── */}
          <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-4">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <HelpCircle className="h-4 w-4 text-student-primary" />
                  <h3 className="text-base font-bold text-student-ink">
                    Questions / प्रश्न ({currentExercise.questions.length} Total)
                  </h3>
                </div>
                <p className="text-xs text-student-muted">
                  Read each question carefully and select the best option based strictly on the text.
                </p>
              </div>

              {/* Status or score badge */}
              {currentExSubmitted && (
                <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-1.5 border border-emerald-200">
                  <Award className="h-4 w-4 text-emerald-600" />
                  <span className="text-xs font-bold text-emerald-800">
                    Exercise {currentExercise.id} Result: {currentExScore} / 5 (
                    {Math.round((currentExScore / 5) * 100)}%)
                  </span>
                </div>
              )}
            </div>

            {/* Questions list */}
            <div className="space-y-6">
              {currentExercise.questions.map((question) => {
                const selectedOption = currentExAnswers[question.id];
                const isSubmitted = currentExSubmitted;
                const isCorrect = selectedOption === question.correctKey;

                return (
                  <div
                    key={question.id}
                    className={`rounded-2xl border p-5 transition-all ${
                      isSubmitted
                        ? isCorrect
                          ? 'border-emerald-200 bg-emerald-50/40'
                          : 'border-red-200 bg-red-50/40'
                        : 'border-student-border bg-student-canvas'
                    }`}
                  >
                    {/* Question Header */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-start gap-2.5">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-student-primary text-xs font-black text-white shrink-0 mt-0.5">
                          {question.questionNumber}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-student-ink">
                            {question.questionEnglish}
                          </p>
                          <p className="text-xs text-student-muted font-medium mt-0.5">
                            {question.questionHindi}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => speakText(question.questionEnglish)}
                        className="text-student-muted hover:text-student-primary p-1 rounded-lg hover:bg-white transition-all shrink-0"
                        title="Listen to question"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Options Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      {question.options.map((opt) => {
                        const isThisSelected = selectedOption === opt.key;
                        const isThisCorrect = question.correctKey === opt.key;

                        let optionStyle = 'border-student-border bg-white text-student-muted hover:border-student-primary/60 hover:bg-white';

                        if (isSubmitted) {
                          if (isThisCorrect) {
                            optionStyle = 'border-emerald-500 bg-emerald-100 text-emerald-900 font-semibold ring-2 ring-emerald-400';
                          } else if (isThisSelected && !isThisCorrect) {
                            optionStyle = 'border-red-400 bg-red-100 text-red-900 line-through';
                          } else {
                            optionStyle = 'border-student-border bg-white/70 text-student-muted opacity-60';
                          }
                        } else if (isThisSelected) {
                          optionStyle = 'border-student-primary bg-student-primary/10 text-student-primary font-bold ring-2 ring-student-primary';
                        }

                        return (
                          <button
                            key={opt.key}
                            type="button"
                            disabled={!timerStarted || isSubmitted}
                            onClick={() => handleSelectOption(currentExercise.id, question.id, opt.key)}
                            className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-all ${
                              !timerStarted || isSubmitted ? 'cursor-not-allowed' : 'cursor-pointer'
                            } ${optionStyle}`}
                          >
                            <span className={`flex h-5 w-5 items-center justify-center rounded-md text-xs font-black shrink-0 ${
                              isSubmitted && isThisCorrect
                                ? 'bg-emerald-600 text-white'
                                : isSubmitted && isThisSelected && !isThisCorrect
                                ? 'bg-red-500 text-white'
                                : isThisSelected
                                ? 'bg-student-primary text-white'
                                : 'bg-student-border text-student-muted'
                            }`}>
                              {opt.key}
                            </span>
                            <div className="flex-1 text-xs">
                              <span className="font-semibold block">{opt.english}</span>
                              <span className="text-student-muted font-normal block mt-0.5">
                                {opt.hindi}
                              </span>
                            </div>
                            {isSubmitted && isThisCorrect && (
                              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 ml-1 mt-0.5" />
                            )}
                            {isSubmitted && isThisSelected && !isThisCorrect && (
                              <XCircle className="h-4 w-4 text-red-500 shrink-0 ml-1 mt-0.5" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Feedback / Explanation on submit */}
                    {isSubmitted && (
                      <div className={`mt-3.5 rounded-xl p-3.5 text-xs ${
                        isCorrect ? 'bg-emerald-100/70 border border-emerald-200 text-emerald-900' : 'bg-amber-100/70 border border-amber-200 text-amber-900'
                      }`}>
                        <div className="flex items-center gap-1.5 font-bold mb-1">
                          {isCorrect ? (
                            <>
                              <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                              <span>Correct! (सही उत्तर)</span>
                            </>
                          ) : (
                            <>
                              <AlertCircle className="h-4 w-4 text-amber-700" />
                              <span>
                                Incorrect. Correct Answer is Option {question.correctKey}
                              </span>
                            </>
                          )}
                        </div>
                        <p className="leading-relaxed">
                          <span className="font-semibold">Explanation:</span> {question.explanationEnglish}
                        </p>
                        <p className="text-[11px] text-student-muted mt-0.5">
                          {question.explanationHindi}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Bottom Actions for current exercise */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-student-border">
              <button
                type="button"
                disabled={activeExerciseIndex === 0}
                onClick={() => setActiveExerciseIndex((prev) => Math.max(0, prev - 1))}
                className="flex items-center gap-1 rounded-xl border border-student-border bg-white px-3.5 py-2 text-xs font-bold text-student-muted hover:bg-student-canvas disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Previous Exercise</span>
              </button>

              <div className="flex flex-wrap items-center gap-2">
                {activeExerciseIndex < READING_COMPREHENSION_B1_DATA.exercises.length - 1 ? (
                  <button
                    type="button"
                    disabled={!isTestSubmitted && (!timerStarted || !allQuestionsAnsweredInCurrentEx)}
                    onClick={() => {
                      const nextIdx = Math.min(READING_COMPREHENSION_B1_DATA.exercises.length - 1, activeExerciseIndex + 1);
                      setMaxUnlockedExIdx((prev) => Math.max(prev, nextIdx));
                      setActiveExerciseIndex(nextIdx);
                    }}
                    className="flex items-center gap-1.5 rounded-xl bg-student-primary px-5 py-2.5 text-xs font-black text-white shadow-md hover:bg-student-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
                  >
                    <span>
                      {isTestSubmitted || allQuestionsAnsweredInCurrentEx
                        ? `Next: Exercise ${currentExercise.id + 1}`
                        : `Answer all 5 questions (${Object.keys(currentExAnswers).length}/5)`}
                    </span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                ) : !isTestSubmitted ? (
                  <button
                    type="button"
                    disabled={!timerStarted || overallStats.totalAnsweredQuestions === 0}
                    onClick={() => handleSubmitCombinedAssessment(false)}
                    className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-student-primary to-student-primary px-6 py-2.5 text-xs font-black text-white shadow-md hover:from-student-primary-hover hover:to-student-primary disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    <span>
                      Submit Assessment ({overallStats.totalAnsweredQuestions}/{overallStats.totalQuestions} Answered · 50 Marks)
                    </span>
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleResetAll}
                      className="flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-4 py-2 text-xs font-bold text-student-muted hover:bg-student-canvas transition-all cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Retake Test</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveAndQuit}
                      className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shadow-card"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Save &amp; Quit</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleNextLesson}
                      className="flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs transition-all cursor-pointer"
                    >
                      <span>Next Lesson</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── SECTION 5: MASTER SUMMARY & ALL 10 EXERCISES OVERVIEW ── */}
        <div className="rounded-3xl border border-student-border bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-student-border pb-4">
            <div>
              <h3 className="text-base font-bold text-student-ink">
                All 10 Reading Exercises Overview (समग्र प्रगति रिपोर्ट)
              </h3>
              <p className="text-xs text-student-muted">
                {wasAutoSubmitted
                  ? 'Time expired (60:00) — Assessment was automatically submitted.'
                  : 'Complete Exercises 1 to 10 sequentially (50 questions, 1 mark each) and submit on Exercise 10.'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-student-primary">
                {isTestSubmitted
                  ? `Combined Score: ${overallStats.totalScore} / ${overallStats.totalQuestions} (${overallStats.percentage}%)`
                  : `Progress: ${overallStats.totalAnsweredQuestions} / ${overallStats.totalQuestions} Answered`}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {READING_COMPREHENSION_B1_DATA.exercises.map((ex, idx) => {
              const isUnlocked = isTestSubmitted || idx <= maxUnlockedExIdx;
              const exAns = userAnswers[ex.id] || {};
              const answeredCount = ex.questions.filter((q) => exAns[q.id] !== undefined).length;
              const exScore = ex.questions.filter((q) => exAns[q.id] === q.correctKey).length;

              return (
                <div
                  key={ex.id}
                  onClick={() => isUnlocked && setActiveExerciseIndex(idx)}
                  className={`rounded-2xl border p-4 transition-all ${
                    !isUnlocked
                      ? 'border-slate-200 bg-slate-50/70 opacity-60 cursor-not-allowed'
                      : activeExerciseIndex === idx
                      ? 'border-student-primary bg-student-primary/5 ring-2 ring-student-primary/30 cursor-pointer'
                      : isTestSubmitted
                      ? 'border-emerald-200 bg-emerald-50/40 hover:border-emerald-300 cursor-pointer'
                      : 'border-student-border bg-student-canvas hover:border-student-primary/40 cursor-pointer'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-black uppercase text-student-muted">
                      Exercise {ex.id}
                    </span>
                    {!isUnlocked ? (
                      <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600 flex items-center gap-0.5">
                        <Lock className="h-2.5 w-2.5" />
                        Locked
                      </span>
                    ) : isTestSubmitted ? (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-black text-emerald-800">
                        {exScore}/5 ⭐
                      </span>
                    ) : (
                      <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-student-muted">
                        {answeredCount}/5
                      </span>
                    )}
                  </div>
                  <h4 className="text-xs font-bold text-student-ink line-clamp-1">
                    {ex.titleEnglish}
                  </h4>
                  <p className="text-[11px] text-student-muted line-clamp-1 mt-0.5">
                    {ex.titleHindi}
                  </p>
                  <div className="mt-3 flex items-center justify-between text-[10px] text-student-primary font-bold">
                    <span>{!isUnlocked ? 'Locked' : activeExerciseIndex === idx ? 'Current' : 'Go to exercise'}</span>
                    {isUnlocked && <ChevronRight className="h-3 w-3" />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── END OF PAGE ACTIONS (Shown after combined assessment is submitted) ── */}
        {isTestSubmitted && (
          <div className="mt-8 mb-4 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-student-border">
            <div className="text-xs font-bold text-student-primary">
              Combined Score: {overallStats.totalScore} / {overallStats.totalQuestions} Marks ({overallStats.percentage}%)
              {wasAutoSubmitted ? ' · Auto-submitted when 60m timer ended' : ''}
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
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
        )}
      </div>
    </div>
  );
}

type ReadingComprehensionB1LessonViewBlocks = ReadingComprehensionB1DataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function ReadingComprehensionB1LessonView(props: ReadingComprehensionB1LessonViewProps) {
  return (
    <LessonContentGate<ReadingComprehensionB1LessonViewBlocks> lessonKey="b1_u05_reading_comp">
      {(content) => <ReadingComprehensionB1LessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
