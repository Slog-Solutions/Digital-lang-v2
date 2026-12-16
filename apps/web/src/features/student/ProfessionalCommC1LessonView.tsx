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
  Send,
  Timer,
  RefreshCw,
  Search,
  ChevronRight,
  ChevronLeft,
  TrendingUp,
  Bookmark,
  CheckCheck,
  Eye,
  Sliders,
  HelpCircle,
  FileText,
  Mail,
  FileCheck,
  AlertTriangle,
  Megaphone,
  Edit3,
  Copy,
  Headphones,
  Users,
  Zap,
  FastForward,
  Music,
  Smile,
  Mic,
  Volume1,
  Layers,
  ArrowRight,
  MessageSquare,
  Brain,
  ShieldCheck,
  HeartHandshake,
  Scale,
  ListOrdered,
  Calculator,
  Square,
  CheckSquare,
  BarChart3,
  Briefcase,
  MessageCircle,
} from 'lucide-react';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/c1_u01_prof_comm).
// Original import, kept for reference:
// import {
//   PROFESSIONAL_COMM_C1_DATA,
//   type CommTypeItem,
//   type RuleItem,
//   type ContrastPair,
//   type SentenceCategory,
//   type ConversationScenario,
//   type SkillItem,
//   type FillBlankItem,
//   type ProfCommMCQ,
// } from './professionalCommC1Data';
import { studentTelemetry } from '../../lib/student-telemetry';
import {
  recordExerciseAttempt,
  getActiveLessonDurationSeconds,
  formatDurationCompact,
  type ExerciseAttemptError,
} from './resultTracker';
import { LessonContentGate } from './content/LessonContentGate';
import type { CommTypeItem, RuleItem, ContrastPair, SentenceCategory, ConversationScenario, SkillItem, FillBlankItem, ProfCommMCQ, ProfessionalCommC1DataContent } from './content/types/professionalCommC1Data';

interface ProfessionalCommC1LessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
}

