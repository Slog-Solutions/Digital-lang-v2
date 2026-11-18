import { useState, useRef, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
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
} from 'lucide-react';
import {
  READING_COMPREHENSION_B1_DATA,
  type ReadingExercise,
  type ReadingQuestion,
} from './readingComprehensionB1Data';
import { studentTelemetry } from '../../lib/student-telemetry';
import { recordExerciseAttempt } from './resultTracker';
import { LessonSaveExitFooter } from './LessonSaveExitFooter';

interface ReadingComprehensionB1LessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  studentId?: string;
  studentName?: string;
}

export function ReadingComprehensionB1LessonView({
  onBackToDashboard,
  onSaveAndExit,
  studentId,
  studentName,
}: ReadingComprehensionB1LessonViewProps) {
  // ── Exercise selection ──
  const [activeExerciseIndex, setActiveExerciseIndex] = useState(0);
  const currentExercise = READING_COMPREHENSION_B1_DATA.exercises[activeExerciseIndex];

  // ── Reader display preferences ──
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'xlarge'>('normal');
  const [viewMode, setViewMode] = useState<'sideBySide' | 'tabbed'>('sideBySide');
  const [activeTabLang, setActiveTabLang] = useState<'en' | 'hi'>('en');

  // ── Quiz user state ──
  // userAnswers: { [exerciseId: number]: { [questionId: number]: 'A' | 'B' | 'C' | 'D' } }
  const [userAnswers, setUserAnswers] = useState<Record<number, Record<number, 'A' | 'B' | 'C' | 'D'>>>({});
  // submittedExercises: Set of exercise IDs that have been submitted
  const [submittedExercises, setSubmittedExercises] = useState<Record<number, boolean>>({});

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

  // ── Quiz Selection Handler ──
  const handleSelectOption = (exerciseId: number, questionId: number, optionKey: 'A' | 'B' | 'C' | 'D') => {
    if (submittedExercises[exerciseId]) return; // lock once submitted
    setUserAnswers((prev) => ({
      ...prev,
      [exerciseId]: {
        ...(prev[exerciseId] || {}),
        [questionId]: optionKey,
      },
    }));
  };

  // ── Quiz Submission Handler ──
  const handleSubmitExercise = (exercise: ReadingExercise) => {
    const exerciseAnswers = userAnswers[exercise.id] || {};
    let correctCount = 0;
    exercise.questions.forEach((q) => {
      if (exerciseAnswers[q.id] === q.correctKey) {
        correctCount++;
      }
    });

    setSubmittedExercises((prev) => ({ ...prev, [exercise.id]: true }));

    const total = exercise.questions.length;
    const pct = Math.round((correctCount / total) * 100);
    recordExerciseAttempt({
      spaceId: '04_level_b1_intermediate',
      spaceName: 'Level B1 Intermediate',
      unitName: 'Reading Comprehension',
      topicName: `Reading Comprehension: ${exercise.titleEnglish}`,
      category: 'Reading Comprehension',
      score: correctCount,
      total,
      percentage: pct,
      difficulty: 'B1 Intermediate',
      cefrLevel: 'B1',
      timeSpentSeconds: 120,
      weakAreas: exercise.questions
        .filter((q) => exerciseAnswers[q.id] !== q.correctKey)
        .map((q) => q.questionEnglish),
      recommendations: pct >= 80 ? 'Accurate comprehension of narrative and informational texts.' : 'Practice scanning for specific factual details and inference questions.',
      teacherNotes: `Comprehension exercise completed: ${correctCount}/${total} (${pct}%).`,
      errors: exercise.questions
        .filter((q) => exerciseAnswers[q.id] !== q.correctKey)
        .map((q) => ({
          prompt: q.questionEnglish,
          given: exerciseAnswers[q.id] || 'Not answered',
          correct: q.correctKey,
          explanation: q.explanationEnglish,
        })),
    });

    // Log telemetry
    try {
      studentTelemetry.log({
        kind: 'TEST_FINISH',
        title: `Reading Comprehension: Exercise ${exercise.id} (${exercise.titleEnglish})`,
        category: 'Reading Comprehension',
        score: correctCount,
        total: exercise.questions.length,
        percentage: Math.round((correctCount / exercise.questions.length) * 100),
        payload: {
          exerciseId: exercise.id,
          exerciseTitle: exercise.titleEnglish,
          correctAnswers: correctCount,
          totalQuestions: exercise.questions.length,
          studentId: studentId || 'anonymous',
          studentName: studentName || 'Student',
        },
      });
    } catch {
      // ignore telemetry failure
    }
  };

  const handleResetExercise = (exerciseId: number) => {
    setUserAnswers((prev) => {
      const copy = { ...prev };
      delete copy[exerciseId];
      return copy;
    });
    setSubmittedExercises((prev) => {
      const copy = { ...prev };
      delete copy[exerciseId];
      return copy;
    });
  };

  // ── Overall Progress Stats ──
  const overallStats = useMemo(() => {
    let completedCount = 0;
    let totalScore = 0;
    let totalAnsweredQuestions = 0;
    const totalQuestions = READING_COMPREHENSION_B1_DATA.exercises.reduce(
      (sum, ex) => sum + ex.questions.length,
      0
    );

    READING_COMPREHENSION_B1_DATA.exercises.forEach((ex) => {
      if (submittedExercises[ex.id]) {
        completedCount++;
        const exAnswers = userAnswers[ex.id] || {};
        ex.questions.forEach((q) => {
          totalAnsweredQuestions++;
          if (exAnswers[q.id] === q.correctKey) {
            totalScore++;
          }
        });
      }
    });

    const percentage = totalAnsweredQuestions > 0 ? Math.round((totalScore / totalAnsweredQuestions) * 100) : 0;
    return {
      completedCount,
      totalExercises: READING_COMPREHENSION_B1_DATA.exercises.length,
      totalScore,
      totalAnsweredQuestions,
      totalQuestions,
      percentage,
    };
  }, [submittedExercises, userAnswers]);

  // Compute active exercise score if submitted
  const currentExSubmitted = Boolean(submittedExercises[currentExercise.id]);
  const currentExAnswers = userAnswers[currentExercise.id] || {};
  const currentExScore = useMemo(() => {
    if (!currentExSubmitted) return 0;
    return currentExercise.questions.filter((q) => currentExAnswers[q.id] === q.correctKey).length;
  }, [currentExSubmitted, currentExercise, currentExAnswers]);

  const allQuestionsAnsweredInCurrentEx = currentExercise.questions.every(
    (q) => currentExAnswers[q.id] !== undefined
  );

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-[#f8f9fb] pb-24 text-[#202438]">
      {/* ── TOP STICKY BAR ── */}
      <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[#e2e4ea] bg-white/95 px-6 py-3.5 shadow-xs backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              stopAudio();
              onBackToDashboard();
            }}
            className="flex items-center gap-2 rounded-xl border border-[#d3d6e0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#50576b] hover:bg-[#f1f3f7] hover:text-[#202438] transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Dashboard</span>
          </button>
          <div className="h-4 w-px bg-[#e2e4ea]" />
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[#5555d9]/10 px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#5555d9] uppercase">
                {READING_COMPREHENSION_B1_DATA.level}
              </span>
              <h1 className="text-sm font-bold text-[#202438]">
                {READING_COMPREHENSION_B1_DATA.title}
              </h1>
              <span className="text-xs text-[#73798b]">
                ({READING_COMPREHENSION_B1_DATA.hindiTitle})
              </span>
            </div>
          </div>
        </div>

        {/* Right side controls: Audio speed & Overall progress indicator */}
        <div className="flex items-center gap-3">
          {/* Audio speed toggle */}
          <div className="flex items-center gap-1 rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-1 text-xs">
            <Volume2 className="h-3.5 w-3.5 text-[#73798b] ml-1" />
            <span className="text-[11px] font-medium text-[#73798b] mr-1">Speed:</span>
            {([0.75, 1, 1.25] as const).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => setAudioSpeed(spd)}
                className={`rounded-lg px-2 py-0.5 text-[11px] font-bold transition-all ${
                  audioSpeed === spd
                    ? 'bg-[#5555d9] text-white shadow-xs'
                    : 'text-[#50576b] hover:text-[#202438]'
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

          {/* Overall score badge */}
          <div className="flex items-center gap-2 rounded-xl bg-[#5555d9]/10 px-3 py-1.5 border border-[#5555d9]/20">
            <Award className="h-4 w-4 text-[#5555d9]" />
            <span className="text-xs font-bold text-[#5555d9]">
              Progress: {overallStats.completedCount}/{overallStats.totalExercises} done
            </span>
            {overallStats.totalAnsweredQuestions > 0 && (
              <span className="rounded-md bg-white px-1.5 py-0.5 text-[11px] font-black text-[#5555d9] shadow-xs">
                {overallStats.totalScore}/{overallStats.totalAnsweredQuestions} ({overallStats.percentage}%)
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
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur-md text-indigo-200">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                <span>B1 Intermediate • 10 Extensive Comprehension Workshops</span>
              </div>
              <h2 className="text-2xl font-black tracking-tight text-white md:text-3xl">
                {READING_COMPREHENSION_B1_DATA.title}
              </h2>
              <p className="text-sm font-medium text-indigo-100/90 leading-relaxed">
                {READING_COMPREHENSION_B1_DATA.subtitle}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-indigo-200/80">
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
                <div className="text-[11px] text-indigo-200 font-medium">Exercises Finished</div>
              </div>
              <div className="h-px w-full bg-white/10 hidden md:block" />
              <div className="text-center">
                <div className="text-2xl font-black text-emerald-300">
                  {overallStats.totalAnsweredQuestions > 0 ? `${overallStats.percentage}%` : '0%'}
                </div>
                <div className="text-[11px] text-indigo-200 font-medium">Total Accuracy</div>
              </div>
            </div>
          </div>
        </div>

        {/* ── SECTION 0: VIDEO MASTERCLASS PLACEHOLDER ── */}
        <div className="overflow-hidden rounded-2xl border border-[#e2e4ea] bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-[#e2e4ea] px-5 py-3.5 bg-[#fafbfd]">
            <div className="flex items-center gap-2.5">
              <div className="rounded-lg bg-[#5555d9]/10 p-2 text-[#5555d9]">
                <VideoIcon className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#202438]">
                  {READING_COMPREHENSION_B1_DATA.video.title}
                </h3>
                <p className="text-xs text-[#73798b]">
                  {READING_COMPREHENSION_B1_DATA.video.description}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-[#5555d9] border border-indigo-100">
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
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-[#5555d9] text-white shadow-xl hover:scale-110 hover:bg-[#4343c4] transition-all cursor-pointer"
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
                className="text-white hover:text-indigo-300 transition-colors"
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
                className="flex-1 h-1.5 bg-white/30 rounded-lg appearance-none cursor-pointer accent-[#5555d9]"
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
            <Compass className="h-4 w-4 text-[#5555d9]" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#5555d9]">
              4 Proven Reading Strategies (सटीक पठन तकनीकें)
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {READING_COMPREHENSION_B1_DATA.readingStrategies.map((strategy, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#e2e4ea] bg-white p-4 shadow-xs hover:border-[#5555d9]/40 hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#5555d9]/10 text-xs font-black text-[#5555d9]">
                    {idx + 1}
                  </div>
                  <h4 className="text-xs font-bold text-[#202438]">{strategy.name}</h4>
                </div>
                <p className="text-[11px] text-[#50576b] leading-relaxed">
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
              <Layers className="h-4 w-4 text-[#5555d9]" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#5555d9]">
                Select Reading Exercise (अभ्यास चुनें - 1 से 10)
              </h3>
            </div>
            <span className="text-xs font-medium text-[#73798b]">
              Click any exercise pill to read and solve
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
            {READING_COMPREHENSION_B1_DATA.exercises.map((ex, idx) => {
              const isSelected = activeExerciseIndex === idx;
              const isDone = Boolean(submittedExercises[ex.id]);
              const exAns = userAnswers[ex.id] || {};
              const exScore = ex.questions.filter((q) => exAns[q.id] === q.correctKey).length;

              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => setActiveExerciseIndex(idx)}
                  className={`group relative flex flex-col items-center justify-center rounded-xl p-2.5 text-center transition-all cursor-pointer border ${
                    isSelected
                      ? 'border-[#5555d9] bg-[#5555d9] text-white shadow-md shadow-[#5555d9]/25 scale-105'
                      : isDone
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100/70'
                      : 'border-[#e2e4ea] bg-white text-[#50576b] hover:border-[#5555d9]/40 hover:bg-[#fafbfd]'
                  }`}
                >
                  <span className={`text-[10px] font-black uppercase tracking-wider ${
                    isSelected ? 'text-white/80' : 'text-[#73798b]'
                  }`}>
                    Ex {ex.id}
                  </span>
                  <span className={`text-xs font-bold truncate max-w-full mt-0.5 ${
                    isSelected ? 'text-white' : 'text-[#202438]'
                  }`}>
                    {ex.titleEnglish.split(' ')[0]}
                  </span>

                  {/* Badge */}
                  <div className="mt-1">
                    {isDone ? (
                      <span className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.2 text-[10px] font-black ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-emerald-200 text-emerald-800'
                      }`}>
                        <Check className="h-2.5 w-2.5" />
                        {exScore}/5
                      </span>
                    ) : (
                      <span className={`text-[10px] font-medium ${
                        isSelected ? 'text-white/70' : 'text-[#a1a6b7]'
                      }`}>
                        5 Qs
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
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e2e4ea] bg-white p-5 shadow-xs">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-[#5555d9] px-2.5 py-1 text-xs font-black text-white shadow-xs">
                  Exercise {currentExercise.id} of 10
                </span>
                <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-[#5555d9] border border-indigo-100">
                  {currentExercise.category}
                </span>
                <span className="text-xs text-[#73798b] font-medium flex items-center gap-1">
                  <Clock3 className="h-3.5 w-3.5" />
                  ~{currentExercise.wordCount} words • 3 min read
                </span>
              </div>
              <h2 className="text-xl font-black text-[#202438]">
                {currentExercise.titleEnglish}{' '}
                <span className="text-base font-bold text-[#73798b]">
                  ({currentExercise.titleHindi})
                </span>
              </h2>
            </div>

            {/* Reading preferences toolbar */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Font size toggles */}
              <div className="flex items-center rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-1">
                <Type className="h-3.5 w-3.5 text-[#73798b] ml-1 mr-1.5" />
                <button
                  type="button"
                  onClick={() => setFontSize('normal')}
                  className={`rounded-lg px-2 py-0.5 text-xs font-bold transition-all ${
                    fontSize === 'normal'
                      ? 'bg-white text-[#5555d9] shadow-xs'
                      : 'text-[#73798b] hover:text-[#202438]'
                  }`}
                >
                  A
                </button>
                <button
                  type="button"
                  onClick={() => setFontSize('large')}
                  className={`rounded-lg px-2 py-0.5 text-xs font-bold transition-all ${
                    fontSize === 'large'
                      ? 'bg-white text-[#5555d9] shadow-xs'
                      : 'text-[#73798b] hover:text-[#202438]'
                  }`}
                >
                  A+
                </button>
                <button
                  type="button"
                  onClick={() => setFontSize('xlarge')}
                  className={`rounded-lg px-2 py-0.5 text-xs font-bold transition-all ${
                    fontSize === 'xlarge'
                      ? 'bg-white text-[#5555d9] shadow-xs'
                      : 'text-[#73798b] hover:text-[#202438]'
                  }`}
                >
                  A++
                </button>
              </div>

              {/* View layout mode */}
              <div className="flex items-center rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setViewMode('sideBySide')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                    viewMode === 'sideBySide'
                      ? 'bg-[#5555d9] text-white shadow-xs'
                      : 'text-[#50576b] hover:text-[#202438]'
                  }`}
                >
                  Side by Side
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('tabbed')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                    viewMode === 'tabbed'
                      ? 'bg-[#5555d9] text-white shadow-xs'
                      : 'text-[#50576b] hover:text-[#202438]'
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
                    : 'bg-[#5555d9] text-white hover:bg-[#4343c4] shadow-xs'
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
            <div className="rounded-2xl border border-[#e2e4ea] bg-white shadow-sm overflow-hidden">
              <div className="flex border-b border-[#e2e4ea] bg-[#f8f9fb]">
                <button
                  type="button"
                  onClick={() => setActiveTabLang('en')}
                  className={`flex items-center gap-2 px-6 py-3 text-xs font-bold border-b-2 transition-all ${
                    activeTabLang === 'en'
                      ? 'border-[#5555d9] bg-white text-[#5555d9]'
                      : 'border-transparent text-[#73798b] hover:text-[#202438]'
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
                      ? 'border-[#5555d9] bg-white text-[#5555d9]'
                      : 'border-transparent text-[#73798b] hover:text-[#202438]'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>हिंदी अनुवाद (Hindi Translation)</span>
                </button>
              </div>
              <div className="p-6">
                <div
                  className={`whitespace-pre-line text-[#202438] leading-relaxed font-sans ${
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
              <div className="rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-indigo-50 mb-4">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#5555d9]">
                      <BookOpen className="h-4 w-4" />
                      <span>English Passage</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakText(currentExercise.englishPassage)}
                      className="text-[11px] font-semibold text-[#5555d9] hover:underline flex items-center gap-1"
                    >
                      <Volume2 className="h-3 w-3" />
                      Listen
                    </button>
                  </div>
                  <p
                    className={`whitespace-pre-line text-[#202438] leading-relaxed font-sans ${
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
            <div className="rounded-2xl border border-[#e2e4ea] bg-white p-4 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-bold text-[#5555d9] mb-3">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Key Vocabulary for Exercise {currentExercise.id}</span>
              </div>
              <div className="space-y-2">
                {currentExercise.keyVocabulary.map((vocab, vIdx) => (
                  <div
                    key={vIdx}
                    className="flex items-baseline justify-between gap-2 rounded-xl bg-[#f8f9fb] px-3 py-2 border border-[#f0f1f5]"
                  >
                    <div>
                      <span className="text-xs font-black text-[#202438]">
                        {vocab.word}
                      </span>
                      <span className="text-xs text-[#73798b] ml-2">
                        ({vocab.meaningHindi})
                      </span>
                      <p className="text-[11px] text-[#50576b] italic mt-0.5">
                        "{vocab.example}"
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakText(vocab.word)}
                      className="text-[#73798b] hover:text-[#5555d9] p-1 transition-colors"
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
          <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2e4ea] pb-4">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <HelpCircle className="h-4 w-4 text-[#5555d9]" />
                  <h3 className="text-base font-bold text-[#202438]">
                    Questions / प्रश्न ({currentExercise.questions.length} Total)
                  </h3>
                </div>
                <p className="text-xs text-[#73798b]">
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
                        : 'border-[#e2e4ea] bg-[#fafbfd]'
                    }`}
                  >
                    {/* Question Header */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-start gap-2.5">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#5555d9] text-xs font-black text-white shrink-0 mt-0.5">
                          {question.questionNumber}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-[#202438]">
                            {question.questionEnglish}
                          </p>
                          <p className="text-xs text-[#50576b] font-medium mt-0.5">
                            {question.questionHindi}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => speakText(question.questionEnglish)}
                        className="text-[#73798b] hover:text-[#5555d9] p-1 rounded-lg hover:bg-white transition-all shrink-0"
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

                        let optionStyle = 'border-[#e2e4ea] bg-white text-[#50576b] hover:border-[#5555d9]/60 hover:bg-white';

                        if (isSubmitted) {
                          if (isThisCorrect) {
                            optionStyle = 'border-emerald-500 bg-emerald-100 text-emerald-900 font-semibold ring-2 ring-emerald-400';
                          } else if (isThisSelected && !isThisCorrect) {
                            optionStyle = 'border-red-400 bg-red-100 text-red-900 line-through';
                          } else {
                            optionStyle = 'border-[#e2e4ea] bg-white/70 text-[#73798b] opacity-60';
                          }
                        } else if (isThisSelected) {
                          optionStyle = 'border-[#5555d9] bg-[#5555d9]/10 text-[#5555d9] font-bold ring-2 ring-[#5555d9]';
                        }

                        return (
                          <button
                            key={opt.key}
                            type="button"
                            disabled={isSubmitted}
                            onClick={() => handleSelectOption(currentExercise.id, question.id, opt.key)}
                            className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-all cursor-pointer ${optionStyle}`}
                          >
                            <span className={`flex h-5 w-5 items-center justify-center rounded-md text-xs font-black shrink-0 ${
                              isSubmitted && isThisCorrect
                                ? 'bg-emerald-600 text-white'
                                : isSubmitted && isThisSelected && !isThisCorrect
                                ? 'bg-red-500 text-white'
                                : isThisSelected
                                ? 'bg-[#5555d9] text-white'
                                : 'bg-[#e2e4ea] text-[#50576b]'
                            }`}>
                              {opt.key}
                            </span>
                            <div className="flex-1 text-xs">
                              <span className="font-semibold block">{opt.english}</span>
                              <span className="text-[#73798b] font-normal block mt-0.5">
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
                        <p className="text-[11px] text-[#50576b] mt-0.5">
                          {question.explanationHindi}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Bottom Actions for current exercise */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#e2e4ea]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={activeExerciseIndex === 0}
                  onClick={() => setActiveExerciseIndex((prev) => Math.max(0, prev - 1))}
                  className="flex items-center gap-1 rounded-xl border border-[#d3d6e0] bg-white px-3 py-2 text-xs font-bold text-[#50576b] hover:bg-[#f1f3f7] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Previous Exercise</span>
                </button>
                <button
                  type="button"
                  disabled={activeExerciseIndex === READING_COMPREHENSION_B1_DATA.exercises.length - 1}
                  onClick={() => setActiveExerciseIndex((prev) => Math.min(READING_COMPREHENSION_B1_DATA.exercises.length - 1, prev + 1))}
                  className="flex items-center gap-1 rounded-xl border border-[#d3d6e0] bg-white px-3 py-2 text-xs font-bold text-[#50576b] hover:bg-[#f1f3f7] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <span>Next Exercise</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                {currentExSubmitted ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleResetExercise(currentExercise.id)}
                      className="flex items-center gap-1.5 rounded-xl border border-[#d3d6e0] bg-white px-4 py-2 text-xs font-bold text-[#50576b] hover:bg-[#f1f3f7] transition-all"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Retake Exercise {currentExercise.id}</span>
                    </button>
                    {activeExerciseIndex < READING_COMPREHENSION_B1_DATA.exercises.length - 1 && (
                      <button
                        type="button"
                        onClick={() => setActiveExerciseIndex((prev) => prev + 1)}
                        className="flex items-center gap-1.5 rounded-xl bg-[#5555d9] px-5 py-2 text-xs font-bold text-white shadow-md hover:bg-[#4343c4] transition-all"
                      >
                        <span>Continue to Exercise {currentExercise.id + 1}</span>
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    )}
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={!allQuestionsAnsweredInCurrentEx}
                    onClick={() => handleSubmitExercise(currentExercise)}
                    className="flex items-center gap-2 rounded-xl bg-[#5555d9] px-6 py-2.5 text-xs font-black text-white shadow-md hover:bg-[#4343c4] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>
                      {allQuestionsAnsweredInCurrentEx
                        ? `Submit Answers for Exercise ${currentExercise.id}`
                        : `Answer all 5 questions (${Object.keys(currentExAnswers).length}/5 answered)`}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── SECTION 5: MASTER SUMMARY & ALL 10 EXERCISES OVERVIEW ── */}
        <div className="rounded-3xl border border-[#e2e4ea] bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e2e4ea] pb-4">
            <div>
              <h3 className="text-base font-bold text-[#202438]">
                All 10 Reading Exercises Overview (समग्र प्रगति रिपोर्ट)
              </h3>
              <p className="text-xs text-[#73798b]">
                Complete all 10 exercises to achieve certified B1 Reading Comprehension mastery.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-[#5555d9]">
                Score: {overallStats.totalScore} / {overallStats.totalQuestions} ({overallStats.percentage}%)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {READING_COMPREHENSION_B1_DATA.exercises.map((ex) => {
              const isDone = Boolean(submittedExercises[ex.id]);
              const exAns = userAnswers[ex.id] || {};
              const exScore = ex.questions.filter((q) => exAns[q.id] === q.correctKey).length;

              return (
                <div
                  key={ex.id}
                  onClick={() => setActiveExerciseIndex(ex.id - 1)}
                  className={`rounded-2xl border p-4 cursor-pointer transition-all ${
                    activeExerciseIndex === ex.id - 1
                      ? 'border-[#5555d9] bg-[#5555d9]/5 ring-2 ring-[#5555d9]/30'
                      : isDone
                      ? 'border-emerald-200 bg-emerald-50/40 hover:border-emerald-300'
                      : 'border-[#e2e4ea] bg-[#fafbfd] hover:border-[#5555d9]/40'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-black uppercase text-[#73798b]">
                      Exercise {ex.id}
                    </span>
                    {isDone ? (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-black text-emerald-800">
                        {exScore}/5 ⭐
                      </span>
                    ) : (
                      <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-[#73798b]">
                        Pending
                      </span>
                    )}
                  </div>
                  <h4 className="text-xs font-bold text-[#202438] line-clamp-1">
                    {ex.titleEnglish}
                  </h4>
                  <p className="text-[11px] text-[#73798b] line-clamp-1 mt-0.5">
                    {ex.titleHindi}
                  </p>
                  <div className="mt-3 flex items-center justify-between text-[10px] text-[#5555d9] font-bold">
                    <span>{activeExerciseIndex === ex.id - 1 ? 'Current' : 'Go to exercise'}</span>
                    <ChevronRight className="h-3 w-3" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <LessonSaveExitFooter
          lessonTitle="Reading Comprehension"
          onCheckPendingTasks={() => {
            if (!submittedExercises[currentExercise.id]) {
              return {
                hasPending: true,
                message: `Task pending of this lesson: Please answer all questions and click "Submit Answers for Exercise ${currentExercise.id}".`,
              };
            }
            return null;
          }}
          onSaveAndExit={() => {
            stopAudio();
            (onSaveAndExit || onBackToDashboard)();
          }}
        />
      </div>
    </div>
  );
}
