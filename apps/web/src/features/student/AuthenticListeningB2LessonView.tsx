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
import {
  AUTHENTIC_LISTENING_B2_DATA,
  type MasterclassVideo,
  type AuthenticScenarioExample,
} from './authenticListeningB2Data';
import { studentTelemetry } from '../../lib/student-telemetry';
import { recordExerciseAttempt } from './resultTracker';
import { LessonSaveExitFooter } from './LessonSaveExitFooter';

interface AuthenticListeningB2LessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  studentId?: string;
  studentName?: string;
}

export function AuthenticListeningB2LessonView({
  onBackToDashboard,
  onSaveAndExit,
  studentId,
  studentName,
}: AuthenticListeningB2LessonViewProps) {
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
    <div className="flex-1 min-h-0 overflow-y-auto bg-[#f8f9fb] pb-24 text-[#202438]">
      {/* ── STICKY TOP APP BAR ── */}
      <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[#e2e4ea] bg-white/95 px-6 py-3.5 shadow-xs backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              stopAudio();
              onBackToDashboard();
            }}
            className="flex items-center gap-2 rounded-xl border border-[#d3d6e0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#50576b] hover:bg-[#f1f3f7] hover:text-[#202438] transition-all cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Dashboard</span>
          </button>
          <div className="h-4 w-px bg-[#e2e4ea]" />
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[#5555d9]/10 px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#5555d9] uppercase">
                {AUTHENTIC_LISTENING_B2_DATA.level}
              </span>
              <h1 className="text-sm font-bold text-[#202438]">
                {AUTHENTIC_LISTENING_B2_DATA.title}
              </h1>
              <span className="text-xs text-[#73798b]">
                ({AUTHENTIC_LISTENING_B2_DATA.hindiTitle})
              </span>
            </div>
          </div>
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-3">
          {/* Speech speed selector */}
          <div className="flex items-center gap-1 bg-[#f1f3f7] rounded-lg p-0.5 text-[11px] font-medium text-[#50576b]">
            <span className="px-1 text-[10px] text-[#73798b]">Audio Speed:</span>
            {([0.75, 1, 1.25] as const).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => setAudioSpeed(spd)}
                className={`rounded px-1.5 py-0.5 transition-all ${
                  audioSpeed === spd
                    ? 'bg-white font-bold text-[#5555d9] shadow-2xs'
                    : 'hover:text-[#202438]'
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
        <div className="overflow-hidden rounded-2xl border border-[#e2e4ea] bg-white shadow-xs">
          {/* Video Slots Tab Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#e2e4ea] bg-[#fafbfd] px-5 py-3 gap-3">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-[#5555d9]/10 p-2 text-[#5555d9]">
                <VideoIcon className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#202438]">
                  Authentic Listening Masterclasses (2 Video Labs)
                </h3>
                <p className="text-xs text-[#73798b]">
                  Select Masterclass 1 or Masterclass 2 to watch in-depth spoken English analysis.
                </p>
              </div>
            </div>

            {/* Video Slot Selector Buttons */}
            <div className="flex items-center gap-2 bg-[#f1f3f7] p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setSelectedVideoSlot(1)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  selectedVideoSlot === 1
                    ? 'bg-white text-[#5555d9] shadow-xs font-bold'
                    : 'text-[#73798b] hover:text-[#202438]'
                }`}
              >
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#5555d9] text-[9px] font-bold text-white">
                  1
                </span>
                <span>Masterclass 1: Natural Speed & Accents</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedVideoSlot(2)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  selectedVideoSlot === 2
                    ? 'bg-white text-[#5555d9] shadow-xs font-bold'
                    : 'text-[#73798b] hover:text-[#202438]'
                }`}
              >
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#5555d9] text-[9px] font-bold text-white">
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
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-[#5555d9] text-white shadow-xl hover:scale-110 hover:bg-[#4343c4] transition-all cursor-pointer"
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
                className="text-white hover:text-indigo-300 transition-colors cursor-pointer"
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
                className="flex-1 h-1.5 bg-white/30 rounded-lg appearance-none cursor-pointer accent-[#5555d9]"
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

          <div className="p-4 bg-[#fafbfd] border-t border-[#e2e4ea] flex items-center justify-between text-xs text-[#73798b]">
            <span className="font-semibold text-[#202438]">
              {activeVideo.hindiTitle}
            </span>
            <span>Duration: {activeVideo.durationText}</span>
          </div>
        </div>

        {/* ── SECTION 1: EXPLANATION (व्याख्या) ── */}
        <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#f1f3f7] pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                  SECTION 1
                </span>
                <h2 className="text-xl font-bold text-[#202438]">
                  What is Authentic Listening? (व्याख्या)
                </h2>
              </div>
              <p className="text-xs text-[#73798b] mt-0.5">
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
              className="shrink-0 flex items-center gap-2 rounded-xl bg-[#5555d9]/10 border border-[#5555d9]/20 px-3.5 py-2 text-xs font-bold text-[#5555d9] hover:bg-[#5555d9]/20 transition-all cursor-pointer self-start sm:self-center"
            >
              <Volume2 className="h-4 w-4" />
              <span>Listen to Definition</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* English Definition */}
            <div className="rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#50576b] uppercase tracking-wider">
                <BookOpen className="h-4 w-4 text-[#5555d9]" />
                <span>English Definition</span>
              </div>
              <p className="text-sm font-semibold text-[#202438] leading-relaxed">
                {AUTHENTIC_LISTENING_B2_DATA.explanation.definitionEnglish}
              </p>
              <div className="rounded-lg bg-white border border-[#e2e4ea] p-3 text-xs text-[#50576b]">
                💡 <span className="font-semibold text-[#202438]">Key Characteristic:</span>{' '}
                {AUTHENTIC_LISTENING_B2_DATA.explanation.keyDifferentiatorEnglish}
              </div>
            </div>

            {/* Hindi Translation */}
            <div className="rounded-xl border border-amber-200/70 bg-amber-50/40 p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-900 uppercase tracking-wider">
                <Sparkles className="h-4 w-4 text-amber-600" />
                <span>हिंदी व्याख्या</span>
              </div>
              <p className="text-sm font-semibold text-[#202438] leading-relaxed">
                {AUTHENTIC_LISTENING_B2_DATA.explanation.definitionHindi}
              </p>
              <div className="rounded-lg bg-white/90 border border-amber-200 p-3 text-xs text-[#50576b]">
                💡 <span className="font-semibold text-amber-900">मुख्य अंतर:</span>{' '}
                {AUTHENTIC_LISTENING_B2_DATA.explanation.keyDifferentiatorHindi}
              </div>
            </div>
          </div>
        </div>

        {/* ── SECTION 2: 6 EXAMPLES OF AUTHENTIC LISTENING (SCENARIO LAB) ── */}
        <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-[#f1f3f7] pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                SECTION 2
              </span>
              <h2 className="text-xl font-bold text-[#202438]">
                Examples of Authentic Listening (6 Real-World Scenarios)
              </h2>
            </div>
            <p className="text-xs text-[#73798b] mt-0.5">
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
                      ? 'border-[#5555d9] bg-[#5555d9] text-white shadow-xs'
                      : hasCompleted
                      ? 'border-emerald-300 bg-emerald-50 text-[#31835f]'
                      : 'border-[#e2e4ea] bg-[#f8f9fb] text-[#50576b] hover:bg-[#eeedff]/40 hover:text-[#202438]'
                  }`}
                >
                  <div className={`mb-1.5 p-1.5 rounded-lg ${isSelected ? 'bg-white/20' : 'bg-white'}`}>
                    {renderScenarioIcon(sc.iconName, 'h-4 w-4')}
                  </div>
                  <span className="text-xs font-bold leading-tight line-clamp-1">
                    {sc.titleEnglish.split('. ')[1]}
                  </span>
                  <span className={`text-[10px] mt-0.5 ${isSelected ? 'text-white/80' : 'text-[#73798b]'}`}>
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
          <div className="rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e2e4ea] pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-[#5555d9] px-2 py-0.5 text-[10px] font-bold text-white">
                    SCENARIO 0{activeScenario.id}
                  </span>
                  <span className="rounded-md bg-white border border-[#e2e4ea] px-2 py-0.5 text-[10px] font-semibold text-[#5555d9]">
                    {activeScenario.category}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#202438]">
                  {activeScenario.titleEnglish} ({activeScenario.titleHindi})
                </h3>
                <p className="text-xs text-[#73798b]">
                  📍 <span className="font-semibold text-[#202438]">Setting:</span> {activeScenario.setting} ·{' '}
                  <span className="font-semibold text-[#202438]">Acoustics:</span> {activeScenario.ambientType}
                </p>
              </div>

              {/* Listen to Dialogue Button */}
              <button
                type="button"
                onClick={() => speakText(activeScenario.audioTranscript)}
                className="shrink-0 flex items-center gap-2 rounded-xl bg-[#5555d9] px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#4343c4] transition-all cursor-pointer self-start sm:self-center"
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
              <div className="rounded-xl bg-white border border-[#e2e4ea] p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#50576b] uppercase tracking-wider flex items-center gap-1.5">
                    <Headphones className="h-3.5 w-3.5 text-[#5555d9]" />
                    <span>Spoken Audio Transcript</span>
                  </span>
                  <span className="text-[10px] text-[#73798b]">Speakers: {activeScenario.speakers.join(', ')}</span>
                </div>
                <p className="text-sm text-[#202438] leading-relaxed font-medium bg-[#fafbfd] p-3 rounded-lg border border-[#f1f3f7]">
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
                <p className="text-sm text-[#202438] leading-relaxed bg-amber-50/30 p-3 rounded-lg border border-amber-100">
                  "{activeScenario.transcriptHindi}"
                </p>
              </div>
            </div>

            {/* Authentic Listening Pro Tip */}
            <div className="rounded-xl bg-linear-to-r from-indigo-50/80 to-purple-50/80 border border-indigo-100 p-4 flex items-start gap-3">
              <div className="rounded-lg bg-[#5555d9] p-2 text-white shrink-0 mt-0.5">
                <Lightbulb className="h-4 w-4" />
              </div>
              <div className="space-y-0.5 text-xs">
                <h4 className="font-bold text-[#202438]">
                  Authentic Listening Pro Tip (सुनने का विशेष सुझाव)
                </h4>
                <p className="text-[#50576b]">
                  {activeScenario.listeningTipEnglish}
                </p>
                <p className="text-[#73798b]">
                  {activeScenario.listeningTipHindi}
                </p>
              </div>
            </div>

            {/* Comprehension Check (2 Questions per scenario) */}
            <div className="rounded-xl bg-white border border-[#e2e4ea] p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-[#f1f3f7] pb-3">
                <h4 className="text-sm font-bold text-[#202438] flex items-center gap-2">
                  <CheckCheck className="h-4 w-4 text-[#5555d9]" />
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
                      className="text-xs font-semibold text-[#50576b] hover:text-[#202438] underline cursor-pointer"
                    >
                      Try Again
                    </button>
                  </div>
                ) : (
                  <span className="text-xs text-[#73798b]">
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
                      <p className="text-xs font-bold text-[#202438]">
                        Q{qIdx + 1}: {q.question}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt) => {
                          const isThisSelected = userAnswer === opt;
                          const isThisCorrect = opt === q.correctAnswer;

                          let btnStyle = 'border-[#d3d6e0] bg-white text-[#202438] hover:bg-[#f8f9fb]';

                          if (isCurrentScenarioSubmitted) {
                            if (isThisCorrect) {
                              btnStyle = 'border-emerald-500 bg-emerald-500 text-white font-bold';
                            } else if (isThisSelected && !isThisCorrect) {
                              btnStyle = 'border-red-400 bg-red-500 text-white font-bold';
                            } else {
                              btnStyle = 'border-[#e2e4ea] bg-white text-[#73798b] opacity-60';
                            }
                          } else if (isThisSelected) {
                            btnStyle = 'border-[#5555d9] bg-[#5555d9] text-white font-bold shadow-xs';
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
                        <div className="text-[11px] text-[#50576b] bg-[#f8f9fb] p-2 rounded-lg border border-[#e2e4ea]">
                          💡 <span className="font-semibold text-[#5555d9]">Explanation:</span> {q.explanation}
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
                    className="flex items-center gap-2 rounded-xl bg-[#5555d9] px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#4343c4] disabled:opacity-40 transition-all cursor-pointer"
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
        <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-5">
          <div className="border-b border-[#f1f3f7] pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                SECTION 3
              </span>
              <h2 className="text-xl font-bold text-[#202438]">
                Important Features of Authentic Listening (मुख्य विशेषताएँ)
              </h2>
            </div>
            <p className="text-xs text-[#73798b] mt-0.5">
              Natural spoken English contains unique acoustic and phonological properties absent in scripted textbook audio.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {AUTHENTIC_LISTENING_B2_DATA.features.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-4 flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#5555d9]/10 text-xs font-bold text-[#5555d9]">
                      {item.id}
                    </span>
                    <span className="rounded-md bg-white border border-[#e2e4ea] px-2 py-0.5 text-[10px] font-bold text-[#50576b]">
                      Core Feature
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[#202438]">
                    {item.feature}
                  </h3>
                  <p className="text-xs text-[#5555d9] font-medium mt-0.5">
                    {item.hindiExplanation}
                  </p>
                  <p className="text-xs text-[#50576b] mt-2 leading-relaxed">
                    {item.englishExplanation}
                  </p>
                </div>

                <div className="rounded-lg bg-white p-2.5 border border-[#e2e4ea] text-[11px] text-[#73798b]">
                  🗣️ <span className="font-semibold text-[#202438]">Real-life example:</span> {item.exampleSpoken}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── SECTION 4: TYPES OF AUTHENTIC LISTENING ACTIVITIES (LANGUAGE LAB) ── */}
        <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-5">
          <div className="border-b border-[#f1f3f7] pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                SECTION 4
              </span>
              <h2 className="text-xl font-bold text-[#202438]">
                Types of Authentic Listening Activities in an English Language Lab
              </h2>
            </div>
            <p className="text-xs text-[#73798b] mt-0.5">
              These 10 authentic listening tasks build professional, academic, and conversational auditory comprehension.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#f1f3f7] text-[#50576b] border-b border-[#e2e4ea]">
                  <th className="px-4 py-3 font-bold">#</th>
                  <th className="px-4 py-3 font-bold">Activity (गतिविधि)</th>
                  <th className="px-4 py-3 font-bold">Student Task (English)</th>
                  <th className="px-4 py-3 font-bold">हिंदी में कार्य</th>
                  <th className="px-4 py-3 font-bold">Lab Implementation Example</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f3f7]">
                {AUTHENTIC_LISTENING_B2_DATA.labActivities.map((act) => (
                  <tr key={act.id} className="hover:bg-[#fafbfe] transition-colors">
                    <td className="px-4 py-3 font-bold text-[#5555d9]">
                      {act.id}
                    </td>
                    <td className="px-4 py-3 font-bold text-[#202438] whitespace-nowrap">
                      {act.activity}
                    </td>
                    <td className="px-4 py-3 text-[#202438]">
                      {act.studentTask}
                    </td>
                    <td className="px-4 py-3 text-[#5555d9] font-medium">
                      {act.hindiTask}
                    </td>
                    <td className="px-4 py-3 text-[#73798b] italic">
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

