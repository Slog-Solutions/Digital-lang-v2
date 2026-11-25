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
} from 'lucide-react';
import {
  CONNECTED_SPEECH_B2_DATA,
  type ConnectedSpeechTypeItem,
  type LinkingItem,
  type AssimilationItem,
  type ElisionItem,
  type WeakFormItem,
  type ContractionItem,
  type DailyConversationItem,
  type IdentifyExerciseItem,
  type ReadAloudSentenceItem,
  type ListeningExerciseItem,
  type ConnectedSpeechMCQ,
} from './connectedSpeechB2Data';
import { studentTelemetry } from '../../lib/student-telemetry';
import {
  recordExerciseAttempt,
  getActiveLessonDurationSeconds,
  formatDurationCompact,
  type ExerciseAttemptError,
} from './resultTracker';

interface ConnectedSpeechB2LessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
}

export function ConnectedSpeechB2LessonView({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
}: ConnectedSpeechB2LessonViewProps) {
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

  // ── Sub-tab & Filter States ──
  const [activeLinkingTab, setActiveLinkingTab] = useState<'all' | 'consonant' | 'vowel' | 'same'>('all');
  const [activeExerciseTab, setActiveExerciseTab] = useState<'ex1' | 'ex2' | 'ex3'>('ex1');

  // ── Exercise 1: Identify the Type State ──
  const [ex1Answers, setEx1Answers] = useState<Record<number, string>>({});
  const [ex1Submitted, setEx1Submitted] = useState<boolean>(false);

  // ── Exercise 2: Read Aloud Practice State ──
  const [ex2CompletedSentences, setEx2CompletedSentences] = useState<Record<number, boolean>>({});
  const [ex2Submitted, setEx2Submitted] = useState<boolean>(false);
  const [activeSlowPracticeId, setActiveSlowPracticeId] = useState<number | null>(null);

  // ── Exercise 3: Listening Studio State ──
  const [ex3Submitted, setEx3Submitted] = useState<boolean>(false);
  const [ex3UserInputs, setEx3UserInputs] = useState<Record<number, string>>({});

  // ── Section 11: Final Test State ──
  const [testAnswers, setTestAnswers] = useState<Record<number, 'A' | 'B' | 'C' | 'D'>>({});
  const [testSubmitted, setTestSubmitted] = useState<boolean>(false);
  const [testScore, setTestScore] = useState<number>(0);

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

  // ── Exercise 1 Handlers ──
  const handleEx1Select = (itemId: number, typeName: string) => {
    if (ex1Submitted) return;
    setEx1Answers((prev) => ({ ...prev, [itemId]: typeName }));
  };

  const handleEx1Submit = () => {
    setEx1Submitted(true);
  };

  const handleEx1Reset = () => {
    setEx1Answers({});
    setEx1Submitted(false);
  };

  const ex1Score = useMemo(() => {
    let correct = 0;
    CONNECTED_SPEECH_B2_DATA.exercises.ex1.items.forEach((item) => {
      if (ex1Answers[item.id] === item.correctType) correct++;
    });
    return correct;
  }, [ex1Answers]);

  // ── Exercise 2 Handlers ──
  const toggleSentenceDone = (id: number) => {
    setEx2CompletedSentences((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // ── Exercise 3 Handlers ──
  const normalizeEx3Sentence = (text: string) =>
    text
      .toLowerCase()
      .replace(/[^\w\s']/g, '')
      .replace(/\s+/g, ' ')
      .trim();

  const ex3Items = CONNECTED_SPEECH_B2_DATA.exercises.ex3.interactiveItems;
  const ex3AnsweredCount = useMemo(
    () => ex3Items.filter((item) => (ex3UserInputs[item.id] || '').trim().length > 0).length,
    [ex3Items, ex3UserInputs]
  );
  const ex3Score = useMemo(
    () =>
      ex3Items.filter(
        (item) =>
          normalizeEx3Sentence(ex3UserInputs[item.id] || '') ===
          normalizeEx3Sentence(item.originalSentence)
      ).length,
    [ex3Items, ex3UserInputs]
  );

  const handleEx3Submit = () => {
    setEx3Submitted(true);
  };

  const handleEx3Reset = () => {
    setEx3UserInputs({});
    setEx3Submitted(false);
  };

  /** Shared progress/score footer for Section 10 exercises 1 and 3 (submitted together at Section 11). */
  const renderSection10Footer = ({
    answeredCount,
    totalCount,
    score,
    submitted,
    onReset,
    progressLabel,
  }: {
    answeredCount: number;
    totalCount: number;
    score: number;
    submitted: boolean;
    onReset: () => void;
    progressLabel: string;
  }) => (
    <div className="flex items-center justify-between border-t border-[#f1f3f7] pt-4 flex-wrap gap-2">
      {submitted ? (
        <span className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800">
          Score: {score} / {totalCount} ({Math.round((score / totalCount) * 100)}%)
        </span>
      ) : (
        <>
          <span className="text-xs text-[#73798b]">
            {progressLabel} {answeredCount} of {totalCount} — submit all exercises together at the end of Section 11.
          </span>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="flex items-center gap-1 text-xs font-semibold text-[#5555d9] hover:underline cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          )}
        </>
      )}
    </div>
  );

  // ── Combined Submit Handler (Section 10 Ex 1 + Ex 2 + Ex 3 + Section 11 Quiz) ──
  const handleSelectTestOption = (qId: number, key: 'A' | 'B' | 'C' | 'D') => {
    if (testSubmitted) return;
    setTestAnswers((prev) => ({ ...prev, [qId]: key }));
  };

  const handleSubmitFinalTest = () => {
    let sec11Score = 0;
    CONNECTED_SPEECH_B2_DATA.finalTest.questions.forEach((q) => {
      if (testAnswers[q.id] === q.correctKey) {
        sec11Score++;
      }
    });

    setEx1Submitted(true);
    setEx2Submitted(true);
    setEx3Submitted(true);
    setTestScore(sec11Score);
    setTestSubmitted(true);

    const ex1Total = CONNECTED_SPEECH_B2_DATA.exercises.ex1.items.length; // 10
    const ex3Total = ex3Items.length; // 4
    const sec11Total = CONNECTED_SPEECH_B2_DATA.finalTest.totalQuestions; // 8
    const combinedScore = ex1Score + ex3Score + sec11Score;
    const combinedTotal = ex1Total + ex3Total + sec11Total; // 22
    const pct = Math.round((combinedScore / combinedTotal) * 100);

    const ex1Errors: ExerciseAttemptError[] = CONNECTED_SPEECH_B2_DATA.exercises.ex1.items
      .filter((item) => ex1Answers[item.id] !== item.correctType)
      .map((item) => ({
        prompt: `Ex 1: ${item.phrase}`,
        given: ex1Answers[item.id] || 'Not answered',
        correct: item.correctType,
        section: 'Section 10 Exercise 1',
        explanation: item.explanation,
      }));

    const ex3Errors: ExerciseAttemptError[] = ex3Items
      .filter(
        (item) =>
          normalizeEx3Sentence(ex3UserInputs[item.id] || '') !==
          normalizeEx3Sentence(item.originalSentence)
      )
      .map((item) => ({
        prompt: `Ex 3 Audio #${item.id} (${item.naturalAudioGuide})`,
        given: (ex3UserInputs[item.id] || '').trim() || 'Not answered',
        correct: item.originalSentence,
        section: 'Section 10 Exercise 3',
        explanation: `Natural connected speech: "${item.naturalAudioGuide}"`,
      }));

    const sec11Errors: ExerciseAttemptError[] = CONNECTED_SPEECH_B2_DATA.finalTest.questions
      .filter((q) => testAnswers[q.id] !== q.correctKey)
      .map((q) => ({
        prompt: `Section 11 Q${q.id}: ${q.question}`,
        given: testAnswers[q.id] || 'Not answered',
        correct: q.correctKey,
        section: 'Section 11 Final Test',
        explanation: q.explanation,
      }));

    recordExerciseAttempt({
      spaceId: '05_level_b2_upper_intermediate',
      spaceName: 'Level B2 Upper Intermediate',
      unitName: 'Connected Speech',
      topicName: 'Connected Speech (Combined: Ex 1 + Ex 3 + Section 11)',
      category: 'Phonology & Connected Speech',
      score: combinedScore,
      total: combinedTotal,
      percentage: pct,
      difficulty: 'B2 Upper-Intermediate',
      cefrLevel: 'B2',
      timeSpentSeconds: liveLessonSeconds,
      weakAreas: [
        ...(ex1Score < ex1Total ? [`Section 10 Ex 1 (${ex1Score}/${ex1Total})`] : []),
        ...(ex3Score < ex3Total ? [`Section 10 Ex 3 Listening (${ex3Score}/${ex3Total})`] : []),
        ...(sec11Score < sec11Total ? [`Section 11 Quiz (${sec11Score}/${sec11Total})`] : []),
      ],
      recommendations:
        pct >= 80
          ? 'Mastery of linking, elision, assimilation, and connected speech demonstrated.'
          : 'Review phonological features of connected speech across linking, elision, and assimilation.',
      teacherNotes: `Combined Connected Speech Result: ${combinedScore}/${combinedTotal} (${pct}%) — Ex 1: ${ex1Score}/${ex1Total}, Ex 3: ${ex3Score}/${ex3Total}, Section 11: ${sec11Score}/${sec11Total}.`,
      errors: [...ex1Errors, ...ex3Errors, ...sec11Errors],
    });

    try {
      studentTelemetry.log({
        kind: 'TEST_FINISH',
        title: 'Connected Speech: Combined Assessment',
        category: 'Connected Speech Pronunciation & Fluency',
        score: combinedScore,
        total: combinedTotal,
        percentage: pct,
      });
    } catch {
      // safe fallback
    }
  };

  const handleResetFinalTest = () => {
    setEx1Answers({});
    setEx1Submitted(false);
    setEx2CompletedSentences({});
    setEx2Submitted(false);
    setEx3UserInputs({});
    setEx3Submitted(false);
    setTestAnswers({});
    setTestSubmitted(false);
    setTestScore(0);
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

  const testAnsweredCount = Object.keys(testAnswers).length;
  const isTestPassed = testScore >= CONNECTED_SPEECH_B2_DATA.finalTest.passingScore;

  // Filtered Linking items
  const filteredLinkingItems = useMemo(() => {
    const { consonantToVowel, vowelToVowel, sameConsonant } = CONNECTED_SPEECH_B2_DATA.linkingData;
    if (activeLinkingTab === 'consonant') return consonantToVowel.items;
    if (activeLinkingTab === 'vowel') return vowelToVowel.items;
    if (activeLinkingTab === 'same') return sameConsonant.items;
    return [...consonantToVowel.items, ...vowelToVowel.items, ...sameConsonant.items];
  }, [activeLinkingTab]);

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
              {CONNECTED_SPEECH_B2_DATA.level}
            </span>
            <span className="text-sm font-bold text-[#202438]">
              {CONNECTED_SPEECH_B2_DATA.title}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Active Lesson Duration */}
            <div className="flex items-center gap-1.5 rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] px-3 py-1 text-xs font-bold text-[#202438]">
              <Clock3 className="h-3.5 w-3.5 text-[#5555d9]" />
              <span>Lesson Time: {formatDurationCompact(liveLessonSeconds)}</span>
            </div>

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
                  UNIT 06
                </span>
                <span className="text-xs font-bold text-[#5555d9] uppercase tracking-wider">
                  CEFR B2 Pronunciation & Fluency
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#202438] tracking-tight">
                {CONNECTED_SPEECH_B2_DATA.title}
                <span className="ml-3 text-lg sm:text-xl font-bold text-[#5555d9]">
                  ({CONNECTED_SPEECH_B2_DATA.hindiTitle})
                </span>
              </h1>
              <p className="text-sm text-[#50576b] leading-relaxed">
                {CONNECTED_SPEECH_B2_DATA.subheading}
              </p>
            </div>

            <div className="flex flex-row md:flex-col gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  speakText(
                    'Connected speech is the way people naturally join words together while speaking. Learn linking, assimilation, elision, weak forms, and contractions.'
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
                  {CONNECTED_SPEECH_B2_DATA.video.title}
                </h2>
                <p className="text-xs text-[#73798b]">
                  {CONNECTED_SPEECH_B2_DATA.video.hindiTitle} · {CONNECTED_SPEECH_B2_DATA.video.durationText}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-[11px] font-bold text-indigo-700">
              {CONNECTED_SPEECH_B2_DATA.video.tag}
            </span>
          </div>

          {/* Video Player Container */}
          <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-900 shadow-inner">
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              src={CONNECTED_SPEECH_B2_DATA.video.primarySrc}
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
                if (videoRef.current && videoRef.current.src !== CONNECTED_SPEECH_B2_DATA.video.fallbackSrc) {
                  videoRef.current.src = CONNECTED_SPEECH_B2_DATA.video.fallbackSrc;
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
                <span>{CONNECTED_SPEECH_B2_DATA.video.title}</span>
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
            {CONNECTED_SPEECH_B2_DATA.video.description}
          </p>
        </div>

        {/* ── SECTION 1: WHAT IS CONNECTED SPEECH? ── */}
        <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-[#f1f3f7] pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                SECTION 1
              </span>
              <h2 className="text-xl font-bold text-[#202438]">
                1. What is Connected Speech? (Connected Speech क्या होता है?)
              </h2>
            </div>
            <p className="text-xs text-[#73798b] mt-0.5">
              The fundamental mechanism of natural English spoken rhythm and fluidity.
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
                  onClick={() => speakText(CONNECTED_SPEECH_B2_DATA.explanation.english)}
                  className="text-[#73798b] hover:text-[#5555d9] transition-colors cursor-pointer"
                  title="Listen"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
              <p className="text-sm text-[#202438] leading-relaxed">
                {CONNECTED_SPEECH_B2_DATA.explanation.english}
              </p>
            </div>

            <div className="rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-5 space-y-2">
              <span className="text-xs font-bold text-[#50576b] uppercase tracking-wider">
                हिंदी में समझें
              </span>
              <p className="text-sm text-[#202438] leading-relaxed">
                {CONNECTED_SPEECH_B2_DATA.explanation.hindi}
              </p>
            </div>
          </div>

          {/* Simple Example Card */}
          <div className="rounded-xl border border-amber-200 bg-amber-50/30 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-amber-200/60 pb-3">
              <div className="flex items-center gap-2 text-amber-800">
                <Lightbulb className="h-4 w-4" />
                <h3 className="text-sm font-bold">
                  Simple Example (आसान उदाहरण)
                </h3>
              </div>
              <button
                type="button"
                onClick={() =>
                  speakText(
                    'What are you doing? In natural speech, Whaddaya doing?'
                  )
                }
                className="flex items-center gap-1 text-xs font-bold text-amber-800 hover:text-amber-900 transition-colors cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Hear Contrast</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-lg bg-white border border-amber-200/80 p-3.5 space-y-1">
                <span className="text-[11px] font-bold text-[#73798b] uppercase">
                  Separate / Robot Speech:
                </span>
                <p className="text-sm font-mono font-bold text-red-600">
                  {CONNECTED_SPEECH_B2_DATA.explanation.simpleExample.separate}
                </p>
                <p className="text-xs text-[#73798b]">
                  Words are disconnected with unnatural robotic pauses.
                </p>
              </div>

              <div className="rounded-lg bg-white border border-emerald-200 p-3.5 space-y-1">
                <span className="text-[11px] font-bold text-emerald-700 uppercase">
                  Natural Spoken English:
                </span>
                <p className="text-sm font-mono font-bold text-emerald-700">
                  {CONNECTED_SPEECH_B2_DATA.explanation.simpleExample.natural}{' '}
                  <span className="text-xs text-emerald-600">
                    ➔ "{CONNECTED_SPEECH_B2_DATA.explanation.simpleExample.naturalSound}"
                  </span>
                </p>
                <p className="text-xs font-semibold text-[#202438]">
                  {CONNECTED_SPEECH_B2_DATA.explanation.simpleExample.hindi}
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-amber-300 bg-amber-100/60 px-4 py-2.5 text-xs text-amber-900">
              <span className="font-bold">महत्वपूर्ण नोट: </span>
              {CONNECTED_SPEECH_B2_DATA.explanation.simpleExample.cautionHindi}{' '}
              <span className="text-amber-800">
                ({CONNECTED_SPEECH_B2_DATA.explanation.simpleExample.cautionEnglish})
              </span>
            </div>
          </div>
        </div>

        {/* ── SECTION 2: WHY IS CONNECTED SPEECH IMPORTANT? ── */}
        <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-[#f1f3f7] pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                SECTION 2
              </span>
              <h2 className="text-xl font-bold text-[#202438]">
                2. Why is Connected Speech Important? (Connected Speech क्यों महत्वपूर्ण है?)
              </h2>
            </div>
            <p className="text-xs text-[#73798b] mt-0.5">
              The 6 core advantages of mastering continuous speech patterns.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CONNECTED_SPEECH_B2_DATA.importancePoints.map((point) => (
              <div
                key={point.id}
                className="group rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-4.5 space-y-2 transition-all hover:border-[#5555d9]/40 hover:bg-white hover:shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#5555d9]/10 text-xs font-bold text-[#5555d9]">
                    0{point.id}
                  </span>
                  <button
                    type="button"
                    onClick={() => speakText(point.english)}
                    className="text-[#73798b] group-hover:text-[#5555d9] transition-colors cursor-pointer"
                    title="Listen"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
                <h3 className="text-sm font-bold text-[#202438]">
                  {point.english}
                </h3>
                <p className="text-xs font-semibold text-[#5555d9]">
                  {point.hindi}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ── SECTION 3: 5 MAIN TYPES OF CONNECTED SPEECH ── */}
        <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-[#f1f3f7] pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                SECTION 3
              </span>
              <h2 className="text-xl font-bold text-[#202438]">
                3. Main Types of Connected Speech (Connected Speech के 5 प्रकार)
              </h2>
            </div>
            <p className="text-xs text-[#73798b] mt-0.5">
              The five key phonetic processes that govern natural conversational English.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {CONNECTED_SPEECH_B2_DATA.mainTypes.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-5 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${item.badgeColor}`}
                    >
                      TYPE 0{item.id}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        speakText(`${item.titleEnglish}. ${item.definitionEnglish}`)
                      }
                      className="text-[#73798b] hover:text-[#5555d9] transition-colors cursor-pointer"
                      title="Listen"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                  <h3 className="text-base font-bold text-[#202438]">
                    {item.titleEnglish}
                  </h3>
                  <p className="text-xs font-bold text-[#5555d9]">
                    {item.titleHindi}
                  </p>
                  <p className="text-xs text-[#50576b] leading-relaxed">
                    {item.definitionEnglish}
                  </p>
                  <p className="text-xs text-[#73798b] italic">
                    {item.definitionHindi}
                  </p>
                </div>

                <div className="rounded-lg bg-white border border-[#e2e4ea] px-3 py-2 text-[11px] font-medium text-[#202438]">
                  <span className="font-bold text-[#5555d9]">Summary: </span>
                  {item.summary}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── SECTION 4: LINKING (SUB-TYPES & EXAMPLES) ── */}
        <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-[#f1f3f7] pb-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                  SECTION 4
                </span>
                <h2 className="text-xl font-bold text-[#202438]">
                  4. Linking (शब्दों को जोड़ना)
                </h2>
              </div>

              {/* Sub-tabs */}
              <div className="flex items-center gap-1 rounded-lg bg-[#f1f3f7] p-1 text-xs">
                {(
                  [
                    { key: 'all', label: 'All Linking (13)' },
                    { key: 'consonant', label: 'Consonant to Vowel' },
                    { key: 'vowel', label: 'Vowel to Vowel' },
                    { key: 'same', label: 'Same Consonant' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveLinkingTab(tab.key)}
                    className={`rounded-md px-2.5 py-1 font-semibold transition-all cursor-pointer ${
                      activeLinkingTab === tab.key
                        ? 'bg-white text-[#202438] shadow-xs'
                        : 'text-[#73798b] hover:text-[#202438]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-2 space-y-1">
              <p className="text-xs text-[#202438] font-medium">
                {CONNECTED_SPEECH_B2_DATA.linkingData.definitionEnglish}
              </p>
              <p className="text-xs text-[#5555d9] font-medium">
                {CONNECTED_SPEECH_B2_DATA.linkingData.definitionHindi}
              </p>
            </div>
          </div>

          {/* Linking Items Table / Cards */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f8f9fb] border-b border-[#e2e4ea] text-[#50576b] uppercase text-[11px]">
                <tr>
                  <th className="py-3 px-4 font-bold">Category</th>
                  <th className="py-3 px-4 font-bold">Written Words</th>
                  <th className="py-3 px-4 font-bold">Natural Speech Guide</th>
                  <th className="py-3 px-4 font-bold">हिंदी अर्थ</th>
                  <th className="py-3 px-4 font-bold text-right">Audio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f3f7]">
                {filteredLinkingItems.map((item) => (
                  <tr key={item.id} className="hover:bg-[#fbfbfe] transition-colors">
                    <td className="py-3 px-4">
                      <span className="rounded-md bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                        {item.subTypeLabelEnglish}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#202438]">
                      {item.words}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-[#5555d9]">
                      {item.naturalGuide}
                    </td>
                    <td className="py-3 px-4 font-medium text-[#50576b]">
                      {item.hindiMeaning}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          speakText(
                            `${item.words}. Pronounced as: ${item.naturalGuide}`
                          )
                        }
                        className="rounded-lg border border-[#e2e4ea] bg-white p-1.5 text-[#50576b] hover:border-[#5555d9] hover:text-[#5555d9] transition-colors cursor-pointer"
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

          <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 text-xs text-indigo-950 space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <Lightbulb className="h-4 w-4 text-indigo-600" />
              <span>Vowel-to-Vowel Glide Rules:</span>
            </p>
            <p className="text-indigo-900 leading-relaxed">
              {CONNECTED_SPEECH_B2_DATA.linkingData.vowelToVowel.noteEnglish} —{' '}
              <span className="font-semibold">
                {CONNECTED_SPEECH_B2_DATA.linkingData.vowelToVowel.noteHindi}
              </span>
            </p>
          </div>
        </div>

        {/* ── SECTION 5: ASSIMILATION ── */}
        <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-[#f1f3f7] pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                SECTION 5
              </span>
              <h2 className="text-xl font-bold text-[#202438]">
                5. Assimilation (ध्वनि का बदलना)
              </h2>
            </div>
            <p className="text-xs text-[#73798b] mt-0.5">
              Phonetic harmony: when a sound transforms under the gravitational pull of adjacent consonants.
            </p>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4 text-xs space-y-1">
            <p className="text-[#202438] font-medium leading-relaxed">
              {CONNECTED_SPEECH_B2_DATA.assimilationData.definitionEnglish}
            </p>
            <p className="text-amber-900 font-semibold leading-relaxed">
              {CONNECTED_SPEECH_B2_DATA.assimilationData.definitionHindi}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CONNECTED_SPEECH_B2_DATA.assimilationData.items.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-5 space-y-3"
              >
                <div className="flex items-center justify-between border-b border-[#e2e4ea] pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-[#202438]">
                      {item.written}
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#73798b]" />
                    <span className="font-mono text-sm font-extrabold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      {item.naturalGuide}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        `${item.written}. In connected speech: ${item.naturalGuide}`
                      )
                    }
                    className="text-[#73798b] hover:text-[#5555d9] transition-colors cursor-pointer"
                    title="Listen"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-bold text-[#5555d9]">
                    हिंदी अर्थ: {item.hindiMeaning}
                  </p>
                  <p className="text-xs text-[#50576b]">
                    {item.explanationEnglish}
                  </p>
                  <p className="text-xs text-[#73798b] italic">
                    {item.explanationHindi}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-[#f8f9fb] border border-[#e2e4ea] p-4 text-xs text-[#50576b] space-y-1">
            <span className="font-bold text-[#202438]">Key Explanations (महत्वपूर्ण बिंदु):</span>
            <ul className="list-disc list-inside space-y-1 pt-1">
              {CONNECTED_SPEECH_B2_DATA.assimilationData.notesEnglish.map((note, idx) => (
                <li key={idx} className="leading-relaxed">
                  {note} —{' '}
                  <span className="text-[#73798b]">
                    {CONNECTED_SPEECH_B2_DATA.assimilationData.notesHindi[idx]}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ── SECTION 6: ELISION ── */}
        <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-[#f1f3f7] pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                SECTION 6
              </span>
              <h2 className="text-xl font-bold text-[#202438]">
                6. Elision (ध्वनि का हट जाना)
              </h2>
            </div>
            <p className="text-xs text-[#73798b] mt-0.5">
              Economy of effort: dropping cumbersome consonant stops in rapid speech.
            </p>
          </div>

          <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-4 text-xs space-y-1">
            <p className="text-[#202438] font-medium leading-relaxed">
              {CONNECTED_SPEECH_B2_DATA.elisionData.definitionEnglish}
            </p>
            <p className="text-rose-900 font-semibold leading-relaxed">
              {CONNECTED_SPEECH_B2_DATA.elisionData.definitionHindi}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CONNECTED_SPEECH_B2_DATA.elisionData.items.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-4.5 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                    {item.droppedSound}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        `${item.written}. In rapid speech: ${item.naturalGuide}`
                      )
                    }
                    className="text-[#73798b] hover:text-[#5555d9] transition-colors cursor-pointer"
                    title="Listen"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>

                <div>
                  <p className="text-xs text-[#73798b]">Written Word:</p>
                  <p className="text-sm font-bold text-[#202438]">{item.written}</p>
                </div>

                <div className="rounded-lg bg-white border border-[#e2e4ea] p-2.5 space-y-1">
                  <p className="text-[11px] font-bold text-rose-700">
                    Natural pronunciation: <span className="font-mono">{item.naturalGuide}</span>
                  </p>
                  <p className="text-xs font-semibold text-[#50576b]">
                    हिंदी अर्थ: {item.hindiMeaning}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <span>{CONNECTED_SPEECH_B2_DATA.elisionData.cautionEnglish}</span>
            </p>
            <p className="text-amber-800">
              {CONNECTED_SPEECH_B2_DATA.elisionData.cautionHindi}
            </p>
          </div>
        </div>

        {/* ── SECTION 7: WEAK FORMS ── */}
        <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-[#f1f3f7] pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                SECTION 7
              </span>
              <h2 className="text-xl font-bold text-[#202438]">
                7. Weak Forms (शब्दों का कमजोर उच्चारण)
              </h2>
            </div>
            <p className="text-xs text-[#73798b] mt-0.5">
              Unstressed grammatical reductions creating the natural heartbeat of English rhythm.
            </p>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 text-xs space-y-1">
            <p className="text-[#202438] font-medium leading-relaxed">
              {CONNECTED_SPEECH_B2_DATA.weakFormsData.definitionEnglish}
            </p>
            <p className="text-emerald-900 font-semibold leading-relaxed">
              {CONNECTED_SPEECH_B2_DATA.weakFormsData.definitionHindi}
            </p>
          </div>

          {/* Weak Forms Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f8f9fb] border-b border-[#e2e4ea] text-[#50576b] uppercase text-[11px]">
                <tr>
                  <th className="py-3 px-4 font-bold">Word</th>
                  <th className="py-3 px-4 font-bold">Strong Form (Stressed)</th>
                  <th className="py-3 px-4 font-bold">Weak Form (Natural)</th>
                  <th className="py-3 px-4 font-bold">हिंदी अर्थ</th>
                  <th className="py-3 px-4 font-bold text-right">Hear Contrast</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f3f7]">
                {CONNECTED_SPEECH_B2_DATA.weakFormsData.words.map((item) => (
                  <tr key={item.id} className="hover:bg-[#fbfbfe] transition-colors">
                    <td className="py-3 px-4 font-extrabold text-[#202438]">
                      {item.word}
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-[#50576b]">
                      {item.strongForm}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-emerald-700 bg-emerald-50/30">
                      {item.weakForm}
                    </td>
                    <td className="py-3 px-4 font-medium text-[#50576b]">
                      {item.hindiMeaning}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          speakText(
                            `${item.word}. Strong: ${item.strongForm}. Weak: ${item.weakForm}`
                          )
                        }
                        className="rounded-lg border border-[#e2e4ea] bg-white p-1.5 text-[#50576b] hover:border-[#5555d9] hover:text-[#5555d9] transition-colors cursor-pointer"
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

          {/* Sentence Examples */}
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-bold text-[#202438]">
              Sentence Examples with Weak Forms (वाक्य में प्रयोग):
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {CONNECTED_SPEECH_B2_DATA.weakFormsData.sentences.map((sent) => (
                <div
                  key={sent.id}
                  className="rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-4.5 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-bold">
                      EXAMPLE 0{sent.id}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        speakText(
                          `${sent.written}. Natural speech: ${sent.naturalSpeech}`
                        )
                      }
                      className="text-[#73798b] hover:text-[#5555d9] transition-colors cursor-pointer"
                      title="Listen"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div>
                    <p className="text-xs text-[#73798b]">Written sentence:</p>
                    <p className="text-sm font-bold text-[#202438]">{sent.written}</p>
                  </div>

                  <div className="rounded-lg bg-white border border-emerald-200/80 p-3 space-y-1">
                    <p className="text-xs font-bold text-emerald-700">
                      Natural speech: <span className="font-mono">{sent.naturalSpeech}</span>
                    </p>
                    <p className="text-xs font-semibold text-[#202438]">
                      हिंदी: {sent.hindiMeaning}
                    </p>
                    {sent.weakNote && (
                      <p className="text-[11px] text-[#73798b] italic pt-1 border-t border-[#f1f3f7]">
                        {sent.weakNote}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── SECTION 8: CONTRACTIONS ── */}
        <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-[#f1f3f7] pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                SECTION 8
              </span>
              <h2 className="text-xl font-bold text-[#202438]">
                8. Contractions (संक्षिप्त शब्द)
              </h2>
            </div>
            <p className="text-xs text-[#73798b] mt-0.5">
              12 essential spoken contractions used daily by fluent English speakers.
            </p>
          </div>

          <div className="rounded-xl border border-purple-200 bg-purple-50/40 p-4 text-xs space-y-1">
            <p className="text-[#202438] font-medium leading-relaxed">
              {CONNECTED_SPEECH_B2_DATA.contractionsData.definitionEnglish}
            </p>
            <p className="text-purple-900 font-semibold leading-relaxed">
              {CONNECTED_SPEECH_B2_DATA.contractionsData.definitionHindi}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {CONNECTED_SPEECH_B2_DATA.contractionsData.items.map((item) => (
              <div
                key={item.id}
                className="group rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-3.5 space-y-2 transition-all hover:border-[#5555d9]/40 hover:bg-white"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[#73798b]">
                    {item.fullForm}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(`${item.fullForm} becomes ${item.contraction}`)
                    }
                    className="text-[#73798b] group-hover:text-[#5555d9] transition-colors cursor-pointer"
                    title="Listen"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="rounded-lg bg-white border border-[#e2e4ea] px-2.5 py-1.5 flex items-center justify-between">
                  <span className="font-mono text-sm font-extrabold text-[#5555d9]">
                    {item.contraction}
                  </span>
                  <span className="text-[11px] font-bold text-[#50576b]">
                    {item.hindiMeaning}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-purple-300 bg-purple-100/60 p-4 text-xs text-purple-950 space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <AlertCircle className="h-4 w-4 text-purple-700" />
              <span>{CONNECTED_SPEECH_B2_DATA.contractionsData.cautionEnglish}</span>
            </p>
            <p className="text-purple-900">
              {CONNECTED_SPEECH_B2_DATA.contractionsData.cautionHindi}
            </p>
          </div>
        </div>

        {/* ── SECTION 9: CONNECTED SPEECH IN DAILY CONVERSATIONS ── */}
        <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-[#f1f3f7] pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                SECTION 9
              </span>
              <h2 className="text-xl font-bold text-[#202438]">
                9. Connected Speech in Daily Conversations (दैनिक बातचीत में अभ्यास)
              </h2>
            </div>
            <p className="text-xs text-[#73798b] mt-0.5">
              {CONNECTED_SPEECH_B2_DATA.dailyConversations.instructionHindi} (
              {CONNECTED_SPEECH_B2_DATA.dailyConversations.instructionEnglish})
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f8f9fb] border-b border-[#e2e4ea] text-[#50576b] uppercase text-[11px]">
                <tr>
                  <th className="py-3 px-4 font-bold">#</th>
                  <th className="py-3 px-4 font-bold">Written English</th>
                  <th className="py-3 px-4 font-bold">Natural Speech Guide</th>
                  <th className="py-3 px-4 font-bold">हिंदी अर्थ</th>
                  <th className="py-3 px-4 font-bold text-right">Natural Audio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f3f7]">
                {CONNECTED_SPEECH_B2_DATA.dailyConversations.items.map((item) => (
                  <tr key={item.id} className="hover:bg-[#fbfbfe] transition-colors">
                    <td className="py-3 px-4 font-bold text-[#73798b]">
                      {item.id}
                    </td>
                    <td className="py-3 px-4 font-bold text-[#202438]">
                      {item.written}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-[#5555d9]">
                      {item.naturalGuide}
                    </td>
                    <td className="py-3 px-4 font-medium text-[#50576b]">
                      {item.hindiMeaning}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end">
                        <button
                          type="button"
                          onClick={() => speakText(item.written, 1.15)}
                          className="flex items-center gap-1.5 rounded-md bg-[#5555d9] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#4343b2] transition-colors cursor-pointer"
                          title="Natural connected speech"
                        >
                          <Volume2 className="h-3 w-3" />
                          <span>Natural</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 text-xs text-indigo-950 space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <Lightbulb className="h-4 w-4 text-[#5555d9]" />
              <span>{CONNECTED_SPEECH_B2_DATA.dailyConversations.footnoteEnglish}</span>
            </p>
            <p className="text-indigo-900">
              {CONNECTED_SPEECH_B2_DATA.dailyConversations.footnoteHindi}
            </p>
          </div>
        </div>

        {/* ── SECTION 10: CLASSROOM PRACTICE EXERCISES ── */}
        <div id="section-10-classroom-practice" className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-[#f1f3f7] pb-4">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                  SECTION 10
                </span>
                <h2 className="text-xl font-bold text-[#202438]">
                  10. Classroom Practice Exercises (कक्षा अभ्यास कार्यशाला)
                </h2>
              </div>

              {/* Exercise Switcher Tabs */}
              <div className="flex items-center gap-1 rounded-xl bg-[#f1f3f7] p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setActiveExerciseTab('ex1')}
                  className={`rounded-lg px-3 py-1.5 transition-all cursor-pointer ${
                    activeExerciseTab === 'ex1'
                      ? 'bg-white text-[#5555d9] shadow-xs'
                      : 'text-[#73798b] hover:text-[#202438]'
                  }`}
                >
                  Ex 1: Identify Type (10)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveExerciseTab('ex2')}
                  className={`rounded-lg px-3 py-1.5 transition-all cursor-pointer ${
                    activeExerciseTab === 'ex2'
                      ? 'bg-white text-[#5555d9] shadow-xs'
                      : 'text-[#73798b] hover:text-[#202438]'
                  }`}
                >
                  Ex 2: Read Aloud (8)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveExerciseTab('ex3')}
                  className={`rounded-lg px-3 py-1.5 transition-all cursor-pointer ${
                    activeExerciseTab === 'ex3'
                      ? 'bg-white text-[#5555d9] shadow-xs'
                      : 'text-[#73798b] hover:text-[#202438]'
                  }`}
                >
                  Ex 3: Listening Studio (4)
                </button>
              </div>
            </div>
          </div>

          {/* ── TAB 1: EXERCISE 1 (IDENTIFY TYPE) ── */}
          {activeExerciseTab === 'ex1' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h3 className="text-base font-bold text-[#202438]">
                    {CONNECTED_SPEECH_B2_DATA.exercises.ex1.titleEnglish}
                  </h3>
                  <p className="text-xs text-[#50576b]">
                    {CONNECTED_SPEECH_B2_DATA.exercises.ex1.instructionHindi}
                  </p>
                </div>

                {ex1Submitted ? (
                  <div className="flex items-center gap-3">
                    <span className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800">
                      Score: {ex1Score} / 10 ({Math.round((ex1Score / 10) * 100)}%)
                    </span>
                    <button
                      type="button"
                      onClick={handleEx1Reset}
                      className="text-xs font-semibold text-[#5555d9] hover:underline cursor-pointer"
                    >
                      Reset Exercise
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleEx1Submit}
                    disabled={Object.keys(ex1Answers).length === 0}
                    className="flex items-center gap-1.5 rounded-xl bg-[#5555d9] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#4343b2] disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    <span>Submit Answers ({Object.keys(ex1Answers).length}/10)</span>
                  </button>
                )}
              </div>

              <div className="space-y-3">
                {CONNECTED_SPEECH_B2_DATA.exercises.ex1.items.map((item) => {
                  const userAnswer = ex1Answers[item.id];
                  const isCorrect = userAnswer === item.correctType;
                  const isAnswered = userAnswer !== undefined;

                  return (
                    <div
                      key={item.id}
                      className={`rounded-xl border p-4 transition-all ${
                        ex1Submitted
                          ? isCorrect
                            ? 'border-emerald-200 bg-emerald-50/20'
                            : 'border-red-200 bg-red-50/20'
                          : isAnswered
                          ? 'border-[#5555d9]/40 bg-[#eeedff]/10'
                          : 'border-[#e2e4ea] bg-[#f8f9fb]'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white border border-[#e2e4ea] text-xs font-bold text-[#50576b]">
                            {item.id}
                          </span>
                          <span className="font-mono text-sm font-bold text-[#202438]">
                            {item.exampleText}
                          </span>
                        </div>

                        {/* Dropdown / Radio selection */}
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {CONNECTED_SPEECH_B2_DATA.exercises.ex1.options.map((opt) => {
                            const isThisSelected = userAnswer === opt;
                            const isThisCorrect = opt === item.correctType;

                            let btnStyle = 'border-[#e2e4ea] bg-white text-[#50576b] hover:bg-[#f1f3f7]';
                            if (ex1Submitted) {
                              if (isThisCorrect) {
                                btnStyle = 'border-emerald-500 bg-emerald-500 text-white font-bold';
                              } else if (isThisSelected && !isThisCorrect) {
                                btnStyle = 'border-red-500 bg-red-500 text-white font-bold';
                              } else {
                                btnStyle = 'border-[#e2e4ea] bg-white text-[#73798b] opacity-50';
                              }
                            } else if (isThisSelected) {
                              btnStyle = 'border-[#5555d9] bg-[#5555d9] text-white font-bold shadow-xs';
                            }

                            return (
                              <button
                                key={opt}
                                type="button"
                                disabled={ex1Submitted}
                                onClick={() => handleEx1Select(item.id, opt)}
                                className={`rounded-lg border px-2.5 py-1 text-xs transition-all cursor-pointer ${btnStyle}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {ex1Submitted && (
                        <div className="mt-2.5 pt-2 border-t border-[#f1f3f7] flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            {isCorrect ? (
                              <span className="flex items-center gap-1 font-bold text-emerald-700">
                                <CheckCircle2 className="h-3.5 w-3.5" /> Correct: {item.correctType}
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 font-bold text-red-700">
                                <XCircle className="h-3.5 w-3.5" /> Correct Answer: {item.correctType}
                              </span>
                            )}
                            <span className="text-[#73798b]">· {item.explanation}</span>
                          </div>
                          <span className="text-[11px] text-[#5555d9] font-medium hidden sm:inline">
                            {item.explanationHindi}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {renderSection10Footer({
                answeredCount: Object.keys(ex1Answers).length,
                totalCount: CONNECTED_SPEECH_B2_DATA.exercises.ex1.items.length,
                score: ex1Score,
                submitted: ex1Submitted,
                onReset: handleEx1Reset,
                progressLabel: 'Answered',
              })}
            </div>
          )}

          {/* ── TAB 2: EXERCISE 2 (READ ALOUD PRACTICE) ── */}
          {activeExerciseTab === 'ex2' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-[#202438]">
                  {CONNECTED_SPEECH_B2_DATA.exercises.ex2.titleEnglish}
                </h3>
                <p className="text-xs text-[#50576b]">
                  {CONNECTED_SPEECH_B2_DATA.exercises.ex2.instructionHindi}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {CONNECTED_SPEECH_B2_DATA.exercises.ex2.sentences.map((sent) => {
                  const isDone = ex2CompletedSentences[sent.id];

                  return (
                    <div
                      key={sent.id}
                      className={`rounded-xl border p-4.5 space-y-3 transition-all ${
                        isDone
                          ? 'border-emerald-200 bg-emerald-50/20'
                          : 'border-[#e2e4ea] bg-[#f8f9fb]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#5555d9]/10 text-xs font-bold text-[#5555d9]">
                          {sent.id}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => toggleSentenceDone(sent.id)}
                            className={`flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-bold transition-all cursor-pointer ${
                              isDone
                                ? 'bg-emerald-600 text-white'
                                : 'bg-white border border-[#e2e4ea] text-[#73798b] hover:text-[#202438]'
                            }`}
                          >
                            <Check className="h-3 w-3" />
                            <span>{isDone ? 'Practiced' : 'Mark Done'}</span>
                          </button>
                        </div>
                      </div>

                      <div>
                        <p className="text-sm font-bold text-[#202438]">
                          {sent.english}
                        </p>
                        <p className="text-xs font-semibold text-[#5555d9]">
                          {sent.hindi}
                        </p>
                      </div>

                      {/* 3 Step Guides */}
                      <div className="rounded-lg bg-white border border-[#e2e4ea] p-3 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-[#73798b] font-medium">1. Slowly:</span>
                          <span className="font-mono text-[#50576b]">{sent.slowGuide}</span>
                          <button
                            type="button"
                            onClick={() => speakText(sent.english, 0.7)}
                            className="text-[#5555d9] hover:underline cursor-pointer"
                          >
                            <Volume1 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between border-t border-[#f1f3f7] pt-1.5">
                          <span className="text-emerald-700 font-bold">2. Naturally:</span>
                          <span className="font-mono font-bold text-emerald-800">
                            {sent.naturalGuide}
                          </span>
                          <button
                            type="button"
                            onClick={() => speakText(sent.english, 1.1)}
                            className="text-emerald-700 hover:underline cursor-pointer"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="border-t border-[#f1f3f7] pt-1 text-[11px] text-[#73798b] italic">
                          <span className="font-bold text-[#202438]">3. Rhythm Note: </span>
                          {sent.rhythmNote}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Exercise 2 Footer: Progress & Mark All */}
              <div className="flex items-center justify-between pt-4 border-t border-[#f1f3f7] flex-wrap gap-3">
                <span className="text-xs font-semibold text-[#50576b]">
                  {Object.values(ex2CompletedSentences).filter(Boolean).length} of{' '}
                  {CONNECTED_SPEECH_B2_DATA.exercises.ex2.sentences.length} sentences practiced
                  {ex2Submitted ? ' ✓' : ' — submitted together in Section 11'}
                </span>
                {!ex2Submitted && (
                  <button
                    type="button"
                    onClick={() => {
                      const allDone: Record<number, boolean> = {};
                      CONNECTED_SPEECH_B2_DATA.exercises.ex2.sentences.forEach((s) => {
                        allDone[s.id] = true;
                      });
                      setEx2CompletedSentences(allDone);
                    }}
                    className="rounded-xl border border-[#e2e4ea] bg-white px-3 py-1.5 text-xs font-bold text-[#5555d9] hover:bg-indigo-50/50 transition-all cursor-pointer"
                  >
                    Mark All Practiced
                  </button>
                )}
              </div>
            </div>
          )}

          {/* ── TAB 3: EXERCISE 3 (LISTENING STUDIO) ── */}
          {activeExerciseTab === 'ex3' && (
            <div className="space-y-6">
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h3 className="text-sm font-bold text-indigo-950 flex items-center gap-2">
                    <Headphones className="h-4 w-4 text-[#5555d9]" />
                    <span>{CONNECTED_SPEECH_B2_DATA.exercises.ex3.titleEnglish}</span>
                  </h3>

                  {ex3Submitted ? (
                    <span className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800">
                      Score: {ex3Score} / {ex3Items.length} ({Math.round((ex3Score / ex3Items.length) * 100)}%)
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-[#73798b]">
                      {ex3AnsweredCount} / {ex3Items.length} transcribed
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-indigo-900">
                  <div>
                    <span className="font-bold">Teacher/Student Instructions:</span>
                    <ul className="list-disc list-inside space-y-0.5 pt-1 text-[#50576b]">
                      {CONNECTED_SPEECH_B2_DATA.exercises.ex3.teacherInstructionsEnglish.map(
                        (ins, i) => (
                          <li key={i}>{ins}</li>
                        )
                      )}
                    </ul>
                  </div>
                  <div>
                    <span className="font-bold">शिक्षक के निर्देश:</span>
                    <ul className="list-disc list-inside space-y-0.5 pt-1 text-[#50576b]">
                      {CONNECTED_SPEECH_B2_DATA.exercises.ex3.teacherInstructionsHindi.map(
                        (ins, i) => (
                          <li key={i}>{ins}</li>
                        )
                      )}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {ex3Items.map((item) => {
                  const userVal = ex3UserInputs[item.id] || '';
                  const isMatch =
                    normalizeEx3Sentence(userVal) ===
                    normalizeEx3Sentence(item.originalSentence);

                  return (
                    <div
                      key={item.id}
                      className={`rounded-xl border p-5 space-y-3 transition-all ${
                        ex3Submitted
                          ? isMatch
                            ? 'border-emerald-200 bg-emerald-50/20'
                            : 'border-red-200 bg-red-50/20'
                          : 'border-[#e2e4ea] bg-[#f8f9fb]'
                      }`}
                    >
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-[#5555d9] px-2 py-0.5 text-[10px] font-bold text-white">
                            AUDIO TASK 0{item.id}
                          </span>
                          <span className="rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                            {item.typeBadge}
                          </span>
                          {ex3Submitted && (
                            <span
                              className={`flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold ${
                                isMatch
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {isMatch ? (
                                <>
                                  <CheckCircle2 className="h-3 w-3" /> Correct
                                </>
                              ) : (
                                <>
                                  <XCircle className="h-3 w-3" /> Check Answer
                                </>
                              )}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => speakText(item.originalSentence, 1.15)}
                          className="flex items-center gap-1.5 rounded-lg bg-[#5555d9] px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#4343b2] transition-colors cursor-pointer"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          <span>Play Natural Audio</span>
                        </button>
                      </div>

                      {/* Student text input area */}
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-[#50576b]">
                          What do you hear? Transcribe the standard sentence:
                        </label>
                        <input
                          type="text"
                          value={userVal}
                          disabled={ex3Submitted}
                          onChange={(e) =>
                            setEx3UserInputs((prev) => ({
                              ...prev,
                              [item.id]: e.target.value,
                            }))
                          }
                          placeholder="Type the full English sentence here..."
                          className={`w-full rounded-lg border px-3 py-2 text-xs text-[#202438] focus:outline-none ${
                            ex3Submitted
                              ? isMatch
                                ? 'border-emerald-400 bg-emerald-50/40 font-semibold'
                                : 'border-red-300 bg-red-50/40'
                              : 'border-[#e2e4ea] bg-white focus:border-[#5555d9]'
                          }`}
                        />
                      </div>

                      {ex3Submitted && (
                        <div className="rounded-lg bg-white border border-emerald-200 p-3.5 space-y-2 text-xs">
                          <div>
                            <span className="font-bold text-[#73798b]">Original Sentence: </span>
                            <span className="font-bold text-[#202438]">
                              {item.originalSentence}
                            </span>
                            <span className="ml-2 font-semibold text-[#5555d9]">
                              ({item.hindiMeaning})
                            </span>
                          </div>
                          <div>
                            <span className="font-bold text-[#73798b]">Connected Guide: </span>
                            <span className="font-mono font-bold text-emerald-700">
                              "{item.naturalAudioGuide}"
                            </span>
                          </div>
                          <div className="border-t border-[#f1f3f7] pt-1.5 text-[11px] text-[#50576b]">
                            <span className="font-bold text-indigo-700">Connected Words: </span>
                            {item.connectedWords}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {renderSection10Footer({
                answeredCount: ex3AnsweredCount,
                totalCount: ex3Items.length,
                score: ex3Score,
                submitted: ex3Submitted,
                onReset: handleEx3Reset,
                progressLabel: 'Transcribed',
              })}
            </div>
          )}
        </div>

        {/* ── SECTION 11: CONNECTED SPEECH FINAL TEST (8 MCQs) ── */}
        <div id="section-11-final-test" className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-[#f1f3f7] pb-4 flex items-center justify-between flex-wrap gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                  SECTION 11
                </span>
                <h2 className="text-xl font-bold text-[#202438]">
                  {CONNECTED_SPEECH_B2_DATA.finalTest.titleEnglish}
                  <span className="ml-2 text-base font-bold text-[#5555d9]">
                    ({CONNECTED_SPEECH_B2_DATA.finalTest.titleHindi})
                  </span>
                </h2>
              </div>
              <p className="text-xs text-[#73798b] mt-0.5">
                {CONNECTED_SPEECH_B2_DATA.finalTest.subtitle}
              </p>
            </div>

            {testSubmitted ? (
              <div className="flex items-center gap-3">
                <span
                  className={`rounded-lg px-3 py-1 text-xs font-bold border ${
                    isTestPassed
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  Score: {testScore} / {CONNECTED_SPEECH_B2_DATA.finalTest.totalQuestions} (
                  {Math.round(
                    (testScore / CONNECTED_SPEECH_B2_DATA.finalTest.totalQuestions) * 100
                  )}
                  %) · {isTestPassed ? 'PASSED' : 'NEEDS PRACTICE'}
                </span>
                <button
                  type="button"
                  onClick={handleResetFinalTest}
                  className="text-xs font-semibold text-[#5555d9] hover:underline cursor-pointer"
                >
                  Retake Test
                </button>
              </div>
            ) : (
              <span className="text-xs font-bold text-[#73798b]">
                {testAnsweredCount} / {CONNECTED_SPEECH_B2_DATA.finalTest.totalQuestions} answered
              </span>
            )}
          </div>

          <div className="space-y-4">
            {CONNECTED_SPEECH_B2_DATA.finalTest.questions.map((q, idx) => {
              const userAnswer = testAnswers[q.id];
              const isCorrect = userAnswer === q.correctKey;
              const isAnswered = userAnswer !== undefined;

              return (
                <div
                  key={q.id}
                  className={`rounded-xl border p-4.5 transition-all ${
                    testSubmitted
                      ? isCorrect
                        ? 'border-emerald-200 bg-emerald-50/20'
                        : 'border-red-200 bg-red-50/20'
                      : isAnswered
                      ? 'border-[#5555d9]/40 bg-[#eeedff]/10'
                      : 'border-[#e2e4ea] bg-[#f8f9fb]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#f1f3f7] text-[11px] font-bold text-[#50576b]">
                        {idx + 1}
                      </span>
                      <span className="text-sm font-semibold text-[#202438]">
                        {q.question}
                      </span>
                    </div>

                    {testSubmitted && (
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

                      let btnStyle = 'border-[#d3d6e0] bg-white text-[#202438] hover:bg-[#f8f9fb]';

                      if (testSubmitted) {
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
                          key={opt.key}
                          type="button"
                          disabled={testSubmitted}
                          onClick={() => handleSelectTestOption(q.id, opt.key)}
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

                  {testSubmitted && (
                    <div className="mt-3 pl-7 pt-2.5 border-t border-[#f1f3f7] text-xs space-y-0.5">
                      <p className="font-semibold text-[#50576b]">
                        <span className="font-bold text-[#202438]">Explanation: </span>
                        {q.explanation}
                      </p>
                      <p className="text-[#5555d9] font-medium">
                        {q.explanationHindi}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Combined Submit Button & Summary (Ex 1 + Ex 2 + Ex 3 + Section 11 Quiz) */}
          {!testSubmitted ? (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#f1f3f7]">
              <span className="text-xs font-medium text-[#73798b]">
                Ex 1: {Object.keys(ex1Answers).length}/{CONNECTED_SPEECH_B2_DATA.exercises.ex1.items.length} • Ex 2:{' '}
                {Object.values(ex2CompletedSentences).filter(Boolean).length}/
                {CONNECTED_SPEECH_B2_DATA.exercises.ex2.sentences.length} • Ex 3: {ex3AnsweredCount}/{ex3Items.length} • Section 11:{' '}
                {testAnsweredCount}/{CONNECTED_SPEECH_B2_DATA.finalTest.totalQuestions}
              </span>
              <button
                type="button"
                onClick={handleSubmitFinalTest}
                disabled={
                  Object.keys(ex1Answers).length === 0 &&
                  ex3AnsweredCount === 0 &&
                  testAnsweredCount === 0
                }
                className="flex items-center gap-2 rounded-xl bg-[#5555d9] px-6 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#4343b2] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <CheckCheck className="h-4 w-4" />
                <span>Submit All Exercises &amp; Section 11 Quiz (22 Marks)</span>
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#5555d9]/30 bg-indigo-50/60 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-[#5555d9]" />
                  <h5 className="text-sm font-black text-[#202438]">
                    Combined Connected Speech Result (Saved to Score &amp; Progress)
                  </h5>
                </div>
                <span className="rounded-xl bg-[#5555d9] px-3 py-1 text-xs font-black text-white">
                  Total: {ex1Score + ex3Score + testScore} / 22 (
                  {Math.round(((ex1Score + ex3Score + testScore) / 22) * 100)}%)
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="rounded-xl border border-indigo-100 bg-white px-3 py-2 flex items-center justify-between">
                  <span className="text-[#50576b] font-medium">Section 10 Ex 1</span>
                  <span className="font-black text-[#202438]">{ex1Score} / 10</span>
                </div>
                <div className="rounded-xl border border-indigo-100 bg-white px-3 py-2 flex items-center justify-between">
                  <span className="text-[#50576b] font-medium">Section 10 Ex 3</span>
                  <span className="font-black text-[#202438]">{ex3Score} / 4</span>
                </div>
                <div className="rounded-xl border border-indigo-100 bg-white px-3 py-2 flex items-center justify-between">
                  <span className="text-[#50576b] font-medium">Section 11 Quiz</span>
                  <span className="font-black text-[#202438]">{testScore} / 8</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {testSubmitted && (
          <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-[#e2e4ea] pt-5 pb-4">
            <button
              type="button"
              onClick={handleSaveAndQuit}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e2e4ea] bg-white px-4 py-2 text-xs font-bold text-[#202438] shadow-2xs hover:border-[#5555d9] hover:text-[#5555d9] transition-all cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>Save &amp; Quit</span>
            </button>
            <button
              type="button"
              onClick={handleNextLesson}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#5555d9] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#4343c4] transition-all cursor-pointer"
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
