import { useState, useRef, useEffect } from 'react';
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
  ShoppingBag,
  Plane,
  Compass,
  Train,
  Mic,
  MessageSquare,
  Search,
  ChevronRight,
  ArrowRightLeft,
  Send,
  Timer,
  GraduationCap,
  Store,
} from 'lucide-react';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/a2_u04_shopping_travel).
// Original import, kept for reference:
// import {
//   SHOPPING_TRAVEL_DATA,
//   type ShoppingTravelVocabWord,
//   type BilingualSentence,
//   type ConversationTurn,
//   type TransportCard,
//   type ComparisonItem,
//   type ShoppingTravelMCQQuestion,
// } from './shoppingTravelData';
import { studentTelemetry } from '../../lib/student-telemetry';
import {
  recordExerciseAttempt,
  getActiveLessonDurationSeconds,
  formatDurationCompact,
} from './resultTracker';
import { LessonContentGate } from './content/LessonContentGate';
import type { ShoppingTravelVocabWord, BilingualSentence, ConversationTurn, TransportCard, ComparisonItem, ShoppingTravelMCQQuestion, ShoppingTravelDataContent } from './content/types/shoppingTravelData';

interface ShoppingTravelLessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
}

function ShoppingTravelLessonViewContent({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
  content,
}: ShoppingTravelLessonViewProps & { content: ShoppingTravelLessonViewBlocks }) {
  const { SHOPPING_TRAVEL_DATA } = content;
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<
    'all' | 'video' | 'shopping' | 'travel' | 'difference' | 'quiz' | 'speaking'
  >('all');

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

  // Sub-tabs for Useful Sentences
  const [shoppingSentenceTab, setShoppingSentenceTab] = useState<'asking' | 'price' | 'payment' | 'return'>('asking');
  const [travelSentenceTab, setTravelSentenceTab] = useState<'directions' | 'railway' | 'airport' | 'hotel'>('directions');

  // Audio / Speech Synthesis state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [activeAudioText, setActiveAudioText] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<'1×' | '0.75×' | '1.25×'>('1×');

  // Video State
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoHasError, setVideoHasError] = useState(false);

  // Vocabulary search filter
  const [vocabSearch, setVocabSearch] = useState('');

  // Dialogue Auto-play state
  const [playingDialogId, setPlayingDialogId] = useState<string | null>(null);

  // Speaking Lab state
  const [activeSpeakingActivity, setActiveSpeakingActivity] = useState<'act1' | 'act2' | 'act3'>('act1');
  const [speakingTimerSeconds, setSpeakingTimerSeconds] = useState(120);
  const [isSpeakingTimerRunning, setIsSpeakingTimerRunning] = useState(false);
  const [selectedExtemporeTopic, setSelectedExtemporeTopic] = useState(0);
  const [isRecordingSimulated, setIsRecordingSimulated] = useState(false);
  const [recordedAudioSuccess, setRecordedAudioSuccess] = useState(false);

  // Quiz State
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, 'A' | 'B' | 'C' | 'D'>>({});
  const [isQuizSubmitted, setIsQuizSubmitted] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [quizScore, setQuizScore] = useState<number | null>(null);
  const [timeRemainingSeconds, setTimeRemainingSeconds] = useState(10 * 60); // 10 minutes
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerStarted, setTimerStarted] = useState(false);
  const [wasAutoSubmitted, setWasAutoSubmitted] = useState(false);

  function handleStartQuiz() {
    setTimerStarted(true);
    setIsTimerRunning(true);
  }

  // Stop TTS Audio
  function stopTTSAudio() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAudio(false);
    setActiveAudioText(null);
    setPlayingDialogId(null);
  }

  // Speak text with Web Speech API
  function playTTSAudio(text: string, onEndCallback?: () => void) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    if (activeAudioText === text && isPlayingAudio) {
      stopTTSAudio();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    const rate = audioSpeed === '0.75×' ? 0.75 : audioSpeed === '1.25×' ? 1.25 : 1.0;
    utterance.rate = rate;

    utterance.onstart = () => {
      setIsPlayingAudio(true);
      setActiveAudioText(text);
    };

    utterance.onend = () => {
      setIsPlayingAudio(false);
      setActiveAudioText(null);
      if (onEndCallback) onEndCallback();
    };

    utterance.onerror = () => {
      setIsPlayingAudio(false);
      setActiveAudioText(null);
      if (onEndCallback) onEndCallback();
    };

    window.speechSynthesis.speak(utterance);
  }

  // Play full dialogue sequentially
  function playFullDialogue(turns: ConversationTurn[], dialogKey: string) {
    if (playingDialogId === dialogKey) {
      stopTTSAudio();
      return;
    }
    setPlayingDialogId(dialogKey);
    let currentIdx = 0;

    function playNext() {
      if (currentIdx >= turns.length) {
        setPlayingDialogId(null);
        return;
      }
      const turn = turns[currentIdx];
      currentIdx++;
      playTTSAudio(`${turn.speaker}: ${turn.englishText}`, () => {
        setTimeout(playNext, 600);
      });
    }

    playNext();
  }

  // Quiz Timer countdown
  useEffect(() => {
    if (!isTimerRunning || isQuizSubmitted || !timerStarted) return;
    const interval = setInterval(() => {
      setTimeRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setWasAutoSubmitted(true);
          evaluateQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerRunning, isQuizSubmitted, timerStarted]);

  // Speaking Activity Timer
  useEffect(() => {
    if (!isSpeakingTimerRunning) return;
    const interval = setInterval(() => {
      setSpeakingTimerSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsSpeakingTimerRunning(false);
          setIsRecordingSimulated(false);
          setRecordedAudioSuccess(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isSpeakingTimerRunning]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function formatTimer(secs: number) {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins}:${s < 10 ? '0' : ''}${s}`;
  }

  function handleSelectAnswer(questionId: number, optionKey: 'A' | 'B' | 'C' | 'D') {
    if (isQuizSubmitted || !timerStarted) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionKey,
    }));
  }

  function evaluateQuiz() {
    let score = 0;
    SHOPPING_TRAVEL_DATA.part4Quiz.questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctAnswer) {
        score++;
      }
    });

    const total = SHOPPING_TRAVEL_DATA.part4Quiz.totalQuestions;
    const percentage = Math.round((score / total) * 100);
    const grade = percentage >= 80 ? 'A (Mastery)' : percentage >= 60 ? 'B (Proficient)' : 'C (Needs Review)';

    setQuizScore(score);
    setIsQuizSubmitted(true);
    setShowSubmitModal(false);
    setIsTimerRunning(false);

    recordExerciseAttempt({
      spaceId: '03_level_a2_elementary',
      spaceName: 'Level A2 Elementary',
      unitName: 'Shopping and Travel',
      topicName: 'Shopping & Travel 10-Question Assessment',
      category: 'Practical Situational English',
      score,
      total,
      percentage,
      difficulty: 'A2 Elementary',
      cefrLevel: 'A2',
      timeSpentSeconds: 15 * 60 - timeRemainingSeconds || 90,
      weakAreas: SHOPPING_TRAVEL_DATA.part4Quiz.questions
        .filter((q) => selectedAnswers[q.id] !== q.correctAnswer)
        .map((q) => q.question),
      recommendations: percentage >= 80 ? 'Mastery of retail, transit, and ticket buying phrases.' : 'Review asking prices and asking directions in marketplace situations.',
      teacherNotes: `Shopping and travel quiz completed: ${score}/${total} (${percentage}%). Grade: ${grade}.${wasAutoSubmitted ? ' (Auto-submitted: time expired)' : ''}`,
      errors: SHOPPING_TRAVEL_DATA.part4Quiz.questions
        .filter((q) => selectedAnswers[q.id] !== q.correctAnswer)
        .map((q) => ({
          prompt: q.question,
          given: q.options[selectedAnswers[q.id]] || 'Not answered',
          correct: q.options[q.correctAnswer],
          explanation: q.explanation,
        })),
    });

    // Telemetry log for teacher report card
    studentTelemetry.log({
      kind: 'TEST_FINISH',
      title: 'Shopping & Travel 10-Question Assessment',
      category: 'Shopping & Travel',
      score,
      total,
      percentage,
      payload: {
        grade,
        module: '03_Level_A2_Elementary',
      },
    });
  }

  function handleResetQuiz() {
    setSelectedAnswers({});
    setIsQuizSubmitted(false);
    setQuizScore(null);
    setTimeRemainingSeconds(10 * 60);
    setIsTimerRunning(false);
    setTimerStarted(false);
    setWasAutoSubmitted(false);
  }

  function handleSaveAndQuit() {
    stopTTSAudio();
    if (onSaveAndExit) {
      onSaveAndExit();
    } else {
      onBackToDashboard();
    }
  }

  function handleNextLesson() {
    stopTTSAudio();
    if (onNextLesson) {
      onNextLesson();
    } else if (onSaveAndExit) {
      onSaveAndExit();
    } else {
      onBackToDashboard();
    }
  }

  const answeredCount = Object.keys(selectedAnswers).length;

  // Filter vocabulary lists
  const filteredShoppingVocab = SHOPPING_TRAVEL_DATA.part1Shopping.vocabulary.filter(
    (w) =>
      w.english.toLowerCase().includes(vocabSearch.toLowerCase()) ||
      w.hindi.toLowerCase().includes(vocabSearch.toLowerCase())
  );

  const filteredTravelVocab = SHOPPING_TRAVEL_DATA.part2Travel.vocabulary.filter(
    (w) =>
      w.english.toLowerCase().includes(vocabSearch.toLowerCase()) ||
      w.hindi.toLowerCase().includes(vocabSearch.toLowerCase())
  );

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-student-canvas p-4 lg:p-6 text-student-ink">
      {/* ── HEADER BANNER ── */}
      <div className="rounded-2xl border border-student-border bg-white p-5 shadow-xs mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                stopTTSAudio();
                onBackToDashboard();
              }}
              className="flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-3 py-1.5 text-xs font-bold text-student-primary hover:bg-student-soft transition-all shadow-card cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to dashboard</span>
            </button>
            <div className="flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-3 py-1.5 text-xs font-bold text-student-primary shadow-card">
              <Clock3 className="h-3.5 w-3.5 text-student-primary" />
              <span>Lesson Time: {formatDurationCompact(liveLessonSeconds)}</span>
            </div>
            <span className="rounded-full bg-student-soft px-3 py-1 text-xs font-bold text-student-primary">
              {SHOPPING_TRAVEL_DATA.header.badge}
            </span>
          </div>

          {/* Audio Controls */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-student-muted">Audio speed:</span>
            {(['0.75×', '1×', '1.25×'] as const).map((speed) => (
              <button
                key={speed}
                type="button"
                onClick={() => setAudioSpeed(speed)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                  audioSpeed === speed
                    ? 'bg-student-primary text-white shadow-xs'
                    : 'bg-slate-100 text-student-muted hover:bg-slate-200'
                }`}
              >
                {speed}
              </button>
            ))}
            {isPlayingAudio && (
              <button
                type="button"
                onClick={stopTTSAudio}
                className="flex items-center gap-1 rounded-lg bg-red-100 px-2.5 py-1 text-xs font-bold text-red-600 hover:bg-red-200 transition-all ml-1"
              >
                <VolumeX className="h-3.5 w-3.5" />
                <span>Stop Audio</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-4">
          <h1 className="text-2xl font-black tracking-tight text-student-ink">
            {SHOPPING_TRAVEL_DATA.header.displayName}
          </h1>
          <p className="mt-1 text-sm text-student-muted">
            {SHOPPING_TRAVEL_DATA.learningObjectives}
          </p>
        </div>

        {/* Section Navigation Tabs */}
        <div className="mt-5 flex flex-wrap gap-2 border-t border-student-border pt-4">
          {[
            { id: 'all', label: 'All Content', icon: BookOpen },
            { id: 'video', label: 'Video Masterclass', icon: VideoIcon },
            { id: 'shopping', label: 'Part 1: Shopping', icon: ShoppingBag },
            { id: 'travel', label: 'Part 2: Travel', icon: Plane },
            { id: 'difference', label: 'Part 3: Shopping vs Travel', icon: ArrowRightLeft },
            { id: 'quiz', label: 'Part 4: 10 MCQs Test', icon: Award },
            { id: 'speaking', label: 'Part 5: Speaking Lab', icon: Mic },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-student-primary text-white shadow-xs'
                    : 'bg-slate-100 text-student-muted hover:bg-slate-200 hover:text-student-ink'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── VIDEO MASTERCLASS SECTION ── */}
      {(activeTab === 'all' || activeTab === 'video') && (
        <section className="rounded-2xl border border-student-border bg-white p-6 shadow-xs mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-student-soft text-student-primary">
                <VideoIcon className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-lg font-black text-student-ink">
                  {SHOPPING_TRAVEL_DATA.video.title}
                </h2>
                <p className="text-xs text-student-muted">
                  {SHOPPING_TRAVEL_DATA.video.description}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
              {SHOPPING_TRAVEL_DATA.video.filename}
            </span>
          </div>

          <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-900 shadow-md">
            {!videoHasError ? (
              <video
                ref={videoRef}
                controls
                className="w-full h-full object-cover"
                onError={() => setVideoHasError(true)}
                onPlay={() => setIsVideoPlaying(true)}
                onPause={() => setIsVideoPlaying(false)}
              >
                <source src={SHOPPING_TRAVEL_DATA.video.primarySrc} type="video/mp4" />
                <source src={SHOPPING_TRAVEL_DATA.video.secondarySrc} type="video/mp4" />
                <source src={SHOPPING_TRAVEL_DATA.video.fallbackSrc} type="video/mp4" />
                Your browser does not support HTML5 video.
              </video>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-900 via-student-primary to-slate-900 text-white">
                <div className="h-16 w-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center mb-4 border border-white/20">
                  <VideoIcon className="h-8 w-8 text-student-primary" />
                </div>
                <h3 className="text-xl font-black">Shopping & Travel Video Masterclass</h3>
                <p className="mt-2 max-w-md text-xs text-slate-300">
                  File: <code className="bg-black/30 px-2 py-0.5 rounded text-amber-300">{SHOPPING_TRAVEL_DATA.video.filename}</code>
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Place video file in <code className="text-white">/public/videos/{SHOPPING_TRAVEL_DATA.video.filename}</code> for offline playback.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setVideoHasError(false);
                    if (videoRef.current) videoRef.current.load();
                  }}
                  className="mt-4 flex items-center gap-2 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover transition-all shadow-xs"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Retry loading video</span>
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── PART 1: SHOPPING ── */}
      {(activeTab === 'all' || activeTab === 'shopping') && (
        <section className="rounded-2xl border border-student-border bg-white p-6 shadow-xs mb-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
              <ShoppingBag className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-black text-student-ink">
                {SHOPPING_TRAVEL_DATA.part1Shopping.title}
              </h2>
              <p className="text-xs text-student-muted">
                Master commercial transactions, asking for goods, price negotiations, and payment.
              </p>
            </div>
          </div>

          {/* 1. What is Shopping? */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
            <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-900">In English</span>
              <p className="mt-1 text-sm font-semibold text-student-ink leading-relaxed">
                {SHOPPING_TRAVEL_DATA.part1Shopping.definition.english}
              </p>
              <button
                type="button"
                onClick={() => playTTSAudio(SHOPPING_TRAVEL_DATA.part1Shopping.definition.english)}
                className="mt-3 flex items-center gap-1 text-xs font-bold text-amber-800 hover:underline"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Listen in English</span>
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">हिंदी में समझें</span>
              <p className="mt-1 text-sm font-medium text-slate-800 leading-relaxed">
                {SHOPPING_TRAVEL_DATA.part1Shopping.definition.hindi}
              </p>
            </div>
          </div>

          {/* Quick Examples */}
          <div className="rounded-xl border border-student-border bg-slate-50 p-4 mb-6">
            <span className="text-xs font-bold uppercase tracking-wider text-student-muted mb-2 block">Examples (उदाहरण):</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {SHOPPING_TRAVEL_DATA.part1Shopping.definition.examples.map((ex, idx) => (
                <div key={idx} className="flex items-center justify-between rounded-lg bg-white p-3 border border-student-border">
                  <div>
                    <p className="text-xs font-bold text-student-ink">{ex.english}</p>
                    <p className="text-[11px] text-slate-500 font-medium">{ex.hindi}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => playTTSAudio(ex.english)}
                    className="p-1 rounded-lg text-student-primary hover:bg-student-soft transition-all shrink-0"
                    title="Pronounce"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 2. Important Shopping Vocabulary */}
          <div className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-3 mb-4">
              <div>
                <h3 className="text-base font-black text-student-ink">
                  2. Important Shopping Vocabulary (खरीदारी से जुड़े शब्द)
                </h3>
                <p className="text-xs text-slate-500">25 essential commercial terms with Hindi meanings</p>
              </div>

              {/* Quick Search */}
              <div className="relative w-full sm:w-64">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={vocabSearch}
                  onChange={(e) => setVocabSearch(e.target.value)}
                  placeholder="Filter vocabulary..."
                  className="w-full rounded-xl border border-student-border pl-8 pr-3 py-1.5 text-xs text-student-ink placeholder:text-slate-400 focus:border-student-primary focus:outline-hidden"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5">
              {filteredShoppingVocab.map((w) => (
                <button
                  key={w.english}
                  type="button"
                  onClick={() => playTTSAudio(w.english)}
                  className="flex flex-col items-start rounded-xl border border-student-border bg-white p-3 text-left hover:border-amber-400 hover:bg-amber-50/30 transition-all shadow-card group"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-black text-student-ink group-hover:text-amber-800">{w.english}</span>
                    <Volume2 className="h-3 w-3 text-slate-400 group-hover:text-amber-700" />
                  </div>
                  <span className="text-[11px] font-medium text-slate-500 mt-1">{w.hindi}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 3. Useful Shopping Sentences */}
          <div className="mt-8">
            <div className="flex items-center justify-between border-b border-student-border pb-2 mb-4">
              <h3 className="text-base font-black text-student-ink">
                3. Useful Shopping Sentences (खरीदारी में काम आने वाले वाक्य)
              </h3>
            </div>

            {/* Sub-tabs */}
            <div className="flex flex-wrap gap-2 mb-4">
              {[
                { id: 'asking', label: 'A. Asking for Something (कुछ माँगना)' },
                { id: 'price', label: 'B. Asking About Price (कीमत पूछना)' },
                { id: 'payment', label: 'C. During Payment (पैसे देते समय)' },
                { id: 'return', label: 'D. Return / Exchange (सामान बदलना)' },
              ].map((sTab) => (
                <button
                  key={sTab.id}
                  type="button"
                  onClick={() => setShoppingSentenceTab(sTab.id as any)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                    shoppingSentenceTab === sTab.id
                      ? 'bg-amber-100 text-amber-900 shadow-card'
                      : 'bg-slate-100 text-student-muted hover:bg-slate-200'
                  }`}
                >
                  {sTab.label}
                </button>
              ))}
            </div>

            {/* Active Sentences Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(shoppingSentenceTab === 'asking'
                ? SHOPPING_TRAVEL_DATA.part1Shopping.usefulSentences.askingForSomething
                : shoppingSentenceTab === 'price'
                  ? SHOPPING_TRAVEL_DATA.part1Shopping.usefulSentences.askingAboutPrice
                  : shoppingSentenceTab === 'payment'
                    ? SHOPPING_TRAVEL_DATA.part1Shopping.usefulSentences.duringPayment
                    : SHOPPING_TRAVEL_DATA.part1Shopping.usefulSentences.returningOrExchanging
              ).map((sentence, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-xl border border-student-border bg-white p-3.5 shadow-card hover:border-student-primary transition-all"
                >
                  <div className="space-y-0.5 pr-2">
                    <p className="text-xs font-bold text-student-ink">{sentence.english}</p>
                    <p className="text-[11px] text-slate-500 font-medium">{sentence.hindi}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => playTTSAudio(sentence.english)}
                    className="p-1.5 rounded-lg text-student-primary hover:bg-student-soft shrink-0 transition-all"
                    title="Listen pronunciation"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 4. Authentic Shopping Conversation Roleplay */}
          <div className="mt-8 rounded-2xl border border-student-primary/25 bg-gradient-to-br from-student-soft/40 via-white to-student-soft/30 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-primary/25 pb-3 mb-4">
              <div>
                <h3 className="text-base font-black text-student-ink">
                  {SHOPPING_TRAVEL_DATA.part1Shopping.conversation.title}
                </h3>
                <p className="text-xs text-slate-600">
                  Situation: {SHOPPING_TRAVEL_DATA.part1Shopping.conversation.situation}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  playFullDialogue(
                    SHOPPING_TRAVEL_DATA.part1Shopping.conversation.turns,
                    'dialog_shopping'
                  )
                }
                className="flex items-center gap-1.5 rounded-xl bg-student-primary px-3.5 py-1.5 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs transition-all"
              >
                {playingDialogId === 'dialog_shopping' ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    <span>Pause Dialogue</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    <span>Play Full Conversation</span>
                  </>
                )}
              </button>
            </div>

            <div className="space-y-3">
              {SHOPPING_TRAVEL_DATA.part1Shopping.conversation.turns.map((turn) => {
                const isShopkeeper = turn.speakerRole === 'shopkeeper';
                return (
                  <div
                    key={turn.id}
                    className={`flex items-start gap-3 ${isShopkeeper ? 'justify-start' : 'justify-end'}`}
                  >
                    {isShopkeeper && (
                      <div className="h-10 w-10 rounded-full overflow-hidden border border-amber-300 shrink-0 bg-white shadow-card">
                        <img src={turn.avatarUrl} alt={turn.speaker} className="h-full w-full object-cover" />
                      </div>
                    )}

                    <div
                      className={`max-w-md rounded-2xl p-4 shadow-card ${
                        isShopkeeper
                          ? 'border border-amber-200 bg-amber-50/80 text-student-ink rounded-tl-xs'
                          : 'border border-student-primary/25 bg-student-soft text-student-ink rounded-tr-xs'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3 mb-1">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                          {turn.speaker} ({turn.speakerHindi})
                        </span>
                        <button
                          type="button"
                          onClick={() => playTTSAudio(turn.englishText)}
                          className="p-1 rounded-md text-student-primary hover:bg-white/80 transition-all"
                          title="Listen line"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="text-xs font-bold">{turn.englishText}</p>
                      <p className="text-[11px] text-slate-600 font-medium mt-0.5">{turn.hindiText}</p>
                    </div>

                    {!isShopkeeper && (
                      <div className="h-10 w-10 rounded-full overflow-hidden border border-student-primary shrink-0 bg-white shadow-card">
                        <img src={turn.avatarUrl} alt={turn.speaker} className="h-full w-full object-cover" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 5. Daily Shopping Situations */}
          <div className="mt-8">
            <h3 className="text-base font-black text-student-ink mb-3">
              5. More Shopping Examples – Daily Situations (दैनिक परिस्थितियाँ)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Grocery Shop */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/30 p-4">
                <span className="text-xs font-bold text-emerald-900 block mb-2">
                  At a grocery shop (किराने की दुकान पर)
                </span>
                <div className="space-y-2">
                  {SHOPPING_TRAVEL_DATA.part1Shopping.dailySituations.grocery.map((s, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs border-b border-emerald-100 pb-1.5 last:border-0">
                      <div>
                        <p className="font-bold text-emerald-950">{s.english}</p>
                        <p className="text-[11px] text-emerald-800">{s.hindi}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => playTTSAudio(s.english)}
                        className="text-emerald-700 hover:text-emerald-900 p-1"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Shoe Shop */}
              <div className="rounded-xl border border-student-primary/25 bg-student-soft/30 p-4">
                <span className="text-xs font-bold text-student-primary block mb-2">
                  At a shoe shop (जूते की दुकान पर)
                </span>
                <div className="space-y-2">
                  {SHOPPING_TRAVEL_DATA.part1Shopping.dailySituations.shoes.map((s, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs border-b border-student-primary/25 pb-1.5 last:border-0">
                      <div>
                        <p className="font-bold text-student-primary">{s.english}</p>
                        <p className="text-[11px] text-student-primary">{s.hindi}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => playTTSAudio(s.english)}
                        className="text-student-primary hover:text-student-primary p-1"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Shopping Mall */}
              <div className="rounded-xl border border-student-primary/25 bg-student-soft/30 p-4">
                <span className="text-xs font-bold text-student-primary block mb-2">
                  At a shopping mall (शॉपिंग मॉल में)
                </span>
                <div className="space-y-2">
                  {SHOPPING_TRAVEL_DATA.part1Shopping.dailySituations.mall.map((s, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs border-b border-student-primary/25 pb-1.5 last:border-0">
                      <div>
                        <p className="font-bold text-student-primary">{s.english}</p>
                        <p className="text-[11px] text-student-primary">{s.hindi}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => playTTSAudio(s.english)}
                        className="text-student-primary hover:text-student-primary p-1"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── PART 2: TRAVEL ── */}
      {(activeTab === 'all' || activeTab === 'travel') && (
        <section className="rounded-2xl border border-student-border bg-white p-6 shadow-xs mb-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-100 text-sky-800">
              <Plane className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-black text-student-ink">
                {SHOPPING_TRAVEL_DATA.part2Travel.title}
              </h2>
              <p className="text-xs text-student-muted">
                Master transport modes, asking for directions, airport check-ins, and hotel reservations.
              </p>
            </div>
          </div>

          {/* 1. What is Travel? */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
            <div className="rounded-xl border border-sky-200 bg-sky-50/40 p-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-sky-900">In English</span>
              <p className="mt-1 text-sm font-semibold text-student-ink leading-relaxed">
                {SHOPPING_TRAVEL_DATA.part2Travel.definition.english}
              </p>
              <button
                type="button"
                onClick={() => playTTSAudio(SHOPPING_TRAVEL_DATA.part2Travel.definition.english)}
                className="mt-3 flex items-center gap-1 text-xs font-bold text-sky-800 hover:underline"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Listen in English</span>
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">हिंदी में समझें</span>
              <p className="mt-1 text-sm font-medium text-slate-800 leading-relaxed">
                {SHOPPING_TRAVEL_DATA.part2Travel.definition.hindi}
              </p>
            </div>
          </div>

          {/* Quick Examples */}
          <div className="rounded-xl border border-student-border bg-slate-50 p-4 mb-6">
            <span className="text-xs font-bold uppercase tracking-wider text-student-muted mb-2 block">Examples (उदाहरण):</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {SHOPPING_TRAVEL_DATA.part2Travel.definition.examples.map((ex, idx) => (
                <div key={idx} className="flex items-center justify-between rounded-lg bg-white p-3 border border-student-border">
                  <div>
                    <p className="text-xs font-bold text-student-ink">{ex.english}</p>
                    <p className="text-[11px] text-slate-500 font-medium">{ex.hindi}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => playTTSAudio(ex.english)}
                    className="p-1 rounded-lg text-student-primary hover:bg-student-soft transition-all shrink-0"
                    title="Pronounce"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 2. Types of Transport (Visual Cards) */}
          <div className="mt-6">
            <div className="flex items-center justify-between border-b border-student-border pb-2 mb-4">
              <h3 className="text-base font-black text-student-ink">
                2. Types of Transport (यातायात के साधन)
              </h3>
              <span className="text-xs text-slate-500">Visual Cards with Sentences</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
              {SHOPPING_TRAVEL_DATA.part2Travel.typesOfTransport.map((trans) => (
                <div
                  key={trans.id}
                  className="rounded-2xl border border-student-border bg-white overflow-hidden shadow-card hover:border-student-primary hover:shadow-xs transition-all flex flex-col justify-between group"
                >
                  <div className="relative aspect-4/3 w-full bg-slate-100 overflow-hidden">
                    <img
                      src={trans.imageUrl}
                      alt={trans.alt}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                    <div className="absolute top-2 left-2 rounded-md bg-black/60 backdrop-blur-xs px-2 py-0.5 text-[10px] font-bold text-white">
                      {trans.nameEn}
                    </div>
                  </div>

                  <div className="p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-student-ink">{trans.nameEn}</span>
                      <span className="text-[10px] font-bold text-sky-800 bg-sky-50 px-1.5 py-0.5 rounded">
                        {trans.nameHi}
                      </span>
                    </div>
                    <p className="text-[11px] font-bold text-student-ink mt-1.5">{trans.sentenceEn}</p>
                    <p className="text-[10px] text-slate-500 font-medium">{trans.sentenceHi}</p>

                    <button
                      type="button"
                      onClick={() => playTTSAudio(`${trans.nameEn}. ${trans.sentenceEn}`)}
                      className="mt-2.5 w-full flex items-center justify-center gap-1 rounded-lg bg-slate-100 py-1.5 text-[11px] font-bold text-student-primary hover:bg-student-soft transition-all"
                    >
                      <Volume2 className="h-3 w-3" />
                      <span>Listen</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Important Travel Vocabulary */}
          <div className="mt-8">
            <div className="flex items-center justify-between border-b border-student-border pb-2 mb-4">
              <h3 className="text-base font-black text-student-ink">
                3. Important Travel Vocabulary (यात्रा से जुड़े शब्द)
              </h3>
              <span className="text-xs text-slate-500">30 essential transit & lodging terms</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
              {filteredTravelVocab.map((w) => (
                <button
                  key={w.english}
                  type="button"
                  onClick={() => playTTSAudio(w.english)}
                  className="flex flex-col items-start rounded-xl border border-student-border bg-white p-3 text-left hover:border-sky-400 hover:bg-sky-50/30 transition-all shadow-card group"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-black text-student-ink group-hover:text-sky-800">{w.english}</span>
                    <Volume2 className="h-3 w-3 text-slate-400 group-hover:text-sky-700" />
                  </div>
                  <span className="text-[11px] font-medium text-slate-500 mt-1">{w.hindi}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 4. Useful Travel Sentences */}
          <div className="mt-8">
            <div className="flex items-center justify-between border-b border-student-border pb-2 mb-4">
              <h3 className="text-base font-black text-student-ink">
                4. Useful Travel Sentences (यात्रा के दौरान उपयोगी वाक्य)
              </h3>
            </div>

            {/* Sub-tabs */}
            <div className="flex flex-wrap gap-2 mb-4">
              {[
                { id: 'directions', label: 'A. Asking for Directions (रास्ता पूछना)' },
                { id: 'railway', label: 'B. At a Railway Station (रेलवे स्टेशन पर)' },
                { id: 'airport', label: 'C. At an Airport (हवाई अड्डे पर)' },
                { id: 'hotel', label: 'D. At a Hotel (होटल में)' },
              ].map((tTab) => (
                <button
                  key={tTab.id}
                  type="button"
                  onClick={() => setTravelSentenceTab(tTab.id as any)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                    travelSentenceTab === tTab.id
                      ? 'bg-sky-100 text-sky-900 shadow-card'
                      : 'bg-slate-100 text-student-muted hover:bg-slate-200'
                  }`}
                >
                  {tTab.label}
                </button>
              ))}
            </div>

            {/* Active Sentences Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(travelSentenceTab === 'directions'
                ? SHOPPING_TRAVEL_DATA.part2Travel.usefulSentences.directions
                : travelSentenceTab === 'railway'
                  ? SHOPPING_TRAVEL_DATA.part2Travel.usefulSentences.railway
                  : travelSentenceTab === 'airport'
                    ? SHOPPING_TRAVEL_DATA.part2Travel.usefulSentences.airport
                    : SHOPPING_TRAVEL_DATA.part2Travel.usefulSentences.hotel
              ).map((sentence, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-xl border border-student-border bg-white p-3.5 shadow-card hover:border-student-primary transition-all"
                >
                  <div className="space-y-0.5 pr-2">
                    <p className="text-xs font-bold text-student-ink">{sentence.english}</p>
                    <p className="text-[11px] text-slate-500 font-medium">{sentence.hindi}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => playTTSAudio(sentence.english)}
                    className="p-1.5 rounded-lg text-student-primary hover:bg-student-soft shrink-0 transition-all"
                    title="Listen pronunciation"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 5. Authentic Travel Conversation Roleplay */}
          <div className="mt-8 rounded-2xl border border-sky-100 bg-gradient-to-br from-sky-50/40 via-white to-student-soft/30 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-100 pb-3 mb-4">
              <div>
                <h3 className="text-base font-black text-student-ink">
                  {SHOPPING_TRAVEL_DATA.part2Travel.conversation.title}
                </h3>
                <p className="text-xs text-slate-600">
                  Situation: {SHOPPING_TRAVEL_DATA.part2Travel.conversation.situation}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  playFullDialogue(
                    SHOPPING_TRAVEL_DATA.part2Travel.conversation.turns,
                    'dialog_travel'
                  )
                }
                className="flex items-center gap-1.5 rounded-xl bg-student-primary px-3.5 py-1.5 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs transition-all"
              >
                {playingDialogId === 'dialog_travel' ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    <span>Pause Dialogue</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    <span>Play Full Conversation</span>
                  </>
                )}
              </button>
            </div>

            <div className="space-y-3">
              {SHOPPING_TRAVEL_DATA.part2Travel.conversation.turns.map((turn) => {
                const isClerk = turn.speakerRole === 'clerk';
                return (
                  <div
                    key={turn.id}
                    className={`flex items-start gap-3 ${isClerk ? 'justify-start' : 'justify-end'}`}
                  >
                    {isClerk && (
                      <div className="h-10 w-10 rounded-full overflow-hidden border border-sky-300 shrink-0 bg-white shadow-card">
                        <img src={turn.avatarUrl} alt={turn.speaker} className="h-full w-full object-cover" />
                      </div>
                    )}

                    <div
                      className={`max-w-md rounded-2xl p-4 shadow-card ${
                        isClerk
                          ? 'border border-sky-200 bg-sky-50/80 text-student-ink rounded-tl-xs'
                          : 'border border-student-primary/25 bg-student-soft text-student-ink rounded-tr-xs'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3 mb-1">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                          {turn.speaker} ({turn.speakerHindi})
                        </span>
                        <button
                          type="button"
                          onClick={() => playTTSAudio(turn.englishText)}
                          className="p-1 rounded-md text-student-primary hover:bg-white/80 transition-all"
                          title="Listen line"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="text-xs font-bold">{turn.englishText}</p>
                      <p className="text-[11px] text-slate-600 font-medium mt-0.5">{turn.hindiText}</p>
                    </div>

                    {!isClerk && (
                      <div className="h-10 w-10 rounded-full overflow-hidden border border-student-primary shrink-0 bg-white shadow-card">
                        <img src={turn.avatarUrl} alt={turn.speaker} className="h-full w-full object-cover" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 6. Daily Travel Situations */}
          <div className="mt-8">
            <h3 className="text-base font-black text-student-ink mb-3">
              6. More Travel Examples – Daily Situations (दैनिक यात्रा परिस्थितियाँ)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Bus Station */}
              <div className="rounded-xl border border-sky-200 bg-sky-50/30 p-4">
                <span className="text-xs font-bold text-sky-900 block mb-2">
                  At a bus station (बस स्टेशन पर)
                </span>
                <div className="space-y-2">
                  {SHOPPING_TRAVEL_DATA.part2Travel.dailySituations.bus.map((s, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs border-b border-sky-100 pb-1.5 last:border-0">
                      <div>
                        <p className="font-bold text-sky-950">{s.english}</p>
                        <p className="text-[11px] text-sky-800">{s.hindi}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => playTTSAudio(s.english)}
                        className="text-sky-700 hover:text-sky-900 p-1"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* While Travelling */}
              <div className="rounded-xl border border-student-primary/25 bg-student-soft/30 p-4">
                <span className="text-xs font-bold text-student-primary block mb-2">
                  While travelling (यात्रा करते समय)
                </span>
                <div className="space-y-2">
                  {SHOPPING_TRAVEL_DATA.part2Travel.dailySituations.whileTravelling.map((s, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs border-b border-student-primary/25 pb-1.5 last:border-0">
                      <div>
                        <p className="font-bold text-student-primary">{s.english}</p>
                        <p className="text-[11px] text-student-primary">{s.hindi}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => playTTSAudio(s.english)}
                        className="text-student-primary hover:text-student-primary p-1"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Holiday Trip */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/30 p-4">
                <span className="text-xs font-bold text-emerald-900 block mb-2">
                  During a holiday trip (छुट्टियों की यात्रा के दौरान)
                </span>
                <div className="space-y-2">
                  {SHOPPING_TRAVEL_DATA.part2Travel.dailySituations.holiday.map((s, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs border-b border-emerald-100 pb-1.5 last:border-0">
                      <div>
                        <p className="font-bold text-emerald-950">{s.english}</p>
                        <p className="text-[11px] text-emerald-800">{s.hindi}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => playTTSAudio(s.english)}
                        className="text-emerald-700 hover:text-emerald-900 p-1"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── PART 3: SHOPPING VS TRAVEL (COMPARISON) ── */}
      {(activeTab === 'all' || activeTab === 'difference') && (
        <section className="rounded-2xl border border-student-border bg-white p-6 shadow-xs mb-6">
          <div className="flex items-center gap-2 mb-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-student-soft text-student-primary">
              <ArrowRightLeft className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-black text-student-ink">
                {SHOPPING_TRAVEL_DATA.part3Difference.title}
              </h2>
              <p className="text-xs text-student-muted">
                {SHOPPING_TRAVEL_DATA.part3Difference.subtitle}
              </p>
            </div>
          </div>

          <div className="mt-5 overflow-hidden rounded-xl border border-student-border bg-white shadow-card">
            <div className="grid grid-cols-2 bg-slate-100 p-3 text-xs font-black uppercase tracking-wider text-student-ink border-b border-student-border">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-amber-600" />
                <span>Shopping Expressions</span>
              </div>
              <div className="flex items-center gap-2">
                <Plane className="h-4 w-4 text-sky-600" />
                <span>Travel Expressions</span>
              </div>
            </div>

            <div className="divide-y divide-student-border">
              {SHOPPING_TRAVEL_DATA.part3Difference.comparisons.map((item, idx) => (
                <div key={idx} className="grid grid-cols-2 p-3 text-xs hover:bg-slate-50 transition-colors">
                  <div className="flex items-center justify-between pr-4">
                    <span className="font-bold text-student-ink">{item.shopping.en}</span>
                    <button
                      type="button"
                      onClick={() => playTTSAudio(item.shopping.en)}
                      className="p-1 text-amber-600 hover:text-amber-800"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between border-l border-student-border pl-4">
                    <span className="font-bold text-student-ink">{item.travel.en}</span>
                    <button
                      type="button"
                      onClick={() => playTTSAudio(item.travel.en)}
                      className="p-1 text-sky-600 hover:text-sky-800"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── PART 4: 10 MCQS PRACTICE TEST ── */}
      {(activeTab === 'all' || activeTab === 'quiz') && (
        <section className="rounded-2xl border border-student-border bg-white p-6 shadow-xs mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-student-border pb-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                <Award className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-black text-student-ink">
                  {SHOPPING_TRAVEL_DATA.part4Quiz.title}
                </h2>
                <p className="text-xs text-student-muted">
                  {SHOPPING_TRAVEL_DATA.part4Quiz.subtitle}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              {/* Progress Count */}
              <div className="rounded-xl border border-student-border bg-slate-50 px-3.5 py-1.5 text-xs font-bold text-student-ink">
                <span>{answeredCount} / {SHOPPING_TRAVEL_DATA.part4Quiz.totalQuestions} attempted</span>
              </div>

              {/* Timer */}
              <div
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                  timeRemainingSeconds <= 60 && isTimerRunning
                    ? 'border-rose-300 bg-rose-50 text-rose-700 animate-pulse'
                    : 'border-amber-200 bg-amber-50 text-amber-800'
                }`}
              >
                <Clock3
                  className={`h-4 w-4 ${
                    timeRemainingSeconds <= 60 && isTimerRunning ? 'text-rose-600' : 'text-amber-600'
                  }`}
                />
                <span>Timer: {formatTimer(timeRemainingSeconds)}</span>
              </div>

              {/* Small Start Timer / Pause / Resume button */}
              {!isQuizSubmitted ? (
                !timerStarted ? (
                  <button
                    type="button"
                    onClick={handleStartQuiz}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 shadow-card transition-all cursor-pointer"
                    title="Click to start 10-minute MCQ test timer"
                  >
                    <Play className="h-3 w-3 fill-current" />
                    <span>Start Timer</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsTimerRunning((r) => !r)}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-card transition-all cursor-pointer"
                    title={isTimerRunning ? 'Pause timer' : 'Resume timer'}
                  >
                    {isTimerRunning ? (
                      <>
                        <Pause className="h-3 w-3 text-amber-600" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3 text-emerald-600 fill-current" />
                        <span>Resume</span>
                      </>
                    )}
                  </button>
                )
              ) : (
                <button
                  type="button"
                  onClick={handleResetQuiz}
                  className="flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shadow-card"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Retake</span>
                </button>
              )}
            </div>
          </div>

          {/* Locked Notice if not started */}
          {!timerStarted && !isQuizSubmitted && (
            <div className="mb-6 flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50/90 p-4 text-xs text-amber-900 shadow-xs">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
                <div>
                  <span className="font-bold block text-sm text-student-ink">Test is Locked</span>
                  <span className="text-student-muted">
                    Questions will unlock and the 10-minute timer will begin once you click <strong>Start Timer</strong>.
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleStartQuiz}
                className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-xs transition-all cursor-pointer shrink-0"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Start Timer Now</span>
              </button>
            </div>
          )}

          {/* Quiz Score Summary (When Submitted) */}
          {isQuizSubmitted && quizScore !== null && (
            <div className="mb-6 rounded-2xl border border-student-primary/25 bg-gradient-to-r from-student-soft/60 to-student-soft p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-student-primary text-white">
                    <GraduationCap className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-student-ink">Assessment Complete!</h3>
                    <p className="text-xs text-slate-600">Review your answers and detailed explanations below.</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                  <div className="text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-500">Score</span>
                    <p className="text-xl font-black text-student-primary">
                      {quizScore} / {SHOPPING_TRAVEL_DATA.part4Quiz.totalQuestions}
                    </p>
                  </div>
                  <div className="text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-500">Percentage</span>
                    <p className="text-xl font-black text-student-ink">
                      {Math.round((quizScore / SHOPPING_TRAVEL_DATA.part4Quiz.totalQuestions) * 100)}%
                    </p>
                  </div>
                  <div className="text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-500">Status</span>
                    <p className={`text-sm font-black ${quizScore >= 6 ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {quizScore >= 6 ? 'Passed' : 'Needs Review'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 10 Questions List */}
          <div className="space-y-4">
            {SHOPPING_TRAVEL_DATA.part4Quiz.questions.map((q, idx) => {
              const selected = selectedAnswers[q.id];
              const isCorrect = selected === q.correctAnswer;

              return (
                <div
                  key={q.id}
                  className={`rounded-2xl border p-5 transition-all ${
                    isQuizSubmitted
                      ? isCorrect
                        ? 'border-emerald-200 bg-emerald-50/20'
                        : 'border-red-200 bg-red-50/20'
                      : selected
                        ? 'border-student-primary/40 bg-white shadow-card'
                        : 'border-student-border bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-100 text-xs font-black text-slate-700">
                        {idx + 1}
                      </span>
                      <h4 className="text-sm font-bold text-student-ink">{q.question}</h4>
                    </div>

                    {isQuizSubmitted && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {isCorrect ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Correct
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3.5 w-3.5" />
                            Incorrect
                          </>
                        )}
                      </span>
                    )}
                  </div>

                  {/* Options */}
                  <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {(['A', 'B', 'C', 'D'] as const).map((optKey) => {
                      const optionText = q.options[optKey];
                      const isOptionSelected = selected === optKey;
                      const isOptionCorrect = q.correctAnswer === optKey;

                      let btnStyle = 'border-student-border bg-white hover:bg-slate-50 text-student-ink';
                      if (isQuizSubmitted) {
                        if (isOptionCorrect) {
                          btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                        } else if (isOptionSelected && !isOptionCorrect) {
                          btnStyle = 'border-red-400 bg-red-50 text-red-900 line-through';
                        } else {
                          btnStyle = 'border-slate-200 bg-slate-50 text-slate-400';
                        }
                      } else if (isOptionSelected) {
                        btnStyle = 'border-student-primary bg-student-soft text-student-primary font-bold shadow-card';
                      }

                      return (
                        <button
                          key={optKey}
                          type="button"
                          disabled={isQuizSubmitted || !timerStarted}
                          onClick={() => handleSelectAnswer(q.id, optKey)}
                          className={`flex items-center gap-3 rounded-xl border p-3 text-left text-xs transition-all ${btnStyle} ${
                            !timerStarted && !isQuizSubmitted ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
                          }`}
                        >
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                              isOptionSelected
                                ? 'bg-student-primary text-white'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {optKey}
                          </span>
                          <span className="flex-1 font-medium">{optionText}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation (Shown when submitted) */}
                  {isQuizSubmitted && (
                    <div className="mt-3 rounded-xl border border-student-primary/25 bg-student-soft/30 p-3 text-xs text-student-ink">
                      <span className="font-bold text-student-primary">Explanation: </span>
                      <span>{q.explanation}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom Actions */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-student-border pt-4">
            <span className="text-xs text-slate-500">
              {!isQuizSubmitted ? (
                !timerStarted ? (
                  'Test not started · Click "Start Timer" above to begin the 10-minute assessment.'
                ) : (
                  `${answeredCount} of ${SHOPPING_TRAVEL_DATA.part4Quiz.totalQuestions} answered · Ensure all questions are answered before finishing.`
                )
              ) : (
                `${answeredCount} of ${SHOPPING_TRAVEL_DATA.part4Quiz.totalQuestions} answered · Score: ${quizScore ?? 0}/${SHOPPING_TRAVEL_DATA.part4Quiz.totalQuestions} (${Math.round(((quizScore ?? 0) / SHOPPING_TRAVEL_DATA.part4Quiz.totalQuestions) * 100)}%)`
              )}
            </span>

            {!isQuizSubmitted ? (
              <button
                type="button"
                onClick={() => {
                  if (!timerStarted) {
                    handleStartQuiz();
                  } else {
                    setShowSubmitModal(true);
                  }
                }}
                disabled={timerStarted && answeredCount === 0}
                className="flex items-center gap-2 rounded-xl bg-student-primary px-6 py-2.5 text-xs font-bold text-white hover:bg-student-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xs cursor-pointer"
              >
                {!timerStarted ? (
                  <>
                    <Play className="h-4 w-4 fill-current" />
                    <span>Start Timer</span>
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Finish</span>
                  </>
                )}
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleResetQuiz}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-card transition-all cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Retake test</span>
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── PART 5: SPEAKING ACTIVITY – ENGLISH LANGUAGE LAB ── */}
      {(activeTab === 'all' || activeTab === 'speaking') && (
        <section className="rounded-2xl border border-student-border bg-white p-6 shadow-xs mb-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-student-soft text-student-primary">
              <Mic className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-black text-student-ink">
                {SHOPPING_TRAVEL_DATA.part5SpeakingLab.title}
              </h2>
              <p className="text-xs text-student-muted">
                {SHOPPING_TRAVEL_DATA.part5SpeakingLab.subtitle}
              </p>
            </div>
          </div>

          {/* Activity Switcher */}
          <div className="flex flex-wrap gap-2 mb-6 border-b border-student-border pb-3">
            <button
              type="button"
              onClick={() => {
                setActiveSpeakingActivity('act1');
                setSpeakingTimerSeconds(120);
                setIsSpeakingTimerRunning(false);
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                activeSpeakingActivity === 'act1'
                  ? 'bg-student-primary text-white shadow-xs'
                  : 'bg-slate-100 text-student-muted hover:bg-slate-200'
              }`}
            >
              Activity 1: Role Play – Shopping (2 min)
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveSpeakingActivity('act2');
                setSpeakingTimerSeconds(120);
                setIsSpeakingTimerRunning(false);
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                activeSpeakingActivity === 'act2'
                  ? 'bg-student-primary text-white shadow-xs'
                  : 'bg-slate-100 text-student-muted hover:bg-slate-200'
              }`}
            >
              Activity 2: Role Play – Travel (2 min)
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveSpeakingActivity('act3');
                setSpeakingTimerSeconds(60);
                setIsSpeakingTimerRunning(false);
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                activeSpeakingActivity === 'act3'
                  ? 'bg-student-primary text-white shadow-xs'
                  : 'bg-slate-100 text-student-muted hover:bg-slate-200'
              }`}
            >
              Activity 3: Speak for 1 Minute (Extempore)
            </button>
          </div>

          {/* Roleplay Activities 1 & 2 */}
          {(activeSpeakingActivity === 'act1' || activeSpeakingActivity === 'act2') && (
            <div>
              {(() => {
                const act =
                  activeSpeakingActivity === 'act1'
                    ? SHOPPING_TRAVEL_DATA.part5SpeakingLab.activities[0]
                    : SHOPPING_TRAVEL_DATA.part5SpeakingLab.activities[1];

                return (
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-student-primary/25 bg-student-soft/40 p-4 mb-5">
                      <div>
                        <h3 className="text-sm font-black text-student-ink">{act.title}</h3>
                        <p className="text-xs text-slate-600 mt-0.5">
                          <strong>Situation:</strong> {act.situation}
                        </p>
                      </div>

                      {/* Timer Control */}
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5 rounded-xl border border-student-primary bg-white px-3 py-1.5 text-xs font-black text-student-primary">
                          <Clock3 className="h-4 w-4" />
                          <span>{formatTimer(speakingTimerSeconds)}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setIsSpeakingTimerRunning(!isSpeakingTimerRunning)}
                          className={`rounded-xl px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition-all ${
                            isSpeakingTimerRunning
                              ? 'bg-amber-600 hover:bg-amber-700'
                              : 'bg-student-primary hover:bg-student-primary-hover'
                          }`}
                        >
                          {isSpeakingTimerRunning ? 'Pause Timer' : 'Start 2-min Drill'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSpeakingTimerSeconds(120);
                            setIsSpeakingTimerRunning(false);
                          }}
                          className="p-1.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Role A Card */}
                      <div className="rounded-2xl border border-amber-200 bg-amber-50/30 p-4">
                        <div className="flex items-center justify-between border-b border-amber-200 pb-2 mb-3">
                          <span className="text-xs font-black text-amber-900">{act.roleA}</span>
                          <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md font-bold">
                            Role A
                          </span>
                        </div>
                        <span className="text-[11px] font-bold text-slate-600 block mb-2">Recommended Prompts:</span>
                        <div className="space-y-2">
                          {act.samplePhrasesA.map((phrase, idx) => (
                            <div
                              key={idx}
                              className="flex items-center justify-between rounded-xl bg-white p-2.5 border border-amber-100 shadow-card"
                            >
                              <span className="text-xs font-medium text-student-ink">{phrase}</span>
                              <button
                                type="button"
                                onClick={() => playTTSAudio(phrase)}
                                className="p-1 text-amber-600 hover:text-amber-800 shrink-0"
                              >
                                <Volume2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Role B Card */}
                      <div className="rounded-2xl border border-student-primary/25 bg-student-soft/30 p-4">
                        <div className="flex items-center justify-between border-b border-student-primary/25 pb-2 mb-3">
                          <span className="text-xs font-black text-student-primary">{act.roleB}</span>
                          <span className="text-[10px] bg-student-soft text-student-primary px-2 py-0.5 rounded-md font-bold">
                            Role B
                          </span>
                        </div>
                        <span className="text-[11px] font-bold text-slate-600 block mb-2">Recommended Prompts:</span>
                        <div className="space-y-2">
                          {act.samplePhrasesB.map((phrase, idx) => (
                            <div
                              key={idx}
                              className="flex items-center justify-between rounded-xl bg-white p-2.5 border border-student-primary/25 shadow-card"
                            >
                              <span className="text-xs font-medium text-student-ink">{phrase}</span>
                              <button
                                type="button"
                                onClick={() => playTTSAudio(phrase)}
                                className="p-1 text-student-primary hover:text-student-primary-hover shrink-0"
                              >
                                <Volume2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* Activity 3: Speak for 1 minute (Extempore) */}
          {activeSpeakingActivity === 'act3' && (
            <div className="rounded-2xl border border-student-primary/25 bg-student-soft/30 p-5">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-student-primary/25 pb-3 mb-4">
                <div>
                  <h3 className="text-sm font-black text-student-ink">
                    Activity 3: Speak for 1 Minute (एक मिनट बोलें)
                  </h3>
                  <p className="text-xs text-slate-600">
                    Select a topic below, start the 60-second timer, and deliver your speech in English!
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 rounded-xl border border-student-primary bg-white px-3 py-1.5 text-xs font-black text-student-primary">
                    <Clock3 className="h-4 w-4" />
                    <span>{formatTimer(speakingTimerSeconds)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsSpeakingTimerRunning(!isSpeakingTimerRunning);
                      setIsRecordingSimulated(!isSpeakingTimerRunning);
                    }}
                    className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-xs transition-all ${
                      isSpeakingTimerRunning
                        ? 'bg-amber-600 hover:bg-amber-700'
                        : 'bg-student-primary hover:bg-student-primary-hover'
                    }`}
                  >
                    <Mic className="h-3.5 w-3.5" />
                    <span>{isSpeakingTimerRunning ? 'Stop Recording' : 'Start 1-Min Speech'}</span>
                  </button>
                </div>
              </div>

              {/* Topics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 my-4">
                {SHOPPING_TRAVEL_DATA.part5SpeakingLab.extemporeTopics.map((topic, idx) => {
                  const isSelected = selectedExtemporeTopic === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSelectedExtemporeTopic(idx);
                        setSpeakingTimerSeconds(60);
                        setIsSpeakingTimerRunning(false);
                      }}
                      className={`flex items-center justify-between rounded-xl p-3.5 text-left text-xs transition-all border ${
                        isSelected
                          ? 'border-student-primary bg-student-soft/70 font-bold text-student-primary shadow-card'
                          : 'border-student-border bg-white text-student-ink hover:border-student-primary'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-student-soft text-[10px] font-bold text-student-primary">
                          {idx + 1}
                        </span>
                        <span>{topic}</span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          playTTSAudio(topic);
                        }}
                        className="p-1 text-student-primary hover:text-student-primary"
                        title="Listen topic"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </button>
                  );
                })}
              </div>

              {/* Status Message */}
              {isRecordingSimulated && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-bold text-red-700 flex items-center gap-2 animate-pulse">
                  <div className="h-2.5 w-2.5 rounded-full bg-red-600" />
                  <span>Recording in progress: Speak clearly into your headset microphone...</span>
                </div>
              )}

              {recordedAudioSuccess && (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span>Drill finished! Great job practicing your 1-minute extempore speech.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setRecordedAudioSuccess(false);
                      setSpeakingTimerSeconds(60);
                    }}
                    className="text-xs underline text-emerald-700"
                  >
                    Reset
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* ── END OF PAGE ACTIONS (Shown after Part 4 finish button clicked) ── */}
      {isQuizSubmitted && (
        <div className="mt-8 mb-4 flex flex-wrap items-center justify-end gap-2.5 pt-4 border-t border-student-border">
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
      )}

      {/* ── SUBMIT CONFIRMATION MODAL ── */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-student-border">
            <div className="flex items-center gap-3 text-amber-600 mb-2">
              <AlertCircle className="h-6 w-6" />
              <h3 className="text-base font-black text-student-ink">Finish Practice Test?</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              You have answered <strong>{answeredCount} of {SHOPPING_TRAVEL_DATA.part4Quiz.totalQuestions}</strong> questions.
              {answeredCount < SHOPPING_TRAVEL_DATA.part4Quiz.totalQuestions && (
                <span className="text-amber-700 block mt-1">
                  You have {SHOPPING_TRAVEL_DATA.part4Quiz.totalQuestions - answeredCount} unanswered questions.
                </span>
              )}
            </p>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="rounded-xl border border-student-border px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Keep working
              </button>
              <button
                type="button"
                onClick={evaluateQuiz}
                className="rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs cursor-pointer"
              >
                Confirm &amp; Finish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


type ShoppingTravelLessonViewBlocks = ShoppingTravelDataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function ShoppingTravelLessonView(props: ShoppingTravelLessonViewProps) {
  return (
    <LessonContentGate<ShoppingTravelLessonViewBlocks> lessonKey="a2_u04_shopping_travel">
      {(content) => <ShoppingTravelLessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
