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
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/c1_u06_intonation).
// Original import, kept for reference:
// import {
//   INTONATION_C1_DATA,
//   IntonationPattern,
//   SentenceTypeRule,
//   DualIntonationComparison,
//   DailyConversation,
//   CommonMistake,
//   Exercise1Item,
//   QuizQuestionItem,
// } from './intonationC1Data';
import { recordExerciseAttempt } from './resultTracker';
import { LessonSaveExitFooter } from './LessonSaveExitFooter';
import { LessonContentGate } from './content/LessonContentGate';
import type { IntonationPattern, SentenceTypeRule, DualIntonationComparison, DailyConversation, CommonMistake, Exercise1Item, QuizQuestionItem, IntonationC1DataContent } from './content/types/intonationC1Data';

interface IntonationC1LessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  studentId?: string;
  studentName?: string;
}

function IntonationC1LessonViewContent({
  onBackToDashboard,
  onSaveAndExit,
  studentId,
  studentName,
  content,
}: IntonationC1LessonViewProps & { content: IntonationC1LessonViewBlocks }) {
  const { INTONATION_C1_DATA } = content;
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
    <div className="flex-1 min-h-0 overflow-y-auto bg-student-canvas pb-24 text-student-ink">
      {/* ── STICKY TOP HEADER ── */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-student-sidebar-border dark-nav-bar bg-student-sidebar text-student-sidebar-ink px-6 py-3.5 backdrop-blur-md shadow-card">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              stopAudio();
              onBackToDashboard();
            }}
            className="flex items-center gap-1.5 rounded-lg border border-student-border bg-white px-3 py-1.5 text-xs font-semibold text-student-muted transition-colors hover:bg-student-canvas hover:text-student-ink cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Dashboard</span>
          </button>
          <div className="h-4 w-[1px] bg-student-border" />
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center rounded-md bg-student-soft px-2 py-0.5 text-[11px] font-bold text-student-primary">
                Level C1 · Advanced Phonetics
              </span>
              <h1 className="text-sm font-bold text-student-ink sm:text-base">
                Intonation (आवाज़ के उतार-चढ़ाव का कौशल)
              </h1>
            </div>
            <p className="text-[11px] text-student-muted">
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
          <div className="flex items-center gap-1 rounded-lg border border-student-border bg-student-canvas p-1 text-xs font-medium text-student-muted">
            <span className="px-1 text-[11px] text-student-muted">Voice Speed:</span>
            {[0.8, 1.0, 1.2].map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => setSpeechRate(rate)}
                className={`rounded px-1.5 py-0.5 text-[11px] font-bold transition-colors ${
                  speechRate === rate ? 'bg-white text-student-ink shadow-xs' : 'text-student-muted hover:text-student-ink'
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
          <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-student-ink px-4 py-2.5 text-xs font-medium text-white shadow-xl animate-in fade-in slide-in-from-bottom-3">
            <CheckCircle2 className="h-4 w-4 text-[#12b76a]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* ── MASTERCLASS VIDEO PLACEHOLDER ── */}
        <section className="overflow-hidden rounded-2xl border border-student-border bg-white shadow-sm">
          <div className="border-b border-student-border bg-gradient-to-r from-student-canvas to-white p-5 sm:p-6">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-student-primary text-white shadow-md shadow-student-primary/20">
                  <VideoIcon className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-[#eff8ff] px-2 py-0.5 text-[11px] font-bold text-[#175cd3]">
                      Masterclass Video
                    </span>
                    <span className="text-[11px] font-medium text-student-muted">
                      • {INTONATION_C1_DATA.video.durationText}
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-student-ink sm:text-lg">
                    {INTONATION_C1_DATA.video.title}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlayVideo}
                  className="flex items-center gap-2 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-student-primary-hover transition-colors cursor-pointer"
                >
                  {isVideoPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-white" />}
                  <span>{isVideoPlaying ? 'Pause Video' : 'Play Masterclass'}</span>
                </button>
              </div>
            </div>

            <p className="mt-2 text-xs text-student-muted leading-relaxed">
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
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-student-primary shadow-2xl transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <Play className="h-7 w-7 fill-student-primary translate-x-0.5" />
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
                className="h-1.5 w-full appearance-none rounded-lg bg-white/30 accent-student-primary cursor-pointer"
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
        <nav className="flex flex-wrap items-center gap-2 border-b border-student-border pb-2">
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
                    ? 'bg-student-primary text-white shadow-sm shadow-student-primary/20'
                    : 'bg-white text-student-muted border border-student-border hover:bg-student-canvas hover:text-student-ink'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-student-muted'}`} />
                <span>{tab.label}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                    isActive ? 'bg-white/20 text-white' : 'bg-student-canvas text-student-muted'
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
            <div className="rounded-2xl border border-[#c7d7fe] bg-gradient-to-r from-student-soft to-student-canvas p-6 shadow-sm">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-student-primary px-2 py-0.5 text-[11px] font-bold text-white">
                  Quick Revision
                </span>
                <h3 className="text-base font-bold text-student-ink">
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
                        ? 'border-student-primary bg-white shadow-md ring-2 ring-student-primary/20'
                        : 'border-student-border bg-white hover:border-student-primary/40'
                    }`}
                  >
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eff8ff] text-2xl font-black text-[#175cd3]">
                      {pat.symbol}
                    </div>
                    <h4 className="mt-2 text-xs font-bold text-student-ink">{pat.nameEn}</h4>
                    <p className="text-[11px] text-student-muted">{pat.nameHi}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Selected Pattern Detailed Studio */}
            <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-3 border-b border-student-border pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-student-primary text-white text-xl font-black">
                    {currentPattern.symbol}
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-student-ink">
                      {currentPattern.nameEn} ({currentPattern.nameHi})
                    </h3>
                    <p className="text-xs text-student-muted">{currentPattern.pitchMovement}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => playPitchGlide(currentPattern.pitchFrequencies, 0.7)}
                    className="flex items-center gap-1.5 rounded-lg border border-student-border bg-[#eff8ff] px-3 py-1.5 text-xs font-bold text-[#175cd3] hover:bg-[#b2ddff]"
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
                    className="flex items-center gap-1.5 rounded-lg border border-student-border bg-student-canvas px-3 py-1.5 text-xs font-semibold text-student-primary hover:bg-student-soft"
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
                  <p className="mt-1 text-student-ink leading-relaxed">{currentPattern.descriptionEn}</p>
                </div>
                <div className="rounded-xl border border-[#fedf89] bg-[#fffbeb] p-4 text-xs">
                  <span className="font-bold uppercase tracking-wider text-[#b54708] text-[10px]">
                    हिंदी व्याख्या
                  </span>
                  <p className="mt-1 text-student-ink leading-relaxed">{currentPattern.descriptionHi}</p>
                </div>
              </div>

              {/* Where It Is Used */}
              <div className="mt-4 rounded-xl border border-student-border bg-student-canvas p-4">
                <span className="text-[10px] font-bold uppercase text-student-muted">
                  It is commonly used in (प्रयोग की स्थितियाँ):
                </span>
                <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {currentPattern.usedIn.map((item, ui) => (
                    <div key={ui} className="rounded-lg border border-student-border bg-white p-2.5 shadow-card">
                      <p className="text-xs font-bold text-student-ink">{item.en}</p>
                      <p className="text-[11px] text-student-muted mt-0.5">{item.hi}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Model Examples */}
              <div className="mt-5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-student-muted">
                  Model Examples (उदाहरण):
                </h4>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {currentPattern.examples.map((ex) => (
                    <div
                      key={ex.id}
                      className="flex flex-col justify-between rounded-xl border border-student-border bg-student-canvas p-3.5 hover:border-student-primary/40 hover:bg-white transition-all shadow-card"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="rounded bg-student-canvas px-1.5 py-0.5 text-[10px] font-bold text-student-muted">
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
                            className="text-student-primary hover:text-student-primary-hover"
                          >
                            <Volume1 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="mt-2 text-xs font-bold text-student-ink">{ex.en}</p>
                      </div>
                      <p className="mt-2 text-[11px] text-student-muted border-t border-student-border pt-1">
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
                        <p className="text-xs font-bold text-student-ink">{ps.en}</p>
                        <p className="text-[10px] text-student-muted">{ps.hi}</p>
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
            <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2.5 border-b border-student-border pb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary">
                  <Layers className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-student-ink">
                    4. Intonation in Different Types of Sentences (अलग-अलग वाक्यों में Intonation)
                  </h3>
                  <p className="text-xs text-student-muted">
                    Sentence type to standard intonation contour mapping
                  </p>
                </div>
              </div>

              <div className="mt-4 overflow-x-auto rounded-xl border border-student-border">
                <table className="w-full text-left text-xs">
                  <thead className="bg-student-canvas text-student-muted border-b border-student-border">
                    <tr>
                      <th className="px-4 py-3 font-bold">#</th>
                      <th className="px-4 py-3 font-bold">Sentence Type</th>
                      <th className="px-4 py-3 font-bold">Hindi Meaning</th>
                      <th className="px-4 py-3 font-bold">Example</th>
                      <th className="px-4 py-3 font-bold">Standard Intonation</th>
                      <th className="px-4 py-3 font-bold">Phonetic Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-student-border">
                    {INTONATION_C1_DATA.sentenceRules.map((r) => (
                      <tr key={r.id} className="hover:bg-student-canvas/60 transition-colors">
                        <td className="px-4 py-3 font-bold text-student-primary">{r.id}</td>
                        <td className="px-4 py-3 font-bold text-student-ink">{r.sentenceType}</td>
                        <td className="px-4 py-3 text-student-muted">{r.hindiType}</td>
                        <td className="px-4 py-3">
                          <span className="font-semibold text-student-ink">"{r.example}"</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1 rounded bg-[#eff8ff] px-2 py-0.5 text-[11px] font-bold text-[#175cd3]">
                            <span>{r.intonation}</span>
                            <span className="text-sm font-black">{r.symbol}</span>
                          </span>
                        </td>
                        <td className="px-4 py-3 text-student-muted">{r.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="mt-3 text-xs text-student-muted bg-student-canvas p-3 rounded-lg border border-student-border italic">
                {INTONATION_C1_DATA.ruleDisclaimerEn}
                <br />
                {INTONATION_C1_DATA.ruleDisclaimerHi}
              </p>
            </div>

            {/* 5. Same Sentence, Different Intonation */}
            <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2.5 border-b border-student-border pb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#fdf2fa] text-[#c11574]">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-student-ink">
                    5. Same Sentence, Different Intonation (एक ही वाक्य, अलग-अलग भाव)
                  </h3>
                  <p className="text-xs text-student-muted">
                    Hear how shifting voice inflection transforms meaning from statement to shock or doubt
                  </p>
                </div>
              </div>

              {/* Interactive Demo Cards */}
              <div className="mt-5 space-y-4">
                {/* Sentence 1: "You are coming." */}
                <div className="rounded-xl border border-student-border bg-student-canvas p-4">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-student-border pb-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-student-primary">Example 1</span>
                      <h4 className="text-sm font-bold text-student-ink">"You are coming." (तुम आ रहे हो।)</h4>
                    </div>
                  </div>

                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    {INTONATION_C1_DATA.sameSentenceComparisons[0].variants.map((v, vi) => (
                      <div
                        key={vi}
                        className="rounded-xl border border-student-border bg-white p-3.5 shadow-card flex flex-col justify-between"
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
                              className="text-student-primary hover:text-student-primary-hover"
                            >
                              <Volume1 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <p className="mt-2 text-xs font-bold text-student-ink">{v.explanationEn}</p>
                        </div>
                        <p className="mt-2 text-[11px] text-student-muted border-t border-student-border pt-1">
                          {v.explanationHi}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sentence 2: "Really?" */}
                <div className="rounded-xl border border-student-border bg-student-canvas p-4">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-student-border pb-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-[#c11574]">Example 2</span>
                      <h4 className="text-sm font-bold text-student-ink">"Really?" (सच में?)</h4>
                    </div>
                  </div>

                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {INTONATION_C1_DATA.sameSentenceComparisons[1].variants.map((v, vi) => (
                      <div
                        key={vi}
                        className="rounded-xl border border-student-border bg-white p-3.5 shadow-card flex flex-col justify-between"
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
                          <p className="mt-2 text-xs font-bold text-student-ink">{v.explanationEn}</p>
                        </div>
                        <p className="mt-2 text-[11px] text-student-muted border-t border-student-border pt-1">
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
            <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-student-border pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary">
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <h3 className="text-base font-bold text-student-ink">
                    1. What is Intonation? (Intonation क्या है?)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    speakText(INTONATION_C1_DATA.whatIsIntonation.definitionEn)
                  }
                  className="flex items-center gap-1.5 rounded-lg border border-student-border bg-white px-3 py-1 text-xs font-semibold text-student-primary hover:bg-student-soft"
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
                  <p className="mt-2 text-xs font-medium text-student-ink leading-relaxed">
                    {INTONATION_C1_DATA.whatIsIntonation.definitionEn}
                  </p>
                </div>
                <div className="rounded-xl border border-[#fedf89] bg-[#fffbeb] p-4">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#b54708]">
                    हिंदी व्याख्या
                  </span>
                  <p className="mt-2 text-xs font-medium text-student-ink leading-relaxed">
                    {INTONATION_C1_DATA.whatIsIntonation.definitionHi}
                  </p>
                </div>
              </div>

              {/* The "Really?" Interactive Demo Card */}
              <div className="mt-5 rounded-xl border border-[#c7d7fe] bg-[#f8faff] p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-student-primary uppercase tracking-wider">
                    Interactive Demonstration: The Word "Really?"
                  </span>
                  <span className="text-xs text-student-muted">Same word, opposite emotional meaning</span>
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
                    <p className="mt-2 text-xs font-bold text-student-ink">
                      {INTONATION_C1_DATA.whatIsIntonation.simpleExample.cases[0].feelingEn}
                    </p>
                    <p className="mt-1 text-[11px] text-student-muted">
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
                    <p className="mt-2 text-xs font-bold text-student-ink">
                      {INTONATION_C1_DATA.whatIsIntonation.simpleExample.cases[1].feelingEn}
                    </p>
                    <p className="mt-1 text-[11px] text-student-muted">
                      {INTONATION_C1_DATA.whatIsIntonation.simpleExample.cases[1].feelingHi}
                    </p>
                  </div>
                </div>

                <div className="mt-3 rounded-lg bg-white p-3 border border-student-border text-xs">
                  <span className="font-bold text-student-ink">Remember (स्मरण रखें): </span>
                  <span className="text-student-muted">
                    {INTONATION_C1_DATA.whatIsIntonation.simpleExample.goldenRuleEn}
                  </span>
                  <p className="text-[11px] text-student-muted mt-0.5">
                    {INTONATION_C1_DATA.whatIsIntonation.simpleExample.goldenRuleHi}
                  </p>
                </div>
              </div>
            </div>

            {/* 2. Why is Intonation Important? */}
            <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2.5 border-b border-student-border pb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#ecfdf3] text-[#027a48]">
                  <Target className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-student-ink">
                    2. Why is Intonation Important? (Intonation क्यों महत्वपूर्ण है?)
                  </h3>
                  <p className="text-xs text-student-muted">
                    6 fundamental linguistic reasons to master pitch modulation
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {INTONATION_C1_DATA.importanceList.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-student-border bg-student-canvas p-4 transition-all hover:border-[#027a48]/50 hover:bg-white"
                  >
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#027a48] text-white text-[11px] font-bold">
                        {item.id}
                      </span>
                      <span className="text-xs font-bold text-student-ink">{item.titleEn}</span>
                    </div>
                    <p className="text-[11px] font-semibold text-[#027a48] pl-8 mt-0.5">
                      {item.titleHi}
                    </p>
                    <p className="mt-2 text-xs text-student-muted leading-relaxed">{item.descEn}</p>
                    <p className="mt-1 text-[11px] text-student-muted leading-tight">{item.descHi}</p>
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
            <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2.5 border-b border-student-border pb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary">
                  <MessageSquare className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-student-ink">
                    6. Intonation in Daily Conversations (दैनिक बातचीत में Intonation)
                  </h3>
                  <p className="text-xs text-student-muted">
                    Notice how natural conversations alternate between Rising (↗) inquiries and Falling (↘) confirmations
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-4 lg:grid-cols-3">
                {INTONATION_C1_DATA.dailyConversations.map((conv) => (
                  <div key={conv.id} className="rounded-xl border border-student-border bg-student-canvas p-4 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between border-b border-student-border pb-2">
                        <div>
                          <h4 className="text-xs font-bold text-student-ink">{conv.title}</h4>
                          <p className="text-[10px] text-student-muted">{conv.hindiTitle}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const full = conv.turns.map((t) => `${t.speaker}: ${t.english}`).join('. ');
                            speakText(full);
                          }}
                          className="text-student-primary hover:text-student-primary-hover"
                          title="Listen Full Dialogue"
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-3 space-y-2.5">
                        {conv.turns.map((turn, ti) => (
                          <div key={ti} className="rounded-lg bg-white p-2.5 border border-student-border shadow-card">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold text-student-muted">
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
                            <p className="mt-1 text-xs font-bold text-student-ink">{turn.english}</p>
                            <p className="text-[11px] text-student-muted mt-0.5">{turn.hindi}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 7: Common Mistakes in Intonation */}
            <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2.5 border-b border-student-border pb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#fef3f2] text-[#d92d20]">
                  <AlertCircle className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-student-ink">
                    7. Common Mistakes in Intonation (Intonation में सामान्य गलतियाँ)
                  </h3>
                  <p className="text-xs text-student-muted">
                    Avoid these 5 common speech pitfalls to sound professional and articulate
                  </p>
                </div>
              </div>

              <div className="mt-4 overflow-x-auto rounded-xl border border-student-border">
                <table className="w-full text-left text-xs">
                  <thead className="bg-student-canvas text-student-muted border-b border-student-border">
                    <tr>
                      <th className="px-4 py-3 font-bold text-[#d92d20]">Wrong Practice (गलत तरीका)</th>
                      <th className="px-4 py-3 font-bold text-[#027a48]">Better Practice (सही तरीका)</th>
                      <th className="px-4 py-3 font-bold text-student-primary">हिंदी में समझें</th>
                      <th className="px-4 py-3 font-bold">Linguistic Impact</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-student-border">
                    {INTONATION_C1_DATA.commonMistakes.map((m) => (
                      <tr key={m.id} className="hover:bg-student-canvas/60 transition-colors">
                        <td className="px-4 py-3.5 font-bold text-[#b42318]">{m.wrongPractice}</td>
                        <td className="px-4 py-3.5 font-bold text-[#027a48]">{m.betterPractice}</td>
                        <td className="px-4 py-3.5 text-student-ink">{m.hindiExplanation}</td>
                        <td className="px-4 py-3.5 text-student-muted">{m.impact}</td>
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
                <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-student-border pb-3">
                    <div>
                      <span className="rounded-md bg-student-soft px-2 py-0.5 text-[11px] font-bold text-student-primary">
                        Exercise 1 · Audio Identification
                      </span>
                      <h3 className="text-base font-bold text-student-ink mt-1">
                        Identify the Intonation (Rising ↗ or Falling ↘)
                      </h3>
                      <p className="text-xs text-student-muted">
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
                            className="flex items-center gap-1 rounded-lg border border-student-border bg-white px-3 py-1.5 text-xs font-bold text-student-muted hover:bg-student-canvas cursor-pointer"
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
                          className="flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-student-primary-hover disabled:opacity-50 cursor-pointer"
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
                              : 'border-student-border bg-student-canvas'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold text-student-muted">#{item.id}</span>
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
                                  className="text-student-primary hover:text-student-primary-hover"
                                >
                                  <Volume1 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                            <h4 className="mt-1 text-xs font-bold text-student-ink">{item.sentence}</h4>
                            <p className="text-[11px] text-student-muted">{item.hindi}</p>
                          </div>

                          {/* Choice Buttons */}
                          <div className="mt-3 flex items-center gap-2">
                            {(['Rising', 'Falling'] as const).map((choice) => {
                              const isChosen = userChoice === choice;
                              const isRightChoice = choice === item.correctType;
                              let btnClass =
                                'bg-white text-student-muted border border-student-border hover:bg-student-canvas';

                              if (ex1Submitted) {
                                if (isRightChoice) {
                                  btnClass =
                                    'bg-[#ecfdf3] text-[#027a48] border border-[#12b76a] font-bold';
                                } else if (isChosen) {
                                  btnClass =
                                    'bg-[#fee4e2] text-[#b42318] border border-[#f04438]';
                                } else {
                                  btnClass =
                                    'bg-white text-student-muted border border-student-border opacity-60';
                                }
                              } else if (isChosen) {
                                btnClass =
                                  'bg-student-soft text-student-primary border border-student-primary shadow-card';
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
                            <p className="mt-2 text-[10px] text-student-muted border-t border-student-border pt-1.5">
                              Correct: <span className="font-bold text-[#027a48]">{item.correctType}</span> •{' '}
                              {item.explanation}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-student-border pt-3">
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
                          className="flex items-center gap-1 rounded-lg border border-student-border bg-white px-3.5 py-1.5 text-xs font-bold text-student-muted hover:bg-student-canvas cursor-pointer"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Retake</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <span className="text-xs text-student-muted">
                          Answered {ex1AnsweredCount} of {ex1Items.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => setEx1Submitted(true)}
                          disabled={ex1AnsweredCount < ex1Items.length}
                          className="flex items-center gap-1.5 rounded-xl bg-student-primary px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-student-primary-hover disabled:opacity-50 cursor-pointer"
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
            <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-student-border pb-3">
                <div>
                  <span className="rounded-md bg-student-soft px-2 py-0.5 text-[11px] font-bold text-student-primary">
                    Exercise 2 · Read Aloud Studio
                  </span>
                  <h3 className="text-base font-bold text-student-ink mt-1">
                    Read Aloud with Voice Movement (20 Sentences)
                  </h3>
                  <p className="text-xs text-student-muted">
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
                          ? 'bg-student-primary text-white shadow-xs'
                          : 'bg-student-canvas text-student-muted border border-student-border hover:bg-white'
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
                      className="flex items-center justify-between rounded-xl border border-student-border bg-student-canvas p-3 shadow-card hover:bg-white transition-all"
                    >
                      <div>
                        <span className="text-[10px] font-bold text-[#b54708]">Falling ↘</span>
                        <p className="text-xs font-bold text-student-ink mt-0.5">"{sent}"</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakText(sent, 0.75)}
                        className="text-student-primary hover:text-student-primary-hover"
                      >
                        <Volume1 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}

                {(ex2Category === 'all' || ex2Category === 'rising') &&
                  INTONATION_C1_DATA.practiceExercises.readAloudBank.rising.map((sent, i) => (
                    <div
                      key={`r-${i}`}
                      className="flex items-center justify-between rounded-xl border border-student-border bg-student-canvas p-3 shadow-card hover:bg-white transition-all"
                    >
                      <div>
                        <span className="text-[10px] font-bold text-[#175cd3]">Rising ↗</span>
                        <p className="text-xs font-bold text-student-ink mt-0.5">"{sent}"</p>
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
                      className="flex items-center justify-between rounded-xl border border-student-border bg-student-canvas p-3 shadow-card hover:bg-white transition-all"
                    >
                      <div>
                        <span className="text-[10px] font-bold text-[#c11574]">Rise-Fall ↗↘</span>
                        <p className="text-xs font-bold text-student-ink mt-0.5">"{sent}"</p>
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
                      className="flex items-center justify-between rounded-xl border border-student-border bg-student-canvas p-3 shadow-card hover:bg-white transition-all"
                    >
                      <div>
                        <span className="text-[10px] font-bold text-[#027a48]">Fall-Rise ↘↗</span>
                        <p className="text-xs font-bold text-student-ink mt-0.5">"{sent}"</p>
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
            <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2.5 border-b border-student-border pb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#fdf2fa] text-[#c11574]">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-student-ink">
                    Exercise 3: Change the Feeling (भाव बदलकर बोलें)
                  </h3>
                  <p className="text-xs text-student-muted">
                    Read each sentence in two different ways and notice how the feeling changes
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {INTONATION_C1_DATA.practiceExercises.changeTheFeeling.map((item) => (
                  <div key={item.id} className="rounded-xl border border-student-border bg-student-canvas p-3.5">
                    <h4 className="text-sm font-bold text-student-ink">"{item.sentence}"</h4>
                    <div className="mt-2 space-y-1.5 text-xs">
                      <div className="rounded bg-white p-2 border border-student-border">
                        <span className="font-semibold text-[#175cd3]">Way 1: </span>
                        <span>{item.way1}</span>
                      </div>
                      <div className="rounded bg-white p-2 border border-student-border">
                        <span className="font-semibold text-[#027a48]">Way 2: </span>
                        <span>{item.way2}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── PART 9: INTONATION MCQ TEST (10 QUESTIONS) ── */}
            <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-3 border-b border-student-border pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-student-soft px-2 py-0.5 text-[11px] font-bold text-student-primary">
                      Part 9 · Final Examination
                    </span>
                    <span className="text-xs font-semibold text-student-muted">10 Marks Standard</span>
                  </div>
                  <h3 className="text-base font-bold text-student-ink mt-1">
                    Intonation MCQ Test (बहुविकल्पीय परीक्षा)
                  </h3>
                  <p className="text-xs text-student-muted">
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
                      className="flex items-center gap-1 rounded-lg border border-student-border bg-white px-3 py-1.5 text-xs font-bold text-student-muted hover:bg-student-canvas"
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
                    className="flex items-center gap-2 rounded-xl bg-student-primary px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-student-primary-hover disabled:opacity-50 cursor-pointer"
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
                          : 'border-student-border bg-student-canvas'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-[11px] font-bold text-student-primary">
                            Question {q.id}
                          </span>
                          <h4 className="text-xs font-bold text-student-ink mt-0.5">
                            {q.questionEn}
                          </h4>
                          <p className="text-[11px] text-student-muted">{q.questionHi}</p>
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
                            'border-student-border bg-white text-student-ink hover:bg-student-canvas';

                          if (quizSubmitted) {
                            if (isThisOptionCorrect) {
                              optionClasses =
                                'border-[#12b76a] bg-[#ecfdf3] text-[#027a48] font-bold';
                            } else if (isThisOptionChosen && !isThisOptionCorrect) {
                              optionClasses =
                                'border-[#f04438] bg-[#fee4e2] text-[#b42318] line-through';
                            } else {
                              optionClasses = 'border-student-border bg-white opacity-60';
                            }
                          } else if (isThisOptionChosen) {
                            optionClasses =
                              'border-student-primary bg-student-soft text-student-primary font-bold';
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
                                    ? 'bg-student-primary text-white'
                                    : 'bg-student-canvas text-student-muted'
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
                        <div className="mt-3 rounded-lg border border-student-border bg-white p-2.5 text-xs text-student-muted space-y-0.5">
                          <p className="font-semibold text-[#027a48]">
                            Correct Answer: {q.options[q.correctIndex]}
                          </p>
                          <div>
                            <span className="font-bold text-student-ink">Explanation: </span>
                            <span>{q.explanation}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-student-border pt-4">
                {quizSubmitted ? (
                  <>
                    <span className="text-xs font-bold text-[#027a48]">
                      Final Score: {quizScore} / {INTONATION_C1_DATA.quizQuestions.length} Marks
                    </span>
                    <button
                      type="button"
                      onClick={handleResetQuiz}
                      className="flex items-center gap-1 rounded-lg border border-student-border bg-white px-4 py-2 text-xs font-bold text-student-muted hover:bg-student-canvas cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Retake</span>
                    </button>
                  </>
                ) : (
                  <>
                    <span className="text-xs text-student-muted">
                      Answered {Object.keys(quizSelectedOptions).length} of {INTONATION_C1_DATA.quizQuestions.length}
                    </span>
                    <button
                      type="button"
                      onClick={handleSubmitQuiz}
                      disabled={
                        Object.keys(quizSelectedOptions).length <
                        INTONATION_C1_DATA.quizQuestions.length
                      }
                      className="flex items-center gap-2 rounded-xl bg-student-primary px-6 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-student-primary-hover disabled:opacity-50 cursor-pointer"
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


type IntonationC1LessonViewBlocks = IntonationC1DataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function IntonationC1LessonView(props: IntonationC1LessonViewProps) {
  return (
    <LessonContentGate<IntonationC1LessonViewBlocks> lessonKey="c1_u06_intonation">
      {(content) => <IntonationC1LessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
