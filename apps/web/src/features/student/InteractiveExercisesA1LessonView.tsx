import { useState, useRef, useEffect } from 'react';
import { NextLessonButton } from './LessonSaveExitFooter';
import {
  ArrowLeft,
  Volume2,
  Sparkles,
  Video as VideoIcon,
  CheckCircle2,
  RotateCcw,
  Award,
  Timer,
  Zap,
  Check,
  Play,
  Flame,
  Gamepad2,
  ArrowRight,
} from 'lucide-react';
import { LessonContentGate } from './content/LessonContentGate';
import type { WordBuilderPuzzleItem, InteractiveExercisesA1DataContent } from './content/types/interactiveExercisesA1Data';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/a1_u02_interactive_exercises).
// Original import, kept for reference:
// import {
//   INTERACTIVE_EXERCISES_VIDEO,
//   WORD_BUILDER_PUZZLES,
//   TIMED_SPELLING_QUESTIONS,
//   type WordBuilderPuzzleItem,
// } from './interactiveExercisesA1Data';

interface InteractiveExercisesA1LessonViewProps {
  onBackToDashboard: () => void;
  onLessonCompleted?: (score: number, total: number) => void;
  studentId?: string;
  studentName?: string;
  initialMode?: 'study' | 'assessment';
}

function InteractiveExercisesA1LessonViewContent({
  onBackToDashboard,
  onLessonCompleted,
  studentId,
  studentName,
  initialMode = 'study',
  content,
}: InteractiveExercisesA1LessonViewProps & { content: InteractiveExercisesA1LessonViewBlocks }) {
  const { INTERACTIVE_EXERCISES_VIDEO, WORD_BUILDER_PUZZLES, TIMED_SPELLING_QUESTIONS } = content;
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'all' | 'video' | 'puzzles' | 'spelling_race'>(
    initialMode === 'assessment' ? 'puzzles' : 'all'
  );

  // Video player state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1);

  // Audio speech synthesis state
  const [playingAudioKey, setPlayingAudioKey] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<'1×' | '0.75×' | '1.25×'>('1×');

  // Word Builder Puzzles answers state
  const [puzzleAnswers, setPuzzleAnswers] = useState<Record<number, string>>({});
  const [puzzlesChecked, setPuzzlesChecked] = useState<boolean>(false);

  // Timed Spelling Race state
  const [raceStarted, setRaceStarted] = useState<boolean>(false);
  const [raceFinished, setRaceFinished] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [currentRaceIdx, setCurrentRaceIdx] = useState<number>(0);
  const [currentTypedWord, setCurrentTypedWord] = useState<string>('');
  const [spellingAnswers, setSpellingAnswers] = useState<Record<number, string>>({});
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Overall Evaluation state
  const [overallSubmitted, setOverallSubmitted] = useState<boolean>(false);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // 60-Second Countdown Timer effect: automatically submits when time ends
  useEffect(() => {
    if (raceStarted && !raceFinished && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            setRaceFinished(true);
            setPuzzlesChecked(true);
            setOverallSubmitted(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [raceStarted, raceFinished, timeLeft]);

  const stopAudio = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setPlayingAudioKey(null);
  };

  const speakText = (text: string, key: string, customRate?: number) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    if (playingAudioKey === key) {
      setPlayingAudioKey(null);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';

    let rate = 0.9;
    if (customRate) {
      rate = customRate;
    } else if (audioSpeed === '0.75×') {
      rate = 0.7;
    } else if (audioSpeed === '1.25×') {
      rate = 1.15;
    }
    utterance.rate = rate;

    utterance.onstart = () => setPlayingAudioKey(key);
    utterance.onend = () => setPlayingAudioKey(null);
    utterance.onerror = () => setPlayingAudioKey(null);

    window.speechSynthesis.speak(utterance);
  };

  const handleVideoSpeedChange = (rate: number) => {
    setVideoPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
  };

  // Word Builder selection
  const handleSelectPuzzleOption = (puzzleId: number, option: string) => {
    if (puzzlesChecked) return;
    setPuzzleAnswers((prev) => ({ ...prev, [puzzleId]: option }));
  };

  // Start Spelling Race
  const startSpellingRace = () => {
    stopAudio();
    setRaceStarted(true);
    setRaceFinished(false);
    setTimeLeft(60);
    setCurrentRaceIdx(0);
    setCurrentTypedWord('');
    setSpellingAnswers({});
  };

  // Submit single race word
  const handleAdvanceRaceWord = () => {
    const activeQuestion = TIMED_SPELLING_QUESTIONS[currentRaceIdx];
    if (!activeQuestion) return;

    setSpellingAnswers((prev) => ({
      ...prev,
      [activeQuestion.id]: currentTypedWord.trim().toUpperCase(),
    }));
    setCurrentTypedWord('');

    if (currentRaceIdx + 1 < TIMED_SPELLING_QUESTIONS.length) {
      setCurrentRaceIdx((prev) => prev + 1);
    } else {
      setRaceFinished(true);
      setPuzzlesChecked(true);
      setOverallSubmitted(true);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  // Calculate scores
  const calculatePuzzleScore = () => {
    let score = 0;
    WORD_BUILDER_PUZZLES.forEach((p) => {
      if (puzzleAnswers[p.id] === p.correctWord) {
        score++;
      }
    });
    return score;
  };

  const calculateSpellingScore = () => {
    let score = 0;
    TIMED_SPELLING_QUESTIONS.forEach((q) => {
      const studentWord = spellingAnswers[q.id]?.toUpperCase();
      if (studentWord === q.correctWord.toUpperCase()) {
        score++;
      }
    });
    return score;
  };

  const totalPossible = WORD_BUILDER_PUZZLES.length + TIMED_SPELLING_QUESTIONS.length;
  const currentTotalScore = calculatePuzzleScore() + calculateSpellingScore();

  const handleSubmitOverall = () => {
    stopAudio();
    setPuzzlesChecked(true);
    setRaceFinished(true);
    setOverallSubmitted(true);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const handleSaveAndExit = () => {
    stopAudio();
    if (onLessonCompleted) {
      onLessonCompleted(currentTotalScore, totalPossible);
    } else {
      onBackToDashboard();
    }
  };

  const handleResetAll = () => {
    setPuzzleAnswers({});
    setPuzzlesChecked(false);
    setRaceStarted(false);
    setRaceFinished(false);
    setTimeLeft(60);
    setCurrentRaceIdx(0);
    setCurrentTypedWord('');
    setSpellingAnswers({});
    setOverallSubmitted(false);
  };

  return (
    <main className="flex-1 overflow-y-auto bg-[#f8fafc] pb-24">
      {/* ── STICKY TOP HEADER BAR ── */}
      <header className="sticky top-0 z-20 border-b border-student-sidebar-border dark-nav-bar bg-student-sidebar text-student-sidebar-ink px-4 py-3 backdrop-blur-md shadow-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                stopAudio();
                onBackToDashboard();
              }}
              className="flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-3 py-1.5 text-xs font-bold text-student-ink hover:bg-slate-50 transition-all shadow-card cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Dashboard</span>
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-student-soft px-2 py-0.5 text-[10px] font-bold tracking-wider text-student-primary uppercase">
                  A1 Foundation · Unit 2
                </span>
                <span className="text-xs text-student-muted">Phonic And First words</span>
              </div>
              <h1 className="text-base font-bold text-student-ink sm:text-lg flex items-center gap-2">
                <span>Interactive Exercises</span>
                <span className="text-xs font-normal text-student-muted">
                  (Word Builder &amp; Timed Spelling Race · शब्द पहेली और स्पेलिंग रेस)
                </span>
              </h1>
            </div>
          </div>

          {/* Audio TTS Speed Controls */}
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1 rounded-xl border border-student-border bg-slate-50 px-2 py-1 text-xs">
              <Volume2 className="h-3.5 w-3.5 text-student-primary" />
              <span className="text-[11px] font-medium text-student-muted">Voice Speed:</span>
              {(['0.75×', '1×', '1.25×'] as const).map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setAudioSpeed(spd)}
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold transition-all cursor-pointer ${
                    audioSpeed === spd
                      ? 'bg-student-primary text-white'
                      : 'text-student-muted hover:text-student-ink'
                  }`}
                >
                  {spd}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                speakText(
                  'Interactive Exercises: Word Builder Puzzle and Timed Spelling Challenge.',
                  'header_title'
                )
              }
              className="flex items-center gap-1 rounded-xl border border-student-border bg-white px-2.5 py-1.5 text-xs font-bold text-student-primary hover:bg-student-soft transition-all shadow-card cursor-pointer"
              title="Pronounce lesson title"
            >
              <Volume2 className="h-4 w-4" />
              <span className="hidden md:inline">Pronounce Title</span>
            </button>
          </div>
        </div>

        {/* Section Navigation Tabs */}
        <div className="mx-auto mt-2.5 flex max-w-6xl items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
          {[
            { id: 'all', label: 'All Content' },
            { id: 'video', label: '📹 Masterclass Video' },
            { id: 'puzzles', label: '🧩 1. Word Builder (20 Puzzles)' },
            { id: 'spelling_race', label: '⏱️ 2. Timed Spelling Race (10 Words)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`shrink-0 rounded-lg px-3 py-1 font-semibold transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-student-primary text-white shadow-card'
                  : 'bg-white text-student-muted border border-student-border hover:bg-slate-50 hover:text-student-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-6 px-4 pt-6">
        {/* ── TOP HERO BANNER ── */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#172554] via-[#1e3a8a] to-[#0f172a] p-6 text-white shadow-md">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur-xs text-amber-300">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                <span>Level A1 Foundation · Gamified Spelling Lab</span>
              </div>
              <h2 className="text-2xl font-black tracking-tight sm:text-3xl flex items-center gap-2">
                <span>Interactive Exercises</span>
                <Gamepad2 className="h-7 w-7 text-amber-400" />
              </h2>
              <p className="text-sm font-medium text-slate-200">
                Word Builder Puzzle &amp; Timed Spelling Challenge · शब्द बनाने की पहेली और समयबद्ध स्पेलिंग रेस
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
                <span className="block text-2xl font-black text-amber-300">20</span>
                <span className="text-[11px] text-slate-300 font-medium">Word Puzzles</span>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
                <span className="block text-2xl font-black text-emerald-300">60s</span>
                <span className="text-[11px] text-slate-300 font-medium">Spelling Race</span>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
                <span className="block text-2xl font-black text-sky-300">30 Pts</span>
                <span className="text-[11px] text-slate-300 font-medium">Total Score</span>
              </div>
            </div>
          </div>
        </section>

        {/* ── SECTION 0: MASTERCLASS VIDEO PLACEHOLDER ── */}
        {(activeTab === 'all' || activeTab === 'video') && (
          <section className="rounded-2xl border border-student-border bg-white p-5 shadow-xs">
            <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-student-border pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-student-soft text-student-primary">
                  <VideoIcon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-student-ink">
                    {INTERACTIVE_EXERCISES_VIDEO.title}
                  </h3>
                  <p className="text-xs text-student-muted">
                    {INTERACTIVE_EXERCISES_VIDEO.hindiTitle} · Duration: {INTERACTIVE_EXERCISES_VIDEO.duration}
                  </p>
                </div>
              </div>

              {/* Video Speed Selector */}
              <div className="flex items-center gap-1 text-xs">
                <span className="text-[11px] font-medium text-student-muted">Speed:</span>
                {[0.75, 1, 1.25, 1.5, 2].map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => handleVideoSpeedChange(spd)}
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold transition-all cursor-pointer ${
                      videoPlaybackRate === spd
                        ? 'bg-student-primary text-white'
                        : 'bg-slate-100 text-student-muted hover:bg-slate-200'
                    }`}
                  >
                    {spd}×
                  </button>
                ))}
              </div>
            </div>

            {/* Video Player Display Container */}
            <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-900 shadow-inner flex flex-col items-center justify-center text-white">
              <video
                ref={videoRef}
                controls
                className="h-full w-full object-contain"
                poster="/images/interactive_exercises_poster.png"
              >
                <source src={INTERACTIVE_EXERCISES_VIDEO.primarySrc} type="video/mp4" />
                <source src={INTERACTIVE_EXERCISES_VIDEO.secondarySrc} type="video/mp4" />
                <source src={INTERACTIVE_EXERCISES_VIDEO.fallbackSrc} type="video/mp4" />
                Your browser does not support the video tag.
              </video>

              {/* Ambient overlay */}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-t from-black/85 via-black/40 to-black/70 p-6 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white shadow-lg mb-3">
                  <Gamepad2 className="h-8 w-8 text-amber-300" />
                </div>
                <h4 className="text-lg font-black tracking-wide sm:text-xl text-white">
                  Interactive Exercises: Word Builder &amp; Timed Spelling Challenge
                </h4>
                <p className="mt-1 max-w-lg text-xs text-slate-200 line-clamp-2">
                  {INTERACTIVE_EXERCISES_VIDEO.description}
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <span className="rounded-full bg-amber-500/80 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-xs">
                    🧩 20 Jumbled Puzzles
                  </span>
                  <span className="rounded-full bg-rose-500/80 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-xs">
                    ⏱️ 60s Fast-Paced Race
                  </span>
                  <span className="rounded-full bg-emerald-500/80 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-xs">
                    🏆 Instant Mastery Scoring
                  </span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ── SECTION 1: WORD BUILDER PUZZLE (शब्द बनाने की पहेली) ── */}
        {(activeTab === 'all' || activeTab === 'puzzles') && (
          <section id="assessment-section" data-assessment-section="true" className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
            <div className="border-b border-student-border pb-4">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary font-black text-sm">
                  1
                </span>
                <div>
                  <h3 className="text-lg font-black text-student-ink">
                    Word Builder Puzzle (शब्द बनाने की पहेली)
                  </h3>
                  <p className="text-xs text-student-muted">
                    Rearrange jumbled letters into meaningful English words.
                  </p>
                </div>
              </div>

              {/* How to Play Box */}
              <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/50 p-4">
                <h4 className="text-xs font-bold text-amber-900 uppercase tracking-wider mb-2">
                  How to Play (कैसे खेलें?):
                </h4>
                <ul className="space-y-1 text-xs text-student-ink">
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-600" />
                    <span>Look at the jumbled letters. (दिए गए उलझे हुए अक्षरों को देखें।)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-600" />
                    <span>Arrange the letters to make a correct English word. (अक्षरों को सही क्रम में लगाकर शब्द बनाएँ।)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-600" />
                    <span>Select the correct answer.</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-600" />
                    <span>Earn points for every correct word. (हर सही शब्द पर अंक प्राप्त करें।)</span>
                  </li>
                </ul>

                {/* Example Walkthrough */}
                <div className="mt-3 flex items-center gap-3 rounded-lg bg-white p-3 border border-amber-200/80 shadow-card">
                  <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                    Example
                  </span>
                  <div className="flex items-center gap-1.5">
                    {['P', 'P', 'A', 'L', 'E'].map((l, i) => (
                      <span
                        key={i}
                        className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-100 text-xs font-black text-student-ink border border-slate-200"
                      >
                        {l}
                      </span>
                    ))}
                  </div>
                  <ArrowRight className="h-4 w-4 text-amber-600" />
                  <span className="text-sm font-black text-student-primary">APPLE</span>
                  <span className="text-xs font-semibold text-student-muted">(सेब)</span>
                </div>
              </div>
            </div>

            {/* 20 Puzzles Grid */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-student-ink uppercase tracking-wider">
                  Puzzle Challenge – Build the Word (20 Puzzles):
                </span>
                <span className="text-xs text-student-muted font-medium">
                  {Object.keys(puzzleAnswers).length} of {WORD_BUILDER_PUZZLES.length} solved
                </span>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                {WORD_BUILDER_PUZZLES.map((puzzle) => {
                  const selected = puzzleAnswers[puzzle.id];
                  const isCorrect = selected === puzzle.correctWord;

                  return (
                    <div
                      key={puzzle.id}
                      className={`flex flex-col justify-between rounded-xl border p-4 transition-all ${
                        puzzlesChecked
                          ? isCorrect
                            ? 'border-emerald-300 bg-emerald-50/30'
                            : 'border-rose-300 bg-rose-50/30'
                          : 'border-student-border bg-white hover:border-student-primary/30'
                      }`}
                    >
                      <div>
                        {/* Header: Puzzle No & Meaning */}
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-student-primary">
                            Puzzle {puzzle.id}
                          </span>
                          <span className="text-xs font-semibold text-student-muted">
                            Meaning: <strong className="text-student-ink">{puzzle.hindiMeaning}</strong>
                          </span>
                        </div>

                        {/* Scrambled Letter Tiles */}
                        <div className="my-3 flex items-center justify-center gap-1.5 flex-wrap">
                          {puzzle.letters.map((letter, idx) => (
                            <span
                              key={idx}
                              className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-b from-white to-slate-100 text-sm font-black text-student-ink border border-slate-300 shadow-card"
                            >
                              {letter}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* 4 Options Grid */}
                      <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-slate-100">
                        {puzzle.options.map((opt) => {
                          const isThisSelected = selected === opt;
                          const isThisCorrect = opt === puzzle.correctWord;

                          let btnStyle =
                            'border-student-border bg-slate-50 text-student-ink hover:bg-student-soft hover:text-student-primary';

                          if (puzzlesChecked) {
                            if (isThisCorrect) {
                              btnStyle =
                                'border-emerald-500 bg-emerald-100 text-emerald-900 font-bold ring-2 ring-emerald-500/30';
                            } else if (isThisSelected && !isThisCorrect) {
                              btnStyle =
                                'border-rose-500 bg-rose-100 text-rose-900 font-bold ring-2 ring-rose-500/30';
                            } else {
                              btnStyle = 'border-slate-200 bg-slate-50 text-slate-400 opacity-50';
                            }
                          } else if (isThisSelected) {
                            btnStyle =
                              'border-student-primary bg-student-soft text-student-primary font-bold ring-2 ring-student-primary/30';
                          }

                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={puzzlesChecked}
                              onClick={() => handleSelectPuzzleOption(puzzle.id, opt)}
                              className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${btnStyle}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {/* Audio Button */}
                      <div className="mt-2.5 flex items-center justify-between text-[11px] text-student-muted">
                        <button
                          type="button"
                          onClick={() => speakText(puzzle.correctWord, `puzzle_word_${puzzle.id}`)}
                          className="flex items-center gap-1 text-student-primary hover:underline cursor-pointer"
                        >
                          <Volume2 className="h-3 w-3" />
                          <span>Pronounce Word</span>
                        </button>
                        {puzzlesChecked && (
                          <span
                            className={`font-bold ${isCorrect ? 'text-emerald-700' : 'text-rose-700'}`}
                          >
                            {isCorrect ? '✓ Correct' : `Answer: ${puzzle.correctWord}`}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* ── SECTION 2: TIMED SPELLING CHALLENGE (समय सीमा में स्पेलिंग लिखना) ── */}
        {(activeTab === 'all' || activeTab === 'spelling_race') && (
          <section className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
            <div className="border-b border-student-border pb-4">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary font-black text-sm">
                  2
                </span>
                <div>
                  <h3 className="text-lg font-black text-student-ink">
                    Timed Spelling Challenge (समय सीमा में स्पेलिंग लिखना)
                  </h3>
                  <p className="text-xs text-student-muted">
                    Fast-paced spelling race: spell 10 English words within 60 seconds!
                  </p>
                </div>
              </div>

              {/* How to Play Guide */}
              <div className="mt-3 rounded-xl border border-sky-200 bg-sky-50/50 p-4">
                <h4 className="text-xs font-bold text-sky-900 uppercase tracking-wider mb-2">
                  How to Play (कैसे खेलें?):
                </h4>
                <ol className="space-y-1 text-xs text-student-ink list-decimal list-inside">
                  <li>Look at the Hindi meaning or picture. (चित्र या हिंदी अर्थ देखें।)</li>
                  <li>Type the correct English spelling. (सही अंग्रेज़ी स्पेलिंग लिखें।)</li>
                  <li>Complete all questions before the timer ends. (समय समाप्त होने से पहले सभी प्रश्न पूरे करें।)</li>
                  <li>Earn points for correct spelling. (हर सही स्पेलिंग पर अंक प्राप्त करें।)</li>
                </ol>

                <div className="mt-3 flex items-center gap-3 rounded-lg bg-white p-3 border border-sky-200/80 shadow-card">
                  <span className="rounded-md bg-sky-100 px-2 py-0.5 text-[11px] font-bold text-sky-800">
                    Example
                  </span>
                  <span className="text-xs text-student-muted">Hindi Meaning: <strong>हाथी</strong></span>
                  <ArrowRight className="h-4 w-4 text-sky-600" />
                  <span className="text-xs font-black text-student-primary">Correct Spelling: ELEPHANT</span>
                </div>
                <p className="mt-2 text-[11px] font-bold text-sky-800">
                  ⚡ Remember: Correct spelling + speed = more points!
                </p>
              </div>
            </div>

            {/* 60-Second Spelling Race Arena */}
            <div className="rounded-2xl border-2 border-student-primary/30 bg-gradient-to-b from-student-soft/20 to-white p-6 text-center shadow-xs">
              {!raceStarted ? (
                /* Ready State */
                <div className="space-y-4 py-6">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-student-soft text-student-primary shadow-sm">
                    <Timer className="h-8 w-8" />
                  </div>
                  <div>
                    <h4 className="text-xl font-black text-student-ink">Ready to Race?</h4>
                    <p className="mt-1 text-xs text-student-muted">
                      You have <strong>60 seconds</strong> to spell 10 words correctly.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={startSpellingRace}
                    className="inline-flex items-center gap-2 rounded-xl bg-student-primary px-7 py-3 text-sm font-bold text-white hover:bg-student-primary-hover transition-all shadow-md cursor-pointer"
                  >
                    <Play className="h-4 w-4 fill-white" />
                    <span>Start Challenge (रेस शुरू करें)</span>
                  </button>
                  <p className="text-[11px] text-student-muted">
                    The challenge timer starts when you press Start. Submit each answer to move to the next word.
                  </p>
                </div>
              ) : !raceFinished ? (
                /* Active Race State */
                <div className="space-y-5 text-left">
                  {/* Top Race Stats Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-3">
                      <span className="rounded-lg bg-student-soft px-2.5 py-1 text-xs font-black text-student-primary">
                        Question {currentRaceIdx + 1} / {TIMED_SPELLING_QUESTIONS.length}
                      </span>
                      <span className="text-xs font-semibold text-student-muted">
                        Score: <strong>{calculateSpellingScore()}</strong>
                      </span>
                    </div>

                    {/* Timer Widget */}
                    <div className="flex items-center gap-2">
                      <Timer
                        className={`h-4 w-4 ${timeLeft <= 15 ? 'text-rose-600 animate-spin' : 'text-amber-600'}`}
                      />
                      <span
                        className={`text-sm font-black ${
                          timeLeft <= 15 ? 'text-rose-600 animate-pulse' : 'text-amber-700'
                        }`}
                      >
                        {timeLeft}s remaining
                      </span>
                    </div>
                  </div>

                  {/* Question Prompt Card */}
                  {TIMED_SPELLING_QUESTIONS[currentRaceIdx] && (
                    <div className="rounded-xl border border-student-border bg-white p-5 shadow-card space-y-4">
                      <div className="flex items-center gap-4">
                        <span className="text-5xl">
                          {TIMED_SPELLING_QUESTIONS[currentRaceIdx].pictureEmoji}
                        </span>
                        <div>
                          <span className="text-xs text-student-muted font-medium">Hindi Meaning:</span>
                          <h4 className="text-2xl font-black text-student-ink">
                            {TIMED_SPELLING_QUESTIONS[currentRaceIdx].hindiMeaning}
                          </h4>
                          <span className="text-xs text-student-primary font-semibold">
                            Hint: {TIMED_SPELLING_QUESTIONS[currentRaceIdx].hint}
                          </span>
                        </div>
                      </div>

                      {/* Cadet Input Form */}
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleAdvanceRaceWord();
                        }}
                        className="space-y-3"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            autoFocus
                            value={currentTypedWord}
                            onChange={(e) => setCurrentTypedWord(e.target.value.toUpperCase())}
                            placeholder="Type English spelling here…"
                            className="flex-1 rounded-xl border-2 border-student-primary bg-slate-50 px-4 py-2.5 text-base font-black uppercase tracking-wider text-student-ink outline-none focus:bg-white"
                          />
                          <button
                            type="submit"
                            disabled={!currentTypedWord.trim()}
                            className="rounded-xl bg-student-primary px-6 py-2.5 text-xs font-bold text-white hover:bg-student-primary-hover transition-all shadow-md cursor-pointer disabled:opacity-50"
                          >
                            Submit &amp; Next →
                          </button>
                        </div>
                      </form>
                    </div>
                  )}
                </div>
              ) : (
                /* Finished Race State */
                <div className="space-y-4 py-4">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 shadow-sm">
                    <Award className="h-7 w-7" />
                  </div>
                  <div>
                    <h4 className="text-xl font-black text-student-ink">
                      Race Finished! You Scored {calculateSpellingScore()} / {TIMED_SPELLING_QUESTIONS.length}
                    </h4>
                    <p className="text-xs text-student-muted">
                      Time remaining: {timeLeft}s · Great job racing against the clock!
                    </p>
                  </div>

                  {/* Results review list */}
                  <div className="grid gap-2 text-left sm:grid-cols-2">
                    {TIMED_SPELLING_QUESTIONS.map((q) => {
                      const typed = spellingAnswers[q.id] || '(unanswered)';
                      const isCorrect = typed === q.correctWord;
                      return (
                        <div
                          key={q.id}
                          className={`rounded-lg border p-2.5 text-xs flex items-center justify-between ${
                            isCorrect ? 'border-emerald-300 bg-emerald-50/50' : 'border-rose-300 bg-rose-50/50'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span>{q.pictureEmoji}</span>
                            <span className="font-semibold text-student-ink">{q.hindiMeaning}</span>
                          </div>
                          <div>
                            <span className={`font-bold ${isCorrect ? 'text-emerald-700' : 'text-rose-700'}`}>
                              {typed}
                            </span>
                            {!isCorrect && (
                              <span className="block text-[10px] text-emerald-800 font-bold">
                                Correct: {q.correctWord}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={startSpellingRace}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-4 py-2 text-xs font-bold text-student-ink hover:bg-slate-50 transition-colors cursor-pointer shadow-card"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Try Race Again</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveAndExit}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-student-primary px-5 py-2 text-xs font-bold text-white hover:bg-student-primary transition-all shadow-sm cursor-pointer"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Save &amp; Quit (मार्क डन)</span>
                    </button>
                    <NextLessonButton onBeforeNavigate={handleSaveAndExit} />
                  </div>
                </div>
              )}
            </div>

            {/* ── FINAL SUBMISSION & SAVE & EXIT SECTION ── */}
            <div className="border-t border-student-border pt-5">
              {overallSubmitted && (
                <div className="mb-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 p-5 text-white shadow-md">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 backdrop-blur-xs text-white">
                        <Award className="h-7 w-7" />
                      </div>
                      <div>
                        <h4 className="text-lg font-black">
                          Mastery Achieved: {currentTotalScore} of {totalPossible} Points!
                        </h4>
                        <p className="text-xs text-emerald-100">
                          {currentTotalScore >= 24
                            ? '🌟 Outstanding! You excelled in both Word Builder and the Timed Spelling Challenge.'
                            : '👏 Good performance! Review the answers and proceed to Save & Exit.'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleSaveAndExit}
                      className="flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs font-bold text-emerald-900 hover:bg-emerald-50 transition-all shadow-md cursor-pointer shrink-0"
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      <span>Save &amp; Quit (पूरा करें और बाहर निकलें)</span>
                    </button>
                    <NextLessonButton onBeforeNavigate={handleSaveAndExit} />
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs text-student-muted">
                  Puzzles: {calculatePuzzleScore()}/20 · Spelling Race: {calculateSpellingScore()}/10
                </div>

                <div className="flex items-center gap-2">
                  {overallSubmitted && (
                    <button
                      type="button"
                      onClick={handleResetAll}
                      className="flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-3.5 py-2 text-xs font-bold text-student-ink hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Reset All</span>
                    </button>
                  )}

                  {!overallSubmitted ? (
                    <button
                      type="button"
                      onClick={handleSubmitOverall}
                      className="flex items-center gap-2 rounded-xl bg-student-primary px-6 py-2.5 text-xs font-bold text-white hover:bg-student-primary-hover transition-all shadow-md cursor-pointer"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Submit</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleSaveAndExit}
                        className="flex items-center gap-2 rounded-xl bg-student-primary px-6 py-2.5 text-xs font-bold text-white hover:bg-student-primary transition-all shadow-md cursor-pointer"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Save &amp; Quit</span>
                      </button>
                      <NextLessonButton onBeforeNavigate={handleSaveAndExit} />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

type InteractiveExercisesA1LessonViewBlocks = InteractiveExercisesA1DataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function InteractiveExercisesA1LessonView(props: InteractiveExercisesA1LessonViewProps) {
  return (
    <LessonContentGate<InteractiveExercisesA1LessonViewBlocks> lessonKey="a1_u02_interactive_exercises">
      {(content) => <InteractiveExercisesA1LessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
