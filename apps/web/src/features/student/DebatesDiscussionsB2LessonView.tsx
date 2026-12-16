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
} from 'lucide-react';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/b2_u07_debates).
// Original import, kept for reference:
// import {
//   DEBATES_DISCUSSIONS_B2_DATA,
//   type DebateVsDiscussionComparison,
//   type EssentialSkillItem,
//   type DebateSentenceItem,
//   type DiscussionSentenceItem,
//   type DebateStageItem,
//   type SampleDebateTurn,
//   type GDRoleItem,
//   type SampleGDTurn,
//   type TopicItem,
//   type AgreeDisagreeStatement,
//   type EvaluationCriterion,
//   type PracticeTaskItem,
// } from './debatesDiscussionsB2Data';
import { studentTelemetry } from '../../lib/student-telemetry';
import {
  recordExerciseAttempt,
  getActiveLessonDurationSeconds,
  formatDurationCompact,
} from './resultTracker';
import { LessonContentGate } from './content/LessonContentGate';
import type { DebateVsDiscussionComparison, EssentialSkillItem, DebateSentenceItem, DiscussionSentenceItem, DebateStageItem, SampleDebateTurn, GDRoleItem, SampleGDTurn, TopicItem, AgreeDisagreeStatement, EvaluationCriterion, PracticeTaskItem, DebatesDiscussionsB2DataContent } from './content/types/debatesDiscussionsB2Data';

interface DebatesDiscussionsB2LessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
}