function ProfessionalCommC1LessonViewContent({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
  content,
}: ProfessionalCommC1LessonViewProps & { content: ProfessionalCommC1LessonViewBlocks }) {
  const { PROFESSIONAL_COMM_C1_DATA } = content;
  // ── Video State ──
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [isVideoMuted, setIsVideoMuted] = useState<boolean>(false);
  const [videoProgress, setVideoProgress] = useState<number>(0);
  const [videoDuration, setVideoDuration] = useState<number>(0);
  const [videoCurrentTime, setVideoCurrentTime] = useState<number>(0);
  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1);
  const [videoError, setVideoError] = useState<boolean>(false);

  // ── Audio Speech Synthesis State ──
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [activeSpeechText, setActiveSpeechText] = useState<string | null>(null);

  // ── Sub-tab States ──
  const [activeSentenceTab, setActiveSentenceTab] = useState<number>(1);
  const [activeScenarioTab, setActiveScenarioTab] = useState<number>(1);
  const [activeExercisePart, setActiveExercisePart] = useState<'partA' | 'partB'>('partA');

  // ── Part A: Fill in the Blanks State ──
  const [fillAnswers, setFillAnswers] = useState<Record<number, string>>({});
  const [fillSubmitted, setFillSubmitted] = useState<boolean>(false);

  // ── Part B: MCQs State ──
  const [mcqAnswers, setMcqAnswers] = useState<Record<number, 'A' | 'B' | 'C' | 'D'>>({});
  const [mcqSubmitted, setMcqSubmitted] = useState<boolean>(false);
  const [mcqScore, setMcqScore] = useState<number>(0);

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

  // ── Speech Synthesis Helpers ──
  const stopAudio = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setActiveSpeechText(null);
  };

  const speakText = (text: string, rateMultiplier = 1.0) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = speechRate * rateMultiplier;
    utterance.pitch = 1.0;
    utterance.lang = 'en-US';

    utterance.onstart = () => {
      setIsSpeaking(true);
      setActiveSpeechText(text);
    };
    utterance.onend = () => {
      setIsSpeaking(false);
      setActiveSpeechText(null);
    };
    utterance.onerror = () => {
      setIsSpeaking(false);
      setActiveSpeechText(null);
    };

    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  // ── Video Controls ──
  const handleTogglePlayVideo = () => {
    if (!videoRef.current) return;
    if (isVideoPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play().catch(() => setVideoError(true));
    }
    setIsVideoPlaying(!isVideoPlaying);
  };

  const handleToggleMuteVideo = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isVideoMuted;
    setIsVideoMuted(!isVideoMuted);
  };

  const handleSeekVideo = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!videoRef.current) return;
    const seekTo = (parseFloat(e.target.value) / 100) * videoDuration;
    videoRef.current.currentTime = seekTo;
    setVideoProgress(parseFloat(e.target.value));
  };

  const handleChangePlaybackRate = (rate: number) => {
    if (!videoRef.current) return;
    videoRef.current.playbackRate = rate;
    setVideoPlaybackRate(rate);
  };

  const formatVideoTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // ── Part A Handlers ──
  const handleSelectFillOption = (id: number, word: string) => {
    if (fillSubmitted) return;
    setFillAnswers((prev) => ({ ...prev, [id]: word }));
  };

  const handleCheckFillBlanks = () => {
    setFillSubmitted(true);
  };

  const handleResetFillBlanks = () => {
    setFillAnswers({});
    setFillSubmitted(false);
  };

  const fillScore = useMemo(() => {
    let score = 0;
    PROFESSIONAL_COMM_C1_DATA.practiceExercise.fillBlanks.forEach((item) => {
      if (
        fillAnswers[item.id] &&
        item.acceptableAnswers.includes(fillAnswers[item.id].toLowerCase().trim())
      ) {
        score++;
      }
    });
    return score;
  }, [fillAnswers]);

  // ── Part B Handlers ──
  const handleSelectMcq = (qId: number, key: 'A' | 'B' | 'C' | 'D') => {
    if (mcqSubmitted) return;
    setMcqAnswers((prev) => ({ ...prev, [qId]: key }));
  };

  const handleSubmitMcq = () => {
    let bScore = 0;
    PROFESSIONAL_COMM_C1_DATA.practiceExercise.mcqs.forEach((q) => {
      if (mcqAnswers[q.id] === q.correctKey) {
        bScore++;
      }
    });
    setFillSubmitted(true);
    setMcqScore(bScore);
    setMcqSubmitted(true);

    const aTotal = PROFESSIONAL_COMM_C1_DATA.practiceExercise.fillBlanks.length; // 5
    const bTotal = PROFESSIONAL_COMM_C1_DATA.practiceExercise.mcqs.length; // 5
    const combinedScore = fillScore + bScore;
    const combinedTotal = aTotal + bTotal; // 10
    const pct = Math.round((combinedScore / combinedTotal) * 100);

    const partAErrors: ExerciseAttemptError[] = PROFESSIONAL_COMM_C1_DATA.practiceExercise.fillBlanks
      .filter(
        (item) =>
          !(
            fillAnswers[item.id] &&
            item.acceptableAnswers.includes(fillAnswers[item.id].toLowerCase().trim())
          )
      )
      .map((item) => ({
        prompt: `Part A #${item.id}: ${item.sentenceBefore} ____ ${item.sentenceAfter}`,
        given: fillAnswers[item.id] || 'Not answered',
        correct: item.correctAnswer,
        section: 'Part A: Fill in the Blanks',
        explanation: item.hindiTranslation,
      }));

    const partBErrors: ExerciseAttemptError[] = PROFESSIONAL_COMM_C1_DATA.practiceExercise.mcqs
      .filter((q) => mcqAnswers[q.id] !== q.correctKey)
      .map((q) => ({
        prompt: `Part B Q${q.id}: ${q.question}`,
        given: mcqAnswers[q.id] || 'Not answered',
        correct: q.correctKey,
        section: 'Part B: MCQs Quiz',
        explanation: q.explanation,
      }));

    recordExerciseAttempt({
      spaceId: '06_level_c1_advanced',
      spaceName: 'Level C1 Advanced',
      unitName: 'Professional Communication',
      topicName: 'Professional Communication (Combined: Part A + Part B)',
      category: 'Professional Workplace Communication',
      score: combinedScore,
      total: combinedTotal,
      percentage: pct,
      difficulty: 'C1 Advanced',
      cefrLevel: 'C1',
      timeSpentSeconds: liveLessonSeconds,
      weakAreas: [
        ...(fillScore < aTotal ? [`Part A Fill in the Blanks (${fillScore}/${aTotal})`] : []),
        ...(bScore < bTotal ? [`Part B MCQs (${bScore}/${bTotal})`] : []),
      ],
      recommendations:
        pct >= 80
          ? 'Mastery of professional workplace communication.'
          : 'Review 7 principles of executive communication and formal email etiquette.',
      teacherNotes: `Combined Exercise completed: ${combinedScore}/${combinedTotal} (${pct}%) — Part A: ${fillScore}/${aTotal}, Part B: ${bScore}/${bTotal}.`,
      errors: [...partAErrors, ...partBErrors],
    });

    try {
      studentTelemetry.log({
        kind: 'TEST_FINISH',
        title: 'Professional Communication: Combined Exercise (Part A + Part B)',
        category: 'Professional Workplace Communication',
        score: combinedScore,
        total: combinedTotal,
        percentage: pct,
      });
    } catch {
      // safe fallback
    }
  };

  const handleResetMcq = () => {
    setFillAnswers({});
    setFillSubmitted(false);
    setMcqAnswers({});
    setMcqSubmitted(false);
    setMcqScore(0);
  };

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

  const isMcqPassed = mcqScore >= 4;
  const mcqAnsweredCount = Object.keys(mcqAnswers).length;

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-student-canvas pb-24 text-student-ink">
      {/* ── TOP STICKY BAR ── */}
      <div className="sticky top-0 z-20 border-b border-student-sidebar-border dark-nav-bar bg-student-sidebar text-student-sidebar-ink px-6 py-3.5 backdrop-blur-md shadow-xs">
        <div className="flex w-full flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToDashboard}
              className="flex items-center gap-1.5 rounded-lg border border-student-border bg-white px-3 py-1.5 text-xs font-semibold text-student-muted transition-all hover:bg-student-canvas hover:text-student-ink cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Dashboard</span>
            </button>
            <div className="h-4 w-px bg-student-border" />
            <span className="rounded-full bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
              {PROFESSIONAL_COMM_C1_DATA.level}
            </span>
            <span className="text-sm font-bold text-student-ink">
              {PROFESSIONAL_COMM_C1_DATA.title}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Active Lesson Duration */}
            <div className="flex items-center gap-1.5 rounded-xl border border-student-border bg-student-canvas px-3 py-1 text-xs font-bold text-student-ink">
              <Clock3 className="h-3.5 w-3.5 text-student-primary" />
              <span>Lesson Time: {formatDurationCompact(liveLessonSeconds)}</span>
            </div>

            {/* Speed Control for TTS */}
            <div className="hidden sm:flex items-center gap-1 rounded-lg border border-student-border bg-student-canvas p-1 text-[11px]">
              <span className="px-1 text-student-muted font-medium">Voice Speed:</span>
              {[0.75, 1.0, 1.25].map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setSpeechRate(rate)}
                  className={`rounded px-1.5 py-0.5 font-bold transition-all cursor-pointer ${
                    speechRate === rate
                      ? 'bg-student-primary text-white shadow-xs'
                      : 'text-student-muted hover:bg-white'
                  }`}
                >
                  {rate}×
                </button>
              ))}
            </div>

            {isSpeaking && (
              <button
                type="button"
                onClick={stopAudio}
                className="flex items-center gap-1 rounded-lg bg-red-50 border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-100 transition-colors cursor-pointer"
              >
                <VolumeX className="h-3.5 w-3.5" />
                <span>Stop Audio</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── MAIN CONTENT CONTAINER ── */}
      <div className="w-full px-4 sm:px-6 pt-6 space-y-8">
        {/* ── HEADER BANNER ── */}
        <div className="rounded-2xl border border-student-border bg-gradient-to-br from-white via-student-canvas to-[#f4f4fd] p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-student-primary px-2.5 py-1 text-xs font-extrabold text-white">
                  UNIT 01
                </span>
                <span className="text-xs font-bold text-student-primary uppercase tracking-wider">
                  CEFR C1 Executive Communication
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-student-ink tracking-tight">
                {PROFESSIONAL_COMM_C1_DATA.title}
                <span className="ml-3 text-lg sm:text-xl font-bold text-student-primary">
                  ({PROFESSIONAL_COMM_C1_DATA.hindiTitle})
                </span>
              </h1>
              <p className="text-sm text-student-muted leading-relaxed">
                {PROFESSIONAL_COMM_C1_DATA.subheading}
              </p>
            </div>

            <div className="flex flex-row md:flex-col gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  speakText(
                    'Professional communication means sharing information, thoughts, and ideas with other people in a polite, clear, and respectful manner at the workplace.'
                  )
                }
                className="flex items-center gap-2 rounded-xl bg-student-primary px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover transition-colors cursor-pointer"
              >
                <Volume2 className="h-4 w-4" />
                <span>Audio Intro</span>
              </button>
            </div>
          </div>
        </div>

        {/* ── SECTION 0: MASTERCLASS VIDEO CARD ── */}
        <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-student-border pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-student-primary/10 text-student-primary">
                <VideoIcon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-student-ink">
                  {PROFESSIONAL_COMM_C1_DATA.video.title}
                </h2>
                <p className="text-xs text-student-muted">
                  {PROFESSIONAL_COMM_C1_DATA.video.hindiTitle} · {PROFESSIONAL_COMM_C1_DATA.video.durationText}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-student-soft border border-student-primary/25 px-3 py-1 text-[11px] font-bold text-student-primary">
              {PROFESSIONAL_COMM_C1_DATA.video.tag}
            </span>
          </div>

          {/* Video Player Container */}
          <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-900 shadow-inner">
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              src={PROFESSIONAL_COMM_C1_DATA.video.primarySrc}
              onTimeUpdate={() => {
                if (videoRef.current) {
                  setVideoCurrentTime(videoRef.current.currentTime);
                  setVideoProgress(
                    (videoRef.current.currentTime / videoRef.current.duration) * 100 || 0
                  );
                }
              }}
              onLoadedMetadata={() => {
                if (videoRef.current) {
                  setVideoDuration(videoRef.current.duration);
                }
              }}
              onError={() => {
                if (videoRef.current && videoRef.current.src !== PROFESSIONAL_COMM_C1_DATA.video.fallbackSrc) {
                  videoRef.current.src = PROFESSIONAL_COMM_C1_DATA.video.fallbackSrc;
                  videoRef.current.play().catch(() => setVideoError(true));
                } else {
                  setVideoError(true);
                }
              }}
              onEnded={() => setIsVideoPlaying(false)}
            />

            {/* Custom Overlay Controls */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 opacity-0 hover:opacity-100 transition-opacity flex flex-col justify-between p-4">
              <div className="flex items-center justify-between text-white text-xs font-semibold">
                <span>{PROFESSIONAL_COMM_C1_DATA.video.title}</span>
                <span className="rounded bg-black/60 px-2 py-0.5 text-[10px]">
                  {videoPlaybackRate}× Speed
                </span>
              </div>

              <div className="space-y-2">
                {/* Progress bar */}
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={videoProgress}
                  onChange={handleSeekVideo}
                  className="w-full h-1.5 bg-white/30 rounded-lg appearance-none cursor-pointer accent-student-primary"
                />

                <div className="flex items-center justify-between text-white">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={handleTogglePlayVideo}
                      className="rounded-full bg-white/20 p-2 hover:bg-white/40 transition-colors cursor-pointer"
                    >
                      {isVideoPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={handleToggleMuteVideo}
                      className="rounded-full bg-white/20 p-2 hover:bg-white/40 transition-colors cursor-pointer"
                    >
                      {isVideoMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                    </button>
                    <span className="text-xs text-white/80">
                      {formatVideoTime(videoCurrentTime)} / {formatVideoTime(videoDuration)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {[1, 1.25, 1.5].map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => handleChangePlaybackRate(rate)}
                        className={`px-1.5 py-0.5 text-[10px] rounded font-bold transition-all cursor-pointer ${
                          videoPlaybackRate === rate
                            ? 'bg-student-primary text-white'
                            : 'bg-black/50 text-white/70 hover:bg-black/80'
                        }`}
                      >
                        {rate}×
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <p className="text-xs text-student-muted leading-relaxed">
            {PROFESSIONAL_COMM_C1_DATA.video.description}
          </p>
        </div>

        {/* ── SECTION 1: WHAT IS PROFESSIONAL COMMUNICATION? ── */}
        <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-student-border pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                SECTION 1
              </span>
              <h2 className="text-xl font-bold text-student-ink">
                1. What is Professional Communication? (व्यावसायिक संचार क्या है?)
              </h2>
            </div>
            <p className="text-xs text-student-muted mt-0.5">
              The fundamental definition, scope, and daily interactions at the modern workplace.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-student-primary/25 bg-student-soft/40 p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-student-primary uppercase tracking-wider">
                  English Explanation
                </span>
                <button
                  type="button"
                  onClick={() => speakText(PROFESSIONAL_COMM_C1_DATA.explanation.english)}
                  className="text-student-muted hover:text-student-primary transition-colors cursor-pointer"
                  title="Listen"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
              <p className="text-sm text-student-ink leading-relaxed">
                {PROFESSIONAL_COMM_C1_DATA.explanation.english}
              </p>
            </div>

            <div className="rounded-xl border border-student-border bg-student-canvas p-5 space-y-2">
              <span className="text-xs font-bold text-student-muted uppercase tracking-wider">
                हिंदी में समझें
              </span>
              <p className="text-sm text-student-ink leading-relaxed">
                {PROFESSIONAL_COMM_C1_DATA.explanation.hindi}
              </p>
            </div>
          </div>

          {/* Everyday Examples Grid */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-student-ink">
              Daily Workplace Examples (दैनिक उदाहरण):
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {PROFESSIONAL_COMM_C1_DATA.explanation.examples.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-student-border bg-student-canvas p-3.5 space-y-1.5 flex flex-col justify-between hover:bg-white hover:border-student-primary/40 transition-all shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-student-primary/10 text-xs font-bold text-student-primary">
                      0{item.id}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakText(item.english)}
                      className="text-student-muted hover:text-student-primary transition-colors cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-student-ink">{item.english}</p>
                    <p className="text-[11px] text-student-muted">{item.hindi}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── SECTION 2: TYPES OF PROFESSIONAL COMMUNICATION ── */}
        <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-student-border pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                SECTION 2
              </span>
              <h2 className="text-xl font-bold text-student-ink">
                2. Types of Professional Communication (व्यावसायिक संचार के 4 प्रकार)
              </h2>
            </div>
            <p className="text-xs text-student-muted mt-0.5">
              The four essential channels: Verbal, Non-Verbal, Written, and Visual communication.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PROFESSIONAL_COMM_C1_DATA.types.map((type) => (
              <div
                key={type.id}
                className="rounded-xl border border-student-border bg-student-canvas p-5 space-y-3 flex flex-col justify-between hover:border-student-primary/40 hover:bg-white transition-all shadow-xs"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span
                      className={`rounded-md border px-2.5 py-0.5 text-[10px] font-bold ${type.badgeColor}`}
                    >
                      {type.typeEnglish}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        speakText(`${type.typeEnglish}. ${type.definitionEnglish}`)
                      }
                      className="text-student-muted hover:text-student-primary transition-colors cursor-pointer"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                  <h3 className="text-base font-bold text-student-ink">
                    {type.typeHindi}
                  </h3>
                  <p className="text-xs text-student-muted leading-relaxed">
                    {type.definitionEnglish}
                  </p>
                  <p className="text-xs text-student-muted italic">
                    {type.definitionHindi}
                  </p>
                </div>

                <div className="rounded-lg bg-white border border-student-border p-3 space-y-1.5 text-xs">
                  <span className="font-bold text-student-primary block">
                    Examples (उदाहरण):
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {type.examples.map((ex) => (
                      <div key={ex.id} className="text-[11px]">
                        <span className="font-semibold text-student-ink">• {ex.english}</span>
                        <span className="text-student-muted ml-1">({ex.hindi})</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── SECTION 3: 10 IMPORTANT RULES OF PROFESSIONAL COMMUNICATION ── */}
        <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-student-border pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                SECTION 3
              </span>
              <h2 className="text-xl font-bold text-student-ink">
                3. Important Rules of Professional Communication (10 महत्वपूर्ण नियम)
              </h2>
            </div>
            <p className="text-xs text-student-muted mt-0.5">
              The ten golden workplace principles that build executive presence, trust, and career growth.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {PROFESSIONAL_COMM_C1_DATA.rules.map((rule) => (
              <div
                key={rule.id}
                className="group rounded-xl border border-student-border bg-student-canvas p-3.5 space-y-2 flex flex-col justify-between hover:border-student-primary/40 hover:bg-white transition-all shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-student-primary/10 text-xs font-bold text-student-primary">
                    {rule.id}
                  </span>
                  <button
                    type="button"
                    onClick={() => speakText(rule.english)}
                    className="text-student-muted group-hover:text-student-primary transition-colors cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div>
                  <h3 className="text-xs font-bold text-student-ink">{rule.english}</h3>
                  <p className="text-[11px] text-student-primary font-medium">{rule.hindi}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── SECTION 4: PROFESSIONAL VS UNPROFESSIONAL COMMUNICATION ── */}
        <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-student-border pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                SECTION 4
              </span>
              <h2 className="text-xl font-bold text-student-ink">
                4. Professional vs Unprofessional Communication (सही तरीका बनाम गलत तरीका)
              </h2>
            </div>
            <p className="text-xs text-student-muted mt-0.5">
              Refining casual spoken habits into executive, courteous, and constructive statements.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PROFESSIONAL_COMM_C1_DATA.contrastPairs.map((pair) => (
              <div
                key={pair.id}
                className="rounded-xl border border-student-border bg-student-canvas p-4.5 space-y-3 shadow-xs"
              >
                <div className="flex items-center justify-between border-b border-student-border pb-2 text-[11px] text-student-muted">
                  <span className="font-semibold">{pair.contextHindi}</span>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        `Instead of: ${pair.unprofessional}. Say: ${pair.professional}`
                      )
                    }
                    className="flex items-center gap-1 text-student-primary hover:underline cursor-pointer"
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>Hear Contrast</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {/* Unprofessional card */}
                  <div className="rounded-lg bg-red-50/60 border border-red-200 p-2.5 flex items-start gap-2">
                    <XCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] font-bold text-red-700 uppercase">
                        Unprofessional (गलत तरीका):
                      </span>
                      <p className="text-xs font-semibold text-red-950 font-mono">
                        "{pair.unprofessional}"
                      </p>
                    </div>
                  </div>

                  {/* Professional card */}
                  <div className="rounded-lg bg-emerald-50/60 border border-emerald-200 p-2.5 flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] font-bold text-emerald-700 uppercase">
                        Professional (सही तरीका):
                      </span>
                      <p className="text-xs font-bold text-emerald-950 font-mono">
                        "{pair.professional}"
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── SECTION 5: COMMON PROFESSIONAL ENGLISH SENTENCES ── */}
        <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-student-border pb-4 flex items-center justify-between flex-wrap gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                  SECTION 5
                </span>
                <h2 className="text-xl font-bold text-student-ink">
                  5. Common Professional English Sentences (महत्वपूर्ण वाक्य)
                </h2>
              </div>
              <p className="text-xs text-student-muted mt-0.5">
                16 high-frequency sentences across Greetings, Asking for Help, Giving Opinions, and Sign-offs.
              </p>
            </div>

            {/* Category Switcher */}
            <div className="flex items-center gap-1 rounded-xl bg-student-canvas p-1 text-xs font-semibold">
              {PROFESSIONAL_COMM_C1_DATA.commonSentences.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveSentenceTab(cat.id)}
                  className={`rounded-lg px-3 py-1 transition-all cursor-pointer ${
                    activeSentenceTab === cat.id
                      ? 'bg-white text-student-primary shadow-xs'
                      : 'text-student-muted hover:text-student-ink'
                  }`}
                >
                  {cat.categoryEnglish}
                </button>
              ))}
            </div>
          </div>

          {/* Active Sentences Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {PROFESSIONAL_COMM_C1_DATA.commonSentences
              .find((c) => c.id === activeSentenceTab)
              ?.sentences.map((sent, idx) => (
                <div
                  key={sent.id}
                  className="rounded-xl border border-student-border bg-student-canvas p-4 flex items-center justify-between gap-3 hover:bg-white hover:border-student-primary/40 transition-all shadow-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-student-primary/10 text-xs font-bold text-student-primary">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-student-ink">{sent.english}</p>
                      <p className="text-xs text-student-muted font-medium">{sent.hindi}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => speakText(sent.english)}
                    className="rounded-lg border border-student-border bg-white p-2 text-student-muted hover:text-student-primary transition-colors cursor-pointer shrink-0"
                    title="Listen"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
          </div>
        </div>

        {/* ── SECTION 6: EXAMPLES OF PROFESSIONAL COMMUNICATION (SCENARIOS) ── */}
        <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-student-border pb-4 flex items-center justify-between flex-wrap gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                  SECTION 6
                </span>
                <h2 className="text-xl font-bold text-student-ink">
                  6. Real-World Workplace Scenarios (कार्यस्थल संवाद परिदृश्य)
                </h2>
              </div>
              <p className="text-xs text-student-muted mt-0.5">
                Interactive dialogue roleplays with manager leave requests and customer support.
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-xl bg-student-canvas p-1 text-xs font-semibold">
              {PROFESSIONAL_COMM_C1_DATA.scenarios.map((scen) => (
                <button
                  key={scen.id}
                  type="button"
                  onClick={() => setActiveScenarioTab(scen.id)}
                  className={`rounded-lg px-3 py-1 transition-all cursor-pointer ${
                    activeScenarioTab === scen.id
                      ? 'bg-white text-student-primary shadow-xs'
                      : 'text-student-muted hover:text-student-ink'
                  }`}
                >
                  {scen.titleEnglish.split(':')[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Active Scenario Card */}
          {(() => {
            const currentScenario =
              PROFESSIONAL_COMM_C1_DATA.scenarios.find((s) => s.id === activeScenarioTab) ||
              PROFESSIONAL_COMM_C1_DATA.scenarios[0];

            return (
              <div className="space-y-4">
                <div className="rounded-xl border border-student-primary/25 bg-student-soft/40 p-4 flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-student-primary">
                      {currentScenario.titleEnglish} ({currentScenario.titleHindi})
                    </h3>
                    <p className="text-xs text-student-primary">
                      Situation: {currentScenario.situationEnglish} ({currentScenario.situationHindi})
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        currentScenario.dialogue
                          .map((d) => `${d.speaker}: ${d.english}`)
                          .join('. ')
                      )
                    }
                    className="flex items-center gap-1.5 rounded-lg bg-student-primary px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover transition-colors cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Listen Full Conversation</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {currentScenario.dialogue.map((line) => (
                    <div
                      key={line.id}
                      className="rounded-xl border border-student-border bg-white p-4 space-y-1.5 hover:border-student-primary/40 transition-all text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                            line.role === 'Manager'
                              ? 'bg-student-soft text-student-primary'
                              : line.role === 'Customer'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {line.speaker}
                        </span>
                        <button
                          type="button"
                          onClick={() => speakText(line.english)}
                          className="text-student-muted hover:text-student-primary transition-colors cursor-pointer"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="text-sm font-bold text-student-ink">{line.english}</p>
                      <p className="text-xs text-student-muted">हिंदी: {line.hindi}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>

        {/* ── SECTION 7: IMPORTANT SKILLS FOR PROFESSIONAL COMMUNICATION ── */}
        <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-student-border pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                SECTION 7
              </span>
              <h2 className="text-xl font-bold text-student-ink">
                7. Important Skills for Professional Communication (6 मुख्य कौशल)
              </h2>
            </div>
            <p className="text-xs text-student-muted mt-0.5">
              The complete toolkit: Speaking, Listening, Writing, Body Language, Confidence, and Teamwork.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PROFESSIONAL_COMM_C1_DATA.skills.map((skill) => (
              <div
                key={skill.id}
                className="rounded-xl border border-student-border bg-student-canvas p-5 space-y-2.5 flex flex-col justify-between hover:border-student-primary/40 hover:bg-white transition-all shadow-xs"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-primary/10 text-xs font-bold text-student-primary">
                      0{skill.id}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        speakText(`${skill.nameEnglish}. ${skill.descEnglish}`)
                      }
                      className="text-student-muted hover:text-student-primary transition-colors cursor-pointer"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                  <h3 className="text-sm font-bold text-student-ink">
                    {skill.nameEnglish}
                  </h3>
                  <p className="text-xs font-bold text-student-primary">
                    {skill.nameHindi}
                  </p>
                </div>

                <div className="rounded-lg bg-white border border-student-border p-2.5 text-xs space-y-0.5">
                  <p className="text-student-ink font-medium">{skill.descEnglish}</p>
                  <p className="text-student-muted text-[11px]">{skill.descHindi}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── SECTION 8: PRACTICE EXERCISE (FILL IN BLANKS & MCQS) ── */}
        <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-student-border pb-4 flex items-center justify-between flex-wrap gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                  SECTION 8
                </span>
                <h2 className="text-xl font-bold text-student-ink">
                  8. Practice Exercises (अभ्यास कार्यशाला)
                </h2>
              </div>
              <p className="text-xs text-student-muted mt-0.5">
                Test your mastery with sentence completion and multiple-choice executive questions.
              </p>
            </div>

            {/* Exercise Switcher */}
            <div className="flex items-center gap-1 rounded-xl bg-student-canvas p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveExercisePart('partA')}
                className={`rounded-lg px-3 py-1.5 transition-all cursor-pointer ${
                  activeExercisePart === 'partA'
                    ? 'bg-white text-student-primary shadow-xs'
                    : 'text-student-muted hover:text-student-ink'
                }`}
              >
                Part A: Fill in Blanks (5)
              </button>
              <button
                type="button"
                onClick={() => setActiveExercisePart('partB')}
                className={`rounded-lg px-3 py-1.5 transition-all cursor-pointer ${
                  activeExercisePart === 'partB'
                    ? 'bg-white text-student-primary shadow-xs'
                    : 'text-student-muted hover:text-student-ink'
                }`}
              >
                Part B: MCQs Quiz (5)
              </button>
            </div>
          </div>

          {/* ── PART A: FILL IN THE BLANKS ── */}
          {activeExercisePart === 'partA' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="text-sm font-bold text-student-ink">
                  Fill in the Blanks with the Most Appropriate Professional Term:
                </h3>

                {fillSubmitted ? (
                  <span className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800">
                    Score: {fillScore} / 5 ({Math.round((fillScore / 5) * 100)}%)
                  </span>
                ) : (
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-medium text-student-muted">
                      {Object.keys(fillAnswers).length} / 5 answered — submit together in Part B
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveExercisePart('partB')}
                      className="inline-flex items-center gap-1 rounded-xl bg-student-primary px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover transition-colors cursor-pointer"
                    >
                      <span>Go to Part B</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                {PROFESSIONAL_COMM_C1_DATA.practiceExercise.fillBlanks.map((item) => {
                  const userAnswer = fillAnswers[item.id];
                  const isCorrect =
                    userAnswer &&
                    item.acceptableAnswers.includes(userAnswer.toLowerCase().trim());

                  return (
                    <div
                      key={item.id}
                      className={`rounded-xl border p-4 transition-all text-xs ${
                        fillSubmitted
                          ? isCorrect
                            ? 'border-emerald-200 bg-emerald-50/20'
                            : 'border-red-200 bg-red-50/20'
                          : 'border-student-border bg-student-canvas'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white border border-student-border text-[11px] font-bold text-student-muted">
                            {item.id}
                          </span>
                          <span className="text-sm font-semibold text-student-ink">
                            {item.sentenceBefore}{' '}
                            <span className="font-bold text-student-primary underline decoration-2">
                              {userAnswer ? `[ ${userAnswer} ]` : '________'}
                            </span>{' '}
                            {item.sentenceAfter}
                          </span>
                        </div>

                        {/* Word bank buttons */}
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {item.options.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              disabled={fillSubmitted}
                              onClick={() => handleSelectFillOption(item.id, opt)}
                              className={`rounded-lg border px-2.5 py-1 text-xs transition-all cursor-pointer ${
                                userAnswer === opt
                                  ? 'border-student-primary bg-student-primary text-white font-bold shadow-xs'
                                  : 'border-student-border bg-white text-student-muted hover:bg-student-canvas'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="mt-2 text-[11px] text-student-muted">
                        <span>हिंदी: {item.hindiTranslation}</span>
                        {fillSubmitted && (
                          <span className="ml-3 font-bold text-emerald-700">
                            (Correct: {item.correctAnswer})
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── PART B: MULTIPLE CHOICE QUESTIONS (MCQS) ── */}
          {activeExercisePart === 'partB' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h3 className="text-sm font-bold text-student-ink">
                    Professional Communication MCQ Quiz (5 Questions)
                  </h3>
                  <p className="text-xs text-student-muted">
                    Select the single most accurate option for each question.
                  </p>
                </div>

                {mcqSubmitted ? (
                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-lg px-3 py-1 text-xs font-bold border ${
                        isMcqPassed
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      Score: {mcqScore} / {PROFESSIONAL_COMM_C1_DATA.practiceExercise.mcqs.length} (
                      {Math.round(
                        (mcqScore / PROFESSIONAL_COMM_C1_DATA.practiceExercise.mcqs.length) * 100
                      )}
                      %) · {isMcqPassed ? 'EXCELLENT' : 'REVIEW NEEDED'}
                    </span>
                    <button
                      type="button"
                      onClick={handleResetMcq}
                      className="text-xs font-semibold text-student-primary hover:underline cursor-pointer"
                    >
                      Retake Quiz
                    </button>
                  </div>
                ) : (
                  <span className="text-xs font-bold text-student-muted">
                    {mcqAnsweredCount} / {PROFESSIONAL_COMM_C1_DATA.practiceExercise.mcqs.length} answered
                  </span>
                )}
              </div>

              <div className="space-y-4">
                {PROFESSIONAL_COMM_C1_DATA.practiceExercise.mcqs.map((q, idx) => {
                  const userAnswer = mcqAnswers[q.id];
                  const isCorrect = userAnswer === q.correctKey;
                  const isAnswered = userAnswer !== undefined;

                  return (
                    <div
                      key={q.id}
                      className={`rounded-xl border p-4.5 transition-all ${
                        mcqSubmitted
                          ? isCorrect
                            ? 'border-emerald-200 bg-emerald-50/20'
                            : 'border-red-200 bg-red-50/20'
                          : isAnswered
                          ? 'border-student-primary/40 bg-student-soft/10'
                          : 'border-student-border bg-student-canvas'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3 mb-2.5">
                        <div className="flex items-center gap-2">
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-student-canvas text-[11px] font-bold text-student-muted">
                            {idx + 1}
                          </span>
                          <span className="text-sm font-semibold text-student-ink">
                            {q.question}
                          </span>
                        </div>

                        {mcqSubmitted && (
                          <div className="shrink-0">
                            {isCorrect ? (
                              <span className="flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                                <CheckCircle2 className="h-3 w-3" /> Correct
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 rounded-md bg-red-100 px-2 py-0.5 text-[11px] font-bold text-red-800">
                                <XCircle className="h-3 w-3" /> Incorrect
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Options */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 pl-7">
                        {q.options.map((opt) => {
                          const isThisSelected = userAnswer === opt.key;
                          const isThisCorrect = opt.key === q.correctKey;

                          let btnStyle = 'border-student-border bg-white text-student-ink hover:bg-student-canvas';

                          if (mcqSubmitted) {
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
                              key={opt.key}
                              type="button"
                              disabled={mcqSubmitted}
                              onClick={() => handleSelectMcq(q.id, opt.key)}
                              className={`rounded-xl border px-3 py-2 text-xs text-left transition-all cursor-pointer flex items-center gap-2 ${btnStyle}`}
                            >
                              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-current text-[10px] font-bold">
                                {opt.key}
                              </span>
                              <span>{opt.text}</span>
                            </button>
                          );
                        })}
                      </div>

                      {mcqSubmitted && (
                        <div className="mt-3 pl-7 pt-2.5 border-t border-student-border text-xs space-y-0.5">
                          <p className="font-semibold text-student-muted">
                            <span className="font-bold text-student-ink">Explanation: </span>
                            {q.explanation}
                          </p>
                          <p className="text-student-primary font-medium">
                            {q.explanationHindi}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {!mcqSubmitted ? (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-student-border">
                  <span className="text-xs font-medium text-student-muted">
                    Part A: {Object.keys(fillAnswers).length}/5 • Part B: {mcqAnsweredCount}/
                    {PROFESSIONAL_COMM_C1_DATA.practiceExercise.mcqs.length}
                  </span>
                  <button
                    type="button"
                    onClick={handleSubmitMcq}
                    disabled={Object.keys(fillAnswers).length === 0 && mcqAnsweredCount === 0}
                    className="flex items-center gap-2 rounded-xl bg-student-primary px-6 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <CheckCheck className="h-4 w-4" />
                    <span>Submit Part A &amp; Part B (10 Marks)</span>
                  </button>
                </div>
              ) : (
                <div className="rounded-2xl border border-student-primary/30 bg-student-soft/60 p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Award className="h-5 w-5 text-student-primary" />
                      <h5 className="text-sm font-black text-student-ink">
                        Combined Practice Exercise Result (Saved to Score &amp; Progress)
                      </h5>
                    </div>
                    <span className="rounded-xl bg-student-primary px-3 py-1 text-xs font-black text-white">
                      Total: {fillScore + mcqScore} / 10 ({Math.round(((fillScore + mcqScore) / 10) * 100)}%)
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl border border-student-primary/25 bg-white px-3 py-2 flex items-center justify-between">
                      <span className="text-student-muted font-medium">Part A (Fill in the Blanks)</span>
                      <span className="font-black text-student-ink">{fillScore} / 5</span>
                    </div>
                    <div className="rounded-xl border border-student-primary/25 bg-white px-3 py-2 flex items-center justify-between">
                      <span className="text-student-muted font-medium">Part B (MCQs Quiz)</span>
                      <span className="font-black text-student-ink">{mcqScore} / 5</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {mcqSubmitted && (
          <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-student-border pt-5 pb-4">
            <button
              type="button"
              onClick={handleSaveAndQuit}
              className="inline-flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-4 py-2 text-xs font-bold text-student-ink shadow-card hover:border-student-primary hover:text-student-primary transition-all cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>Save &amp; Quit</span>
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


type ProfessionalCommC1LessonViewBlocks = ProfessionalCommC1DataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function ProfessionalCommC1LessonView(props: ProfessionalCommC1LessonViewProps) {
  return (
    <LessonContentGate<ProfessionalCommC1LessonViewBlocks> lessonKey="c1_u01_prof_comm">
      {(content) => <ProfessionalCommC1LessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
