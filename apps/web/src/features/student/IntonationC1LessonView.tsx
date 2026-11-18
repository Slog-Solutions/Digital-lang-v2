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
  RefreshCw,
  Search,
  ChevronRight,
  FileText,
  FileCheck,
  Edit3,
  Copy,
  Users,
  Zap,
  Volume1,
  Layers,
  ArrowRight,
  MessageSquare,
  ShieldCheck,
  Building,
  Calendar,
  MapPin,
  ClipboardList,
  Target,
  DollarSign,
  TrendingUp,
  HelpCircle,
  Bookmark,
  Share2,
  CheckCheck,
  Music,
  Activity,
} from 'lucide-react';
import {
  INTONATION_C1_DATA,
  IntonationPattern,
  SentenceTypeRule,
  DualIntonationComparison,
  DailyConversation,
  CommonMistake,
  Exercise1Item,
  QuizQuestionItem,
} from './intonationC1Data';
import { recordExerciseAttempt } from './resultTracker';
import { LessonSaveExitFooter } from './LessonSaveExitFooter';

interface IntonationC1LessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  studentId?: string;
  studentName?: string;
}

export function IntonationC1LessonView({
  onBackToDashboard,
  onSaveAndExit,
  studentId,
  studentName,
}: IntonationC1LessonViewProps) {
  // ── Video State ──
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [isVideoMuted, setIsVideoMuted] = useState<boolean>(false);
  const [videoProgress, setVideoProgress] = useState<number>(0);
  const [videoDuration, setVideoDuration] = useState<number>(0);
  const [videoCurrentTime, setVideoCurrentTime] = useState<number>(0);
  const [videoError, setVideoError] = useState<boolean>(false);

  // ── Speech Synthesis State ──
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [activeSpeechText, setActiveSpeechText] = useState<string | null>(null);

  // ── Web Audio Pitch Tone Synthesizer ──
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playPitchGlide = (freqs: number[], duration = 0.6) => {
    try {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtxClass();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      const now = ctx.currentTime;
      if (freqs.length === 2) {
        osc.frequency.setValueAtTime(freqs[0], now);
        osc.frequency.exponentialRampToValueAtTime(freqs[1], now + duration);
      } else if (freqs.length >= 3) {
        osc.frequency.setValueAtTime(freqs[0], now);
        osc.frequency.exponentialRampToValueAtTime(freqs[1], now + duration * 0.5);
        osc.frequency.exponentialRampToValueAtTime(freqs[2], now + duration);
      } else if (freqs.length === 1) {
        osc.frequency.setValueAtTime(freqs[0], now);
      }

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration);
    } catch {
      // AudioContext not allowed or not supported
    }
  };

  // ── Main Tab Navigation ──
  // Tab 1: What & Why (1 & 2)
  // Tab 2: The 4 Patterns & Sentences (3, 4 & 5)
  // Tab 3: Dialogues & Pitfalls (6 & 7)
  // Tab 4: Practice & Test (8 & 9)
  const [activeMainTab, setActiveMainTab] = useState<'what_why' | 'patterns' | 'dialogues' | 'practice_test'>('patterns');

  // Sub-tabs for Patterns Tab
  const [selectedPatternId, setSelectedPatternId] = useState<string>('falling');

  // Interactive "Really?" and "You are coming." demo states
  const [reallyPitchMode, setReallyPitchMode] = useState<'rising' | 'falling'>('rising');
  const [youAreComingMode, setYouAreComingMode] = useState<'falling' | 'rising' | 'fall_rise'>('falling');

  // Exercise 1: Identify Intonation State
  const [ex1Answers, setEx1Answers] = useState<Record<number, 'Rising' | 'Falling'>>({});
  const [ex1Submitted, setEx1Submitted] = useState<boolean>(false);

  // Exercise 2: Category Filter for Read Aloud
  const [ex2Category, setEx2Category] = useState<'all' | 'falling' | 'rising' | 'riseFall' | 'fallRise'>('all');

  // Part 9: 10-Question Quiz Test State
  const [quizSelectedOptions, setQuizSelectedOptions] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number>(0);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // ── Speech Synthesis Helpers ──
  const stopAudio = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setActiveSpeechText(null);
  };

  const speakText = (text: string, pitch = 1.0, rateMultiplier = 1.0) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text.replace(/[↗↘]/g, ''));
    utterance.rate = speechRate * rateMultiplier;
    utterance.pitch = pitch;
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
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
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
    if (!videoRef.current || !videoDuration) return;
    const seekPercent = parseFloat(e.target.value);
    const newTime = (seekPercent / 100) * videoDuration;
    videoRef.current.currentTime = newTime;
    setVideoCurrentTime(newTime);
    setVideoProgress(seekPercent);
  };

  const formatVideoTime = (seconds: number) => {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleCopy = (content: string, label: string) => {
    navigator.clipboard.writeText(content);
    setToastMessage(`Copied: ${label}`);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // ── Pattern Active Item ──
  const currentPattern = useMemo(() => {
    return (
      INTONATION_C1_DATA.intonationPatterns.find((p) => p.id === selectedPatternId) ||
      INTONATION_C1_DATA.intonationPatterns[0]
    );
  }, [selectedPatternId]);

  // ── Quiz Submission ──
  const handleSelectQuizOption = (qId: number, optIndex: number) => {
    if (quizSubmitted) return;
    setQuizSelectedOptions((prev) => ({ ...prev, [qId]: optIndex }));
  };

  const handleSubmitQuiz = () => {
    let score = 0;
    INTONATION_C1_DATA.quizQuestions.forEach((q) => {
      if (quizSelectedOptions[q.id] === q.correctIndex) {
        score++;
      }
    });
    setQuizScore(score);
    setQuizSubmitted(true);

    const total = INTONATION_C1_DATA.quizQuestions.length;
    const pct = Math.round((score / total) * 100);
    recordExerciseAttempt({
      spaceId: '06_level_c1_advanced',
      spaceName: 'Level C1 Advanced',
      unitName: 'Intonation',
      topicName: 'Intonation & Pitch Contours Final Assessment',
      category: 'Pronunciation & Pitch Mastery',
      score,
      total,
      percentage: pct,
      difficulty: 'C1 Advanced',
      cefrLevel: 'C1',
      timeSpentSeconds: 120,
      weakAreas: INTONATION_C1_DATA.quizQuestions
        .filter((q) => quizSelectedOptions[q.id] !== q.correctIndex)
        .map((q) => q.questionEn),
      recommendations: pct >= 80 ? 'Mastery of C1 intonation contours demonstrated.' : 'Review pitch shifts on question tags and emphatic focus.',
      teacherNotes: `Intonation evaluation completed with ${score}/${total} (${pct}%).`,
      errors: INTONATION_C1_DATA.quizQuestions
        .filter((q) => quizSelectedOptions[q.id] !== q.correctIndex)
        .map((q) => ({
          prompt: q.questionEn,
          given: q.options[quizSelectedOptions[q.id]] || 'Not answered',
          correct: q.options[q.correctIndex],
          explanation: q.explanation,
        })),
    });

    try {
      const entry = {
        studentId: studentId || 'GUEST',
        studentName: studentName || 'Student',
        module: 'C1_Intonation',
        score,
        total: INTONATION_C1_DATA.quizQuestions.length,
        timestamp: new Date().toISOString(),
      };
      const existing = JSON.parse(localStorage.getItem('student_quiz_portfolio') || '[]');
      existing.push(entry);
      localStorage.setItem('student_quiz_portfolio', JSON.stringify(existing));
    } catch {
      // ignore
    }
  };

  const handleResetQuiz = () => {
    setQuizSelectedOptions({});
    setQuizSubmitted(false);
    setQuizScore(0);
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-[#f8f9fb] pb-24 text-[#202438]">
      {/* ── STICKY TOP HEADER ── */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#e1e4ea] bg-white/95 px-6 py-3.5 backdrop-blur-md shadow-2xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              stopAudio();
              onBackToDashboard();
            }}
            className="flex items-center gap-1.5 rounded-lg border border-[#e1e4ea] bg-white px-3 py-1.5 text-xs font-semibold text-[#525866] transition-colors hover:bg-[#f1f3f7] hover:text-[#202438] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Dashboard</span>
          </button>
          <div className="h-4 w-[1px] bg-[#e1e4ea]" />
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center rounded-md bg-[#eef4ff] px-2 py-0.5 text-[11px] font-bold text-[#3538cd]">
                Level C1 · Advanced Phonetics
              </span>
              <h1 className="text-sm font-bold text-[#202438] sm:text-base">
                Intonation (आवाज़ के उतार-चढ़ाव का कौशल)
              </h1>
            </div>
            <p className="text-[11px] text-[#73798b]">
              Pitch movement (↘ ↗ ↗↘ ↘↗), musical prosody, sentence modulations & interactive auditory practice
            </p>
          </div>
        </div>

        {/* Audio Speech Controls */}
        <div className="flex items-center gap-2">
          {isSpeaking && (
            <div className="flex items-center gap-1.5 rounded-md bg-[#e0f2fe] px-2.5 py-1 text-xs font-medium text-[#0369a1] animate-pulse">
              <Volume2 className="h-3.5 w-3.5" />
              <span>Voice Read-Aloud Active</span>
            </div>
          )}
          <div className="flex items-center gap-1 rounded-lg border border-[#e1e4ea] bg-[#f8f9fb] p-1 text-xs font-medium text-[#525866]">
            <span className="px-1 text-[11px] text-[#73798b]">Voice Speed:</span>
            {[0.8, 1.0, 1.2].map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => setSpeechRate(rate)}
                className={`rounded px-1.5 py-0.5 text-[11px] font-bold transition-colors ${
                  speechRate === rate ? 'bg-white text-[#202438] shadow-xs' : 'text-[#73798b] hover:text-[#202438]'
                }`}
              >
                {rate}x
              </button>
            ))}
          </div>
          {isSpeaking && (
            <button
              type="button"
              onClick={stopAudio}
              className="flex items-center gap-1 rounded-lg bg-[#fee4e2] px-2.5 py-1 text-xs font-semibold text-[#d92d20] hover:bg-[#fecdca]"
            >
              <VolumeX className="h-3.5 w-3.5" />
              <span>Stop Audio</span>
            </button>
          )}
        </div>
      </header>

      {/* ── MAIN CONTENT CONTAINER ── */}
      <div className="mx-auto max-w-7xl px-4 py-6 space-y-6 sm:px-6">
        {/* Toast Notification */}
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-[#202438] px-4 py-2.5 text-xs font-medium text-white shadow-xl animate-in fade-in slide-in-from-bottom-3">
            <CheckCircle2 className="h-4 w-4 text-[#12b76a]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* ── MASTERCLASS VIDEO PLACEHOLDER ── */}
        <section className="overflow-hidden rounded-2xl border border-[#e1e4ea] bg-white shadow-sm">
          <div className="border-b border-[#e1e4ea] bg-gradient-to-r from-[#fafbfc] to-white p-5 sm:p-6">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#3538cd] text-white shadow-md shadow-[#3538cd]/20">
                  <VideoIcon className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-[#eff8ff] px-2 py-0.5 text-[11px] font-bold text-[#175cd3]">
                      Masterclass Video
                    </span>
                    <span className="text-[11px] font-medium text-[#73798b]">
                      • {INTONATION_C1_DATA.video.durationText}
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-[#202438] sm:text-lg">
                    {INTONATION_C1_DATA.video.title}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlayVideo}
                  className="flex items-center gap-2 rounded-xl bg-[#3538cd] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#2d31b0] transition-colors cursor-pointer"
                >
                  {isVideoPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-white" />}
                  <span>{isVideoPlaying ? 'Pause Video' : 'Play Masterclass'}</span>
                </button>
              </div>
            </div>

            <p className="mt-2 text-xs text-[#525866] leading-relaxed">
              {INTONATION_C1_DATA.video.description}
            </p>
          </div>

          {/* Video Player Display */}
          <div className="relative aspect-video w-full bg-[#0e121b]">
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              src={INTONATION_C1_DATA.video.primarySrc}
              onTimeUpdate={() => {
                if (videoRef.current) {
                  setVideoCurrentTime(videoRef.current.currentTime);
                  setVideoProgress(
                    (videoRef.current.currentTime / (videoRef.current.duration || 1)) * 100
                  );
                }
              }}
              onLoadedMetadata={() => {
                if (videoRef.current) {
                  setVideoDuration(videoRef.current.duration);
                }
              }}
              onPlay={() => setIsVideoPlaying(true)}
              onPause={() => setIsVideoPlaying(false)}
              onError={() => {
                if (videoRef.current && videoRef.current.src !== INTONATION_C1_DATA.video.secondarySrc) {
                  videoRef.current.src = INTONATION_C1_DATA.video.secondarySrc;
                } else {
                  setVideoError(true);
                }
              }}
            />

            {!isVideoPlaying && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-[1px] p-4 text-center">
                <button
                  type="button"
                  onClick={handleTogglePlayVideo}
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-[#3538cd] shadow-2xl transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <Play className="h-7 w-7 fill-[#3538cd] translate-x-0.5" />
                </button>
                <p className="mt-3 text-xs font-semibold text-white drop-shadow">
                  Click to start Intonation Masterclass
                </p>
                {videoError && (
                  <p className="mt-1 text-[11px] text-[#fca5a5]">
                    Note: Running in demonstration mode.
                  </p>
                )}
              </div>
            )}

            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3 text-white">
              <input
                type="range"
                min="0"
                max="100"
                value={videoProgress || 0}
                onChange={handleSeekVideo}
                className="h-1.5 w-full appearance-none rounded-lg bg-white/30 accent-[#3538cd] cursor-pointer"
              />
              <div className="mt-2 flex items-center justify-between text-[11px] font-medium">
                <div className="flex items-center gap-3">
                  <button type="button" onClick={handleTogglePlayVideo} className="hover:text-blue-300">
                    {isVideoPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </button>
                  <button type="button" onClick={handleToggleMuteVideo} className="hover:text-blue-300">
                    {isVideoMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </button>
                  <span>
                    {formatVideoTime(videoCurrentTime)} / {formatVideoTime(videoDuration || 1000)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-white/20 px-1.5 py-0.5 text-[10px]">C1 Masterclass</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── MAJOR TABS NAVIGATION ── */}
        <nav className="flex flex-wrap items-center gap-2 border-b border-[#e1e4ea] pb-2">
          {[
            { id: 'patterns' as const, label: '3, 4 & 5. Four Patterns & Sentence Mapping', icon: Activity, badge: '4 Curves' },
            { id: 'what_why' as const, label: '1 & 2. What is Intonation? & Importance', icon: BookOpen, badge: '6 Reasons' },
            { id: 'dialogues' as const, label: '6 & 7. Daily Conversations & Pitfalls', icon: MessageSquare, badge: '3 Dialogues' },
            { id: 'practice_test' as const, label: '8 & 9. Practice Lab & 10-Mark Test', icon: Award, badge: '10 Marks' },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeMainTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  stopAudio();
                  setActiveMainTab(tab.id);
                }}
                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#3538cd] text-white shadow-sm shadow-[#3538cd]/20'
                    : 'bg-white text-[#525866] border border-[#e1e4ea] hover:bg-[#f8f9fb] hover:text-[#202438]'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-[#73798b]'}`} />
                <span>{tab.label}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                    isActive ? 'bg-white/20 text-white' : 'bg-[#f1f3f7] text-[#525866]'
                  }`}
                >
                  {tab.badge}
                </span>
              </button>
            );
          })}
        </nav>

        {/* ══════════════════════════════════════════════════════════
            TAB 1: 3, 4 & 5 - FOUR PATTERNS & SENTENCE MAPPING
        ══════════════════════════════════════════════════════════ */}
        {activeMainTab === 'patterns' && (
          <div className="space-y-6">
            {/* Quick Revision 4-Pattern Matrix Cards */}
            <div className="rounded-2xl border border-[#c7d7fe] bg-gradient-to-r from-[#eef4ff] to-[#f8f9fb] p-6 shadow-sm">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-[#3538cd] px-2 py-0.5 text-[11px] font-bold text-white">
                  Quick Revision
                </span>
                <h3 className="text-base font-bold text-[#202438]">
                  Four Essential Intonation Patterns (4 मुख्य प्रकार)
                </h3>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {INTONATION_C1_DATA.intonationPatterns.map((pat) => (
                  <div
                    key={pat.id}
                    onClick={() => setSelectedPatternId(pat.id)}
                    className={`rounded-xl border p-4 text-center transition-all cursor-pointer ${
                      selectedPatternId === pat.id
                        ? 'border-[#3538cd] bg-white shadow-md ring-2 ring-[#3538cd]/20'
                        : 'border-[#e1e4ea] bg-white hover:border-[#3538cd]/40'
                    }`}
                  >
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eff8ff] text-2xl font-black text-[#175cd3]">
                      {pat.symbol}
                    </div>
                    <h4 className="mt-2 text-xs font-bold text-[#202438]">{pat.nameEn}</h4>
                    <p className="text-[11px] text-[#73798b]">{pat.nameHi}</p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        playPitchGlide(pat.pitchFrequencies);
                      }}
                      className="mt-2 inline-flex items-center gap-1 rounded-md bg-[#fafbfc] border border-[#e1e4ea] px-2 py-1 text-[10px] font-bold text-[#3538cd] hover:bg-[#eef4ff]"
                    >
                      <Music className="h-3 w-3" />
                      <span>Hear Pitch Contour</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Selected Pattern Detailed Studio */}
            <div className="rounded-2xl border border-[#e1e4ea] bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-3 border-b border-[#f1f3f7] pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#3538cd] text-white text-xl font-black">
                    {currentPattern.symbol}
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-[#202438]">
                      {currentPattern.nameEn} ({currentPattern.nameHi})
                    </h3>
                    <p className="text-xs text-[#525866]">{currentPattern.pitchMovement}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => playPitchGlide(currentPattern.pitchFrequencies, 0.7)}
                    className="flex items-center gap-1.5 rounded-lg border border-[#e1e4ea] bg-[#eff8ff] px-3 py-1.5 text-xs font-bold text-[#175cd3] hover:bg-[#b2ddff]"
                  >
                    <Music className="h-3.5 w-3.5" />
                    <span>Play Synth Tone</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        currentPattern.examples.map((ex) => ex.en).join('. '),
                        currentPattern.id === 'rising' ? 1.3 : currentPattern.id === 'falling' ? 0.8 : 1.0
                      )
                    }
                    className="flex items-center gap-1.5 rounded-lg border border-[#e1e4ea] bg-[#fafbfc] px-3 py-1.5 text-xs font-semibold text-[#3538cd] hover:bg-[#eef4ff]"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Read All Examples</span>
                  </button>
                </div>
              </div>

              {/* Explanations */}
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#b2ddff] bg-[#f0f8ff] p-4 text-xs">
                  <span className="font-bold uppercase tracking-wider text-[#026aa2] text-[10px]">
                    English Linguistic Rule
                  </span>
                  <p className="mt-1 text-[#202438] leading-relaxed">{currentPattern.descriptionEn}</p>
                </div>
                <div className="rounded-xl border border-[#fedf89] bg-[#fffbeb] p-4 text-xs">
                  <span className="font-bold uppercase tracking-wider text-[#b54708] text-[10px]">
                    हिंदी व्याख्या
                  </span>
                  <p className="mt-1 text-[#202438] leading-relaxed">{currentPattern.descriptionHi}</p>
                </div>
              </div>

              {/* Where It Is Used */}
              <div className="mt-4 rounded-xl border border-[#e1e4ea] bg-[#fafbfc] p-4">
                <span className="text-[10px] font-bold uppercase text-[#525866]">
                  It is commonly used in (प्रयोग की स्थितियाँ):
                </span>
                <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {currentPattern.usedIn.map((item, ui) => (
                    <div key={ui} className="rounded-lg border border-[#e1e4ea] bg-white p-2.5 shadow-2xs">
                      <p className="text-xs font-bold text-[#202438]">{item.en}</p>
                      <p className="text-[11px] text-[#73798b] mt-0.5">{item.hi}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Model Examples */}
              <div className="mt-5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#525866]">
                  Model Examples (उदाहरण):
                </h4>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {currentPattern.examples.map((ex) => (
                    <div
                      key={ex.id}
                      className="flex flex-col justify-between rounded-xl border border-[#e1e4ea] bg-[#fafbfc] p-3.5 hover:border-[#3538cd]/40 hover:bg-white transition-all shadow-2xs"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="rounded bg-[#f1f3f7] px-1.5 py-0.5 text-[10px] font-bold text-[#525866]">
                            {ex.category}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              speakText(
                                ex.en,
                                currentPattern.id === 'rising' ? 1.3 : currentPattern.id === 'falling' ? 0.8 : 1.0
                              )
                            }
                            className="text-[#3538cd] hover:text-[#2d31b0]"
                          >
                            <Volume1 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="mt-2 text-xs font-bold text-[#202438]">{ex.en}</p>
                      </div>
                      <p className="mt-2 text-[11px] text-[#73798b] border-t border-[#f1f3f7] pt-1">
                        {ex.hi}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Practice Aloud */}
              <div className="mt-5 rounded-xl border border-[#d1fadf] bg-[#f6fef9] p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#027a48]">
                  <Activity className="h-4 w-4" />
                  <span>Practice: Read these sentences with {currentPattern.nameEn}</span>
                </div>
                <div className="mt-2 grid gap-2 sm:grid-cols-3">
                  {currentPattern.practiceSentences.map((ps, pi) => (
                    <div key={pi} className="flex items-center justify-between rounded-lg bg-white p-2.5 border border-[#d1fadf]">
                      <div>
                        <p className="text-xs font-bold text-[#202438]">{ps.en}</p>
                        <p className="text-[10px] text-[#73798b]">{ps.hi}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          speakText(
                            ps.en,
                            currentPattern.id === 'rising' ? 1.3 : currentPattern.id === 'falling' ? 0.8 : 1.0
                          )
                        }
                        className="text-[#027a48] hover:text-[#05603a]"
                      >
                        <Volume1 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 4. Intonation in Different Types of Sentences */}
            <div className="rounded-2xl border border-[#e1e4ea] bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2.5 border-b border-[#f1f3f7] pb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#eef4ff] text-[#3538cd]">
                  <Layers className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#202438]">
                    4. Intonation in Different Types of Sentences (अलग-अलग वाक्यों में Intonation)
                  </h3>
                  <p className="text-xs text-[#73798b]">
                    Sentence type to standard intonation contour mapping
                  </p>
                </div>
              </div>

              <div className="mt-4 overflow-x-auto rounded-xl border border-[#e1e4ea]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#f8f9fb] text-[#525866] border-b border-[#e1e4ea]">
                    <tr>
                      <th className="px-4 py-3 font-bold">#</th>
                      <th className="px-4 py-3 font-bold">Sentence Type</th>
                      <th className="px-4 py-3 font-bold">Hindi Meaning</th>
                      <th className="px-4 py-3 font-bold">Example</th>
                      <th className="px-4 py-3 font-bold">Standard Intonation</th>
                      <th className="px-4 py-3 font-bold">Phonetic Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f1f3f7]">
                    {INTONATION_C1_DATA.sentenceRules.map((r) => (
                      <tr key={r.id} className="hover:bg-[#f8f9fb]/60 transition-colors">
                        <td className="px-4 py-3 font-bold text-[#3538cd]">{r.id}</td>
                        <td className="px-4 py-3 font-bold text-[#202438]">{r.sentenceType}</td>
                        <td className="px-4 py-3 text-[#73798b]">{r.hindiType}</td>
                        <td className="px-4 py-3">
                          <span className="font-semibold text-[#202438]">"{r.example}"</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1 rounded bg-[#eff8ff] px-2 py-0.5 text-[11px] font-bold text-[#175cd3]">
                            <span>{r.intonation}</span>
                            <span className="text-sm font-black">{r.symbol}</span>
                          </span>
                        </td>
                        <td className="px-4 py-3 text-[#525866]">{r.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="mt-3 text-xs text-[#73798b] bg-[#fafbfc] p-3 rounded-lg border border-[#e1e4ea] italic">
                {INTONATION_C1_DATA.ruleDisclaimerEn}
                <br />
                {INTONATION_C1_DATA.ruleDisclaimerHi}
              </p>
            </div>

            {/* 5. Same Sentence, Different Intonation */}
            <div className="rounded-2xl border border-[#e1e4ea] bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2.5 border-b border-[#f1f3f7] pb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#fdf2fa] text-[#c11574]">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#202438]">
                    5. Same Sentence, Different Intonation (एक ही वाक्य, अलग-अलग भाव)
                  </h3>
                  <p className="text-xs text-[#73798b]">
                    Hear how shifting voice inflection transforms meaning from statement to shock or doubt
                  </p>
                </div>
              </div>

              {/* Interactive Demo Cards */}
              <div className="mt-5 space-y-4">
                {/* Sentence 1: "You are coming." */}
                <div className="rounded-xl border border-[#e1e4ea] bg-[#fafbfc] p-4">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-[#e1e4ea] pb-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-[#3538cd]">Example 1</span>
                      <h4 className="text-sm font-bold text-[#202438]">"You are coming." (तुम आ रहे हो।)</h4>
                    </div>
                  </div>

                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    {INTONATION_C1_DATA.sameSentenceComparisons[0].variants.map((v, vi) => (
                      <div
                        key={vi}
                        className="rounded-xl border border-[#e1e4ea] bg-white p-3.5 shadow-2xs flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="rounded bg-[#eff8ff] px-2 py-0.5 text-[10px] font-bold text-[#175cd3]">
                              {v.pattern} {v.symbol}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                speakText(
                                  'You are coming.',
                                  v.symbol === '↗' ? 1.35 : v.symbol === '↘' ? 0.75 : 1.05
                                )
                              }
                              className="text-[#3538cd] hover:text-[#2d31b0]"
                            >
                              <Volume1 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <p className="mt-2 text-xs font-bold text-[#202438]">{v.explanationEn}</p>
                        </div>
                        <p className="mt-2 text-[11px] text-[#73798b] border-t border-[#f1f3f7] pt-1">
                          {v.explanationHi}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sentence 2: "Really?" */}
                <div className="rounded-xl border border-[#e1e4ea] bg-[#fafbfc] p-4">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-[#e1e4ea] pb-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-[#c11574]">Example 2</span>
                      <h4 className="text-sm font-bold text-[#202438]">"Really?" (सच में?)</h4>
                    </div>
                  </div>

                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {INTONATION_C1_DATA.sameSentenceComparisons[1].variants.map((v, vi) => (
                      <div
                        key={vi}
                        className="rounded-xl border border-[#e1e4ea] bg-white p-3.5 shadow-2xs flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="rounded bg-[#fdf2fa] px-2 py-0.5 text-[10px] font-bold text-[#c11574]">
                              {v.pattern} {v.symbol}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                speakText('Really?', v.symbol === '↗' ? 1.4 : 0.75)
                              }
                              className="text-[#c11574] hover:text-[#a61363]"
                            >
                              <Volume1 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <p className="mt-2 text-xs font-bold text-[#202438]">{v.explanationEn}</p>
                        </div>
                        <p className="mt-2 text-[11px] text-[#73798b] border-t border-[#f1f3f7] pt-1">
                          {v.explanationHi}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════
            TAB 2: 1 & 2 - WHAT IS INTONATION? & IMPORTANCE
        ══════════════════════════════════════════════════════════ */}
        {activeMainTab === 'what_why' && (
          <div className="space-y-6">
            {/* 1. What is Intonation? */}
            <div className="rounded-2xl border border-[#e1e4ea] bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-[#f1f3f7] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#eef4ff] text-[#3538cd]">
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <h3 className="text-base font-bold text-[#202438]">
                    1. What is Intonation? (Intonation क्या है?)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    speakText(INTONATION_C1_DATA.whatIsIntonation.definitionEn)
                  }
                  className="flex items-center gap-1.5 rounded-lg border border-[#e1e4ea] bg-white px-3 py-1 text-xs font-semibold text-[#3538cd] hover:bg-[#eef4ff]"
                >
                  <Volume1 className="h-3.5 w-3.5" />
                  <span>Listen Definition</span>
                </button>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-[#b2ddff] bg-[#f0f8ff] p-4">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#026aa2]">
                    English Linguistic Definition
                  </span>
                  <p className="mt-2 text-xs font-medium text-[#202438] leading-relaxed">
                    {INTONATION_C1_DATA.whatIsIntonation.definitionEn}
                  </p>
                </div>
                <div className="rounded-xl border border-[#fedf89] bg-[#fffbeb] p-4">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#b54708]">
                    हिंदी व्याख्या
                  </span>
                  <p className="mt-2 text-xs font-medium text-[#202438] leading-relaxed">
                    {INTONATION_C1_DATA.whatIsIntonation.definitionHi}
                  </p>
                </div>
              </div>

              {/* The "Really?" Interactive Demo Card */}
              <div className="mt-5 rounded-xl border border-[#c7d7fe] bg-[#f8faff] p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#3538cd] uppercase tracking-wider">
                    Interactive Demonstration: The Word "Really?"
                  </span>
                  <span className="text-xs text-[#73798b]">Same word, opposite emotional meaning</span>
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#b2ddff] bg-white p-4">
                    <div className="flex items-center justify-between">
                      <span className="rounded bg-[#eff8ff] px-2 py-0.5 text-xs font-bold text-[#175cd3]">
                        Rising Voice (Really? ↗)
                      </span>
                      <button
                        type="button"
                        onClick={() => speakText('Really?', 1.4)}
                        className="text-[#175cd3] hover:text-[#1d4ed8]"
                      >
                        <Volume1 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-2 text-xs font-bold text-[#202438]">
                      {INTONATION_C1_DATA.whatIsIntonation.simpleExample.cases[0].feelingEn}
                    </p>
                    <p className="mt-1 text-[11px] text-[#73798b]">
                      {INTONATION_C1_DATA.whatIsIntonation.simpleExample.cases[0].feelingHi}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#fedf89] bg-white p-4">
                    <div className="flex items-center justify-between">
                      <span className="rounded bg-[#fef0c7] px-2 py-0.5 text-xs font-bold text-[#b54708]">
                        Falling Voice (Really. ↘)
                      </span>
                      <button
                        type="button"
                        onClick={() => speakText('Really.', 0.75)}
                        className="text-[#b54708] hover:text-[#93370d]"
                      >
                        <Volume1 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-2 text-xs font-bold text-[#202438]">
                      {INTONATION_C1_DATA.whatIsIntonation.simpleExample.cases[1].feelingEn}
                    </p>
                    <p className="mt-1 text-[11px] text-[#73798b]">
                      {INTONATION_C1_DATA.whatIsIntonation.simpleExample.cases[1].feelingHi}
                    </p>
                  </div>
                </div>

                <div className="mt-3 rounded-lg bg-white p-3 border border-[#e1e4ea] text-xs">
                  <span className="font-bold text-[#202438]">Remember (स्मरण रखें): </span>
                  <span className="text-[#525866]">
                    {INTONATION_C1_DATA.whatIsIntonation.simpleExample.goldenRuleEn}
                  </span>
                  <p className="text-[11px] text-[#73798b] mt-0.5">
                    {INTONATION_C1_DATA.whatIsIntonation.simpleExample.goldenRuleHi}
                  </p>
                </div>
              </div>
            </div>

            {/* 2. Why is Intonation Important? */}
            <div className="rounded-2xl border border-[#e1e4ea] bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2.5 border-b border-[#f1f3f7] pb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#ecfdf3] text-[#027a48]">
                  <Target className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#202438]">
                    2. Why is Intonation Important? (Intonation क्यों महत्वपूर्ण है?)
                  </h3>
                  <p className="text-xs text-[#73798b]">
                    6 fundamental linguistic reasons to master pitch modulation
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {INTONATION_C1_DATA.importanceList.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[#e1e4ea] bg-[#fafbfc] p-4 transition-all hover:border-[#027a48]/50 hover:bg-white"
                  >
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#027a48] text-white text-[11px] font-bold">
                        {item.id}
                      </span>
                      <span className="text-xs font-bold text-[#202438]">{item.titleEn}</span>
                    </div>
                    <p className="text-[11px] font-semibold text-[#027a48] pl-8 mt-0.5">
                      {item.titleHi}
                    </p>
                    <p className="mt-2 text-xs text-[#525866] leading-relaxed">{item.descEn}</p>
                    <p className="mt-1 text-[11px] text-[#73798b] leading-tight">{item.descHi}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════
            TAB 3: 6 & 7 - DAILY CONVERSATIONS & PITFALLS
        ══════════════════════════════════════════════════════════ */}
        {activeMainTab === 'dialogues' && (
          <div className="space-y-6">
            {/* Section 6: Daily Conversations */}
            <div className="rounded-2xl border border-[#e1e4ea] bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2.5 border-b border-[#f1f3f7] pb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#eef4ff] text-[#3538cd]">
                  <MessageSquare className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#202438]">
                    6. Intonation in Daily Conversations (दैनिक बातचीत में Intonation)
                  </h3>
                  <p className="text-xs text-[#73798b]">
                    Notice how natural conversations alternate between Rising (↗) inquiries and Falling (↘) confirmations
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-4 lg:grid-cols-3">
                {INTONATION_C1_DATA.dailyConversations.map((conv) => (
                  <div key={conv.id} className="rounded-xl border border-[#e1e4ea] bg-[#fafbfc] p-4 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between border-b border-[#e1e4ea] pb-2">
                        <div>
                          <h4 className="text-xs font-bold text-[#202438]">{conv.title}</h4>
                          <p className="text-[10px] text-[#73798b]">{conv.hindiTitle}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const full = conv.turns.map((t) => `${t.speaker}: ${t.english}`).join('. ');
                            speakText(full);
                          }}
                          className="text-[#3538cd] hover:text-[#2d31b0]"
                          title="Listen Full Dialogue"
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-3 space-y-2.5">
                        {conv.turns.map((turn, ti) => (
                          <div key={ti} className="rounded-lg bg-white p-2.5 border border-[#e1e4ea] shadow-2xs">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold text-[#525866]">
                                {turn.speaker} ({turn.role})
                              </span>
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                  turn.symbol.includes('↗') && !turn.symbol.includes('↘')
                                    ? 'bg-[#eff8ff] text-[#175cd3]'
                                    : 'bg-[#fef0c7] text-[#b54708]'
                                }`}
                              >
                                {turn.symbol} {turn.intonation}
                              </span>
                            </div>
                            <p className="mt-1 text-xs font-bold text-[#202438]">{turn.english}</p>
                            <p className="text-[11px] text-[#73798b] mt-0.5">{turn.hindi}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 7: Common Mistakes in Intonation */}
            <div className="rounded-2xl border border-[#e1e4ea] bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2.5 border-b border-[#f1f3f7] pb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#fef3f2] text-[#d92d20]">
                  <AlertCircle className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#202438]">
                    7. Common Mistakes in Intonation (Intonation में सामान्य गलतियाँ)
                  </h3>
                  <p className="text-xs text-[#73798b]">
                    Avoid these 5 common speech pitfalls to sound professional and articulate
                  </p>
                </div>
              </div>

              <div className="mt-4 overflow-x-auto rounded-xl border border-[#e1e4ea]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#f8f9fb] text-[#525866] border-b border-[#e1e4ea]">
                    <tr>
                      <th className="px-4 py-3 font-bold text-[#d92d20]">Wrong Practice (गलत तरीका)</th>
                      <th className="px-4 py-3 font-bold text-[#027a48]">Better Practice (सही तरीका)</th>
                      <th className="px-4 py-3 font-bold text-[#3538cd]">हिंदी में समझें</th>
                      <th className="px-4 py-3 font-bold">Linguistic Impact</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f1f3f7]">
                    {INTONATION_C1_DATA.commonMistakes.map((m) => (
                      <tr key={m.id} className="hover:bg-[#f8f9fb]/60 transition-colors">
                        <td className="px-4 py-3.5 font-bold text-[#b42318]">{m.wrongPractice}</td>
                        <td className="px-4 py-3.5 font-bold text-[#027a48]">{m.betterPractice}</td>
                        <td className="px-4 py-3.5 text-[#202438]">{m.hindiExplanation}</td>
                        <td className="px-4 py-3.5 text-[#525866]">{m.impact}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════
            TAB 4: 8 & 9 - PRACTICE LAB & 10-MARK TEST
        ══════════════════════════════════════════════════════════ */}
        {activeMainTab === 'practice_test' && (
          <div className="space-y-6">
            {/* Exercise 1: Identify the Intonation */}
            {(() => {
              const ex1Items = INTONATION_C1_DATA.practiceExercises.exercise1;
              const ex1AnsweredCount = Object.keys(ex1Answers).length;
              const ex1Score = ex1Items.filter((item) => ex1Answers[item.id] === item.correctType).length;

              return (
                <div className="rounded-2xl border border-[#e1e4ea] bg-white p-6 shadow-sm">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#f1f3f7] pb-3">
                    <div>
                      <span className="rounded-md bg-[#eef4ff] px-2 py-0.5 text-[11px] font-bold text-[#3538cd]">
                        Exercise 1 · Audio Identification
                      </span>
                      <h3 className="text-base font-bold text-[#202438] mt-1">
                        Identify the Intonation (Rising ↗ or Falling ↘)
                      </h3>
                      <p className="text-xs text-[#73798b]">
                        Select Rising or Falling for each sentence and submit to view answers
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {ex1Submitted ? (
                        <div className="flex items-center gap-2.5">
                          <div className="rounded-xl border border-[#d1fadf] bg-[#f6fef9] px-3.5 py-1 text-center">
                            <span className="text-[10px] font-bold text-[#027a48] uppercase block">Score</span>
                            <span className="text-xs font-bold text-[#027a48]">
                              {ex1Score} / {ex1Items.length}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setEx1Answers({});
                              setEx1Submitted(false);
                            }}
                            className="flex items-center gap-1 rounded-lg border border-[#e1e4ea] bg-white px-3 py-1.5 text-xs font-bold text-[#525866] hover:bg-[#f8f9fb] cursor-pointer"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>Retake</span>
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setEx1Submitted(true)}
                          disabled={ex1AnsweredCount < ex1Items.length}
                          className="flex items-center gap-1.5 rounded-xl bg-[#3538cd] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#2d31b0] disabled:opacity-50 cursor-pointer"
                        >
                          <CheckCheck className="h-3.5 w-3.5" />
                          <span>
                            Submit Answers ({ex1AnsweredCount}/{ex1Items.length})
                          </span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {ex1Items.map((item) => {
                      const userChoice = ex1Answers[item.id];
                      const isCorrect = userChoice === item.correctType;

                      return (
                        <div
                          key={item.id}
                          className={`rounded-xl border p-3.5 flex flex-col justify-between transition-all ${
                            ex1Submitted
                              ? isCorrect
                                ? 'border-[#d1fadf] bg-[#f6fef9]'
                                : 'border-[#fed4c7] bg-[#fff6ed]'
                              : 'border-[#e1e4ea] bg-[#fafbfc]'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold text-[#73798b]">#{item.id}</span>
                              <div className="flex items-center gap-2">
                                {ex1Submitted && (
                                  <span
                                    className={`text-[10px] font-bold ${
                                      isCorrect ? 'text-[#027a48]' : 'text-[#d92d20]'
                                    }`}
                                  >
                                    {isCorrect ? '✓ Correct' : '✗ Incorrect'}
                                  </span>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    speakText(item.sentence, item.correctType === 'Rising' ? 1.3 : 0.8)
                                  }
                                  className="text-[#3538cd] hover:text-[#2d31b0]"
                                >
                                  <Volume1 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                            <h4 className="mt-1 text-xs font-bold text-[#202438]">{item.sentence}</h4>
                            <p className="text-[11px] text-[#73798b]">{item.hindi}</p>
                          </div>

                          {/* Choice Buttons */}
                          <div className="mt-3 flex items-center gap-2">
                            {(['Rising', 'Falling'] as const).map((choice) => {
                              const isChosen = userChoice === choice;
                              const isRightChoice = choice === item.correctType;
                              let btnClass =
                                'bg-white text-[#525866] border border-[#e1e4ea] hover:bg-[#f1f3f7]';

                              if (ex1Submitted) {
                                if (isRightChoice) {
                                  btnClass =
                                    'bg-[#ecfdf3] text-[#027a48] border border-[#12b76a] font-bold';
                                } else if (isChosen) {
                                  btnClass =
                                    'bg-[#fee4e2] text-[#b42318] border border-[#f04438]';
                                } else {
                                  btnClass =
                                    'bg-white text-[#525866] border border-[#e1e4ea] opacity-60';
                                }
                              } else if (isChosen) {
                                btnClass =
                                  'bg-[#eef4ff] text-[#3538cd] border border-[#3538cd] shadow-2xs';
                              }

                              return (
                                <button
                                  key={choice}
                                  type="button"
                                  disabled={ex1Submitted}
                                  onClick={() => {
                                    if (!ex1Submitted) {
                                      setEx1Answers((prev) => ({ ...prev, [item.id]: choice }));
                                    }
                                  }}
                                  className={`flex-1 rounded-lg py-1.5 text-xs font-bold transition-all cursor-pointer ${btnClass}`}
                                >
                                  {choice === 'Rising' ? 'Rising ↗' : 'Falling ↘'}
                                </button>
                              );
                            })}
                          </div>

                          {ex1Submitted && (
                            <p className="mt-2 text-[10px] text-[#525866] border-t border-[#e1e4ea] pt-1.5">
                              Correct: <span className="font-bold text-[#027a48]">{item.correctType}</span> •{' '}
                              {item.explanation}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#f1f3f7] pt-3">
                    {ex1Submitted ? (
                      <>
                        <span className="text-xs font-bold text-[#027a48]">
                          Score: {ex1Score} / {ex1Items.length} ({Math.round((ex1Score / ex1Items.length) * 100)}%)
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEx1Answers({});
                            setEx1Submitted(false);
                          }}
                          className="flex items-center gap-1 rounded-lg border border-[#e1e4ea] bg-white px-3.5 py-1.5 text-xs font-bold text-[#525866] hover:bg-[#f8f9fb] cursor-pointer"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Retake</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <span className="text-xs text-[#73798b]">
                          Answered {ex1AnsweredCount} of {ex1Items.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => setEx1Submitted(true)}
                          disabled={ex1AnsweredCount < ex1Items.length}
                          className="flex items-center gap-1.5 rounded-xl bg-[#3538cd] px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#2d31b0] disabled:opacity-50 cursor-pointer"
                        >
                          <CheckCheck className="h-4 w-4" />
                          <span>Submit Answers</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* Exercise 2: Read Aloud Studio (20 sentences across 4 categories) */}
            <div className="rounded-2xl border border-[#e1e4ea] bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-[#f1f3f7] pb-3">
                <div>
                  <span className="rounded-md bg-[#eef4ff] px-2 py-0.5 text-[11px] font-bold text-[#3538cd]">
                    Exercise 2 · Read Aloud Studio
                  </span>
                  <h3 className="text-base font-bold text-[#202438] mt-1">
                    Read Aloud with Voice Movement (20 Sentences)
                  </h3>
                  <p className="text-xs text-[#73798b]">
                    Listen to the pitch inflection and read aloud with matching contour
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1">
                  {[
                    { id: 'all' as const, label: 'All (20)' },
                    { id: 'falling' as const, label: 'Falling ↘' },
                    { id: 'rising' as const, label: 'Rising ↗' },
                    { id: 'riseFall' as const, label: 'Rise-Fall ↗↘' },
                    { id: 'fallRise' as const, label: 'Fall-Rise ↘↗' },
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setEx2Category(cat.id)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all cursor-pointer ${
                        ex2Category === cat.id
                          ? 'bg-[#3538cd] text-white shadow-xs'
                          : 'bg-[#fafbfc] text-[#525866] border border-[#e1e4ea] hover:bg-white'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {(ex2Category === 'all' || ex2Category === 'falling') &&
                  INTONATION_C1_DATA.practiceExercises.readAloudBank.falling.map((sent, i) => (
                    <div
                      key={`f-${i}`}
                      className="flex items-center justify-between rounded-xl border border-[#e1e4ea] bg-[#fafbfc] p-3 shadow-2xs hover:bg-white transition-all"
                    >
                      <div>
                        <span className="text-[10px] font-bold text-[#b54708]">Falling ↘</span>
                        <p className="text-xs font-bold text-[#202438] mt-0.5">"{sent}"</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakText(sent, 0.75)}
                        className="text-[#3538cd] hover:text-[#2d31b0]"
                      >
                        <Volume1 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}

                {(ex2Category === 'all' || ex2Category === 'rising') &&
                  INTONATION_C1_DATA.practiceExercises.readAloudBank.rising.map((sent, i) => (
                    <div
                      key={`r-${i}`}
                      className="flex items-center justify-between rounded-xl border border-[#e1e4ea] bg-[#fafbfc] p-3 shadow-2xs hover:bg-white transition-all"
                    >
                      <div>
                        <span className="text-[10px] font-bold text-[#175cd3]">Rising ↗</span>
                        <p className="text-xs font-bold text-[#202438] mt-0.5">"{sent}"</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakText(sent, 1.35)}
                        className="text-[#175cd3] hover:text-[#1d4ed8]"
                      >
                        <Volume1 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}

                {(ex2Category === 'all' || ex2Category === 'riseFall') &&
                  INTONATION_C1_DATA.practiceExercises.readAloudBank.riseFall.map((sent, i) => (
                    <div
                      key={`rf-${i}`}
                      className="flex items-center justify-between rounded-xl border border-[#e1e4ea] bg-[#fafbfc] p-3 shadow-2xs hover:bg-white transition-all"
                    >
                      <div>
                        <span className="text-[10px] font-bold text-[#c11574]">Rise-Fall ↗↘</span>
                        <p className="text-xs font-bold text-[#202438] mt-0.5">"{sent}"</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakText(sent, 1.2)}
                        className="text-[#c11574] hover:text-[#a61363]"
                      >
                        <Volume1 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}

                {(ex2Category === 'all' || ex2Category === 'fallRise') &&
                  INTONATION_C1_DATA.practiceExercises.readAloudBank.fallRise.map((sent, i) => (
                    <div
                      key={`fr-${i}`}
                      className="flex items-center justify-between rounded-xl border border-[#e1e4ea] bg-[#fafbfc] p-3 shadow-2xs hover:bg-white transition-all"
                    >
                      <div>
                        <span className="text-[10px] font-bold text-[#027a48]">Fall-Rise ↘↗</span>
                        <p className="text-xs font-bold text-[#202438] mt-0.5">"{sent}"</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakText(sent, 0.9)}
                        className="text-[#027a48] hover:text-[#05603a]"
                      >
                        <Volume1 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
              </div>
            </div>

            {/* Exercise 3: Change the Feeling */}
            <div className="rounded-2xl border border-[#e1e4ea] bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2.5 border-b border-[#f1f3f7] pb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#fdf2fa] text-[#c11574]">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#202438]">
                    Exercise 3: Change the Feeling (भाव बदलकर बोलें)
                  </h3>
                  <p className="text-xs text-[#73798b]">
                    Read each sentence in two different ways and notice how the feeling changes
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {INTONATION_C1_DATA.practiceExercises.changeTheFeeling.map((item) => (
                  <div key={item.id} className="rounded-xl border border-[#e1e4ea] bg-[#fafbfc] p-3.5">
                    <h4 className="text-sm font-bold text-[#202438]">"{item.sentence}"</h4>
                    <div className="mt-2 space-y-1.5 text-xs">
                      <div className="rounded bg-white p-2 border border-[#e1e4ea]">
                        <span className="font-semibold text-[#175cd3]">Way 1: </span>
                        <span>{item.way1}</span>
                      </div>
                      <div className="rounded bg-white p-2 border border-[#e1e4ea]">
                        <span className="font-semibold text-[#027a48]">Way 2: </span>
                        <span>{item.way2}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── PART 9: INTONATION MCQ TEST (10 QUESTIONS) ── */}
            <div className="rounded-2xl border border-[#e1e4ea] bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-3 border-b border-[#f1f3f7] pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-[#eef4ff] px-2 py-0.5 text-[11px] font-bold text-[#3538cd]">
                      Part 9 · Final Examination
                    </span>
                    <span className="text-xs font-semibold text-[#73798b]">10 Marks Standard</span>
                  </div>
                  <h3 className="text-base font-bold text-[#202438] mt-1">
                    Intonation MCQ Test (बहुविकल्पीय परीक्षा)
                  </h3>
                  <p className="text-xs text-[#73798b]">
                    Select the correct option for each question (सही विकल्प चुनें)
                  </p>
                </div>

                {quizSubmitted ? (
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl border border-[#d1fadf] bg-[#f6fef9] px-4 py-1.5 text-center">
                      <span className="text-[10px] font-bold text-[#027a48] uppercase">Final Score</span>
                      <p className="text-sm font-bold text-[#027a48]">
                        {quizScore} / {INTONATION_C1_DATA.quizQuestions.length} Marks
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleResetQuiz}
                      className="flex items-center gap-1 rounded-lg border border-[#e1e4ea] bg-white px-3 py-1.5 text-xs font-bold text-[#525866] hover:bg-[#f8f9fb]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Retake</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmitQuiz}
                    disabled={
                      Object.keys(quizSelectedOptions).length <
                      INTONATION_C1_DATA.quizQuestions.length
                    }
                    className="flex items-center gap-2 rounded-xl bg-[#3538cd] px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#2d31b0] disabled:opacity-50 cursor-pointer"
                  >
                    <CheckCheck className="h-4 w-4" />
                    <span>
                      Submit Test ({Object.keys(quizSelectedOptions).length}/
                      {INTONATION_C1_DATA.quizQuestions.length})
                    </span>
                  </button>
                )}
              </div>

              {/* Questions List */}
              <div className="mt-6 space-y-5">
                {INTONATION_C1_DATA.quizQuestions.map((q) => {
                  const isSelected = quizSelectedOptions[q.id] !== undefined;
                  const selectedIdx = quizSelectedOptions[q.id];
                  const isCorrect = selectedIdx === q.correctIndex;

                  return (
                    <div
                      key={q.id}
                      className={`rounded-xl border p-4 transition-all ${
                        quizSubmitted
                          ? isCorrect
                            ? 'border-[#d1fadf] bg-[#f6fef9]'
                            : 'border-[#fed4c7] bg-[#fff6ed]'
                          : 'border-[#e1e4ea] bg-[#fafbfc]'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-[11px] font-bold text-[#3538cd]">
                            Question {q.id}
                          </span>
                          <h4 className="text-xs font-bold text-[#202438] mt-0.5">
                            {q.questionEn}
                          </h4>
                          <p className="text-[11px] text-[#73798b]">{q.questionHi}</p>
                        </div>
                        {quizSubmitted && (
                          <span
                            className={`flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold ${
                              isCorrect
                                ? 'bg-[#ecfdf3] text-[#027a48]'
                                : 'bg-[#fee4e2] text-[#d92d20]'
                            }`}
                          >
                            {isCorrect ? (
                              <>
                                <CheckCircle2 className="h-3 w-3" /> Correct (+1)
                              </>
                            ) : (
                              <>
                                <XCircle className="h-3 w-3" /> Incorrect (0)
                              </>
                            )}
                          </span>
                        )}
                      </div>

                      {/* Options */}
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {q.options.map((opt, oi) => {
                          const isThisOptionChosen = selectedIdx === oi;
                          const isThisOptionCorrect = q.correctIndex === oi;

                          let optionClasses =
                            'border-[#e1e4ea] bg-white text-[#202438] hover:bg-[#f1f3f7]';

                          if (quizSubmitted) {
                            if (isThisOptionCorrect) {
                              optionClasses =
                                'border-[#12b76a] bg-[#ecfdf3] text-[#027a48] font-bold';
                            } else if (isThisOptionChosen && !isThisOptionCorrect) {
                              optionClasses =
                                'border-[#f04438] bg-[#fee4e2] text-[#b42318] line-through';
                            } else {
                              optionClasses = 'border-[#e1e4ea] bg-white opacity-60';
                            }
                          } else if (isThisOptionChosen) {
                            optionClasses =
                              'border-[#3538cd] bg-[#eef4ff] text-[#3538cd] font-bold';
                          }

                          return (
                            <button
                              key={oi}
                              type="button"
                              disabled={quizSubmitted}
                              onClick={() => handleSelectQuizOption(q.id, oi)}
                              className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-xs transition-all cursor-pointer ${optionClasses}`}
                            >
                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                                  isThisOptionChosen
                                    ? 'bg-[#3538cd] text-white'
                                    : 'bg-[#f1f3f7] text-[#525866]'
                                }`}
                              >
                                {String.fromCharCode(65 + oi)}
                              </span>
                              <span>{opt}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Explanation when submitted */}
                      {quizSubmitted && (
                        <div className="mt-3 rounded-lg border border-[#e1e4ea] bg-white p-2.5 text-xs text-[#525866] space-y-0.5">
                          <p className="font-semibold text-[#027a48]">
                            Correct Answer: {q.options[q.correctIndex]}
                          </p>
                          <div>
                            <span className="font-bold text-[#202438]">Explanation: </span>
                            <span>{q.explanation}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#f1f3f7] pt-4">
                {quizSubmitted ? (
                  <>
                    <span className="text-xs font-bold text-[#027a48]">
                      Final Score: {quizScore} / {INTONATION_C1_DATA.quizQuestions.length} Marks
                    </span>
                    <button
                      type="button"
                      onClick={handleResetQuiz}
                      className="flex items-center gap-1 rounded-lg border border-[#e1e4ea] bg-white px-4 py-2 text-xs font-bold text-[#525866] hover:bg-[#f8f9fb] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Retake</span>
                    </button>
                  </>
                ) : (
                  <>
                    <span className="text-xs text-[#73798b]">
                      Answered {Object.keys(quizSelectedOptions).length} of {INTONATION_C1_DATA.quizQuestions.length}
                    </span>
                    <button
                      type="button"
                      onClick={handleSubmitQuiz}
                      disabled={
                        Object.keys(quizSelectedOptions).length <
                        INTONATION_C1_DATA.quizQuestions.length
                      }
                      className="flex items-center gap-2 rounded-xl bg-[#3538cd] px-6 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#2d31b0] disabled:opacity-50 cursor-pointer"
                    >
                      <CheckCheck className="h-4 w-4" />
                      <span>Submit Test (टेस्ट जमा करें)</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        <LessonSaveExitFooter
          lessonTitle="Intonation"
          onCheckPendingTasks={() => {
            if (!quizSubmitted) {
              return {
                hasPending: true,
                message: 'Task pending of this lesson: Please complete the test and click "Submit Test".',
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

