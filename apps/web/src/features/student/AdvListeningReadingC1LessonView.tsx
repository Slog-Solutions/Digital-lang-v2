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
  ChevronDown,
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
  Radio,
  FileCode,
  FileSearch,
} from 'lucide-react';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/c1_u03_adv_listening_reading).
// Original import, kept for reference:
// import {
//   ADV_LISTENING_READING_C1_DATA,
//   type SkillItem,
//   type ActivityItem,
//   type ComprehensionQuestion,
//   type ReadingPassage,
//   type ComparisonItem,
//   type AssessmentActivityItem,
//   type StudentTaskItem,
// } from './advListeningReadingC1Data';
import { studentTelemetry } from '../../lib/student-telemetry';
import {
  buildWrittenSubmissionDetails,
  recordExerciseAttempt,
  getActiveLessonDurationSeconds,
  formatDurationCompact,
} from './resultTracker';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/c1_u03_adv_listening_reading).
// Original import, kept for reference:
// import {
//   HOLLYWOOD_READING_C1_DATA,
//   LIMITS_TO_GROWTH_C1_DATA,
//   GLOBAL_INTERNET_COLLAPSE_C1_DATA,
// } from './hollywoodReadingC1Data';
import { LessonSaveExitFooter } from './LessonSaveExitFooter';
import { LessonContentGate } from './content/LessonContentGate';
import type { SkillItem, ActivityItem, ComprehensionQuestion, ReadingPassage, ComparisonItem, AssessmentActivityItem, StudentTaskItem, AdvListeningReadingC1DataContent } from './content/types/advListeningReadingC1Data';
import type { HollywoodReadingC1DataContent } from './content/types/hollywoodReadingC1Data';

interface AdvListeningReadingC1LessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  studentId?: string;
  studentName?: string;
}

