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
  Layers,
  FileText,
  ListFilter,
  GraduationCap,
  Plane,
  Briefcase,
  Tv,
  ShoppingBag,
  MessageCircle,
  Globe,
  Radio,
  Headphones,
  Link as LinkIcon,
  Gauge,
  Mic,
  Hash,
  UserCheck,
  Edit3,
  Users,
  HeartHandshake,
} from 'lucide-react';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/b2_u03_authentic_listening).
// Original import, kept for reference:
// import {
//   AUTHENTIC_LISTENING_B2_DATA,
//   type MasterclassVideo,
//   type AuthenticScenarioExample,
// } from './authenticListeningB2Data';
import { studentTelemetry } from '../../lib/student-telemetry';
import { recordExerciseAttempt } from './resultTracker';
import { LessonSaveExitFooter } from './LessonSaveExitFooter';
import { LessonContentGate } from './content/LessonContentGate';
import type { MasterclassVideo, AuthenticScenarioExample, AuthenticListeningB2DataContent } from './content/types/authenticListeningB2Data';

interface AuthenticListeningB2LessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  studentId?: string;
  studentName?: string;
}

function AuthenticListeningB2LessonViewContent({
  onBackToDashboard,
  onSaveAndExit,
  studentId,
  studentName,
  content,
}: AuthenticListeningB2LessonViewProps & { content: AuthenticListeningB2LessonViewBlocks }) {
  const { AUTHENTIC_LISTENING_B2_DATA } = content;
  // ── Video State (2 Masterclass Slots) ──
  const [selectedVideoSlot, setSelectedVideoSlot] = useState<1 | 2>(1);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [isVideoMuted, setIsVideoMuted] = useState<boolean>(false);
  const [videoProgress, setVideoProgress] = useState<number>(0);
  const [videoDuration, setVideoDuration] = useState<number>(0);

  // ── Speech Synthesis State ──
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [currentAudioText, setCurrentAudioText] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<0.75 | 1 | 1.25>(1);

  // ── Active Scenario Tab ──
  const [selectedScenarioIdx, setSelectedScenarioIdx] = useState<number>(0);

  // ── Interactive Scenario Quiz State ──
  // scenarioId -> { questionId: selectedOption }
  const [scenarioAnswers, setScenarioAnswers] = useState<Record<number, Record<number, string>>>({});
  const [scenarioSubmitted, setScenarioSubmitted] = useState<Record<number, boolean>>({});

  const activeVideo = useMemo(() => {
    return (
      AUTHENTIC_LISTENING_B2_DATA.masterclassVideos.find(
        (v) => v.slotNumber === selectedVideoSlot
      ) || AUTHENTIC_LISTENING_B2_DATA.masterclassVideos[0]
    );
  }, [selectedVideoSlot]);

  const activeScenario = AUTHENTIC_LISTENING_B2_DATA.scenarios[selectedScenarioIdx] || AUTHENTIC_LISTENING_B2_DATA.scenarios[0];

  // ── Speech Synthesis Helpers ──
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

  // ── Video Player Controls ──
  const toggleVideoPlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current
        .play()
        .then(() => setIsVideoPlaying(true))
        .catch(() => {});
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
    videoRef.current
      .play()
      .then(() => setIsVideoPlaying(true))
      .catch(() => {});
  };

  // Reset video when switching masterclass slot
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
      setIsVideoPlaying(false);
      setVideoProgress(0);
    }
  }, [selectedVideoSlot]);

  // ── Scenario Quiz Handlers ──
  const handleSelectScenarioOption = (scenarioId: number, qId: number, option: string) => {
    if (scenarioSubmitted[scenarioId]) return;
    setScenarioAnswers((prev) => ({
      ...prev,
      [scenarioId]: {
        ...(prev[scenarioId] || {}),
        [qId]: option,
      },
    }));
  };

  const handleSubmitScenarioQuiz = (scenario: AuthenticScenarioExample) => {
    const answers = scenarioAnswers[scenario.id] || {};
    let score = 0;
    scenario.questions.forEach((q) => {
      if (answers[q.id] === q.correctAnswer) score++;
    });

    setScenarioSubmitted((prev) => ({ ...prev, [scenario.id]: true }));

    const total = scenario.questions.length;
    const pct = Math.round((score / total) * 100);
    recordExerciseAttempt({
      spaceId: '05_level_b2_upper_intermediate',
      spaceName: 'Level B2 Upper Intermediate',
      unitName: 'Authentic Listening',
      topicName: `Authentic Listening: ${scenario.titleEnglish}`,
      category: 'Authentic Audio Listening Lab',
      score,
      total,
      percentage: pct,
      difficulty: 'B2 Upper-Intermediate',
      cefrLevel: 'B2',
      timeSpentSeconds: 120,
      weakAreas: scenario.questions
        .filter((q) => answers[q.id] !== q.correctAnswer)
        .map((q) => q.question),
      recommendations: pct >= 80 ? 'Mastery of authentic fast speech comprehension.' : 'Re-listen to real-world audio at 0.85× and focus on reduced vowels.',
      teacherNotes: `Scenario comprehension completed: ${score}/${total} (${pct}%).`,
      errors: scenario.questions
        .filter((q) => answers[q.id] !== q.correctAnswer)
        .map((q) => ({
          prompt: q.question,
          given: answers[q.id] || 'Not answered',
          correct: q.correctAnswer,
          explanation: q.explanation,
        })),
    });

    try {
      studentTelemetry.log({
        kind: 'TEST_FINISH',
        title: `Authentic Listening: Scenario ${scenario.id} - ${scenario.titleEnglish}`,
        category: 'Authentic Listening Comprehension',
        score,
        total: scenario.questions.length,
        percentage: Math.round((score / scenario.questions.length) * 100),
        payload: {
          scenarioId: scenario.id,
          scenarioTitle: scenario.titleEnglish,
          score,
          total: scenario.questions.length,
          studentId: studentId || 'anonymous',
          studentName: studentName || 'Student',
        },
      });
    } catch {
      // ignore
    }
  };

  const handleResetScenarioQuiz = (scenarioId: number) => {
    setScenarioAnswers((prev) => ({ ...prev, [scenarioId]: {} }));
    setScenarioSubmitted((prev) => ({ ...prev, [scenarioId]: false }));
  };

  // Active scenario score stats
  const activeScenarioAnswers = scenarioAnswers[activeScenario.id] || {};
  const isCurrentScenarioSubmitted = Boolean(scenarioSubmitted[activeScenario.id]);
  const activeScenarioScore = useMemo(() => {
    let score = 0;
    activeScenario.questions.forEach((q) => {
      if (activeScenarioAnswers[q.id] === q.correctAnswer) score++;
    });
    return score;
  }, [activeScenario, activeScenarioAnswers]);

  // Helper to render icon by name
  const renderScenarioIcon = (iconName: string, className = 'h-5 w-5') => {
    switch (iconName) {
      case 'MessageCircle':
        return <MessageCircle className={className} />;
      case 'Plane':
        return <Plane className={className} />;
      case 'Briefcase':
        return <Briefcase className={className} />;
      case 'Tv':
        return <Tv className={className} />;
      case 'GraduationCap':
        return <GraduationCap className={className} />;
      case 'ShoppingBag':
        return <ShoppingBag className={className} />;
      default:
        return <Headphones className={className} />;
    }
  };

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
                {AUTHENTIC_LISTENING_B2_DATA.level}
              </span>
              <h1 className="text-sm font-bold text-student-ink">
                {AUTHENTIC_LISTENING_B2_DATA.title}
              </h1>
              <span className="text-xs text-student-muted">
                ({AUTHENTIC_LISTENING_B2_DATA.hindiTitle})
              </span>
            </div>
          </div>
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-3">
          {/* Speech speed selector */}
          <div className="flex items-center gap-1 bg-student-canvas rounded-lg p-0.5 text-[11px] font-medium text-student-muted">
            <span className="px-1 text-[10px] text-student-muted">Audio Speed:</span>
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
        {/* ── SECTION 0: TWO VIDEO MASTERCLASS SLOTS ── */}
        <div className="overflow-hidden rounded-2xl border border-student-border bg-white shadow-xs">
          {/* Video Slots Tab Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-student-border bg-student-canvas px-5 py-3 gap-3">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-student-primary/10 p-2 text-student-primary">
                <VideoIcon className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-student-ink">
                  Authentic Listening Masterclasses (2 Video Labs)
                </h3>
                <p className="text-xs text-student-muted">
                  Select Masterclass 1 or Masterclass 2 to watch in-depth spoken English analysis.
                </p>
              </div>
            </div>

            {/* Video Slot Selector Buttons */}
            <div className="flex items-center gap-2 bg-student-canvas p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setSelectedVideoSlot(1)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  selectedVideoSlot === 1
                    ? 'bg-white text-student-primary shadow-xs font-bold'
                    : 'text-student-muted hover:text-student-ink'
                }`}
              >
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-student-primary text-[9px] font-bold text-white">
                  1
                </span>
                <span>Masterclass 1: Natural Speed & Accents</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedVideoSlot(2)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  selectedVideoSlot === 2
                    ? 'bg-white text-student-primary shadow-xs font-bold'
                    : 'text-student-muted hover:text-student-ink'
                }`}
              >
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-student-primary text-[9px] font-bold text-white">
                  2
                </span>
                <span>Masterclass 2: Announcements & News</span>
              </button>
            </div>
          </div>

          {/* Active Video Player Screen */}
          <div className="relative aspect-video w-full bg-[#12131a] overflow-hidden">
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              src={activeVideo.primarySrc}
              onTimeUpdate={handleVideoTimeUpdate}
              onEnded={() => setIsVideoPlaying(false)}
            />

            {!isVideoPlaying && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/55 backdrop-blur-xs p-6 text-center">
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold text-white mb-3 backdrop-blur-md">
                  {activeVideo.tag} · {activeVideo.durationText}
                </span>
                <button
                  type="button"
                  onClick={toggleVideoPlay}
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-student-primary text-white shadow-xl hover:scale-110 hover:bg-student-primary-hover transition-all cursor-pointer"
                >
                  <Play className="h-7 w-7 ml-1" />
                </button>
                <h4 className="mt-4 text-base font-bold text-white">
                  {activeVideo.title}
                </h4>
                <p className="text-xs text-white/80 max-w-lg mt-1">
                  {activeVideo.description}
                </p>
              </div>
            )}

            {/* Video Controls Bar */}
            <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/85 via-black/40 to-transparent p-4 flex items-center gap-3 text-white">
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

          <div className="p-4 bg-student-canvas border-t border-student-border flex items-center justify-between text-xs text-student-muted">
            <span className="font-semibold text-student-ink">
              {activeVideo.hindiTitle}
            </span>
            <span>Duration: {activeVideo.durationText}</span>
          </div>
        </div>

        {/* ── SECTION 1: EXPLANATION (व्याख्या) ── */}
        <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-student-border pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                  SECTION 1
                </span>
                <h2 className="text-xl font-bold text-student-ink">
                  What is Authentic Listening? (व्याख्या)
                </h2>
              </div>
              <p className="text-xs text-student-muted mt-0.5">
                Understand the difference between scripted textbook dialogues and natural spoken English.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                speakText(
                  `${AUTHENTIC_LISTENING_B2_DATA.explanation.definitionEnglish} ${AUTHENTIC_LISTENING_B2_DATA.explanation.keyDifferentiatorEnglish}`
                )
              }
              className="shrink-0 flex items-center gap-2 rounded-xl bg-student-primary/10 border border-student-primary/20 px-3.5 py-2 text-xs font-bold text-student-primary hover:bg-student-primary/20 transition-all cursor-pointer self-start sm:self-center"
            >
              <Volume2 className="h-4 w-4" />
              <span>Listen to Definition</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* English Definition */}
            <div className="rounded-xl border border-student-border bg-student-canvas p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-student-muted uppercase tracking-wider">
                <BookOpen className="h-4 w-4 text-student-primary" />
                <span>English Definition</span>
              </div>
              <p className="text-sm font-semibold text-student-ink leading-relaxed">
                {AUTHENTIC_LISTENING_B2_DATA.explanation.definitionEnglish}
              </p>
              <div className="rounded-lg bg-white border border-student-border p-3 text-xs text-student-muted">
                💡 <span className="font-semibold text-student-ink">Key Characteristic:</span>{' '}
                {AUTHENTIC_LISTENING_B2_DATA.explanation.keyDifferentiatorEnglish}
              </div>
            </div>

            {/* Hindi Translation */}
            <div className="rounded-xl border border-amber-200/70 bg-amber-50/40 p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-900 uppercase tracking-wider">
                <Sparkles className="h-4 w-4 text-amber-600" />
                <span>हिंदी व्याख्या</span>
              </div>
              <p className="text-sm font-semibold text-student-ink leading-relaxed">
                {AUTHENTIC_LISTENING_B2_DATA.explanation.definitionHindi}
              </p>
              <div className="rounded-lg bg-white/90 border border-amber-200 p-3 text-xs text-student-muted">
                💡 <span className="font-semibold text-amber-900">मुख्य अंतर:</span>{' '}
                {AUTHENTIC_LISTENING_B2_DATA.explanation.keyDifferentiatorHindi}
              </div>
            </div>
          </div>
        </div>

        {/* ── SECTION 2: 6 EXAMPLES OF AUTHENTIC LISTENING (SCENARIO LAB) ── */}
        <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-student-border pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                SECTION 2
              </span>
              <h2 className="text-xl font-bold text-student-ink">
                Examples of Authentic Listening (6 Real-World Scenarios)
              </h2>
            </div>
            <p className="text-xs text-student-muted mt-0.5">
              Click on each scenario to listen to authentic dialogues with native ambient acoustics and answer comprehension questions.
            </p>
          </div>

          {/* Scenario Tabs (6 Scenarios) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {AUTHENTIC_LISTENING_B2_DATA.scenarios.map((sc, idx) => {
              const isSelected = selectedScenarioIdx === idx;
              const hasCompleted = Boolean(scenarioSubmitted[sc.id]);

              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    stopAudio();
                    setSelectedScenarioIdx(idx);
                  }}
                  className={`flex flex-col items-center justify-center text-center p-3 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-student-primary bg-student-primary text-white shadow-xs'
                      : hasCompleted
                      ? 'border-emerald-300 bg-emerald-50 text-student-primary'
                      : 'border-student-border bg-student-canvas text-student-muted hover:bg-student-soft/40 hover:text-student-ink'
                  }`}
                >
                  <div className={`mb-1.5 p-1.5 rounded-lg ${isSelected ? 'bg-white/20' : 'bg-white'}`}>
                    {renderScenarioIcon(sc.iconName, 'h-4 w-4')}
                  </div>
                  <span className="text-xs font-bold leading-tight line-clamp-1">
                    {sc.titleEnglish.split('. ')[1]}
                  </span>
                  <span className={`text-[10px] mt-0.5 ${isSelected ? 'text-white/80' : 'text-student-muted'}`}>
                    {sc.titleHindi}
                  </span>
                  {hasCompleted && (
                    <span className="mt-1 flex items-center gap-0.5 text-[9px] font-bold">
                      <CheckCircle2 className="h-2.5 w-2.5" /> Done
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Scenario Card */}
          <div className="rounded-xl border border-student-border bg-student-canvas p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-student-border pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-student-primary px-2 py-0.5 text-[10px] font-bold text-white">
                    SCENARIO 0{activeScenario.id}
                  </span>
                  <span className="rounded-md bg-white border border-student-border px-2 py-0.5 text-[10px] font-semibold text-student-primary">
                    {activeScenario.category}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-student-ink">
                  {activeScenario.titleEnglish} ({activeScenario.titleHindi})
                </h3>
                <p className="text-xs text-student-muted">
                  📍 <span className="font-semibold text-student-ink">Setting:</span> {activeScenario.setting} ·{' '}
                  <span className="font-semibold text-student-ink">Acoustics:</span> {activeScenario.ambientType}
                </p>
              </div>

              {/* Listen to Dialogue Button */}
              <button
                type="button"
                onClick={() => speakText(activeScenario.audioTranscript)}
                className="shrink-0 flex items-center gap-2 rounded-xl bg-student-primary px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover transition-all cursor-pointer self-start sm:self-center"
              >
                <Volume2 className="h-4 w-4" />
                <span>
                  {isPlayingAudio && currentAudioText === activeScenario.audioTranscript
                    ? 'Playing Audio...'
                    : 'Listen to Authentic Dialogue'}
                </span>
              </button>
            </div>

            {/* Audio Transcript & Translation */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-white border border-student-border p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-student-muted uppercase tracking-wider flex items-center gap-1.5">
                    <Headphones className="h-3.5 w-3.5 text-student-primary" />
                    <span>Spoken Audio Transcript</span>
                  </span>
                  <span className="text-[10px] text-student-muted">Speakers: {activeScenario.speakers.join(', ')}</span>
                </div>
                <p className="text-sm text-student-ink leading-relaxed font-medium bg-student-canvas p-3 rounded-lg border border-student-border">
                  "{activeScenario.audioTranscript}"
                </p>
              </div>

              <div className="rounded-xl bg-white border border-amber-200/80 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                    <span>हिंदी अनुवाद (Hindi Meaning)</span>
                  </span>
                </div>
                <p className="text-sm text-student-ink leading-relaxed bg-amber-50/30 p-3 rounded-lg border border-amber-100">
                  "{activeScenario.transcriptHindi}"
                </p>
              </div>
            </div>

            {/* Authentic Listening Pro Tip */}
            <div className="rounded-xl bg-linear-to-r from-student-soft/80 to-student-soft/80 border border-student-primary/25 p-4 flex items-start gap-3">
              <div className="rounded-lg bg-student-primary p-2 text-white shrink-0 mt-0.5">
                <Lightbulb className="h-4 w-4" />
              </div>
              <div className="space-y-0.5 text-xs">
                <h4 className="font-bold text-student-ink">
                  Authentic Listening Pro Tip (सुनने का विशेष सुझाव)
                </h4>
                <p className="text-student-muted">
                  {activeScenario.listeningTipEnglish}
                </p>
                <p className="text-student-muted">
                  {activeScenario.listeningTipHindi}
                </p>
              </div>
            </div>

            {/* Comprehension Check (2 Questions per scenario) */}
            <div className="rounded-xl bg-white border border-student-border p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-student-border pb-3">
                <h4 className="text-sm font-bold text-student-ink flex items-center gap-2">
                  <CheckCheck className="h-4 w-4 text-student-primary" />
                  <span>Comprehension Check: Scenario 0{activeScenario.id}</span>
                </h4>
                {isCurrentScenarioSubmitted ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                      Score: {activeScenarioScore} / {activeScenario.questions.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleResetScenarioQuiz(activeScenario.id)}
                      className="text-xs font-semibold text-student-muted hover:text-student-ink underline cursor-pointer"
                    >
                      Try Again
                    </button>
                  </div>
                ) : (
                  <span className="text-xs text-student-muted">
                    Answer both questions based on the dialogue
                  </span>
                )}
              </div>

              <div className="space-y-4">
                {activeScenario.questions.map((q, qIdx) => {
                  const userAnswer = activeScenarioAnswers[q.id];
                  const isCorrect = userAnswer === q.correctAnswer;

                  return (
                    <div key={q.id} className="space-y-2">
                      <p className="text-xs font-bold text-student-ink">
                        Q{qIdx + 1}: {q.question}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt) => {
                          const isThisSelected = userAnswer === opt;
                          const isThisCorrect = opt === q.correctAnswer;

                          let btnStyle = 'border-student-border bg-white text-student-ink hover:bg-student-canvas';

                          if (isCurrentScenarioSubmitted) {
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
                              disabled={isCurrentScenarioSubmitted}
                              onClick={() => handleSelectScenarioOption(activeScenario.id, q.id, opt)}
                              className={`rounded-xl border px-3 py-2 text-xs text-left transition-all cursor-pointer ${btnStyle}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {isCurrentScenarioSubmitted && (
                        <div className="text-[11px] text-student-muted bg-student-canvas p-2 rounded-lg border border-student-border">
                          💡 <span className="font-semibold text-student-primary">Explanation:</span> {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {!isCurrentScenarioSubmitted && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => handleSubmitScenarioQuiz(activeScenario)}
                    disabled={Object.keys(activeScenarioAnswers).length < activeScenario.questions.length}
                    className="flex items-center gap-2 rounded-xl bg-student-primary px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover disabled:opacity-40 transition-all cursor-pointer"
                  >
                    <CheckCheck className="h-4 w-4" />
                    <span>Submit Scenario 0{activeScenario.id} Answers</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── SECTION 3: IMPORTANT FEATURES OF AUTHENTIC LISTENING (मुख्य विशेषताएँ) ── */}
        <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-5">
          <div className="border-b border-student-border pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                SECTION 3
              </span>
              <h2 className="text-xl font-bold text-student-ink">
                Important Features of Authentic Listening (मुख्य विशेषताएँ)
              </h2>
            </div>
            <p className="text-xs text-student-muted mt-0.5">
              Natural spoken English contains unique acoustic and phonological properties absent in scripted textbook audio.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {AUTHENTIC_LISTENING_B2_DATA.features.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-student-border bg-student-canvas p-4 flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-student-primary/10 text-xs font-bold text-student-primary">
                      {item.id}
                    </span>
                    <span className="rounded-md bg-white border border-student-border px-2 py-0.5 text-[10px] font-bold text-student-muted">
                      Core Feature
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-student-ink">
                    {item.feature}
                  </h3>
                  <p className="text-xs text-student-primary font-medium mt-0.5">
                    {item.hindiExplanation}
                  </p>
                  <p className="text-xs text-student-muted mt-2 leading-relaxed">
                    {item.englishExplanation}
                  </p>
                </div>

                <div className="rounded-lg bg-white p-2.5 border border-student-border text-[11px] text-student-muted">
                  🗣️ <span className="font-semibold text-student-ink">Real-life example:</span> {item.exampleSpoken}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── SECTION 4: TYPES OF AUTHENTIC LISTENING ACTIVITIES (LANGUAGE LAB) ── */}
        <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-5">
          <div className="border-b border-student-border pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                SECTION 4
              </span>
              <h2 className="text-xl font-bold text-student-ink">
                Types of Authentic Listening Activities in an English Language Lab
              </h2>
            </div>
            <p className="text-xs text-student-muted mt-0.5">
              These 10 authentic listening tasks build professional, academic, and conversational auditory comprehension.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-student-canvas text-student-muted border-b border-student-border">
                  <th className="px-4 py-3 font-bold">#</th>
                  <th className="px-4 py-3 font-bold">Activity (गतिविधि)</th>
                  <th className="px-4 py-3 font-bold">Student Task (English)</th>
                  <th className="px-4 py-3 font-bold">हिंदी में कार्य</th>
                  <th className="px-4 py-3 font-bold">Lab Implementation Example</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-student-border">
                {AUTHENTIC_LISTENING_B2_DATA.labActivities.map((act) => (
                  <tr key={act.id} className="hover:bg-student-canvas transition-colors">
                    <td className="px-4 py-3 font-bold text-student-primary">
                      {act.id}
                    </td>
                    <td className="px-4 py-3 font-bold text-student-ink whitespace-nowrap">
                      {act.activity}
                    </td>
                    <td className="px-4 py-3 text-student-ink">
                      {act.studentTask}
                    </td>
                    <td className="px-4 py-3 text-student-primary font-medium">
                      {act.hindiTask}
                    </td>
                    <td className="px-4 py-3 text-student-muted italic">
                      {act.exampleExercise}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <LessonSaveExitFooter
          lessonTitle="Authentic Listening"
          onCheckPendingTasks={() => {
            if (!isCurrentScenarioSubmitted) {
              return {
                hasPending: true,
                message: `Task pending of this lesson: Please answer the questions and click "Submit Scenario 0${activeScenario.id} Answers".`,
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


type AuthenticListeningB2LessonViewBlocks = AuthenticListeningB2DataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function AuthenticListeningB2LessonView(props: AuthenticListeningB2LessonViewProps) {
  return (
    <LessonContentGate<AuthenticListeningB2LessonViewBlocks> lessonKey="b2_u03_authentic_listening">
      {(content) => <AuthenticListeningB2LessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
