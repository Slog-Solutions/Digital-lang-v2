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
  Radio,
  FileCode,
  FileSearch,
} from 'lucide-react';
import {
  ADV_LISTENING_READING_C1_DATA,
  type SkillItem,
  type ActivityItem,
  type ComprehensionQuestion,
  type ReadingPassage,
  type ComparisonItem,
  type AssessmentActivityItem,
  type StudentTaskItem,
} from './advListeningReadingC1Data';
import { studentTelemetry } from '../../lib/student-telemetry';
import {
  buildWrittenSubmissionDetails,
  recordExerciseAttempt,
} from './resultTracker';
import { LessonSaveExitFooter } from './LessonSaveExitFooter';

interface AdvListeningReadingC1LessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  studentId?: string;
  studentName?: string;
}

export function AdvListeningReadingC1LessonView({
  onBackToDashboard,
  onSaveAndExit,
  studentId,
  studentName,
}: AdvListeningReadingC1LessonViewProps) {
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
    <div className="flex-1 min-h-0 overflow-y-auto bg-[#f8f9fb] pb-24 text-[#202438]">
      {/* ── TOP STICKY BAR ── */}
      <div className="sticky top-0 z-20 border-b border-[#e2e4ea] bg-white/95 px-6 py-3.5 backdrop-blur-md shadow-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToDashboard}
              className="flex items-center gap-1.5 rounded-lg border border-[#e2e4ea] bg-white px-3 py-1.5 text-xs font-semibold text-[#50576b] transition-all hover:bg-[#f1f3f7] hover:text-[#202438] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Dashboard</span>
            </button>
            <div className="h-4 w-px bg-[#e2e4ea]" />
            <span className="rounded-full bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
              {ADV_LISTENING_READING_C1_DATA.level}
            </span>
            <span className="text-sm font-bold text-[#202438]">
              {ADV_LISTENING_READING_C1_DATA.title}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Speed Control for TTS */}
            <div className="hidden sm:flex items-center gap-1 rounded-lg border border-[#e2e4ea] bg-[#f8f9fb] p-1 text-[11px]">
              <span className="px-1 text-[#73798b] font-medium">Voice Speed:</span>
              {[0.75, 1.0, 1.25].map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setSpeechRate(rate)}
                  className={`rounded px-1.5 py-0.5 font-bold transition-all cursor-pointer ${
                    speechRate === rate
                      ? 'bg-[#5555d9] text-white shadow-xs'
                      : 'text-[#50576b] hover:bg-white'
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
      <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-6 space-y-8">
        {/* ── HEADER BANNER ── */}
        <div className="rounded-2xl border border-[#e2e4ea] bg-gradient-to-br from-white via-[#fbfbfe] to-[#f4f4fd] p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-[#5555d9] px-2.5 py-1 text-xs font-extrabold text-white">
                  UNIT 03
                </span>
                <span className="text-xs font-bold text-[#5555d9] uppercase tracking-wider">
                  CEFR C1 Advanced Receptive Skills
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#202438] tracking-tight">
                {ADV_LISTENING_READING_C1_DATA.title}
                <span className="ml-3 text-lg sm:text-xl font-bold text-[#5555d9]">
                  ({ADV_LISTENING_READING_C1_DATA.hindiTitle})
                </span>
              </h1>
              <p className="text-sm text-[#50576b] leading-relaxed">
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
                className="flex items-center gap-2 rounded-xl bg-[#5555d9] px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#4343b2] transition-colors cursor-pointer"
              >
                <Volume2 className="h-4 w-4" />
                <span>Audio Intro</span>
              </button>
            </div>
          </div>
        </div>

        {/* ── SECTION 0: MASTERCLASS VIDEO CARD ── */}
        <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#f1f3f7] pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5555d9]/10 text-[#5555d9]">
                <VideoIcon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#202438]">
                  {ADV_LISTENING_READING_C1_DATA.video.title}
                </h2>
                <p className="text-xs text-[#73798b]">
                  {ADV_LISTENING_READING_C1_DATA.video.hindiTitle} · {ADV_LISTENING_READING_C1_DATA.video.durationText}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-[11px] font-bold text-indigo-700">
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
                  className="w-full h-1.5 bg-white/30 rounded-lg appearance-none cursor-pointer accent-[#5555d9]"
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
                            ? 'bg-[#5555d9] text-white'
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
          <p className="text-xs text-[#73798b] leading-relaxed">
            {ADV_LISTENING_READING_C1_DATA.video.description}
          </p>
        </div>

        {/* ── MAJOR SECTION NAVIGATION TABS ── */}
        <div className="flex items-center gap-1.5 rounded-2xl bg-white p-2 border border-[#e2e4ea] shadow-xs overflow-x-auto">
          {[
            { key: 'listening', label: 'Part 1: Advanced Listening', icon: Headphones },
            { key: 'reading', label: 'Part 2: Advanced Reading', icon: BookOpen },
            { key: 'comparison', label: 'Part 3: Contrast & Lab Matrix', icon: Scale },
            { key: 'tasks', label: 'Part 4: Practice Tasks', icon: CheckSquare },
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
                    ? 'bg-[#5555d9] text-white shadow-xs'
                    : 'text-[#50576b] hover:bg-[#f1f3f7] hover:text-[#202438]'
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
            <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-6">
              <div className="border-b border-[#f1f3f7] pb-4">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                    PART 1 · SECTION 1
                  </span>
                  <h2 className="text-xl font-bold text-[#202438]">
                    1. What is Advanced Listening? (उन्नत श्रवण कौशल क्या है?)
                  </h2>
                </div>
                <p className="text-xs text-[#73798b] mt-0.5">
                  Listening carefully to longer and more complex discussions, lectures, and interviews to extract full pragmatic meaning.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#5555d9] uppercase tracking-wider">
                      English Explanation
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        speakText(ADV_LISTENING_READING_C1_DATA.part1Listening.definitionEnglish)
                      }
                      className="text-[#73798b] hover:text-[#5555d9] transition-colors cursor-pointer"
                      title="Listen"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-sm text-[#202438] leading-relaxed">
                    {ADV_LISTENING_READING_C1_DATA.part1Listening.definitionEnglish}
                  </p>
                </div>

                <div className="rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-5 space-y-2">
                  <span className="text-xs font-bold text-[#50576b] uppercase tracking-wider">
                    हिंदी में समझें
                  </span>
                  <p className="text-sm text-[#202438] leading-relaxed">
                    {ADV_LISTENING_READING_C1_DATA.part1Listening.definitionHindi}
                  </p>
                </div>
              </div>

              {/* Example Conversation Scenario */}
              <div className="rounded-xl border border-indigo-200 bg-gradient-to-br from-indigo-50/40 via-white to-purple-50/30 p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-indigo-100 pb-3">
                  <div className="flex items-center gap-2 text-indigo-900 font-bold text-sm">
                    <Headphones className="h-4 w-4 text-[#5555d9]" />
                    <span>Dialogue Scenario: Online Education Discussion</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        `Speaker 1: ${ADV_LISTENING_READING_C1_DATA.part1Listening.exampleScenario.speaker1}. Speaker 2: ${ADV_LISTENING_READING_C1_DATA.part1Listening.exampleScenario.speaker2}`
                      )
                    }
                    className="flex items-center gap-1 text-xs font-bold text-[#5555d9] hover:underline cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Listen Dialogue</span>
                  </button>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="bg-white rounded-lg p-3 border border-[#e2e4ea]">
                    <span className="font-bold text-[#5555d9] block">Speaker 1:</span>
                    <p className="text-sm text-[#202438]">
                      "{ADV_LISTENING_READING_C1_DATA.part1Listening.exampleScenario.speaker1}"
                    </p>
                    <p className="text-[#73798b] text-[11px]">
                      {ADV_LISTENING_READING_C1_DATA.part1Listening.exampleScenario.speaker1Hindi}
                    </p>
                  </div>

                  <div className="bg-white rounded-lg p-3 border border-[#e2e4ea]">
                    <span className="font-bold text-purple-700 block">Speaker 2:</span>
                    <p className="text-sm text-[#202438]">
                      "{ADV_LISTENING_READING_C1_DATA.part1Listening.exampleScenario.speaker2}"
                    </p>
                    <p className="text-[#73798b] text-[11px]">
                      {ADV_LISTENING_READING_C1_DATA.part1Listening.exampleScenario.speaker2Hindi}
                    </p>
                  </div>
                </div>

                {/* 4 Questions Checklist */}
                <div className="pt-2">
                  <span className="text-xs font-bold text-[#202438] block mb-2">
                    A Good Listener Should Deduce (एक अच्छे श्रोता को क्या समझना चाहिए):
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {ADV_LISTENING_READING_C1_DATA.part1Listening.exampleScenario.listenerChecklist.map((item) => (
                      <div key={item.id} className="bg-white rounded-lg p-3 border border-indigo-100 space-y-1">
                        <p className="font-bold text-[#202438]">{item.qEnglish}</p>
                        <p className="text-[11px] text-[#73798b]">{item.qHindi}</p>
                        <p className="text-xs font-semibold text-emerald-700 pt-1 border-t border-[#f1f3f7]">
                          ✓ {item.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Important Advanced Listening Skills */}
            <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-6">
              <div className="border-b border-[#f1f3f7] pb-4">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                    PART 1 · SECTION 2
                  </span>
                  <h2 className="text-xl font-bold text-[#202438]">
                    2. Important Advanced Listening Skills (8 महत्वपूर्ण कौशल)
                  </h2>
                </div>
                <p className="text-xs text-[#73798b] mt-0.5">
                  Core competencies required to decipher tone, specific data, implicit thoughts, and regional accents.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {ADV_LISTENING_READING_C1_DATA.part1Listening.skills.map((s) => (
                  <div
                    key={s.id}
                    className="rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-4 flex flex-col justify-between space-y-2 hover:bg-white hover:border-[#5555d9]/40 transition-all shadow-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#5555d9]/10 text-xs font-bold text-[#5555d9]">
                          0{s.id}
                        </span>
                        <button
                          type="button"
                          onClick={() => speakText(`${s.skillEnglish}. ${s.meaningEnglish}`)}
                          className="text-[#73798b] hover:text-[#5555d9] transition-colors cursor-pointer"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <h3 className="text-xs font-bold text-[#202438]">{s.skillEnglish}</h3>
                      <p className="text-[11px] text-[#5555d9] font-medium">{s.skillHindi}</p>
                    </div>

                    <div className="rounded-lg bg-white border border-[#e2e4ea] p-2 text-[11px] space-y-0.5">
                      <p className="text-[#202438] font-medium">{s.meaningEnglish}</p>
                      <p className="text-[#73798b]">{s.meaningHindi}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Important Listening Activities */}
            <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-6">
              <div className="border-b border-[#f1f3f7] pb-4">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                    PART 1 · SECTION 3
                  </span>
                  <h2 className="text-xl font-bold text-[#202438]">
                    3. Important Listening Activities (6 प्रमुख श्रवण गतिविधियाँ)
                  </h2>
                </div>
                <p className="text-xs text-[#73798b] mt-0.5">
                  High-yield exercises for news broadcasts, interviews, podcasts, academic lectures, and debates.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {ADV_LISTENING_READING_C1_DATA.part1Listening.activities.map((act) => (
                  <div
                    key={act.id}
                    className="rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-4.5 space-y-2 hover:border-[#5555d9]/40 hover:bg-white transition-all shadow-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                        {act.titleEnglish}
                      </span>
                      <button
                        type="button"
                        onClick={() => speakText(`${act.titleEnglish}. ${act.descEnglish}`)}
                        className="text-[#73798b] hover:text-[#5555d9] transition-colors cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <h3 className="text-xs font-bold text-[#202438]">{act.titleHindi}</h3>
                    <p className="text-xs text-[#50576b] leading-relaxed">{act.descEnglish}</p>
                    <p className="text-[11px] text-[#73798b] italic">{act.descHindi}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 4 & 5. Advanced Listening Example & Comprehension Questions */}
            <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-6">
              <div className="border-b border-[#f1f3f7] pb-4 flex items-center justify-between flex-wrap gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                      PART 1 · SECTION 4 & 5
                    </span>
                    <h2 className="text-xl font-bold text-[#202438]">
                      4. Advanced Listening Audio & Comprehension (श्रवण पाठ एवं प्रश्न)
                    </h2>
                  </div>
                  <p className="text-xs text-[#50576b] mt-1 font-semibold">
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
                    className="flex items-center gap-1.5 rounded-lg border border-[#e2e4ea] bg-white px-3 py-1.5 text-xs font-bold text-[#50576b] hover:border-[#5555d9] hover:text-[#5555d9] transition-colors cursor-pointer"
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
                    className="flex items-center gap-1.5 rounded-lg bg-[#5555d9] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#4343b2] transition-colors cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Natural Speed</span>
                  </button>
                </div>
              </div>

              {/* Transcript bilingual cards */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-xl border border-indigo-100 bg-indigo-50/20 p-5 space-y-2">
                  <span className="text-xs font-bold text-[#5555d9] uppercase tracking-wider block">
                    English Audio Transcript
                  </span>
                  <div className="text-xs text-[#202438] leading-relaxed whitespace-pre-line space-y-2">
                    {ADV_LISTENING_READING_C1_DATA.part1Listening.exampleLecture.transcriptEnglish}
                  </div>
                </div>

                <div className="rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-5 space-y-2">
                  <span className="text-xs font-bold text-[#50576b] uppercase tracking-wider block">
                    हिंदी अनुवाद
                  </span>
                  <div className="text-xs text-[#50576b] leading-relaxed whitespace-pre-line space-y-2">
                    {ADV_LISTENING_READING_C1_DATA.part1Listening.exampleLecture.transcriptHindi}
                  </div>
                </div>
              </div>

              {/* 5 Comprehension Questions */}
              <div className="space-y-3 pt-3 border-t border-[#f1f3f7]">
                <h3 className="text-sm font-bold text-[#202438]">
                  Listening Comprehension Questions (5 बोधगम्यता प्रश्न):
                </h3>
                <div className="space-y-3">
                  {ADV_LISTENING_READING_C1_DATA.part1Listening.exampleLecture.questions.map((q) => {
                    const isRevealed = revealedListeningQuestions[q.id];

                    return (
                      <div
                        key={q.id}
                        className="rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-4 space-y-2 text-xs"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-bold text-[#202438] text-sm">{q.questionEnglish}</p>
                            <p className="text-[#73798b]">{q.questionHindi}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleListeningQuestion(q.id)}
                            className="text-[#5555d9] hover:underline cursor-pointer shrink-0 text-xs font-bold"
                          >
                            {isRevealed ? 'Hide Answer' : 'Reveal Model Answer'}
                          </button>
                        </div>

                        {isRevealed && (
                          <div className="rounded-lg bg-white border border-emerald-200 p-3 text-xs space-y-1">
                            <p className="font-bold text-emerald-800">
                              Answer: {q.modelAnswerEnglish}
                            </p>
                            <p className="text-[#50576b] text-[11px]">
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
            <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-6">
              <div className="border-b border-[#f1f3f7] pb-4">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                    PART 1 · SECTION 6
                  </span>
                  <h2 className="text-xl font-bold text-[#202438]">
                    6. Advanced Listening Practice Topics (10 महत्वपूर्ण विषय)
                  </h2>
                </div>
                <p className="text-xs text-[#73798b] mt-0.5">
                  Curated academic and geopolitical topics for listening comprehension drills in the language lab.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {ADV_LISTENING_READING_C1_DATA.part1Listening.practiceTopics.map((item) => (
                  <div
                    key={item.id}
                    className="group rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-3.5 space-y-1.5 flex flex-col justify-between hover:border-[#5555d9]/40 hover:bg-white transition-all shadow-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#5555d9]/10 text-[10px] font-bold text-[#5555d9]">
                          {item.id}
                        </span>
                        <button
                          type="button"
                          onClick={() => speakText(item.topicEnglish)}
                          className="text-[#73798b] group-hover:text-[#5555d9] transition-colors cursor-pointer"
                        >
                          <Volume2 className="h-3 w-3" />
                        </button>
                      </div>
                      <h3 className="text-xs font-bold text-[#202438]">{item.topicEnglish}</h3>
                    </div>
                    <p className="text-[11px] text-[#73798b]">{item.topicHindi}</p>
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
            <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-6">
              <div className="border-b border-[#f1f3f7] pb-4">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                    PART 2 · SECTION 1
                  </span>
                  <h2 className="text-xl font-bold text-[#202438]">
                    1. What is Advanced Reading? (उन्नत पठन कौशल क्या है?)
                  </h2>
                </div>
                <p className="text-xs text-[#73798b] mt-0.5">
                  Critical text interrogation: analyzing rhetoric, discerning implicit biases, and synthesizing arguments.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#5555d9] uppercase tracking-wider">
                      English Explanation
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        speakText(ADV_LISTENING_READING_C1_DATA.part2Reading.definitionEnglish)
                      }
                      className="text-[#73798b] hover:text-[#5555d9] transition-colors cursor-pointer"
                      title="Listen"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-sm text-[#202438] leading-relaxed">
                    {ADV_LISTENING_READING_C1_DATA.part2Reading.definitionEnglish}
                  </p>
                </div>

                <div className="rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-5 space-y-2">
                  <span className="text-xs font-bold text-[#50576b] uppercase tracking-wider">
                    हिंदी में समझें
                  </span>
                  <p className="text-sm text-[#202438] leading-relaxed">
                    {ADV_LISTENING_READING_C1_DATA.part2Reading.definitionHindi}
                  </p>
                </div>
              </div>
            </div>

            {/* 2 & 3. 10 Skills & 5 Important Techniques */}
            <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-6">
              <div className="border-b border-[#f1f3f7] pb-4">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                    PART 2 · SECTION 2 & 3
                  </span>
                  <h2 className="text-xl font-bold text-[#202438]">
                    2 & 3. Advanced Reading Skills & Techniques (कौशल एवं तकनीकें)
                  </h2>
                </div>
                <p className="text-xs text-[#73798b] mt-0.5">
                  Methodologies for Skimming, Scanning, Close Reading, Critical Reading, and Inferential Reading.
                </p>
              </div>

              {/* 5 Techniques Cards */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-[#202438]">
                  5 Core Reading Techniques (पठन की 5 तकनीकें):
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {ADV_LISTENING_READING_C1_DATA.part2Reading.techniques.map((tech) => (
                    <div
                      key={tech.id}
                      className="rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-3.5 space-y-1.5 flex flex-col justify-between hover:bg-white hover:border-[#5555d9]/40 transition-all shadow-xs"
                    >
                      <div>
                        <span className="rounded bg-[#5555d9] px-2 py-0.5 text-[10px] font-bold text-white block w-fit mb-1">
                          TECH 0{tech.id}
                        </span>
                        <h4 className="text-xs font-bold text-[#202438]">{tech.titleEnglish}</h4>
                      </div>
                      <div className="text-[11px] space-y-1">
                        <p className="text-[#50576b] leading-tight">{tech.descEnglish}</p>
                        <p className="text-[#73798b] italic">{tech.descHindi}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 10 Reading Skills Grid */}
              <div className="space-y-3 pt-3 border-t border-[#f1f3f7]">
                <h3 className="text-sm font-bold text-[#202438]">
                  10 Advanced Reading Skills (10 मुख्य कौशल):
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                  {ADV_LISTENING_READING_C1_DATA.part2Reading.skills.map((s) => (
                    <div
                      key={s.id}
                      className="rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-3 space-y-1 hover:bg-white transition-all"
                    >
                      <span className="text-[10px] font-bold text-[#5555d9]">0{s.id}.</span>
                      <h4 className="font-bold text-[#202438]">{s.skillEnglish}</h4>
                      <p className="text-[11px] text-[#5555d9]">{s.skillHindi}</p>
                      <p className="text-[10px] text-[#73798b] pt-1 border-t border-[#f1f3f7]">
                        {s.meaningEnglish}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 4, 5, 6. Passages 1, 2, 3 Studio */}
            <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-6">
              <div className="border-b border-[#f1f3f7] pb-4 flex items-center justify-between flex-wrap gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                      PART 2 · SECTIONS 4, 5 & 6
                    </span>
                    <h2 className="text-xl font-bold text-[#202438]">
                      Advanced Reading Passages & Exercises (3 गहन पाठ)
                    </h2>
                  </div>
                  <p className="text-xs text-[#73798b] mt-0.5">
                    Multi-tier passages covering workplace evolution, critical media evaluation, and environmental stewardship.
                  </p>
                </div>

                {/* Passage Switcher */}
                <div className="flex items-center gap-1 rounded-xl bg-[#f1f3f7] p-1 text-xs font-semibold">
                  {ADV_LISTENING_READING_C1_DATA.part2Reading.passages.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setActivePassageId(p.id)}
                      className={`rounded-lg px-3 py-1 transition-all cursor-pointer ${
                        activePassageId === p.id
                          ? 'bg-white text-[#5555d9] shadow-xs'
                          : 'text-[#73798b] hover:text-[#202438]'
                      }`}
                    >
                      Passage {p.id}: {p.topicEnglish.split(' ')[1] || p.topicEnglish}
                    </button>
                  ))}
                </div>
              </div>

              {/* Active Passage Header */}
              <div className="rounded-xl border border-indigo-100 bg-indigo-50/30 p-4 flex items-center justify-between flex-wrap gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#5555d9] px-2 py-0.5 text-[10px] font-bold text-white">
                      PASSAGE 0{currentPassage.id}
                    </span>
                    <span className="rounded border border-indigo-200 bg-white px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                      Level: {currentPassage.levelTag}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#202438] mt-1">
                    {currentPassage.topicEnglish}{' '}
                    <span className="text-xs font-semibold text-[#5555d9]">
                      ({currentPassage.topicHindi})
                    </span>
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => speakText(currentPassage.passageEnglish)}
                  className="flex items-center gap-1.5 rounded-lg bg-[#5555d9] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#4343b2] transition-colors cursor-pointer"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Listen to Passage</span>
                </button>
              </div>

              {/* Passage Text Comparison */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-xl border border-[#e2e4ea] bg-white p-5 space-y-2">
                  <span className="text-xs font-bold text-[#5555d9] uppercase tracking-wider block">
                    English Text
                  </span>
                  <div className="text-xs text-[#202438] leading-relaxed whitespace-pre-line space-y-2">
                    {currentPassage.passageEnglish}
                  </div>
                </div>

                <div className="rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-5 space-y-2">
                  <span className="text-xs font-bold text-[#50576b] uppercase tracking-wider block">
                    हिंदी अनुवाद
                  </span>
                  <div className="text-xs text-[#50576b] leading-relaxed whitespace-pre-line space-y-2">
                    {currentPassage.passageHindi}
                  </div>
                </div>
              </div>

              {/* Vocabulary Table */}
              <div className="space-y-2 pt-2">
                <h4 className="text-xs font-bold text-[#202438] flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4 text-[#5555d9]" />
                  <span>Key Vocabulary for Passage {currentPassage.id} (शब्दावली):</span>
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 text-xs">
                  {currentPassage.vocabulary.map((v) => (
                    <div key={v.id} className="rounded-lg border border-[#e2e4ea] bg-[#f8f9fb] p-2 flex items-center justify-between">
                      <div>
                        <p className="font-bold text-[#202438]">{v.word}</p>
                        <p className="text-[11px] text-[#5555d9]">{v.hindiMeaning}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakText(v.word)}
                        className="text-[#73798b] hover:text-[#5555d9] cursor-pointer"
                      >
                        <Volume2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Comprehension Questions */}
              <div className="space-y-3 pt-3 border-t border-[#f1f3f7]">
                <h4 className="text-sm font-bold text-[#202438]">
                  Passage {currentPassage.id} Comprehension Questions (5 प्रश्न):
                </h4>
                <div className="space-y-3">
                  {currentPassage.questions.map((q) => {
                    const key = `${currentPassage.id}_${q.id}`;
                    const isRevealed = revealedPassageQuestions[key];

                    return (
                      <div
                        key={q.id}
                        className="rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-4 space-y-2 text-xs"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-bold text-[#202438] text-sm">{q.questionEnglish}</p>
                            <p className="text-[#73798b]">{q.questionHindi}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => togglePassageQuestion(currentPassage.id, q.id)}
                            className="text-[#5555d9] hover:underline cursor-pointer shrink-0 text-xs font-bold"
                          >
                            {isRevealed ? 'Hide Answer' : 'Reveal Model Answer'}
                          </button>
                        </div>

                        {isRevealed && (
                          <div className="rounded-lg bg-white border border-emerald-200 p-3 text-xs space-y-1">
                            <p className="font-bold text-emerald-800">
                              Answer: {q.modelAnswerEnglish}
                            </p>
                            <p className="text-[#50576b] text-[11px]">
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
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════
            ── TAB 3: CONTRAST MATRIX & LAB ACTIVITIES ──
           ══════════════════════════════════════════════════════════════ */}
        {activeMajorSection === 'comparison' && (
          <div className="space-y-8">
            {/* Section 7: Listening vs Reading Comparison */}
            <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-6">
              <div className="border-b border-[#f1f3f7] pb-4">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                    SECTION 7
                  </span>
                  <h2 className="text-xl font-bold text-[#202438]">
                    7. Advanced Listening vs Advanced Reading (तुलनात्मक विश्लेषण)
                  </h2>
                </div>
                <p className="text-xs text-[#73798b] mt-0.5">
                  Structural comparison between auditory processing and textual comprehension skills.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#f8f9fb] border-b border-[#e2e4ea] text-[#50576b] uppercase text-[11px]">
                    <tr>
                      <th className="py-3 px-4 font-bold text-indigo-700 bg-indigo-50/50">
                        Advanced Listening (उन्नत श्रवण)
                      </th>
                      <th className="py-3 px-4 font-bold text-purple-700 bg-purple-50/50">
                        Advanced Reading (उन्नत पठन)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f1f3f7]">
                    {ADV_LISTENING_READING_C1_DATA.comparison.map((item) => (
                      <tr key={item.id} className="hover:bg-[#fbfbfe] transition-colors">
                        <td className="py-3 px-4 font-semibold text-[#202438] bg-indigo-50/20">
                          • {item.listeningAspect}
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#202438] bg-purple-50/20">
                          • {item.readingAspect}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Section 8: Lab Assessment Activities */}
            <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-6">
              <div className="border-b border-[#f1f3f7] pb-4">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                    SECTION 8
                  </span>
                  <h2 className="text-xl font-bold text-[#202438]">
                    8. Advanced Listening and Reading Assessment Activities (10 प्रयोगशाला गतिविधियाँ)
                  </h2>
                </div>
                <p className="text-xs text-[#73798b] mt-0.5">
                  Assessment activities calibrated for English Language Lab evaluation.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {ADV_LISTENING_READING_C1_DATA.assessmentActivities.map((act) => (
                  <div
                    key={act.id}
                    className="rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-3.5 flex items-center justify-between gap-3 hover:bg-white hover:border-[#5555d9]/40 transition-all shadow-xs"
                  >
                    <div>
                      <span className="rounded bg-[#5555d9]/10 text-[#5555d9] px-2 py-0.5 text-[10px] font-bold">
                        ACTIVITY 0{act.id}
                      </span>
                      <h4 className="text-sm font-bold text-[#202438] mt-1">{act.activity}</h4>
                      <p className="text-[#50576b] font-medium">{act.taskEnglish}</p>
                      <p className="text-[11px] text-[#73798b]">{act.taskHindi}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════
            ── TAB 4: STUDENT PRACTICE TASKS ──
           ══════════════════════════════════════════════════════════════ */}
        {activeMajorSection === 'tasks' && (
          <div className="space-y-8">
            <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-6">
              <div className="border-b border-[#f1f3f7] pb-4 flex items-center justify-between flex-wrap gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                      SECTION 9
                    </span>
                    <h2 className="text-xl font-bold text-[#202438]">
                      9. Student Practice Tasks (विद्यार्थी अभ्यास कार्य)
                    </h2>
                  </div>
                  <p className="text-xs text-[#73798b] mt-0.5">
                    Complete all 5 listening and reading synthesis assignments.
                  </p>
                </div>

                <span className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800">
                  {completedCount} / {ADV_LISTENING_READING_C1_DATA.studentTasks.length} Completed
                </span>
              </div>

              <div className="space-y-4">
                {ADV_LISTENING_READING_C1_DATA.studentTasks.map((task) => {
                  const isDone = completedStudentTasks[task.id];

                  return (
                    <div
                      key={task.id}
                      className={`rounded-xl border p-4.5 space-y-3 transition-all ${
                        isDone
                          ? 'border-emerald-200 bg-emerald-50/20'
                          : 'border-[#e2e4ea] bg-[#f8f9fb]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => toggleTaskDone(task.id)}
                            className="text-[#5555d9] hover:text-[#4343b2] transition-colors cursor-pointer"
                          >
                            {isDone ? (
                              <CheckSquare className="h-5 w-5 text-emerald-600" />
                            ) : (
                              <Square className="h-5 w-5 text-[#73798b]" />
                            )}
                          </button>
                          <div>
                            <h3 className="text-sm font-bold text-[#202438]">
                              {task.titleEnglish}
                            </h3>
                            <p className="text-xs text-[#5555d9] font-medium">
                              {task.titleHindi}
                            </p>
                          </div>
                        </div>

                        <span className="text-[11px] font-semibold text-[#73798b]">
                          {isDone ? 'Marked Complete ✓' : 'Incomplete'}
                        </span>
                      </div>

                      <div className="bg-white rounded-lg p-3 border border-[#e2e4ea] text-xs space-y-0.5">
                        <p className="font-semibold text-[#202438]">{task.instructionEnglish}</p>
                        <p className="text-[#73798b]">{task.instructionHindi}</p>
                      </div>

                      {/* Notepad for student response */}
                      <textarea
                        rows={2}
                        value={studentTaskResponses[task.id] || ''}
                        onChange={(e) =>
                          setStudentTaskResponses((prev) => ({
                            ...prev,
                            [task.id]: e.target.value,
                          }))
                        }
                        placeholder="Write your analysis notes, key points, or summary here..."
                        className="w-full rounded-lg border border-[#e2e4ea] bg-white px-3 py-2 text-xs text-[#202438] focus:border-[#5555d9] focus:outline-none"
                      />
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={handleSubmitTasks}
                  disabled={tasksSubmitted}
                  className="flex items-center gap-2 rounded-xl bg-[#5555d9] px-6 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#4343b2] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <CheckCheck className="h-4 w-4" />
                  <span>
                    {tasksSubmitted ? 'Tasks Submitted ✓' : `Submit Practice Portfolio (${completedCount}/5)`}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}

        <LessonSaveExitFooter
          lessonTitle="Advanced Listening and Reading"
          onCheckPendingTasks={() => {
            if (!tasksSubmitted) {
              return {
                hasPending: true,
                message: 'Task pending of this lesson: Please complete practice tasks and click "Submit Practice Portfolio".',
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