function AdvListeningReadingC1LessonViewContent({
  onBackToDashboard,
  onSaveAndExit,
  studentId,
  studentName,
  content,
}: AdvListeningReadingC1LessonViewProps & { content: AdvListeningReadingC1LessonViewBlocks }) {
  const { ADV_LISTENING_READING_C1_DATA, HOLLYWOOD_READING_C1_DATA, LIMITS_TO_GROWTH_C1_DATA, GLOBAL_INTERNET_COLLAPSE_C1_DATA } = content;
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

  // ── Section Tabs ──
  const [activeMajorSection, setActiveMajorSection] = useState<'listening' | 'reading' | 'comparison' | 'tasks'>('listening');
  const [activePassageId, setActivePassageId] = useState<number>(1);

  // ── Interactive States ──
  const [revealedListeningQuestions, setRevealedListeningQuestions] = useState<Record<number, boolean>>({});
  const [revealedPassageQuestions, setRevealedPassageQuestions] = useState<Record<string, boolean>>({});
  const [completedStudentTasks, setCompletedStudentTasks] = useState<Record<number, boolean>>({});
  const [studentTaskResponses, setStudentTaskResponses] = useState<Record<number, string>>({});
  const [tasksSubmitted, setTasksSubmitted] = useState<boolean>(false);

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

  // ── Hollywood Reading Dropdown Workshop State ──
  const [openHollywoodSections, setOpenHollywoodSections] = useState<Record<string, boolean>>({
    passage: true,
    vocab: false,
    ex1: false,
    ex2: false,
    ex3: false,
    grammar: false,
    answerKey: false,
  });
  const toggleHollywoodSection = (key: string) => {
    setOpenHollywoodSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };
  const [tfngAnswers, setTfngAnswers] = useState<Record<number, 'True' | 'False' | 'Not Given'>>({});
  const [tfngSubmitted, setTfngSubmitted] = useState<boolean>(false);
  const [hollywoodMcqAnswers, setHollywoodMcqAnswers] = useState<Record<number, 'A' | 'B' | 'C' | 'D'>>({});
  const [hollywoodMcqSubmitted, setHollywoodMcqSubmitted] = useState<boolean>(false);
  const [matchAnswers, setMatchAnswers] = useState<Record<number, 'A' | 'B' | 'C' | 'D' | 'E'>>({});
  const [matchSubmitted, setMatchSubmitted] = useState<boolean>(false);

  // ── Limits to Growth Reading Dropdown Workshop State ──
  const [openLimitsSections, setOpenLimitsSections] = useState<Record<string, boolean>>({
    passage: false,
    tfng: false,
    grammar: false,
  });
  const toggleLimitsSection = (key: string) => {
    setOpenLimitsSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };
  const [limitsTfngAnswers, setLimitsTfngAnswers] = useState<Record<number, 'True' | 'False' | 'Not Given'>>({});
  const [limitsTfngSubmitted, setLimitsTfngSubmitted] = useState<boolean>(false);

  // ── Global Internet Collapse Reading Dropdown Workshop State ──
  const [openInternetSections, setOpenInternetSections] = useState<Record<string, boolean>>({
    passage: false,
    vocab: false,
    mcq: false,
  });
  const toggleInternetSection = (key: string) => {
    setOpenInternetSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };
  const [internetMcqAnswers, setInternetMcqAnswers] = useState<Record<number, 'A' | 'B' | 'C' | 'D'>>({});
  const [internetMcqSubmitted, setInternetMcqSubmitted] = useState<boolean>(false);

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

  // ── Question Toggles ──
  const toggleListeningQuestion = (id: number) => {
    setRevealedListeningQuestions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const togglePassageQuestion = (passageId: number, qId: number) => {
    const key = `${passageId}_${qId}`;
    setRevealedPassageQuestions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // ── Task Handlers ──
  const toggleTaskDone = (id: number) => {
    setCompletedTasks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const setCompletedTasks = setCompletedStudentTasks;
  const completedCount = Object.values(completedStudentTasks).filter(Boolean).length;

  const handleSubmitTasks = () => {
    setTasksSubmitted(true);
    const total = ADV_LISTENING_READING_C1_DATA.studentTasks.length;
    const pct = Math.round((completedCount / total) * 100);

    const writtenNotes = ADV_LISTENING_READING_C1_DATA.studentTasks
      .map((t) => {
        const resp = (studentTaskResponses[t.id] || '').trim();
        return resp ? `${t.titleEnglish}:\n${resp}` : '';
      })
      .filter(Boolean)
      .join('\n\n');

    const grammarDetails = writtenNotes
      ? buildWrittenSubmissionDetails({
          taskType: 'C1 Receptive Analysis Portfolio',
          prompt: 'Critical Receptive Skills & Practice Tasks',
          submittedText: writtenNotes,
        })
      : null;

    recordExerciseAttempt({
      spaceId: '06_level_c1_advanced',
      spaceName: 'Level C1 Advanced',
      unitName: 'Advanced Listening And Reading',
      topicName: 'Critical Receptive Skills & Practice Tasks',
      category: grammarDetails ? 'Writing Task' : 'Receptive Reading & Listening',
      score: completedCount,
      total,
      percentage: pct,
      grade: grammarDetails?.report.grade,
      difficulty: 'C1 Advanced',
      cefrLevel: 'C1',
      timeSpentSeconds: 120,
      errors: grammarDetails?.errors,
      weakAreas: ADV_LISTENING_READING_C1_DATA.studentTasks
        .filter((t) => !completedStudentTasks[t.id])
        .map((t) => t.titleEnglish),
      recommendations: pct >= 80 ? 'Mastery of C1 critical listening and reading verified.' : 'Complete the analytical tasks on workplace automation and AI.',
      teacherNotes: `Practice tasks finished: ${completedCount}/${total} tasks verified (${pct}%).`,
      writtenSubmission: grammarDetails?.writtenSubmission,
    });

    try {
      studentTelemetry.log({
        kind: 'TEST_FINISH',
        title: 'Advanced Listening & Reading: Practice Tasks',
        category: 'Advanced Receptive Skills',
        score: completedCount,
        total: ADV_LISTENING_READING_C1_DATA.studentTasks.length,
        percentage: Math.round(
          (completedCount / ADV_LISTENING_READING_C1_DATA.studentTasks.length) * 100
        ),
      });
    } catch {
      // safe fallback
    }
  };

  const currentPassage = useMemo(() => {
    return (
      ADV_LISTENING_READING_C1_DATA.part2Reading.passages.find(
        (p) => p.id === activePassageId
      ) || ADV_LISTENING_READING_C1_DATA.part2Reading.passages[0]
    );
  }, [activePassageId]);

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
              {ADV_LISTENING_READING_C1_DATA.level}
            </span>
            <span className="text-sm font-bold text-student-ink">
              {ADV_LISTENING_READING_C1_DATA.title}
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
                  UNIT 03
                </span>
                <span className="text-xs font-bold text-student-primary uppercase tracking-wider">
                  CEFR C1 Advanced Receptive Skills
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-student-ink tracking-tight">
                {ADV_LISTENING_READING_C1_DATA.title}
                <span className="ml-3 text-lg sm:text-xl font-bold text-student-primary">
                  ({ADV_LISTENING_READING_C1_DATA.hindiTitle})
                </span>
              </h1>
              <p className="text-sm text-student-muted leading-relaxed">
                {ADV_LISTENING_READING_C1_DATA.subheading}
              </p>
            </div>

            <div className="flex flex-row md:flex-col gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  speakText(
                    'Advanced listening and reading involve understanding complex arguments, implicit meaning, nuanced author tone, and synthesizing multithreaded ideas.'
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
                  {ADV_LISTENING_READING_C1_DATA.video.title}
                </h2>
                <p className="text-xs text-student-muted">
                  {ADV_LISTENING_READING_C1_DATA.video.hindiTitle} · {ADV_LISTENING_READING_C1_DATA.video.durationText}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-student-soft border border-student-primary/25 px-3 py-1 text-[11px] font-bold text-student-primary">
              {ADV_LISTENING_READING_C1_DATA.video.tag}
            </span>
          </div>

          {/* Video Player Container */}
          <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-900 shadow-inner">
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              src={ADV_LISTENING_READING_C1_DATA.video.primarySrc}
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
                if (videoRef.current && videoRef.current.src !== ADV_LISTENING_READING_C1_DATA.video.fallbackSrc) {
                  videoRef.current.src = ADV_LISTENING_READING_C1_DATA.video.fallbackSrc;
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
                <span>{ADV_LISTENING_READING_C1_DATA.video.title}</span>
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
            {ADV_LISTENING_READING_C1_DATA.video.description}
          </p>
        </div>

        {/* ── MAJOR SECTION NAVIGATION TABS ── */}
        <div className="flex items-center gap-2 rounded-2xl bg-student-soft p-2 border border-[#cfd5f6] shadow-xs overflow-x-auto">
          {[
            { key: 'listening', label: 'Part 1: Advanced Listening', icon: Headphones },
            { key: 'reading', label: 'Part 2: Advanced Reading', icon: BookOpen },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeMajorSection === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveMajorSection(tab.key as any)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-student-primary text-white shadow-sm'
                    : 'bg-white/80 text-[#3c4257] hover:bg-white hover:text-student-primary'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ══════════════════════════════════════════════════════════════
            ── TAB 1: PART 1 ADVANCED LISTENING ──
           ══════════════════════════════════════════════════════════════ */}
        {activeMajorSection === 'listening' && (
          <div className="space-y-8">
            {/* 1. What is Advanced Listening? */}
            <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
              <div className="border-b border-student-border pb-4">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                    PART 1 · SECTION 1
                  </span>
                  <h2 className="text-xl font-bold text-student-ink">
                    1. What is Advanced Listening? (उन्नत श्रवण कौशल क्या है?)
                  </h2>
                </div>
                <p className="text-xs text-student-muted mt-0.5">
                  Listening carefully to longer and more complex discussions, lectures, and interviews to extract full pragmatic meaning.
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
                      onClick={() =>
                        speakText(ADV_LISTENING_READING_C1_DATA.part1Listening.definitionEnglish)
                      }
                      className="text-student-muted hover:text-student-primary transition-colors cursor-pointer"
                      title="Listen"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-sm text-student-ink leading-relaxed">
                    {ADV_LISTENING_READING_C1_DATA.part1Listening.definitionEnglish}
                  </p>
                </div>

                <div className="rounded-xl border border-student-border bg-student-canvas p-5 space-y-2">
                  <span className="text-xs font-bold text-student-muted uppercase tracking-wider">
                    हिंदी में समझें
                  </span>
                  <p className="text-sm text-student-ink leading-relaxed">
                    {ADV_LISTENING_READING_C1_DATA.part1Listening.definitionHindi}
                  </p>
                </div>
              </div>

              {/* Example Conversation Scenario */}
              <div className="rounded-xl border border-student-primary/25 bg-gradient-to-br from-student-soft/40 via-white to-student-soft/30 p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-student-primary/25 pb-3">
                  <div className="flex items-center gap-2 text-student-primary font-bold text-sm">
                    <Headphones className="h-4 w-4 text-student-primary" />
                    <span>Dialogue Scenario: Online Education Discussion</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        `Speaker 1: ${ADV_LISTENING_READING_C1_DATA.part1Listening.exampleScenario.speaker1}. Speaker 2: ${ADV_LISTENING_READING_C1_DATA.part1Listening.exampleScenario.speaker2}`
                      )
                    }
                    className="flex items-center gap-1 text-xs font-bold text-student-primary hover:underline cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Listen Dialogue</span>
                  </button>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="bg-white rounded-lg p-3 border border-student-border">
                    <span className="font-bold text-student-primary block">Speaker 1:</span>
                    <p className="text-sm text-student-ink">
                      "{ADV_LISTENING_READING_C1_DATA.part1Listening.exampleScenario.speaker1}"
                    </p>
                    <p className="text-student-muted text-[11px]">
                      {ADV_LISTENING_READING_C1_DATA.part1Listening.exampleScenario.speaker1Hindi}
                    </p>
                  </div>

                  <div className="bg-white rounded-lg p-3 border border-student-border">
                    <span className="font-bold text-student-primary block">Speaker 2:</span>
                    <p className="text-sm text-student-ink">
                      "{ADV_LISTENING_READING_C1_DATA.part1Listening.exampleScenario.speaker2}"
                    </p>
                    <p className="text-student-muted text-[11px]">
                      {ADV_LISTENING_READING_C1_DATA.part1Listening.exampleScenario.speaker2Hindi}
                    </p>
                  </div>
                </div>

                {/* 4 Questions Checklist */}
                <div className="pt-2">
                  <span className="text-xs font-bold text-student-ink block mb-2">
                    A Good Listener Should Deduce (एक अच्छे श्रोता को क्या समझना चाहिए):
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {ADV_LISTENING_READING_C1_DATA.part1Listening.exampleScenario.listenerChecklist.map((item) => (
                      <div key={item.id} className="bg-white rounded-lg p-3 border border-student-primary/25 space-y-1">
                        <p className="font-bold text-student-ink">{item.qEnglish}</p>
                        <p className="text-[11px] text-student-muted">{item.qHindi}</p>
                        <p className="text-xs font-semibold text-emerald-700 pt-1 border-t border-student-border">
                          ✓ {item.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Important Advanced Listening Skills */}
            <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
              <div className="border-b border-student-border pb-4">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                    PART 1 · SECTION 2
                  </span>
                  <h2 className="text-xl font-bold text-student-ink">
                    2. Important Advanced Listening Skills (8 महत्वपूर्ण कौशल)
                  </h2>
                </div>
                <p className="text-xs text-student-muted mt-0.5">
                  Core competencies required to decipher tone, specific data, implicit thoughts, and regional accents.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {ADV_LISTENING_READING_C1_DATA.part1Listening.skills.map((s) => (
                  <div
                    key={s.id}
                    className="rounded-xl border border-student-border bg-student-canvas p-4 flex flex-col justify-between space-y-2 hover:bg-white hover:border-student-primary/40 transition-all shadow-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-student-primary/10 text-xs font-bold text-student-primary">
                          0{s.id}
                        </span>
                        <button
                          type="button"
                          onClick={() => speakText(`${s.skillEnglish}. ${s.meaningEnglish}`)}
                          className="text-student-muted hover:text-student-primary transition-colors cursor-pointer"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <h3 className="text-xs font-bold text-student-ink">{s.skillEnglish}</h3>
                      <p className="text-[11px] text-student-primary font-medium">{s.skillHindi}</p>
                    </div>

                    <div className="rounded-lg bg-white border border-student-border p-2 text-[11px] space-y-0.5">
                      <p className="text-student-ink font-medium">{s.meaningEnglish}</p>
                      <p className="text-student-muted">{s.meaningHindi}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Important Listening Activities */}
            <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
              <div className="border-b border-student-border pb-4">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                    PART 1 · SECTION 3
                  </span>
                  <h2 className="text-xl font-bold text-student-ink">
                    3. Important Listening Activities (6 प्रमुख श्रवण गतिविधियाँ)
                  </h2>
                </div>
                <p className="text-xs text-student-muted mt-0.5">
                  High-yield exercises for news broadcasts, interviews, podcasts, academic lectures, and debates.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {ADV_LISTENING_READING_C1_DATA.part1Listening.activities.map((act) => (
                  <div
                    key={act.id}
                    className="rounded-xl border border-student-border bg-student-canvas p-4.5 space-y-2 hover:border-student-primary/40 hover:bg-white transition-all shadow-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded bg-student-soft border border-student-primary/25 px-2 py-0.5 text-[10px] font-bold text-student-primary">
                        {act.titleEnglish}
                      </span>
                      <button
                        type="button"
                        onClick={() => speakText(`${act.titleEnglish}. ${act.descEnglish}`)}
                        className="text-student-muted hover:text-student-primary transition-colors cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <h3 className="text-xs font-bold text-student-ink">{act.titleHindi}</h3>
                    <p className="text-xs text-student-muted leading-relaxed">{act.descEnglish}</p>
                    <p className="text-[11px] text-student-muted italic">{act.descHindi}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 4 & 5. Advanced Listening Example & Comprehension Questions */}
            <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
              <div className="border-b border-student-border pb-4 flex items-center justify-between flex-wrap gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                      PART 1 · SECTION 4 & 5
                    </span>
                    <h2 className="text-xl font-bold text-student-ink">
                      4. Advanced Listening Audio & Comprehension (श्रवण पाठ एवं प्रश्न)
                    </h2>
                  </div>
                  <p className="text-xs text-student-muted mt-1 font-semibold">
                    Topic: "{ADV_LISTENING_READING_C1_DATA.part1Listening.exampleLecture.topicEnglish}" (
                    {ADV_LISTENING_READING_C1_DATA.part1Listening.exampleLecture.topicHindi})
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        ADV_LISTENING_READING_C1_DATA.part1Listening.exampleLecture.transcriptEnglish,
                        0.85
                      )
                    }
                    className="flex items-center gap-1.5 rounded-lg border border-student-border bg-white px-3 py-1.5 text-xs font-bold text-student-muted hover:border-student-primary hover:text-student-primary transition-colors cursor-pointer"
                  >
                    <Volume1 className="h-3.5 w-3.5" />
                    <span>Slow Speed (0.85×)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        ADV_LISTENING_READING_C1_DATA.part1Listening.exampleLecture.transcriptEnglish,
                        1.05
                      )
                    }
                    className="flex items-center gap-1.5 rounded-lg bg-student-primary px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover transition-colors cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Natural Speed</span>
                  </button>
                </div>
              </div>

              {/* Transcript bilingual cards */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-xl border border-student-primary/25 bg-student-soft/20 p-5 space-y-2">
                  <span className="text-xs font-bold text-student-primary uppercase tracking-wider block">
                    English Audio Transcript
                  </span>
                  <div className="text-xs text-student-ink leading-relaxed whitespace-pre-line space-y-2">
                    {ADV_LISTENING_READING_C1_DATA.part1Listening.exampleLecture.transcriptEnglish}
                  </div>
                </div>

                <div className="rounded-xl border border-student-border bg-student-canvas p-5 space-y-2">
                  <span className="text-xs font-bold text-student-muted uppercase tracking-wider block">
                    हिंदी अनुवाद
                  </span>
                  <div className="text-xs text-student-muted leading-relaxed whitespace-pre-line space-y-2">
                    {ADV_LISTENING_READING_C1_DATA.part1Listening.exampleLecture.transcriptHindi}
                  </div>
                </div>
              </div>

              {/* 5 Comprehension Questions */}
              <div className="space-y-3 pt-3 border-t border-student-border">
                <h3 className="text-sm font-bold text-student-ink">
                  Listening Comprehension Questions (5 बोधगम्यता प्रश्न):
                </h3>
                <div className="space-y-3">
                  {ADV_LISTENING_READING_C1_DATA.part1Listening.exampleLecture.questions.map((q) => {
                    const isRevealed = revealedListeningQuestions[q.id];

                    return (
                      <div
                        key={q.id}
                        className="rounded-xl border border-student-border bg-student-canvas p-4 space-y-2 text-xs"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-bold text-student-ink text-sm">{q.questionEnglish}</p>
                            <p className="text-student-muted">{q.questionHindi}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleListeningQuestion(q.id)}
                            className="text-student-primary hover:underline cursor-pointer shrink-0 text-xs font-bold"
                          >
                            {isRevealed ? 'Hide Answer' : 'Reveal Model Answer'}
                          </button>
                        </div>

                        {isRevealed && (
                          <div className="rounded-lg bg-white border border-emerald-200 p-3 text-xs space-y-1">
                            <p className="font-bold text-emerald-800">
                              Answer: {q.modelAnswerEnglish}
                            </p>
                            <p className="text-student-muted text-[11px]">
                              हिंदी: {q.modelAnswerHindi}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 6. Advanced Listening Practice Topics */}
            <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
              <div className="border-b border-student-border pb-4">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                    PART 1 · SECTION 6
                  </span>
                  <h2 className="text-xl font-bold text-student-ink">
                    6. Advanced Listening Practice Topics (10 महत्वपूर्ण विषय)
                  </h2>
                </div>
                <p className="text-xs text-student-muted mt-0.5">
                  Curated academic and geopolitical topics for listening comprehension drills in the language lab.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {ADV_LISTENING_READING_C1_DATA.part1Listening.practiceTopics.map((item) => (
                  <div
                    key={item.id}
                    className="group rounded-xl border border-student-border bg-student-canvas p-3.5 space-y-1.5 flex flex-col justify-between hover:border-student-primary/40 hover:bg-white transition-all shadow-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="flex h-5 w-5 items-center justify-center rounded-md bg-student-primary/10 text-[10px] font-bold text-student-primary">
                          {item.id}
                        </span>
                        <button
                          type="button"
                          onClick={() => speakText(item.topicEnglish)}
                          className="text-student-muted group-hover:text-student-primary transition-colors cursor-pointer"
                        >
                          <Volume2 className="h-3 w-3" />
                        </button>
                      </div>
                      <h3 className="text-xs font-bold text-student-ink">{item.topicEnglish}</h3>
                    </div>
                    <p className="text-[11px] text-student-muted">{item.topicHindi}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════
            ── TAB 2: PART 2 ADVANCED READING ──
           ══════════════════════════════════════════════════════════════ */}
        {activeMajorSection === 'reading' && (
          <div className="space-y-8">
            {/* 1. What is Advanced Reading? */}
            <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
              <div className="border-b border-student-border pb-4">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                    PART 2 · SECTION 1
                  </span>
                  <h2 className="text-xl font-bold text-student-ink">
                    1. What is Advanced Reading? (उन्नत पठन कौशल क्या है?)
                  </h2>
                </div>
                <p className="text-xs text-student-muted mt-0.5">
                  Critical text interrogation: analyzing rhetoric, discerning implicit biases, and synthesizing arguments.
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
                      onClick={() =>
                        speakText(ADV_LISTENING_READING_C1_DATA.part2Reading.definitionEnglish)
                      }
                      className="text-student-muted hover:text-student-primary transition-colors cursor-pointer"
                      title="Listen"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-sm text-student-ink leading-relaxed">
                    {ADV_LISTENING_READING_C1_DATA.part2Reading.definitionEnglish}
                  </p>
                </div>

                <div className="rounded-xl border border-student-border bg-student-canvas p-5 space-y-2">
                  <span className="text-xs font-bold text-student-muted uppercase tracking-wider">
                    हिंदी में समझें
                  </span>
                  <p className="text-sm text-student-ink leading-relaxed">
                    {ADV_LISTENING_READING_C1_DATA.part2Reading.definitionHindi}
                  </p>
                </div>
              </div>
            </div>

            {/* 2 & 3. 10 Skills & 5 Important Techniques */}
            <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
              <div className="border-b border-student-border pb-4">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                    PART 2 · SECTION 2 & 3
                  </span>
                  <h2 className="text-xl font-bold text-student-ink">
                    2 & 3. Advanced Reading Skills & Techniques (कौशल एवं तकनीकें)
                  </h2>
                </div>
                <p className="text-xs text-student-muted mt-0.5">
                  Methodologies for Skimming, Scanning, Close Reading, Critical Reading, and Inferential Reading.
                </p>
              </div>

              {/* 5 Techniques Cards */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-student-ink">
                  5 Core Reading Techniques (पठन की 5 तकनीकें):
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {ADV_LISTENING_READING_C1_DATA.part2Reading.techniques.map((tech) => (
                    <div
                      key={tech.id}
                      className="rounded-xl border border-student-border bg-student-canvas p-3.5 space-y-1.5 flex flex-col justify-between hover:bg-white hover:border-student-primary/40 transition-all shadow-xs"
                    >
                      <div>
                        <span className="rounded bg-student-primary px-2 py-0.5 text-[10px] font-bold text-white block w-fit mb-1">
                          TECH 0{tech.id}
                        </span>
                        <h4 className="text-xs font-bold text-student-ink">{tech.titleEnglish}</h4>
                      </div>
                      <div className="text-[11px] space-y-1">
                        <p className="text-student-muted leading-tight">{tech.descEnglish}</p>
                        <p className="text-student-muted italic">{tech.descHindi}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 10 Reading Skills Grid */}
              <div className="space-y-3 pt-3 border-t border-student-border">
                <h3 className="text-sm font-bold text-student-ink">
                  10 Advanced Reading Skills (10 मुख्य कौशल):
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                  {ADV_LISTENING_READING_C1_DATA.part2Reading.skills.map((s) => (
                    <div
                      key={s.id}
                      className="rounded-xl border border-student-border bg-student-canvas p-3 space-y-1 hover:bg-white transition-all"
                    >
                      <span className="text-[10px] font-bold text-student-primary">0{s.id}.</span>
                      <h4 className="font-bold text-student-ink">{s.skillEnglish}</h4>
                      <p className="text-[11px] text-student-primary">{s.skillHindi}</p>
                      <p className="text-[10px] text-student-muted pt-1 border-t border-student-border">
                        {s.meaningEnglish}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 4, 5, 6. Passages 1, 2, 3 Studio */}
            <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
              <div className="border-b border-student-border pb-4 flex items-center justify-between flex-wrap gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                      PART 2 · SECTIONS 4, 5 & 6
                    </span>
                    <h2 className="text-xl font-bold text-student-ink">
                      Advanced Reading Passages & Exercises (3 गहन पाठ)
                    </h2>
                  </div>
                  <p className="text-xs text-student-muted mt-0.5">
                    Multi-tier passages covering workplace evolution, critical media evaluation, and environmental stewardship.
                  </p>
                </div>

                {/* Passage Switcher */}
                <div className="flex items-center gap-1 rounded-xl bg-student-canvas p-1 text-xs font-semibold">
                  {ADV_LISTENING_READING_C1_DATA.part2Reading.passages.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setActivePassageId(p.id)}
                      className={`rounded-lg px-3 py-1 transition-all cursor-pointer ${
                        activePassageId === p.id
                          ? 'bg-white text-student-primary shadow-xs'
                          : 'text-student-muted hover:text-student-ink'
                      }`}
                    >
                      Passage {p.id}: {p.topicEnglish.split(' ')[1] || p.topicEnglish}
                    </button>
                  ))}
                </div>
              </div>

              {/* Active Passage Header */}
              <div className="rounded-xl border border-student-primary/25 bg-student-soft/30 p-4 flex items-center justify-between flex-wrap gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-student-primary px-2 py-0.5 text-[10px] font-bold text-white">
                      PASSAGE 0{currentPassage.id}
                    </span>
                    <span className="rounded border border-student-primary/25 bg-white px-2 py-0.5 text-[10px] font-bold text-student-primary">
                      Level: {currentPassage.levelTag}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-student-ink mt-1">
                    {currentPassage.topicEnglish}{' '}
                    <span className="text-xs font-semibold text-student-primary">
                      ({currentPassage.topicHindi})
                    </span>
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => speakText(currentPassage.passageEnglish)}
                  className="flex items-center gap-1.5 rounded-lg bg-student-primary px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover transition-colors cursor-pointer"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Listen to Passage</span>
                </button>
              </div>

              {/* Passage Text Comparison */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-xl border border-student-border bg-white p-5 space-y-2">
                  <span className="text-xs font-bold text-student-primary uppercase tracking-wider block">
                    English Text
                  </span>
                  <div className="text-xs text-student-ink leading-relaxed whitespace-pre-line space-y-2">
                    {currentPassage.passageEnglish}
                  </div>
                </div>

                <div className="rounded-xl border border-student-border bg-student-canvas p-5 space-y-2">
                  <span className="text-xs font-bold text-student-muted uppercase tracking-wider block">
                    हिंदी अनुवाद
                  </span>
                  <div className="text-xs text-student-muted leading-relaxed whitespace-pre-line space-y-2">
                    {currentPassage.passageHindi}
                  </div>
                </div>
              </div>

              {/* Vocabulary Table */}
              <div className="space-y-2 pt-2">
                <h4 className="text-xs font-bold text-student-ink flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4 text-student-primary" />
                  <span>Key Vocabulary for Passage {currentPassage.id} (शब्दावली):</span>
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 text-xs">
                  {currentPassage.vocabulary.map((v) => (
                    <div key={v.id} className="rounded-lg border border-student-border bg-student-canvas p-2 flex items-center justify-between">
                      <div>
                        <p className="font-bold text-student-ink">{v.word}</p>
                        <p className="text-[11px] text-student-primary">{v.hindiMeaning}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakText(v.word)}
                        className="text-student-muted hover:text-student-primary cursor-pointer"
                      >
                        <Volume2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Comprehension Questions */}
              <div className="space-y-3 pt-3 border-t border-student-border">
                <h4 className="text-sm font-bold text-student-ink">
                  Passage {currentPassage.id} Comprehension Questions (5 प्रश्न):
                </h4>
                <div className="space-y-3">
                  {currentPassage.questions.map((q) => {
                    const key = `${currentPassage.id}_${q.id}`;
                    const isRevealed = revealedPassageQuestions[key];

                    return (
                      <div
                        key={q.id}
                        className="rounded-xl border border-student-border bg-student-canvas p-4 space-y-2 text-xs"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-bold text-student-ink text-sm">{q.questionEnglish}</p>
                            <p className="text-student-muted">{q.questionHindi}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => togglePassageQuestion(currentPassage.id, q.id)}
                            className="text-student-primary hover:underline cursor-pointer shrink-0 text-xs font-bold"
                          >
                            {isRevealed ? 'Hide Answer' : 'Reveal Model Answer'}
                          </button>
                        </div>

                        {isRevealed && (
                          <div className="rounded-lg bg-white border border-emerald-200 p-3 text-xs space-y-1">
                            <p className="font-bold text-emerald-800">
                              Answer: {q.modelAnswerEnglish}
                            </p>
                            <p className="text-student-muted text-[11px]">
                              हिंदी: {q.modelAnswerHindi}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* ── HOLLYWOOD CINEMA EVOLUTION READING WORKSHOP (DROPDOWN SECTIONS) ── */}
            <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-4">
                <div>
                  <span className="rounded-md bg-student-primary px-2.5 py-0.5 text-[11px] font-bold text-white">
                    C1 FEATURED READING
                  </span>
                  <h2 className="text-xl font-bold text-student-ink mt-1">
                    {HOLLYWOOD_READING_C1_DATA.title}
                  </h2>
                  <p className="text-xs text-student-muted">
                    Expand each dropdown section below to read the passage, study vocabulary &amp; grammar, and complete Exercises 1–3.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => speakText(HOLLYWOOD_READING_C1_DATA.paragraphs.join(' '))}
                  className="flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover transition-colors cursor-pointer"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Listen Full Passage</span>
                </button>
              </div>

              {/* Dropdown 1: Reading Passage */}
              <div className="rounded-xl border border-student-border overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleHollywoodSection('passage')}
                  className="w-full flex items-center justify-between bg-student-canvas px-4 py-3 text-left text-sm font-bold text-student-ink hover:bg-student-canvas transition-colors cursor-pointer"
                >
                  <span>Reading Passage (1920 – Present)</span>
                  <ChevronDown
                    className={`h-4 w-4 text-student-primary transition-transform duration-200 ${
                      openHollywoodSections.passage ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openHollywoodSections.passage && (
                  <div className="p-5 space-y-3 text-xs sm:text-sm text-student-ink leading-relaxed bg-white border-t border-student-border">
                    {HOLLYWOOD_READING_C1_DATA.paragraphs.map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>
                )}
              </div>

              {/* Dropdown 2: Vocabulary Guide */}
              <div className="rounded-xl border border-student-border overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleHollywoodSection('vocab')}
                  className="w-full flex items-center justify-between bg-student-canvas px-4 py-3 text-left text-sm font-bold text-student-ink hover:bg-student-canvas transition-colors cursor-pointer"
                >
                  <span>Vocabulary Guide ({HOLLYWOOD_READING_C1_DATA.vocabularyGuide.length} key terms)</span>
                  <ChevronDown
                    className={`h-4 w-4 text-student-primary transition-transform duration-200 ${
                      openHollywoodSections.vocab ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openHollywoodSections.vocab && (
                  <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 bg-white border-t border-student-border text-xs">
                    {HOLLYWOOD_READING_C1_DATA.vocabularyGuide.map((item, idx) => (
                      <div key={idx} className="rounded-lg border border-student-border bg-student-canvas p-2.5">
                        <span className="font-bold text-student-primary">{item.term}:</span>{' '}
                        <span className="text-student-muted">{item.meaning}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Dropdown 3: Exercise 1 (True / False / Not Given) */}
              <div className="rounded-xl border border-student-border overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleHollywoodSection('ex1')}
                  className="w-full flex items-center justify-between bg-student-canvas px-4 py-3 text-left text-sm font-bold text-student-ink hover:bg-student-canvas transition-colors cursor-pointer"
                >
                  <span>
                    Exercise 1: True / False or Not Given (8 Questions)
                    {tfngSubmitted &&
                      ` — Score: ${
                        HOLLYWOOD_READING_C1_DATA.exercise1TFNG.filter(
                          (q) => tfngAnswers[q.id] === q.correctAnswer
                        ).length
                      }/8`}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-student-primary transition-transform duration-200 ${
                      openHollywoodSections.ex1 ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openHollywoodSections.ex1 && (
                  <div className="p-5 space-y-3 bg-white border-t border-student-border">
                    {HOLLYWOOD_READING_C1_DATA.exercise1TFNG.map((q) => {
                      const sel = tfngAnswers[q.id];
                      const isCorrect = sel === q.correctAnswer;
                      return (
                        <div
                          key={q.id}
                          className={`rounded-xl border p-3.5 space-y-2 text-xs ${
                            tfngSubmitted
                              ? isCorrect
                                ? 'border-emerald-200 bg-emerald-50/30'
                                : 'border-red-200 bg-red-50/30'
                              : 'border-student-border bg-student-canvas'
                          }`}
                        >
                          <p className="font-bold text-student-ink">
                            {q.id}. {q.statement}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {(['True', 'False', 'Not Given'] as const).map((opt) => (
                              <button
                                key={opt}
                                type="button"
                                disabled={tfngSubmitted}
                                onClick={() => setTfngAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                                className={`rounded-lg border px-3 py-1 text-xs font-semibold transition-all cursor-pointer ${
                                  tfngSubmitted
                                    ? opt === q.correctAnswer
                                      ? 'border-emerald-500 bg-emerald-500 text-white'
                                      : sel === opt
                                        ? 'border-red-400 bg-red-500 text-white'
                                        : 'border-student-border bg-white text-student-muted opacity-60'
                                    : sel === opt
                                      ? 'border-student-primary bg-student-primary text-white'
                                      : 'border-student-border bg-white text-student-muted hover:border-student-primary'
                                }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                          {tfngSubmitted && (
                            <p className="text-[11px] text-student-muted italic">
                              Answer: <strong>{q.correctAnswer}</strong> — {q.explanation}
                            </p>
                          )}
                        </div>
                      );
                    })}
                    <div className="flex justify-end pt-2">
                      {tfngSubmitted ? (
                        <button
                          type="button"
                          onClick={() => {
                            setTfngAnswers({});
                            setTfngSubmitted(false);
                          }}
                          className="rounded-xl border border-student-border bg-white px-4 py-1.5 text-xs font-bold text-student-muted hover:bg-student-canvas cursor-pointer"
                        >
                          Reset Exercise 1
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={Object.keys(tfngAnswers).length === 0}
                          onClick={() => setTfngSubmitted(true)}
                          className="rounded-xl bg-student-primary px-5 py-2 text-xs font-bold text-white hover:bg-student-primary-hover disabled:opacity-40 cursor-pointer"
                        >
                          Submit Exercise 1 ({Object.keys(tfngAnswers).length}/8)
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Dropdown 4: Exercise 2 (Multiple Choice Comprehension) */}
              <div className="rounded-xl border border-student-border overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleHollywoodSection('ex2')}
                  className="w-full flex items-center justify-between bg-student-canvas px-4 py-3 text-left text-sm font-bold text-student-ink hover:bg-student-canvas transition-colors cursor-pointer"
                >
                  <span>
                    Exercise 2: Multiple Choice Comprehension (6 Questions)
                    {hollywoodMcqSubmitted &&
                      ` — Score: ${
                        HOLLYWOOD_READING_C1_DATA.exercise2MCQs.filter(
                          (q) => hollywoodMcqAnswers[q.id] === q.correctKey
                        ).length
                      }/6`}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-student-primary transition-transform duration-200 ${
                      openHollywoodSections.ex2 ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openHollywoodSections.ex2 && (
                  <div className="p-5 space-y-3 bg-white border-t border-student-border">
                    {HOLLYWOOD_READING_C1_DATA.exercise2MCQs.map((q) => {
                      const sel = hollywoodMcqAnswers[q.id];
                      const isCorrect = sel === q.correctKey;
                      return (
                        <div
                          key={q.id}
                          className={`rounded-xl border p-4 space-y-2 text-xs ${
                            hollywoodMcqSubmitted
                              ? isCorrect
                                ? 'border-emerald-200 bg-emerald-50/30'
                                : 'border-red-200 bg-red-50/30'
                              : 'border-student-border bg-student-canvas'
                          }`}
                        >
                          <p className="font-bold text-student-ink">
                            {q.id}. {q.question}
                          </p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {q.options.map((opt) => (
                              <button
                                key={opt.key}
                                type="button"
                                disabled={hollywoodMcqSubmitted}
                                onClick={() =>
                                  setHollywoodMcqAnswers((prev) => ({ ...prev, [q.id]: opt.key }))
                                }
                                className={`rounded-lg border px-3 py-2 text-left text-xs transition-all cursor-pointer ${
                                  hollywoodMcqSubmitted
                                    ? opt.key === q.correctKey
                                      ? 'border-emerald-500 bg-emerald-500 text-white font-bold'
                                      : sel === opt.key
                                        ? 'border-red-400 bg-red-500 text-white'
                                        : 'border-student-border bg-white text-student-muted opacity-60'
                                    : sel === opt.key
                                      ? 'border-student-primary bg-student-primary text-white font-bold'
                                      : 'border-student-border bg-white text-student-muted hover:border-student-primary'
                                }`}
                              >
                                <span className="font-bold mr-1.5">{opt.key})</span>
                                {opt.text}
                              </button>
                            ))}
                          </div>
                          {hollywoodMcqSubmitted && (
                            <p className="text-[11px] text-student-muted italic">
                              Correct: <strong>{q.correctKey}</strong> — {q.explanation}
                            </p>
                          )}
                        </div>
                      );
                    })}
                    <div className="flex justify-end pt-2">
                      {hollywoodMcqSubmitted ? (
                        <button
                          type="button"
                          onClick={() => {
                            setHollywoodMcqAnswers({});
                            setHollywoodMcqSubmitted(false);
                          }}
                          className="rounded-xl border border-student-border bg-white px-4 py-1.5 text-xs font-bold text-student-muted hover:bg-student-canvas cursor-pointer"
                        >
                          Reset Exercise 2
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={Object.keys(hollywoodMcqAnswers).length === 0}
                          onClick={() => setHollywoodMcqSubmitted(true)}
                          className="rounded-xl bg-student-primary px-5 py-2 text-xs font-bold text-white hover:bg-student-primary-hover disabled:opacity-40 cursor-pointer"
                        >
                          Submit Exercise 2 ({Object.keys(hollywoodMcqAnswers).length}/6)
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Dropdown 5: Exercise 3 (Vocabulary Matching) */}
              <div className="rounded-xl border border-student-border overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleHollywoodSection('ex3')}
                  className="w-full flex items-center justify-between bg-student-canvas px-4 py-3 text-left text-sm font-bold text-student-ink hover:bg-student-canvas transition-colors cursor-pointer"
                >
                  <span>
                    Exercise 3: Vocabulary Matching (5 Items)
                    {matchSubmitted &&
                      ` — Score: ${
                        HOLLYWOOD_READING_C1_DATA.exercise3MatchingItems.filter(
                          (m) => matchAnswers[m.id] === m.correctKey
                        ).length
                      }/5`}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-student-primary transition-transform duration-200 ${
                      openHollywoodSections.ex3 ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openHollywoodSections.ex3 && (
                  <div className="p-5 space-y-4 bg-white border-t border-student-border text-xs">
                    <div className="rounded-lg border border-student-border bg-student-canvas p-3 space-y-1">
                      {HOLLYWOOD_READING_C1_DATA.exercise3MatchingOptions.map((opt) => (
                        <p key={opt.key} className="text-student-muted">
                          <strong className="text-student-primary">{opt.key}.</strong> {opt.text}
                        </p>
                      ))}
                    </div>
                    <div className="space-y-2.5">
                      {HOLLYWOOD_READING_C1_DATA.exercise3MatchingItems.map((item) => {
                        const sel = matchAnswers[item.id] || '';
                        const isCorrect = sel === item.correctKey;
                        return (
                          <div
                            key={item.id}
                            className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 ${
                              matchSubmitted
                                ? isCorrect
                                  ? 'border-emerald-200 bg-emerald-50/30'
                                  : 'border-red-200 bg-red-50/30'
                                : 'border-student-border bg-student-canvas'
                            }`}
                          >
                            <span className="font-bold text-student-ink">
                              {item.id}. {item.word}
                            </span>
                            <div className="flex items-center gap-2">
                              <select
                                aria-label={`Match for ${item.word}`}
                                value={sel}
                                disabled={matchSubmitted}
                                onChange={(e) =>
                                  setMatchAnswers((prev) => ({
                                    ...prev,
                                    [item.id]: e.target.value as 'A' | 'B' | 'C' | 'D' | 'E',
                                  }))
                                }
                                className="rounded-lg border border-student-border bg-white px-3 py-1.5 text-xs font-semibold text-student-ink"
                              >
                                <option value="">Select match...</option>
                                {HOLLYWOOD_READING_C1_DATA.exercise3MatchingOptions.map((opt) => (
                                  <option key={opt.key} value={opt.key}>
                                    {opt.key}
                                  </option>
                                ))}
                              </select>
                              {matchSubmitted && (
                                <span
                                  className={`font-bold ${
                                    isCorrect ? 'text-emerald-700' : 'text-red-700'
                                  }`}
                                >
                                  {isCorrect ? '✓' : `Ans: ${item.correctKey}`}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex justify-end">
                      {matchSubmitted ? (
                        <button
                          type="button"
                          onClick={() => {
                            setMatchAnswers({});
                            setMatchSubmitted(false);
                          }}
                          className="rounded-xl border border-student-border bg-white px-4 py-1.5 text-xs font-bold text-student-muted hover:bg-student-canvas cursor-pointer"
                        >
                          Reset Exercise 3
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={Object.keys(matchAnswers).length === 0}
                          onClick={() => setMatchSubmitted(true)}
                          className="rounded-xl bg-student-primary px-5 py-2 text-xs font-bold text-white hover:bg-student-primary-hover disabled:opacity-40 cursor-pointer"
                        >
                          Submit Exercise 3 ({Object.keys(matchAnswers).length}/5)
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Dropdown 6: Grammar Points */}
              <div className="rounded-xl border border-student-border overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleHollywoodSection('grammar')}
                  className="w-full flex items-center justify-between bg-student-canvas px-4 py-3 text-left text-sm font-bold text-student-ink hover:bg-student-canvas transition-colors cursor-pointer"
                >
                  <span>Grammar Points (Infinitives, Compound Nouns/Adjectives, Connectors)</span>
                  <ChevronDown
                    className={`h-4 w-4 text-student-primary transition-transform duration-200 ${
                      openHollywoodSections.grammar ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openHollywoodSections.grammar && (
                  <div className="p-5 space-y-4 bg-white border-t border-student-border text-xs">
                    {HOLLYWOOD_READING_C1_DATA.grammarPoints.map((gp, idx) => (
                      <div key={idx} className="space-y-1.5">
                        <h4 className="font-bold text-student-primary text-sm">{gp.title}</h4>
                        <ul className="list-disc pl-5 space-y-1 text-student-muted">
                          {gp.bullets.map((b, bIdx) => (
                            <li key={bIdx}>{b}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Dropdown 7: Answer Key & Explanations */}
              <div className="rounded-xl border border-student-border overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleHollywoodSection('answerKey')}
                  className="w-full flex items-center justify-between bg-student-canvas px-4 py-3 text-left text-sm font-bold text-student-ink hover:bg-student-canvas transition-colors cursor-pointer"
                >
                  <span>Answer Key &amp; Explanations</span>
                  <ChevronDown
                    className={`h-4 w-4 text-student-primary transition-transform duration-200 ${
                      openHollywoodSections.answerKey ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openHollywoodSections.answerKey && (
                  <div className="p-5 space-y-4 bg-white border-t border-student-border text-xs">
                    <div>
                      <h4 className="font-bold text-student-primary mb-1.5">Exercise 1</h4>
                      <ul className="space-y-1 text-student-muted">
                        {HOLLYWOOD_READING_C1_DATA.exercise1TFNG.map((q) => (
                          <li key={q.id}>
                            <strong>{q.id}. {q.correctAnswer.toUpperCase()}</strong> — {q.explanation}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-bold text-student-primary mb-1.5">Exercise 2</h4>
                      <ul className="space-y-1 text-student-muted">
                        {HOLLYWOOD_READING_C1_DATA.exercise2MCQs.map((q) => (
                          <li key={q.id}>
                            <strong>{q.id}. {q.correctKey}</strong> — {q.explanation}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-bold text-student-primary mb-1.5">Exercise 3 (Vocabulary)</h4>
                      <p className="font-mono font-bold text-student-ink">
                        1 → B | 2 → E | 3 → C | 4 → A | 5 → D
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* ── LIMITS TO GROWTH C1 READING WORKSHOP (DROPDOWN SECTIONS) ── */}
            <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-4">
                <div>
                  <span className="rounded-md bg-student-primary px-2.5 py-0.5 text-[11px] font-bold text-white">
                    C1 FEATURED READING 2
                  </span>
                  <h2 className="text-xl font-bold text-student-ink mt-1">
                    {LIMITS_TO_GROWTH_C1_DATA.title}
                  </h2>
                  <p className="text-xs text-student-muted">
                    Expand each dropdown section to read the passage, test True / False / Not Given comprehension, and study C1 semi-formal grammar.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => speakText(LIMITS_TO_GROWTH_C1_DATA.paragraphs.join(' '))}
                  className="flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover transition-colors cursor-pointer"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Listen Full Passage</span>
                </button>
              </div>

              {/* Dropdown 1: Reading Passage */}
              <div className="rounded-xl border border-student-border overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleLimitsSection('passage')}
                  className="w-full flex items-center justify-between bg-student-canvas px-4 py-3 text-left text-sm font-bold text-student-ink hover:bg-student-canvas transition-colors cursor-pointer"
                >
                  <span>Reading Passage: The Limits to Growth (1972 – Present)</span>
                  <ChevronDown
                    className={`h-4 w-4 text-student-primary transition-transform duration-200 ${
                      openLimitsSections.passage ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openLimitsSections.passage && (
                  <div className="p-5 space-y-3 text-xs sm:text-sm text-student-ink leading-relaxed bg-white border-t border-student-border">
                    {LIMITS_TO_GROWTH_C1_DATA.paragraphs.map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>
                )}
              </div>

              {/* Dropdown 2: Reading Comprehension (True / False / Not Given) */}
              <div className="rounded-xl border border-student-border overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleLimitsSection('tfng')}
                  className="w-full flex items-center justify-between bg-student-canvas px-4 py-3 text-left text-sm font-bold text-student-ink hover:bg-student-canvas transition-colors cursor-pointer"
                >
                  <span>
                    Reading Comprehension: True / False / Not Given (8 Questions)
                    {limitsTfngSubmitted &&
                      ` — Score: ${
                        LIMITS_TO_GROWTH_C1_DATA.tfngQuestions.filter(
                          (q) => limitsTfngAnswers[q.id] === q.correctAnswer
                        ).length
                      }/8`}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-student-primary transition-transform duration-200 ${
                      openLimitsSections.tfng ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openLimitsSections.tfng && (
                  <div className="p-5 space-y-3 bg-white border-t border-student-border">
                    {LIMITS_TO_GROWTH_C1_DATA.tfngQuestions.map((q) => {
                      const sel = limitsTfngAnswers[q.id];
                      const isCorrect = sel === q.correctAnswer;
                      return (
                        <div
                          key={q.id}
                          className={`rounded-xl border p-3.5 space-y-2 text-xs ${
                            limitsTfngSubmitted
                              ? isCorrect
                                ? 'border-emerald-200 bg-emerald-50/30'
                                : 'border-red-200 bg-red-50/30'
                              : 'border-student-border bg-student-canvas'
                          }`}
                        >
                          <p className="font-bold text-student-ink">
                            {q.id}. {q.statement}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {(['True', 'False', 'Not Given'] as const).map((opt) => (
                              <button
                                key={opt}
                                type="button"
                                disabled={limitsTfngSubmitted}
                                onClick={() =>
                                  setLimitsTfngAnswers((prev) => ({ ...prev, [q.id]: opt }))
                                }
                                className={`rounded-lg border px-3 py-1 text-xs font-semibold transition-all cursor-pointer ${
                                  limitsTfngSubmitted
                                    ? opt === q.correctAnswer
                                      ? 'border-emerald-500 bg-emerald-500 text-white'
                                      : sel === opt
                                        ? 'border-red-400 bg-red-500 text-white'
                                        : 'border-student-border bg-white text-student-muted opacity-60'
                                    : sel === opt
                                      ? 'border-student-primary bg-student-primary text-white'
                                      : 'border-student-border bg-white text-student-muted hover:border-student-primary'
                                }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                          {limitsTfngSubmitted && (
                            <p className="text-[11px] text-student-muted italic">
                              Answer: <strong>{q.correctAnswer}</strong> — {q.explanation}
                            </p>
                          )}
                        </div>
                      );
                    })}
                    <div className="flex justify-end pt-2">
                      {limitsTfngSubmitted ? (
                        <button
                          type="button"
                          onClick={() => {
                            setLimitsTfngAnswers({});
                            setLimitsTfngSubmitted(false);
                          }}
                          className="rounded-xl border border-student-border bg-white px-4 py-1.5 text-xs font-bold text-student-muted hover:bg-student-canvas cursor-pointer"
                        >
                          Reset Quiz
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={Object.keys(limitsTfngAnswers).length === 0}
                          onClick={() => setLimitsTfngSubmitted(true)}
                          className="rounded-xl bg-student-primary px-5 py-2 text-xs font-bold text-white hover:bg-student-primary-hover disabled:opacity-40 cursor-pointer"
                        >
                          Submit Quiz ({Object.keys(limitsTfngAnswers).length}/8)
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Dropdown 3: Grammar (Noun Formation, Compound Nouns, Participle Clauses) */}
              <div className="rounded-xl border border-student-border overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleLimitsSection('grammar')}
                  className="w-full flex items-center justify-between bg-student-canvas px-4 py-3 text-left text-sm font-bold text-student-ink hover:bg-student-canvas transition-colors cursor-pointer"
                >
                  <span>Grammar: Noun Formation, Compound Nouns &amp; Participle Clauses</span>
                  <ChevronDown
                    className={`h-4 w-4 text-student-primary transition-transform duration-200 ${
                      openLimitsSections.grammar ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openLimitsSections.grammar && (
                  <div className="p-5 space-y-4 bg-white border-t border-student-border text-xs">
                    {LIMITS_TO_GROWTH_C1_DATA.grammarSections.map((gp, idx) => (
                      <div key={idx} className="space-y-1.5">
                        <h4 className="font-bold text-student-primary text-sm">{gp.title}</h4>
                        <ul className="list-disc pl-5 space-y-1 text-student-muted">
                          {gp.bullets.map((b, bIdx) => (
                            <li key={bIdx}>{b}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* ── GLOBAL INTERNET COLLAPSE C1 READING WORKSHOP (DROPDOWN SECTIONS, NO ANSWERS SHOWN) ── */}
            <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-4">
                <div>
                  <span className="rounded-md bg-student-primary px-2.5 py-0.5 text-[11px] font-bold text-white">
                    C1 FEATURED READING 3
                  </span>
                  <h2 className="text-xl font-bold text-student-ink mt-1">
                    {GLOBAL_INTERNET_COLLAPSE_C1_DATA.title}
                  </h2>
                  <p className="text-xs text-student-muted">
                    Expand each dropdown section to read the passage, review vocabulary, and complete the 10-question comprehension quiz.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => speakText(GLOBAL_INTERNET_COLLAPSE_C1_DATA.paragraphs.join(' '))}
                  className="flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover transition-colors cursor-pointer"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Listen Full Passage</span>
                </button>
              </div>

              {/* Dropdown 1: Reading Passage */}
              <div className="rounded-xl border border-student-border overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleInternetSection('passage')}
                  className="w-full flex items-center justify-between bg-student-canvas px-4 py-3 text-left text-sm font-bold text-student-ink hover:bg-student-canvas transition-colors cursor-pointer"
                >
                  <span>Reading Passage: Global Internet Collapse</span>
                  <ChevronDown
                    className={`h-4 w-4 text-student-primary transition-transform duration-200 ${
                      openInternetSections.passage ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openInternetSections.passage && (
                  <div className="p-5 space-y-3 text-xs sm:text-sm text-student-ink leading-relaxed bg-white border-t border-student-border">
                    {GLOBAL_INTERNET_COLLAPSE_C1_DATA.paragraphs.map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>
                )}
              </div>

              {/* Dropdown 2: Vocabulary Guide */}
              <div className="rounded-xl border border-student-border overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleInternetSection('vocab')}
                  className="w-full flex items-center justify-between bg-student-canvas px-4 py-3 text-left text-sm font-bold text-student-ink hover:bg-student-canvas transition-colors cursor-pointer"
                >
                  <span>Words &amp; Meanings ({GLOBAL_INTERNET_COLLAPSE_C1_DATA.vocabularyGuide.length} terms)</span>
                  <ChevronDown
                    className={`h-4 w-4 text-student-primary transition-transform duration-200 ${
                      openInternetSections.vocab ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openInternetSections.vocab && (
                  <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 bg-white border-t border-student-border text-xs">
                    {GLOBAL_INTERNET_COLLAPSE_C1_DATA.vocabularyGuide.map((item, idx) => (
                      <div key={idx} className="rounded-lg border border-student-border bg-student-canvas p-2.5">
                        <span className="font-bold text-student-primary">{item.term}:</span>{' '}
                        <span className="text-student-muted">{item.meaning}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Dropdown 3: Multiple Choice Comprehension (10 Questions, no answers shown) */}
              <div className="rounded-xl border border-student-border overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleInternetSection('mcq')}
                  className="w-full flex items-center justify-between bg-student-canvas px-4 py-3 text-left text-sm font-bold text-student-ink hover:bg-student-canvas transition-colors cursor-pointer"
                >
                  <span>
                    Multiple Choice Comprehension (10 Questions)
                    {internetMcqSubmitted &&
                      ` — Score: ${
                        GLOBAL_INTERNET_COLLAPSE_C1_DATA.mcqs.filter(
                          (q) => internetMcqAnswers[q.id] === q.correctKey
                        ).length
                      }/10`}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-student-primary transition-transform duration-200 ${
                      openInternetSections.mcq ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openInternetSections.mcq && (
                  <div className="p-5 space-y-3 bg-white border-t border-student-border">
                    {GLOBAL_INTERNET_COLLAPSE_C1_DATA.mcqs.map((q) => {
                      const sel = internetMcqAnswers[q.id];
                      return (
                        <div
                          key={q.id}
                          className="rounded-xl border border-student-border bg-student-canvas p-4 space-y-2 text-xs"
                        >
                          <p className="font-bold text-student-ink">
                            {q.id}. {q.question}
                          </p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {q.options.map((opt) => (
                              <button
                                key={opt.key}
                                type="button"
                                disabled={internetMcqSubmitted}
                                onClick={() =>
                                  setInternetMcqAnswers((prev) => ({ ...prev, [q.id]: opt.key }))
                                }
                                className={`rounded-lg border px-3 py-2 text-left text-xs transition-all cursor-pointer ${
                                  sel === opt.key
                                    ? 'border-student-primary bg-student-primary text-white font-bold'
                                    : 'border-student-border bg-white text-student-muted hover:border-student-primary disabled:opacity-70'
                                }`}
                              >
                                <span className="font-bold mr-1.5">{opt.key}.</span>
                                {opt.text}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                    <div className="flex items-center justify-between pt-2">
                      {internetMcqSubmitted ? (
                        <>
                          <span className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-800">
                            Submitted · Score:{' '}
                            {
                              GLOBAL_INTERNET_COLLAPSE_C1_DATA.mcqs.filter(
                                (q) => internetMcqAnswers[q.id] === q.correctKey
                              ).length
                            }{' '}
                            / 10
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setInternetMcqAnswers({});
                              setInternetMcqSubmitted(false);
                            }}
                            className="rounded-xl border border-student-border bg-white px-4 py-1.5 text-xs font-bold text-student-muted hover:bg-student-canvas cursor-pointer"
                          >
                            Reset Quiz
                          </button>
                        </>
                      ) : (
                        <>
                          <span className="text-xs text-student-muted">
                            {Object.keys(internetMcqAnswers).length} of 10 answered
                          </span>
                          <button
                            type="button"
                            disabled={Object.keys(internetMcqAnswers).length === 0}
                            onClick={() => setInternetMcqSubmitted(true)}
                            className="rounded-xl bg-student-primary px-5 py-2 text-xs font-bold text-white hover:bg-student-primary-hover disabled:opacity-40 cursor-pointer"
                          >
                            Submit Quiz ({Object.keys(internetMcqAnswers).length}/10)
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <LessonSaveExitFooter
          lessonTitle="Advanced Listening and Reading"
          onSaveAndExit={() => {
            stopAudio();
            (onSaveAndExit || onBackToDashboard)();
          }}
        />
      </div>
    </div>
  );
}


type AdvListeningReadingC1LessonViewBlocks = AdvListeningReadingC1DataContent & HollywoodReadingC1DataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function AdvListeningReadingC1LessonView(props: AdvListeningReadingC1LessonViewProps) {
  return (
    <LessonContentGate<AdvListeningReadingC1LessonViewBlocks> lessonKey="c1_u03_adv_listening_reading">
      {(content) => <AdvListeningReadingC1LessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