function DebatesDiscussionsB2LessonViewContent({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
  content,
}: DebatesDiscussionsB2LessonViewProps & { content: DebatesDiscussionsB2LessonViewBlocks }) {
  const { DEBATES_DISCUSSIONS_B2_DATA } = content;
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

  // ── Section Sub-tabs & Filter States ──
  const [activeTopicsLevel, setActiveTopicsLevel] = useState<'all' | 'Easy' | 'Medium' | 'Hard'>('all');
  const [topicsSearchQuery, setTopicsSearchQuery] = useState<string>('');
  const [activeActivityTab, setActiveActivityTab] = useState<'act1' | 'act2' | 'act3' | 'act4'>('act1');

  // ── Activity 1 & 2 Countdown Timers ──
  const [timerSeconds, setTimerSeconds] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [timerMax, setTimerMax] = useState<number>(60);
  const timerIntervalRef = useRef<any>(null);

  // ── Activity 3: Agree or Disagree Vote State ──
  const [activity3Votes, setActivity3Votes] = useState<Record<number, 'agree' | 'disagree'>>({});
  const [activity3Revealed, setActivity3Revealed] = useState<Record<number, boolean>>({});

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

  // ── Activity 4: Problem-Solving Notepad ──
  const [activity4Answers, setActivity4Answers] = useState<Record<number, string>>({});

  // ── Section 12: Teacher Evaluation Rubric Marks State (10 parameters, 0-10 each) ──
  const [rubricScores, setRubricScores] = useState<Record<number, number>>({
    1: 8,
    2: 8,
    3: 8,
    4: 8,
    5: 8,
    6: 8,
    7: 8,
    8: 8,
    9: 8,
    10: 8,
  });

  // ── Section 13: Practice Checklist & Tasks State ──
  const [completedTasks, setCompletedTasks] = useState<Record<number, boolean>>({});
  const [taskResponses, setTaskResponses] = useState<Record<number, string>>({});
  const [activeTaskTab, setActiveTaskTab] = useState<number>(1);
  const [checklistSubmitted, setChecklistSubmitted] = useState<boolean>(false);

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
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, []);

  // ── Timer Effect ──
  useEffect(() => {
    if (isTimerRunning && timerSeconds > 0) {
      timerIntervalRef.current = setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(timerIntervalRef.current);
            setIsTimerRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [isTimerRunning, timerSeconds]);

  const startTimer = (seconds: number) => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    setTimerMax(seconds);
    setTimerSeconds(seconds);
    setIsTimerRunning(true);
  };

  const stopTimer = () => {
    setIsTimerRunning(false);
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
  };

  const resetTimer = () => {
    stopTimer();
    setTimerSeconds(timerMax);
  };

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

  // ── Filtered Topics ──
  const filteredTopics = useMemo(() => {
    const { easy, medium, hard } = DEBATES_DISCUSSIONS_B2_DATA.topics;
    let list: TopicItem[] = [];
    if (activeTopicsLevel === 'all') list = [...easy, ...medium, ...hard];
    else if (activeTopicsLevel === 'Easy') list = easy;
    else if (activeTopicsLevel === 'Medium') list = medium;
    else if (activeTopicsLevel === 'Hard') list = hard;

    if (!topicsSearchQuery.trim()) return list;
    const q = topicsSearchQuery.toLowerCase();
    return list.filter(
      (t) =>
        t.titleEnglish.toLowerCase().includes(q) ||
        t.titleHindi.toLowerCase().includes(q)
    );
  }, [activeTopicsLevel, topicsSearchQuery]);

  // ── Rubric Calculations ──
  const totalRubricScore = useMemo(() => {
    return Object.values(rubricScores).reduce((acc, curr) => acc + curr, 0);
  }, [rubricScores]);

  const handleRubricScoreChange = (id: number, score: number) => {
    setRubricScores((prev) => ({ ...prev, [id]: Math.min(10, Math.max(0, score)) }));
  };

  // ── Practice Tasks Handlers ──
  const toggleTaskCompleted = (id: number) => {
    setCompletedTasks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedTaskCount = Object.values(completedTasks).filter(Boolean).length;

  const handleSubmitChecklist = () => {
    setChecklistSubmitted(true);
    const total = DEBATES_DISCUSSIONS_B2_DATA.practiceChecklist.tasks.length;
    const pct = Math.round((completedTaskCount / total) * 100);

    recordExerciseAttempt({
      spaceId: '05_level_b2_upper_intermediate',
      spaceName: 'Level B2 Upper Intermediate',
      unitName: 'Debates And Discussions',
      topicName: 'Formal Debate & GD Practice Tasks',
      category: 'Debates & Discussions Speaking Lab',
      score: completedTaskCount,
      total,
      percentage: pct,
      difficulty: 'B2 Upper-Intermediate',
      cefrLevel: 'B2',
      timeSpentSeconds: 120,
      weakAreas: DEBATES_DISCUSSIONS_B2_DATA.practiceChecklist.tasks
        .filter((t) => !completedTasks[t.id])
        .map((t) => t.titleEnglish),
      recommendations: pct >= 80 ? 'Mastery of formal debate structure and discussion protocols.' : 'Practice structured arguments using the 5 debate stages.',
      teacherNotes: `Practice tasks completed: ${completedTaskCount}/${total} tasks verified (${pct}%).`,
    });

    try {
      studentTelemetry.log({
        kind: 'TEST_FINISH',
        title: 'Debates & Discussions: Practice Tasks',
        category: 'Debates and Discussions Speaking Lab',
        score: completedTaskCount,
        total: DEBATES_DISCUSSIONS_B2_DATA.practiceChecklist.tasks.length,
        percentage: Math.round(
          (completedTaskCount / DEBATES_DISCUSSIONS_B2_DATA.practiceChecklist.tasks.length) * 100
        ),
      });
    } catch {
      // safe fallback
    }
  };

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
              {DEBATES_DISCUSSIONS_B2_DATA.level}
            </span>
            <span className="text-sm font-bold text-student-ink">
              {DEBATES_DISCUSSIONS_B2_DATA.title}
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
                  UNIT 07
                </span>
                <span className="text-xs font-bold text-student-primary uppercase tracking-wider">
                  CEFR B2 Rhetoric & Public Discourse
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-student-ink tracking-tight">
                {DEBATES_DISCUSSIONS_B2_DATA.title}
                <span className="ml-3 text-lg sm:text-xl font-bold text-student-primary">
                  ({DEBATES_DISCUSSIONS_B2_DATA.hindiTitle})
                </span>
              </h1>
              <p className="text-sm text-student-muted leading-relaxed">
                {DEBATES_DISCUSSIONS_B2_DATA.subheading}
              </p>
            </div>

            <div className="flex flex-row md:flex-col gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  speakText(
                    'A debate is a formal discussion in which two sides express opposite opinions with facts. A discussion is a collaborative conversation to understand different viewpoints and find solutions.'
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
                  {DEBATES_DISCUSSIONS_B2_DATA.video.title}
                </h2>
                <p className="text-xs text-student-muted">
                  {DEBATES_DISCUSSIONS_B2_DATA.video.hindiTitle} · {DEBATES_DISCUSSIONS_B2_DATA.video.durationText}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-student-soft border border-student-primary/25 px-3 py-1 text-[11px] font-bold text-student-primary">
              {DEBATES_DISCUSSIONS_B2_DATA.video.tag}
            </span>
          </div>

          {/* Video Player Container */}
          <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-900 shadow-inner">
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              src={DEBATES_DISCUSSIONS_B2_DATA.video.primarySrc}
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
                if (videoRef.current && videoRef.current.src !== DEBATES_DISCUSSIONS_B2_DATA.video.fallbackSrc) {
                  videoRef.current.src = DEBATES_DISCUSSIONS_B2_DATA.video.fallbackSrc;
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
                <span>{DEBATES_DISCUSSIONS_B2_DATA.video.title}</span>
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
            {DEBATES_DISCUSSIONS_B2_DATA.video.description}
          </p>
        </div>

        {/* ── SECTION 1 & 2: WHAT IS A DEBATE & WHAT IS A DISCUSSION? ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* SECTION 1: WHAT IS A DEBATE? */}
          <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-student-border pb-3">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-student-primary/10 px-2 py-0.5 text-[11px] font-bold text-student-primary">
                    SECTION 1
                  </span>
                  <h2 className="text-lg font-bold text-student-ink">
                    1. What is a Debate? (वाद-विवाद क्या है?)
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => speakText(DEBATES_DISCUSSIONS_B2_DATA.debateDefinition.english)}
                  className="text-student-muted hover:text-student-primary transition-colors cursor-pointer"
                  title="Listen"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-2 text-xs leading-relaxed">
                <p className="text-student-ink font-medium">
                  {DEBATES_DISCUSSIONS_B2_DATA.debateDefinition.english}
                </p>
                <p className="text-student-primary font-medium pt-1 border-t border-student-border">
                  {DEBATES_DISCUSSIONS_B2_DATA.debateDefinition.hindi}
                </p>
              </div>
            </div>

            {/* Example Card */}
            <div className="rounded-xl border border-student-primary/25 bg-student-soft/40 p-4 space-y-2 text-xs">
              <span className="font-bold text-student-primary flex items-center gap-1.5">
                <Scale className="h-4 w-4 text-student-primary" />
                <span>Example Debate Topic:</span>
              </span>
              <p className="font-bold text-student-ink">
                {DEBATES_DISCUSSIONS_B2_DATA.debateDefinition.exampleTopic.topicEnglish}
              </p>
              <p className="text-student-muted text-[11px]">
                {DEBATES_DISCUSSIONS_B2_DATA.debateDefinition.exampleTopic.topicHindi}
              </p>

              <div className="pt-2 space-y-1.5">
                <div className="flex items-start gap-2 bg-white rounded-lg p-2 border border-emerald-200">
                  <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800 shrink-0">
                    For (समर्थन में)
                  </span>
                  <div className="text-[11px]">
                    <p className="font-semibold text-emerald-950">
                      {DEBATES_DISCUSSIONS_B2_DATA.debateDefinition.exampleTopic.forEnglish}
                    </p>
                    <p className="text-student-muted">
                      {DEBATES_DISCUSSIONS_B2_DATA.debateDefinition.exampleTopic.forHindi}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2 bg-white rounded-lg p-2 border border-rose-200">
                  <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-800 shrink-0">
                    Against (विरोध में)
                  </span>
                  <div className="text-[11px]">
                    <p className="font-semibold text-rose-950">
                      {DEBATES_DISCUSSIONS_B2_DATA.debateDefinition.exampleTopic.againstEnglish}
                    </p>
                    <p className="text-student-muted">
                      {DEBATES_DISCUSSIONS_B2_DATA.debateDefinition.exampleTopic.againstHindi}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 2: WHAT IS A DISCUSSION? */}
          <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-student-border pb-3">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-student-primary/10 px-2 py-0.5 text-[11px] font-bold text-student-primary">
                    SECTION 2
                  </span>
                  <h2 className="text-lg font-bold text-student-ink">
                    2. What is a Discussion? (चर्चा क्या है?)
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => speakText(DEBATES_DISCUSSIONS_B2_DATA.discussionDefinition.english)}
                  className="text-student-muted hover:text-student-primary transition-colors cursor-pointer"
                  title="Listen"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-2 text-xs leading-relaxed">
                <p className="text-student-ink font-medium">
                  {DEBATES_DISCUSSIONS_B2_DATA.discussionDefinition.english}
                </p>
                <p className="text-student-primary font-medium pt-1 border-t border-student-border">
                  {DEBATES_DISCUSSIONS_B2_DATA.discussionDefinition.hindi}
                </p>
              </div>
            </div>

            {/* Example Card */}
            <div className="rounded-xl border border-amber-100 bg-amber-50/40 p-4 space-y-2 text-xs">
              <span className="font-bold text-amber-900 flex items-center gap-1.5">
                <Users className="h-4 w-4 text-amber-700" />
                <span>Example Discussion Topic:</span>
              </span>
              <p className="font-bold text-student-ink">
                {DEBATES_DISCUSSIONS_B2_DATA.discussionDefinition.exampleTopic.topicEnglish}
              </p>
              <p className="text-student-muted text-[11px]">
                {DEBATES_DISCUSSIONS_B2_DATA.discussionDefinition.exampleTopic.topicHindi}
              </p>

              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {DEBATES_DISCUSSIONS_B2_DATA.discussionDefinition.exampleTopic.discussionPoints.map((pt) => (
                  <div key={pt.id} className="bg-white rounded-lg p-2 border border-amber-200/70 text-[11px]">
                    <p className="font-bold text-student-ink">
                      • {pt.english}
                    </p>
                    <p className="text-student-muted">
                      {pt.hindi}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── SECTION 3: DIFFERENCE BETWEEN DEBATE AND DISCUSSION ── */}
        <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-student-border pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                SECTION 3
              </span>
              <h2 className="text-xl font-bold text-student-ink">
                3. Difference Between Debate and Discussion (वाद-विवाद और चर्चा में अंतर)
              </h2>
            </div>
            <p className="text-xs text-student-muted mt-0.5">
              Comparison across purpose, team structure, rule compliance, and participant dynamics.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-student-canvas border-b border-student-border text-student-muted uppercase text-[11px]">
                <tr>
                  <th className="py-3 px-4 font-bold">Parameter</th>
                  <th className="py-3 px-4 font-bold text-rose-700 bg-rose-50/50">Debate (वाद-विवाद)</th>
                  <th className="py-3 px-4 font-bold text-student-primary bg-student-soft/50">Discussion (चर्चा)</th>
                  <th className="py-3 px-4 font-bold text-right">Listen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-student-border">
                {DEBATES_DISCUSSIONS_B2_DATA.comparison.map((row) => (
                  <tr key={row.id} className="hover:bg-student-canvas transition-colors">
                    <td className="py-3 px-4 font-bold text-student-ink">
                      <p>{row.parameterEnglish}</p>
                      <p className="text-[10px] text-student-muted font-normal">{row.parameterHindi}</p>
                    </td>
                    <td className="py-3 px-4 text-student-ink bg-rose-50/20">
                      <p className="font-semibold">{row.debateEnglish}</p>
                      <p className="text-student-muted text-[11px]">{row.debateHindi}</p>
                    </td>
                    <td className="py-3 px-4 text-student-ink bg-student-soft/20">
                      <p className="font-semibold">{row.discussionEnglish}</p>
                      <p className="text-student-muted text-[11px]">{row.discussionHindi}</p>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          speakText(
                            `In debate: ${row.debateEnglish}. In discussion: ${row.discussionEnglish}`
                          )
                        }
                        className="rounded-lg border border-student-border bg-white p-1.5 text-student-muted hover:border-student-primary hover:text-student-primary transition-colors cursor-pointer"
                        title="Listen"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── SECTION 4: 6 IMPORTANT SKILLS REQUIRED ── */}
        <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-student-border pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                SECTION 4
              </span>
              <h2 className="text-xl font-bold text-student-ink">
                4. Important Skills Required for Debates and Discussions (6 महत्वपूर्ण कौशल)
              </h2>
            </div>
            <p className="text-xs text-student-muted mt-0.5">
              Essential behavioral and cognitive capabilities for effective debate and collaborative discussion.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {DEBATES_DISCUSSIONS_B2_DATA.skills.map((skill) => (
              <div
                key={skill.id}
                className="rounded-xl border border-student-border bg-student-canvas p-5 flex flex-col justify-between space-y-3 hover:border-student-primary/40 hover:bg-white transition-all shadow-xs"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-primary/10 text-xs font-bold text-student-primary">
                      0{skill.id}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        speakText(
                          `${skill.nameEnglish}. ${skill.explanationEnglish} ${
                            skill.exampleSentenceEnglish ? 'Example: ' + skill.exampleSentenceEnglish : ''
                          }`
                        )
                      }
                      className="text-student-muted hover:text-student-primary transition-colors cursor-pointer"
                      title="Listen"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                  <h3 className="text-base font-bold text-student-ink">
                    {skill.nameEnglish}
                  </h3>
                  <p className="text-xs font-bold text-student-primary">
                    {skill.nameHindi}
                  </p>
                  <p className="text-xs text-student-muted leading-relaxed">
                    {skill.explanationEnglish}
                  </p>
                  <p className="text-xs text-student-muted italic">
                    {skill.explanationHindi}
                  </p>
                </div>

                {skill.exampleSentenceEnglish && (
                  <div className="rounded-lg bg-white border border-student-border p-2.5 text-xs space-y-0.5">
                    <p className="font-mono font-bold text-student-primary">
                      "{skill.exampleSentenceEnglish}"
                    </p>
                    <p className="text-student-muted text-[11px]">
                      {skill.exampleSentenceHindi}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* ── SECTION 5 & 6: USEFUL SENTENCES (DEBATES & DISCUSSIONS) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* SECTION 5: USEFUL DEBATE SENTENCES (14) */}
          <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-student-border pb-3">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-student-primary/10 px-2 py-0.5 text-[11px] font-bold text-student-primary">
                  SECTION 5
                </span>
                <h2 className="text-base font-bold text-student-ink">
                  5. Useful English Sentences for Debates (14)
                </h2>
              </div>
              <span className="text-[11px] text-student-muted">वाद-विवाद वाक्य</span>
            </div>

            <div className="overflow-x-auto max-h-96 overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-student-canvas border-b border-student-border text-student-muted uppercase text-[10px] sticky top-0">
                  <tr>
                    <th className="py-2.5 px-3">English Sentence</th>
                    <th className="py-2.5 px-3">हिंदी अर्थ</th>
                    <th className="py-2.5 px-3 text-right">Audio</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-student-border">
                  {DEBATES_DISCUSSIONS_B2_DATA.debateSentences.map((item) => (
                    <tr key={item.id} className="hover:bg-student-canvas transition-colors">
                      <td className="py-2.5 px-3 font-semibold text-student-ink">
                        {item.sentenceEnglish}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-student-muted">
                        {item.sentenceHindi}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => speakText(item.sentenceEnglish)}
                          className="rounded-md border border-student-border bg-white p-1 text-student-muted hover:text-student-primary transition-colors cursor-pointer"
                        >
                          <Volume2 className="h-3 w-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* SECTION 6: USEFUL DISCUSSION SENTENCES (12) */}
          <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-student-border pb-3">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-student-primary/10 px-2 py-0.5 text-[11px] font-bold text-student-primary">
                  SECTION 6
                </span>
                <h2 className="text-base font-bold text-student-ink">
                  6. Useful English Sentences for Discussions (12)
                </h2>
              </div>
              <span className="text-[11px] text-student-muted">चर्चा वाक्य</span>
            </div>

            <div className="overflow-x-auto max-h-96 overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-student-canvas border-b border-student-border text-student-muted uppercase text-[10px] sticky top-0">
                  <tr>
                    <th className="py-2.5 px-3">English Sentence</th>
                    <th className="py-2.5 px-3">हिंदी अर्थ</th>
                    <th className="py-2.5 px-3 text-right">Audio</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-student-border">
                  {DEBATES_DISCUSSIONS_B2_DATA.discussionSentences.map((item) => (
                    <tr key={item.id} className="hover:bg-student-canvas transition-colors">
                      <td className="py-2.5 px-3 font-semibold text-student-ink">
                        {item.sentenceEnglish}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-student-muted">
                        {item.sentenceHindi}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => speakText(item.sentenceEnglish)}
                          className="rounded-md border border-student-border bg-white p-1 text-student-muted hover:text-student-primary transition-colors cursor-pointer"
                        >
                          <Volume2 className="h-3 w-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* ── SECTION 7: HOW TO CONDUCT A DEBATE (5 STAGES) ── */}
        <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-student-border pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                SECTION 7
              </span>
              <h2 className="text-xl font-bold text-student-ink">
                7. How to Conduct a Debate (Debate के 5 चरण)
              </h2>
            </div>
            <p className="text-xs text-student-muted mt-0.5">
              The 5 chronological phases of a formal Parliamentary or Lincoln-Douglas style debate.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {DEBATES_DISCUSSIONS_B2_DATA.debateStages.map((stage) => (
              <div
                key={stage.id}
                className="rounded-xl border border-student-border bg-student-canvas p-4 flex flex-col justify-between space-y-2 hover:border-student-primary/40 hover:bg-white transition-all shadow-xs"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-student-primary px-2 py-0.5 text-[10px] font-bold text-white">
                      STAGE {stage.stageNumber}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        speakText(
                          `${stage.titleEnglish}. ${stage.descriptionEnglish}`
                        )
                      }
                      className="text-student-muted hover:text-student-primary transition-colors cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <h3 className="text-sm font-bold text-student-ink">
                    {stage.titleEnglish}
                  </h3>
                  <p className="text-xs font-bold text-student-primary">
                    {stage.titleHindi}
                  </p>
                  <p className="text-xs text-student-muted leading-relaxed">
                    {stage.descriptionEnglish}
                  </p>
                  <p className="text-[11px] text-student-muted italic">
                    {stage.descriptionHindi}
                  </p>
                </div>

                <div className="pt-2 border-t border-student-border text-[10px] text-student-muted">
                  <span className="font-bold text-student-ink">Key phrase: </span>
                  {stage.keyPhrases[0]}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── SECTION 8: SAMPLE DEBATE WITH ENGLISH AND HINDI ── */}
        <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-student-border pb-4 flex items-center justify-between flex-wrap gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                  SECTION 8
                </span>
                <h2 className="text-xl font-bold text-student-ink">
                  8. Sample Debate with English and Hindi (नमूना वाद-विवाद)
                </h2>
              </div>
              <p className="text-xs text-student-muted mt-1 font-semibold">
                Topic: "{DEBATES_DISCUSSIONS_B2_DATA.sampleDebate.topicEnglish}" (
                {DEBATES_DISCUSSIONS_B2_DATA.sampleDebate.topicHindi})
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                speakText(
                  DEBATES_DISCUSSIONS_B2_DATA.sampleDebate.turns
                    .map((t) => `${t.speaker}: ${t.speechEnglish}`)
                    .join(' ')
                )
              }
              className="flex items-center gap-1.5 rounded-xl bg-student-primary px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover transition-colors cursor-pointer"
            >
              <Volume2 className="h-4 w-4" />
              <span>Listen Full Debate</span>
            </button>
          </div>

          <div className="space-y-4">
            {DEBATES_DISCUSSIONS_B2_DATA.sampleDebate.turns.map((turn) => (
              <div
                key={turn.id}
                className="rounded-xl border border-student-border bg-student-canvas p-4.5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-md border px-2.5 py-0.5 text-[11px] font-bold ${turn.badgeColor}`}
                    >
                      {turn.speaker} ({turn.roleHindi})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakText(turn.speechEnglish)}
                    className="text-student-muted hover:text-student-primary transition-colors cursor-pointer"
                    title="Listen"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-1.5 text-xs">
                  <p className="text-sm font-medium text-student-ink leading-relaxed">
                    {turn.speechEnglish}
                  </p>
                  <p className="text-xs text-student-primary font-medium leading-relaxed pt-1 border-t border-student-border">
                    हिंदी: {turn.speechHindi}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── SECTION 9: HOW TO CONDUCT A GROUP DISCUSSION (GD) ── */}
        <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-student-border pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                SECTION 9
              </span>
              <h2 className="text-xl font-bold text-student-ink">
                9. How to Conduct a Group Discussion (GD) (समूह चर्चा कैसे आयोजित करें)
              </h2>
            </div>
            <p className="text-xs text-student-muted mt-0.5">
              {DEBATES_DISCUSSIONS_B2_DATA.groupDiscussionGuide.definitionEnglish} (
              {DEBATES_DISCUSSIONS_B2_DATA.groupDiscussionGuide.definitionHindi})
            </p>
          </div>

          {/* GD Roles Table */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-student-ink">
              5 Essential Roles in a Group Discussion (भूमिकाएँ और जिम्मेदारियाँ):
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {DEBATES_DISCUSSIONS_B2_DATA.groupDiscussionGuide.roles.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl border border-student-border bg-student-canvas p-3.5 space-y-1.5 flex flex-col justify-between"
                >
                  <div className="space-y-1">
                    <span className="rounded bg-student-soft border border-student-primary/25 px-2 py-0.5 text-[10px] font-bold text-student-primary">
                      {r.roleEnglish}
                    </span>
                    <h4 className="text-xs font-bold text-student-ink">{r.roleHindi}</h4>
                    <p className="text-[11px] text-student-muted">{r.responsibilityEnglish}</p>
                    <p className="text-[10px] text-student-muted italic">{r.responsibilityHindi}</p>
                  </div>
                  <p className="text-[10px] font-mono text-student-primary pt-1 border-t border-student-border">
                    "{r.starterPhrase}"
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Sample GD Script */}
          <div className="space-y-3 pt-3 border-t border-student-border">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="text-sm font-bold text-student-ink">
                Sample Group Discussion Transcript:
                <span className="ml-2 font-normal text-xs text-student-primary">
                  "{DEBATES_DISCUSSIONS_B2_DATA.groupDiscussionGuide.sampleGD.topicEnglish}"
                </span>
              </h3>
              <button
                type="button"
                onClick={() =>
                  speakText(
                    DEBATES_DISCUSSIONS_B2_DATA.groupDiscussionGuide.sampleGD.turns
                      .map((t) => `${t.speaker}: ${t.speechEnglish}`)
                      .join(' ')
                  )
                }
                className="flex items-center gap-1 text-xs font-bold text-student-primary hover:underline cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Listen GD</span>
              </button>
            </div>

            <div className="space-y-3">
              {DEBATES_DISCUSSIONS_B2_DATA.groupDiscussionGuide.sampleGD.turns.map((turn) => (
                <div
                  key={turn.id}
                  className="rounded-xl border border-student-border bg-white p-4 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-student-primary">
                      {turn.speaker}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakText(turn.speechEnglish)}
                      className="text-student-muted hover:text-student-primary transition-colors cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="text-sm text-student-ink">{turn.speechEnglish}</p>
                  <p className="text-xs text-student-muted">हिंदी: {turn.speechHindi}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── SECTION 10: IMPORTANT DEBATE AND GD TOPICS (24) ── */}
        <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-student-border pb-4 flex items-center justify-between flex-wrap gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                  SECTION 10
                </span>
                <h2 className="text-xl font-bold text-student-ink">
                  10. Important Debate and Group Discussion Topics (24 विषय)
                </h2>
              </div>
              <p className="text-xs text-student-muted mt-0.5">
                {DEBATES_DISCUSSIONS_B2_DATA.topics.instructionHindi}
              </p>
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1 rounded-xl bg-student-canvas p-1 text-xs font-semibold">
              {(['all', 'Easy', 'Medium', 'Hard'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setActiveTopicsLevel(lvl)}
                  className={`rounded-lg px-3 py-1 transition-all cursor-pointer ${
                    activeTopicsLevel === lvl
                      ? 'bg-white text-student-primary shadow-xs'
                      : 'text-student-muted hover:text-student-ink'
                  }`}
                >
                  {lvl === 'all' ? 'All (24)' : lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredTopics.map((topic) => (
              <div
                key={topic.id}
                className="group rounded-xl border border-student-border bg-student-canvas p-4 flex flex-col justify-between space-y-2 hover:border-student-primary/40 hover:bg-white transition-all shadow-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                        topic.level === 'Easy'
                          ? 'bg-emerald-100 text-emerald-800'
                          : topic.level === 'Medium'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {topic.level}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakText(topic.titleEnglish)}
                      className="text-student-muted group-hover:text-student-primary transition-colors cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <h3 className="text-xs font-bold text-student-ink">{topic.titleEnglish}</h3>
                  <p className="text-[11px] text-student-muted">{topic.titleHindi}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── SECTION 11: CLASSROOM ACTIVITIES AND PRACTICE ── */}
        <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-student-border pb-4 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                SECTION 11
              </span>
              <h2 className="text-xl font-bold text-student-ink">
                11. Classroom Activities and Practice (कक्षा गतिविधियाँ)
              </h2>
            </div>

            {/* Activity Switcher */}
            <div className="flex items-center gap-1 rounded-xl bg-student-canvas p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveActivityTab('act1')}
                className={`rounded-lg px-2.5 py-1 transition-all cursor-pointer ${
                  activeActivityTab === 'act1'
                    ? 'bg-white text-student-primary shadow-xs'
                    : 'text-student-muted hover:text-student-ink'
                }`}
              >
                Act 1: 1-Min Debate
              </button>
              <button
                type="button"
                onClick={() => setActiveActivityTab('act2')}
                className={`rounded-lg px-2.5 py-1 transition-all cursor-pointer ${
                  activeActivityTab === 'act2'
                    ? 'bg-white text-student-primary shadow-xs'
                    : 'text-student-muted hover:text-student-ink'
                }`}
              >
                Act 2: Think-Pair-Share
              </button>
              <button
                type="button"
                onClick={() => setActiveActivityTab('act3')}
                className={`rounded-lg px-2.5 py-1 transition-all cursor-pointer ${
                  activeActivityTab === 'act3'
                    ? 'bg-white text-student-primary shadow-xs'
                    : 'text-student-muted hover:text-student-ink'
                }`}
              >
                Act 3: Agree / Disagree
              </button>
              <button
                type="button"
                onClick={() => setActiveActivityTab('act4')}
                className={`rounded-lg px-2.5 py-1 transition-all cursor-pointer ${
                  activeActivityTab === 'act4'
                    ? 'bg-white text-student-primary shadow-xs'
                    : 'text-student-muted hover:text-student-ink'
                }`}
              >
                Act 4: Problem-Solving
              </button>
            </div>
          </div>

          {/* ── ACTIVITY 1: 1-MINUTE DEBATE ── */}
          {activeActivityTab === 'act1' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h3 className="text-base font-bold text-student-ink">
                    {DEBATES_DISCUSSIONS_B2_DATA.classroomActivities.act1.titleEnglish}
                  </h3>
                  <p className="text-xs text-student-muted">
                    {DEBATES_DISCUSSIONS_B2_DATA.classroomActivities.act1.titleHindi}
                  </p>
                </div>

                {/* Countdown Timer Widget */}
                <div className="flex items-center gap-3 bg-student-canvas border border-student-border rounded-xl px-4 py-2">
                  <Clock3 className="h-4 w-4 text-student-primary" />
                  <span className="font-mono text-base font-extrabold text-student-ink">
                    {timerSeconds > 0 ? `${timerSeconds}s` : '60s'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {!isTimerRunning ? (
                      <button
                        type="button"
                        onClick={() => startTimer(60)}
                        className="rounded-lg bg-student-primary px-2.5 py-1 text-xs font-bold text-white hover:bg-student-primary-hover cursor-pointer"
                      >
                        Start 60s
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={stopTimer}
                        className="rounded-lg bg-amber-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-amber-700 cursor-pointer"
                      >
                        Pause
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={resetTimer}
                      className="rounded-lg border border-student-border bg-white px-2 py-1 text-xs text-student-muted hover:text-student-ink cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="rounded-xl border border-student-primary/25 bg-student-soft/30 p-4 space-y-2">
                  <span className="font-bold text-student-primary">Instructions:</span>
                  <ul className="list-disc list-inside space-y-1 text-student-ink">
                    {DEBATES_DISCUSSIONS_B2_DATA.classroomActivities.act1.instructionsEnglish.map((ins, i) => (
                      <li key={i}>{ins}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-student-border bg-student-canvas p-4 space-y-2">
                  <span className="font-bold text-student-muted">हिंदी निर्देश:</span>
                  <ul className="list-disc list-inside space-y-1 text-student-muted">
                    {DEBATES_DISCUSSIONS_B2_DATA.classroomActivities.act1.instructionsHindi.map((ins, i) => (
                      <li key={i}>{ins}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* ── ACTIVITY 2: THINK, PAIR AND SHARE ── */}
          {activeActivityTab === 'act2' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h3 className="text-base font-bold text-student-ink">
                    {DEBATES_DISCUSSIONS_B2_DATA.classroomActivities.act2.titleEnglish}
                  </h3>
                  <p className="text-xs text-student-muted">
                    {DEBATES_DISCUSSIONS_B2_DATA.classroomActivities.act2.titleHindi}
                  </p>
                </div>

                <div className="flex items-center gap-3 bg-student-canvas border border-student-border rounded-xl px-4 py-2">
                  <Clock3 className="h-4 w-4 text-student-primary" />
                  <span className="font-mono text-base font-extrabold text-student-ink">
                    {timerSeconds > 0 ? `${timerSeconds}s` : '120s'}
                  </span>
                  {!isTimerRunning ? (
                    <button
                      type="button"
                      onClick={() => startTimer(120)}
                      className="rounded-lg bg-student-primary px-2.5 py-1 text-xs font-bold text-white hover:bg-student-primary-hover cursor-pointer"
                    >
                      Start 2 Mins
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopTimer}
                      className="rounded-lg bg-amber-600 px-2.5 py-1 text-xs font-bold text-white cursor-pointer"
                    >
                      Pause
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                {DEBATES_DISCUSSIONS_B2_DATA.classroomActivities.act2.stepsEnglish.map((step, i) => (
                  <div key={i} className="rounded-xl border border-student-border bg-student-canvas p-3.5 space-y-1">
                    <span className="rounded bg-student-primary px-2 py-0.5 text-[10px] font-bold text-white">
                      STEP {i + 1}
                    </span>
                    <p className="font-bold text-student-ink">{step}</p>
                    <p className="text-student-muted text-[11px]">
                      {DEBATES_DISCUSSIONS_B2_DATA.classroomActivities.act2.stepsHindi[i]}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── ACTIVITY 3: AGREE OR DISAGREE ── */}
          {activeActivityTab === 'act3' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-student-ink">
                  {DEBATES_DISCUSSIONS_B2_DATA.classroomActivities.act3.titleEnglish}
                </h3>
                <p className="text-xs text-student-muted">
                  {DEBATES_DISCUSSIONS_B2_DATA.classroomActivities.act3.instructionHindi}
                </p>
              </div>

              <div className="space-y-3">
                {DEBATES_DISCUSSIONS_B2_DATA.classroomActivities.act3.statements.map((stmt) => {
                  const currentVote = activity3Votes[stmt.id];
                  const isRevealed = activity3Revealed[stmt.id];

                  return (
                    <div
                      key={stmt.id}
                      className="rounded-xl border border-student-border bg-student-canvas p-4.5 space-y-3 text-xs"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-bold text-student-ink">
                            "{stmt.statementEnglish}"
                          </p>
                          <p className="text-xs text-student-primary">
                            {stmt.statementHindi}
                          </p>
                        </div>

                        {/* Voting Buttons */}
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setActivity3Votes((prev) => ({ ...prev, [stmt.id]: 'agree' }))
                            }
                            className={`rounded-lg px-3 py-1 font-bold text-xs transition-all cursor-pointer ${
                              currentVote === 'agree'
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'bg-white border border-student-border text-student-muted hover:border-emerald-500'
                            }`}
                          >
                            I Agree
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setActivity3Votes((prev) => ({ ...prev, [stmt.id]: 'disagree' }))
                            }
                            className={`rounded-lg px-3 py-1 font-bold text-xs transition-all cursor-pointer ${
                              currentVote === 'disagree'
                                ? 'bg-rose-600 text-white shadow-xs'
                                : 'bg-white border border-student-border text-student-muted hover:border-rose-500'
                            }`}
                          >
                            I Disagree
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setActivity3Revealed((prev) => ({
                                ...prev,
                                [stmt.id]: !prev[stmt.id],
                              }))
                            }
                            className="text-student-primary hover:underline cursor-pointer ml-2"
                          >
                            {isRevealed ? 'Hide Model Arguments' : 'Show Arguments'}
                          </button>
                        </div>
                      </div>

                      {isRevealed && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-student-border">
                          <div className="bg-emerald-50/60 border border-emerald-200 rounded-lg p-2.5">
                            <span className="font-bold text-emerald-900 block mb-1">
                              Arguments in Favour (समर्थन में तर्क):
                            </span>
                            <p className="text-emerald-950">{stmt.modelArgumentsFor}</p>
                          </div>
                          <div className="bg-rose-50/60 border border-rose-200 rounded-lg p-2.5">
                            <span className="font-bold text-rose-900 block mb-1">
                              Arguments Against (विरोध में तर्क):
                            </span>
                            <p className="text-rose-950">{stmt.modelArgumentsAgainst}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── ACTIVITY 4: PROBLEM-SOLVING DISCUSSION ── */}
          {activeActivityTab === 'act4' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 space-y-1 text-xs">
                <span className="font-bold text-amber-900">
                  {DEBATES_DISCUSSIONS_B2_DATA.classroomActivities.act4.situationEnglish}
                </span>
                <p className="text-amber-800">
                  {DEBATES_DISCUSSIONS_B2_DATA.classroomActivities.act4.situationHindi}
                </p>
              </div>

              <div className="space-y-3">
                {DEBATES_DISCUSSIONS_B2_DATA.classroomActivities.act4.questions.map((q) => (
                  <div key={q.id} className="rounded-xl border border-student-border bg-student-canvas p-4 space-y-2 text-xs">
                    <div>
                      <p className="font-bold text-student-ink">
                        Q{q.id}: {q.qEnglish}
                      </p>
                      <p className="text-student-muted">{q.qHindi}</p>
                    </div>
                    <input
                      type="text"
                      value={activity4Answers[q.id] || ''}
                      onChange={(e) =>
                        setActivity4Answers((prev) => ({ ...prev, [q.id]: e.target.value }))
                      }
                      placeholder="Type your proposed solution or opinion here..."
                      className="w-full rounded-lg border border-student-border bg-white px-3 py-2 text-xs text-student-ink focus:border-student-primary focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── SECTION 12: EVALUATION CRITERIA FOR TEACHERS (100 MARKS) ── */}
        <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-student-border pb-4 flex items-center justify-between flex-wrap gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                  SECTION 12
                </span>
                <h2 className="text-xl font-bold text-student-ink">
                  12. Evaluation Criteria for Teachers (मूल्यांकन मानदंड)
                </h2>
              </div>
              <p className="text-xs text-student-muted mt-0.5">
                Rubric for evaluating debates and group discussions in English Language Lab.
              </p>
            </div>

            {/* Total Rubric Score Widget */}
            <div className="flex items-center gap-2 bg-student-soft border border-student-primary/25 rounded-xl px-4 py-2">
              <Calculator className="h-4 w-4 text-student-primary" />
              <span className="text-xs font-bold text-student-primary">Total Score:</span>
              <span className="text-base font-extrabold text-student-ink">{totalRubricScore} / 100</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-student-canvas border-b border-student-border text-student-muted uppercase text-[10px]">
                <tr>
                  <th className="py-2.5 px-3">Parameter</th>
                  <th className="py-2.5 px-3">What to Evaluate</th>
                  <th className="py-2.5 px-3">मूल्यांकन बिंदु</th>
                  <th className="py-2.5 px-3 text-right">Marks (0-10)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-student-border">
                {DEBATES_DISCUSSIONS_B2_DATA.evaluationCriteria.map((crit) => (
                  <tr key={crit.id} className="hover:bg-student-canvas transition-colors">
                    <td className="py-2.5 px-3 font-bold text-student-ink">
                      {crit.parameter}
                      <span className="block text-[10px] text-student-muted font-normal">
                        {crit.parameterHindi}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-student-muted">{crit.whatToEvaluate}</td>
                    <td className="py-2.5 px-3 text-student-muted">{crit.whatToEvaluateHindi}</td>
                    <td className="py-2.5 px-3 text-right">
                      <input
                        type="number"
                        min="0"
                        max="10"
                        value={rubricScores[crit.id] || 0}
                        onChange={(e) =>
                          handleRubricScoreChange(crit.id, parseInt(e.target.value) || 0)
                        }
                        className="w-14 rounded-md border border-student-border px-2 py-1 text-center font-bold text-student-ink focus:border-student-primary focus:outline-none"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── SECTION 13: FINAL STUDENT PRACTICE TEST (5 TASKS) ── */}
        <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-student-border pb-4 flex items-center justify-between flex-wrap gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                  SECTION 13
                </span>
                <h2 className="text-xl font-bold text-student-ink">
                  {DEBATES_DISCUSSIONS_B2_DATA.practiceChecklist.titleEnglish}
                </h2>
              </div>
              <p className="text-xs text-student-muted mt-0.5">
                {DEBATES_DISCUSSIONS_B2_DATA.practiceChecklist.subtitle}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800">
                {completedTaskCount} / {DEBATES_DISCUSSIONS_B2_DATA.practiceChecklist.tasks.length} Completed
              </span>
            </div>
          </div>

          {/* 5 Tasks List & Studio */}
          <div className="space-y-4">
            {DEBATES_DISCUSSIONS_B2_DATA.practiceChecklist.tasks.map((task) => {
              const isDone = completedTasks[task.id];

              return (
                <div
                  key={task.id}
                  className={`rounded-xl border p-5 space-y-3 transition-all ${
                    isDone
                      ? 'border-emerald-200 bg-emerald-50/20'
                      : 'border-student-border bg-student-canvas'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => toggleTaskCompleted(task.id)}
                        className="text-student-primary hover:text-student-primary-hover transition-colors cursor-pointer"
                      >
                        {isDone ? (
                          <CheckSquare className="h-5 w-5 text-emerald-600" />
                        ) : (
                          <Square className="h-5 w-5 text-student-muted" />
                        )}
                      </button>
                      <div>
                        <h3 className="text-sm font-bold text-student-ink">
                          {task.titleEnglish}
                        </h3>
                        <p className="text-xs font-semibold text-student-primary">
                          {task.titleHindi}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="rounded bg-student-soft border border-student-primary/25 px-2 py-0.5 text-[10px] font-bold text-student-primary">
                        Suggested time: {task.suggestedMinutes} mins
                      </span>
                    </div>
                  </div>

                  <div className="rounded-lg bg-white border border-student-border p-3 text-xs space-y-1">
                    <p className="text-student-ink font-medium">{task.promptEnglish}</p>
                    <p className="text-student-muted">{task.promptHindi}</p>
                  </div>

                  {/* Student Speech Notes or Recording Input */}
                  <textarea
                    rows={2}
                    value={taskResponses[task.id] || ''}
                    onChange={(e) =>
                      setTaskResponses((prev) => ({ ...prev, [task.id]: e.target.value }))
                    }
                    placeholder="Write your speaking outline, arguments, or notes for this task..."
                    className="w-full rounded-lg border border-student-border bg-white px-3 py-2 text-xs text-student-ink focus:border-student-primary focus:outline-none"
                  />
                </div>
              );
            })}
          </div>

          {/* Teacher's Tip Callout */}
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <Lightbulb className="h-4 w-4 text-amber-600" />
              <span>Teacher's Tip (शिक्षक के लिए सुझाव):</span>
            </p>
            <p className="leading-relaxed">
              {DEBATES_DISCUSSIONS_B2_DATA.practiceChecklist.teacherTipEnglish}
            </p>
            <p className="text-amber-800 italic pt-1 border-t border-amber-200/60">
              {DEBATES_DISCUSSIONS_B2_DATA.practiceChecklist.teacherTipHindi}
            </p>
          </div>

          {/* Submit Checklist Button */}
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={handleSubmitChecklist}
              disabled={checklistSubmitted}
              className="flex items-center gap-2 rounded-xl bg-student-primary px-6 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover disabled:opacity-50 transition-colors cursor-pointer"
            >
              <CheckCheck className="h-4 w-4" />
              <span>
                {checklistSubmitted ? 'Checklist Submitted ✓' : `Submit Practice Checklist (${completedTaskCount}/5)`}
              </span>
            </button>
          </div>
        </div>

        {checklistSubmitted && (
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


type DebatesDiscussionsB2LessonViewBlocks = DebatesDiscussionsB2DataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function DebatesDiscussionsB2LessonView(props: DebatesDiscussionsB2LessonViewProps) {
  return (
    <LessonContentGate<DebatesDiscussionsB2LessonViewBlocks> lessonKey="b2_u07_debates">
      {(content) => <DebatesDiscussionsB2LessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
