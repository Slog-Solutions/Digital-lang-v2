import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import {
  ArrowLeft,
  RotateCcw,
  Volume2,
  VolumeX,
  Sparkles,
  Award,
  CheckCircle2,
  XCircle,
  Clock3,
  Flame,
  Check,
  ChevronRight,
  BookOpen,
  HelpCircle,
  Play,
  Square,
  RotateCw,
  Trophy,
  BarChart3,
  RefreshCw,
  Filter,
} from 'lucide-react';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/c1_u02_adv_vocab).
// Original import, kept for reference:
// import { VOCABULARY_QUESTION_BANK, VocabQuestion } from './advVocabC1Data';
import {
  recordExerciseAttempt,
  getActiveLessonDurationSeconds,
  formatDurationCompact,
} from './resultTracker';
import { LessonSaveExitFooter } from './LessonSaveExitFooter';
import { LessonContentGate } from './content/LessonContentGate';
import type { VocabQuestion, AdvVocabC1DataContent } from './content/types/advVocabC1Data';

interface AdvVocabC1LessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  studentId?: string;
  studentName?: string;
}

type QuizMode = 'all' | 'synonym' | 'antonym' | 'definition';
type QuizTier = 'all' | 'Easy' | 'Medium' | 'Harder';
type QuizLength = '10' | '20' | '50' | 'all';

interface AnswerRecord {
  question: VocabQuestion;
  selectedOption: string | null;
  isCorrect: boolean;
  timeSpent: number;
}

function AdvVocabC1LessonViewContent({
  onBackToDashboard,
  onSaveAndExit,
  studentId,
  studentName,
  content,
}: AdvVocabC1LessonViewProps & { content: AdvVocabC1LessonViewBlocks }) {
  const { VOCABULARY_QUESTION_BANK } = content;
  // ── Filters State ──
  const [mode, setMode] = useState<QuizMode>('all');
  const [quizLength, setQuizLength] = useState<QuizLength>('10');
  const [tier, setTier] = useState<QuizTier>('all');

  // ── Audio & Speech State ──
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // ── Quiz Active State ──
  const [isQuizRunning, setIsQuizRunning] = useState<boolean>(false);
  const [currentQuestions, setCurrentQuestions] = useState<VocabQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [isTimeOut, setIsTimeOut] = useState<boolean>(false);

  // ── Stats ──
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [history, setHistory] = useState<AnswerRecord[]>([]);
  const [isQuizFinished, setIsQuizFinished] = useState<boolean>(false);

  // ── Timer State (20s per question) ──
  const [timeLeft, setTimeLeft] = useState<number>(20);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const autoAdvanceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  // ── Sound Synthesizer via Web Audio API ──
  const playSfx = useCallback((type: 'correct' | 'wrong' | 'click' | 'win') => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();

      if (type === 'correct') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08); // E5
        osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.16); // G5
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      } else if (type === 'wrong') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(260, ctx.currentTime);
        osc.frequency.setValueAtTime(196, ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.18, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      } else if (type === 'win') {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.1);
          gain.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.1);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.28);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(ctx.currentTime + i * 0.1);
          osc.stop(ctx.currentTime + i * 0.1 + 0.28);
        });
      }
    } catch {
      // Audio context policy safe ignore
    }
  }, [soundEnabled]);

  // ── Pronounce Word via Web Speech API ──
  const speakWord = useCallback((wordToSpeak: string) => {
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(wordToSpeak);
      utterance.lang = 'en-US';
      utterance.rate = 0.88;
      utterance.pitch = 1.0;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    } catch {
      setIsSpeaking(false);
    }
  }, []);

  // ── Initialize / Reset Quiz Questions based on selected filters ──
  const buildQuizSet = useCallback((
    selectedM: QuizMode,
    selectedL: QuizLength,
    selectedT: QuizTier
  ) => {
    let pool = [...VOCABULARY_QUESTION_BANK];

    // Filter by mode
    if (selectedM !== 'all') {
      pool = pool.filter((q) => q.type.toLowerCase() === selectedM.toLowerCase());
    }

    // Filter by tier
    if (selectedT !== 'all') {
      pool = pool.filter((q) => q.difficulty.toLowerCase() === selectedT.toLowerCase());
    }

    // Shuffle pool with Fisher-Yates
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    // Truncate length
    const limit = selectedL === 'all' ? pool.length : parseInt(selectedL, 10);
    const finalSet = pool.slice(0, Math.min(limit, pool.length));

    setCurrentQuestions(finalSet);
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setIsAnswerSubmitted(false);
    setIsCorrect(null);
    setIsTimeOut(false);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setHistory([]);
    setIsQuizFinished(false);
    setIsQuizRunning(false);
    setTimeLeft(20);
  }, []);

  // Run on mount or filter change
  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (autoAdvanceRef.current) clearTimeout(autoAdvanceRef.current);
    buildQuizSet(mode, quizLength, tier);
  }, [mode, quizLength, tier, buildQuizSet]);

  // Current Question helper
  const currentQuestion: VocabQuestion | undefined = currentQuestions[currentIndex];

  // ── Timer Effect (runs only when Start is active) ──
  useEffect(() => {
    if (!isQuizRunning || isQuizFinished || !currentQuestion || isAnswerSubmitted) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isQuizRunning, currentIndex, isQuizFinished, isAnswerSubmitted, currentQuestion]);

  // Trigger timeout cleanly when countdown reaches 0 while running
  useEffect(() => {
    if (isQuizRunning && timeLeft === 0 && !isAnswerSubmitted && !isQuizFinished && currentQuestion) {
      handleTimeout();
    }
  }, [isQuizRunning, timeLeft, isAnswerSubmitted, isQuizFinished, currentQuestion]);

  // Clean up timers and speech on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (autoAdvanceRef.current) clearTimeout(autoAdvanceRef.current);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // ── Handle Timeout (When 20 seconds expire) ──
  const handleTimeout = () => {
    if (isAnswerSubmitted || !currentQuestion) return;
    setIsTimeOut(true);
    setIsAnswerSubmitted(true);
    setIsCorrect(false);
    setStreak(0);
    playSfx('wrong');

    setHistory((prev) => [
      ...prev,
      {
        question: currentQuestion,
        selectedOption: null,
        isCorrect: false,
        timeSpent: 20,
      },
    ]);

    // Auto advance after 2.5 seconds
    autoAdvanceRef.current = setTimeout(() => {
      advanceNextQuestion();
    }, 2500);
  };

  // ── Handle User Option Selection ──
  const handleSelectOption = (option: string) => {
    if (!isQuizRunning || isAnswerSubmitted || !currentQuestion) return;
    if (timerRef.current) clearInterval(timerRef.current);

    setSelectedAnswer(option);
    setIsAnswerSubmitted(true);

    const correct = option.trim().toLowerCase() === currentQuestion.correctAnswer.trim().toLowerCase();
    setIsCorrect(correct);

    const timeSpentOnQuestion = 20 - timeLeft;

    if (correct) {
      playSfx('correct');
      setScore((prev) => prev + 1);
      setStreak((prev) => {
        const next = prev + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
    } else {
      playSfx('wrong');
      setStreak(0);
    }

    setHistory((prev) => [
      ...prev,
      {
        question: currentQuestion,
        selectedOption: option,
        isCorrect: correct,
        timeSpent: timeSpentOnQuestion,
      },
    ]);

    // Auto advance after 2 seconds
    autoAdvanceRef.current = setTimeout(() => {
      advanceNextQuestion();
    }, 2000);
  };

  // ── Advance to Next Question or Finish ──
  const advanceNextQuestion = () => {
    if (autoAdvanceRef.current) clearTimeout(autoAdvanceRef.current);

    if (currentIndex + 1 < currentQuestions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedAnswer(null);
      setIsAnswerSubmitted(false);
      setIsCorrect(null);
      setIsTimeOut(false);
      setTimeLeft(20);
    } else {
      setIsQuizFinished(true);
      setIsQuizRunning(false);
      playSfx('win');
      const correctCount = history.filter((h) => h.isCorrect).length;
      const totalCount = history.length;
      const pct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
      recordExerciseAttempt({
        spaceId: '06_level_c1_advanced',
        spaceName: 'Level C1 Advanced',
        unitName: 'Advanced Vocabulary',
        topicName: `Vocabulary Quiz (${mode === 'all' ? 'Mixed' : mode} · ${tier === 'all' ? 'All Tiers' : tier})`,
        category: 'Vocabulary Mastery',
        score: correctCount,
        total: totalCount,
        percentage: pct,
        timeSpentSeconds: history.reduce((acc, h) => acc + h.timeSpent, 0) || 60,
        difficulty: tier === 'all' ? 'Mixed' : tier,
        cefrLevel: 'C1',
        weakAreas: history.filter((h) => !h.isCorrect).map((h) => h.question.word),
        recommendations: pct >= 80 ? 'Exceptional academic vocabulary mastery.' : 'Review flagged words and dictionary definitions.',
        teacherNotes: `Vocabulary quiz completed: ${correctCount}/${totalCount} (${pct}%) with best streak of ${bestStreak}.`,
        errors: history
          .filter((h) => !h.isCorrect)
          .map((h) => ({
            prompt: `${h.question.instruction} "${h.question.word}"`,
            given: h.selectedOption || 'Timed out',
            correct: h.question.correctAnswer,
            explanation: h.question.relationText,
          })),
      });
    }
  };

  // ── Start / Stop / Restart Controls ──
  const handleStartQuiz = () => {
    if (currentQuestions.length === 0) return;
    if (isQuizFinished) {
      buildQuizSet(mode, quizLength, tier);
      setIsQuizRunning(true);
      return;
    }
    if (isAnswerSubmitted) {
      setIsQuizRunning(true);
      advanceNextQuestion();
      return;
    }
    if (timeLeft <= 0) {
      setTimeLeft(20);
    }
    setIsQuizRunning(true);
  };

  const handleStopQuiz = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (autoAdvanceRef.current) clearTimeout(autoAdvanceRef.current);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsQuizRunning(false);
  };

  // ── Restart Current Quiz ──
  const handleRestartQuiz = (autoStart = false) => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (autoAdvanceRef.current) clearTimeout(autoAdvanceRef.current);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    buildQuizSet(mode, quizLength, tier);
    if (autoStart) {
      setIsQuizRunning(true);
    }
  };

  // Accuracy calculation
  const accuracyPercent = useMemo(() => {
    if (history.length === 0) return 0;
    const correctCount = history.filter((h) => h.isCorrect).length;
    return Math.round((correctCount / history.length) * 100);
  }, [history]);

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-gradient-to-b from-[#e8edf5] via-[#f1f5f9] to-[#f8fafc] pb-28 text-student-ink">
      {/* ── Top Navigation Bar ── */}
      <div className="sticky top-0 z-20 backdrop-blur-md dark-nav-bar bg-student-sidebar text-student-sidebar-ink border-b border-student-sidebar-border px-4 sm:px-6 py-3 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-gray-600 hover:text-blue-700 hover:bg-blue-50/80 px-3 py-1.5 rounded-lg transition-colors border border-gray-200"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Modules</span>
          </button>
          <div className="hidden sm:block h-4 w-px bg-gray-300" />
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
              C1 Advanced
            </span>
            <span className="text-xs sm:text-sm font-bold text-gray-800">
              Advanced Vocabulary
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Active Lesson Duration */}
          <div className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-bold text-gray-800">
            <Clock3 className="w-3.5 h-3.5 text-blue-600" />
            <span>Lesson Time: {formatDurationCompact(liveLessonSeconds)}</span>
          </div>
          <button
            type="button"
            onClick={() => setSoundEnabled((v) => !v)}
            title={soundEnabled ? 'Mute sound effects' : 'Unmute sound effects'}
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-800 hover:bg-gray-100 border border-gray-200"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => handleRestartQuiz(false)}
            title="Reset quiz with current settings"
            className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors border border-gray-200 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* ── Filter & Status Bar (Exact Replica of User's Header) ── */}
      <div className="max-w-4xl mx-auto px-4 pt-4 pb-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Left Controls: Mode, Length, Tier */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Mode Dropdown */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-gray-600 hidden xs:inline">Mode:</span>
              <select
                aria-label="Quiz mode"
                value={mode}
                onChange={(e) => setMode(e.target.value as QuizMode)}
                className="bg-white border border-gray-300 text-gray-800 text-xs sm:text-sm rounded-lg px-2.5 py-1.5 font-medium shadow-card focus:outline-hidden focus:ring-2 focus:ring-blue-500 cursor-pointer"
              >
                <option value="all">Mixed (All Types)</option>
                <option value="synonym">Synonyms Only</option>
                <option value="antonym">Antonyms Only</option>
                <option value="definition">Definitions Only</option>
              </select>
            </div>

            {/* Length Dropdown */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-gray-600 hidden xs:inline">Length:</span>
              <select
                aria-label="Quiz length"
                value={quizLength}
                onChange={(e) => setQuizLength(e.target.value as QuizLength)}
                className="bg-white border border-gray-300 text-gray-800 text-xs sm:text-sm rounded-lg px-2.5 py-1.5 font-medium shadow-card focus:outline-hidden focus:ring-2 focus:ring-blue-500 cursor-pointer"
              >
                <option value="10">10 Questions</option>
                <option value="20">20 Questions</option>
                <option value="50">50 Questions</option>
                <option value="all">All (290 Questions)</option>
              </select>
            </div>

            {/* Tier Dropdown */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-gray-600 hidden xs:inline">Tier:</span>
              <select
                aria-label="Quiz tier"
                value={tier}
                onChange={(e) => setTier(e.target.value as QuizTier)}
                className="bg-white border border-gray-300 text-gray-800 text-xs sm:text-sm rounded-lg px-2.5 py-1.5 font-medium shadow-card focus:outline-hidden focus:ring-2 focus:ring-blue-500 cursor-pointer"
              >
                <option value="all">All Tiers</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Harder">Harder</option>
              </select>
            </div>
          </div>

          {/* Right Controls: Streak & Score Badges */}
          <div className="flex items-center gap-2">
            {/* Streak Badge */}
            <div className="bg-white border border-gray-300 rounded-lg px-3 py-1 text-xs sm:text-sm font-semibold text-gray-800 shadow-card flex items-center gap-1">
              <span>Streak:</span>
              <span className="font-bold text-gray-900">{streak}</span>
              <span className="text-amber-500 text-sm">🔥</span>
            </div>

            {/* Score Badge */}
            <div className="bg-white border border-gray-300 rounded-lg px-3 py-1 text-xs sm:text-sm font-semibold text-gray-800 shadow-card flex items-center gap-1">
              <span>Score:</span>
              <span className="font-bold text-gray-900">
                {score} / {currentQuestions.length}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main Content Area ── */}
      <div className="max-w-4xl mx-auto px-4 mt-3">
        {isQuizFinished ? (
          /* ── Completion & Results Summary Card ── */
          <div className="bg-white rounded-3xl shadow-xl border border-gray-200/90 p-6 sm:p-10 text-center animate-in fade-in duration-300">
            <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-500 shadow-inner">
              <Trophy className="w-9 h-9 sm:w-11 sm:h-11" />
            </div>

            <h2 className="text-2xl sm:text-3xl font-sans font-black text-gray-900 mb-1">
              Vocabulary Quiz Completed!
            </h2>
            <p className="text-sm text-gray-500 mb-6">
              Great work exploring C1 vocabulary from the Merriam-Webster database.
            </p>

            {/* Summary Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto mb-8">
              <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 text-center">
                <div className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">
                  Total Score
                </div>
                <div className="text-2xl sm:text-3xl font-black text-blue-900">
                  {score} / {currentQuestions.length}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-center">
                <div className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-1">
                  Accuracy
                </div>
                <div className="text-2xl sm:text-3xl font-black text-emerald-900">
                  {accuracyPercent}%
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-center">
                <div className="text-xs font-bold text-amber-600 uppercase tracking-wider mb-1">
                  Best Streak
                </div>
                <div className="text-2xl sm:text-3xl font-black text-amber-900 flex items-center justify-center gap-1">
                  {bestStreak} <span className="text-lg">🔥</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-student-soft/70 border border-student-primary/25 text-center">
                <div className="text-xs font-bold text-student-primary uppercase tracking-wider mb-1">
                  Questions
                </div>
                <div className="text-2xl sm:text-3xl font-black text-student-primary">
                  {history.length}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
              <button
                type="button"
                onClick={() => handleRestartQuiz(true)}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md transition-transform hover:scale-102 cursor-pointer"
              >
                <RotateCw className="w-4 h-4" />
                <span>Play Again (New Questions)</span>
              </button>
              <button
                type="button"
                onClick={onBackToDashboard}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-sm border border-gray-300 transition-colors"
              >
                <span>Return to Course Modules</span>
              </button>
            </div>

            {/* Review Detailed Answers Accordion */}
            <div className="text-left border-t border-gray-200 pt-6">
              <h3 className="text-base font-bold text-gray-900 mb-3 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-blue-600" />
                <span>Detailed Question Review</span>
              </h3>
              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {history.map((rec, idx) => (
                  <div
                    key={idx}
                    className={`p-3.5 rounded-xl border text-sm ${
                      rec.isCorrect
                        ? 'bg-emerald-50/50 border-emerald-200'
                        : 'bg-rose-50/50 border-rose-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2">
                        {rec.isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        )}
                        <span className="font-bold text-gray-900">
                          #{idx + 1}. {rec.question.word}
                        </span>
                        <span className="text-xs uppercase font-bold text-gray-400">
                          ({rec.question.type})
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-gray-500">
                        +{rec.isCorrect ? 1 : 0} mark
                      </span>
                    </div>

                    <div className="text-xs text-gray-600 pl-6">
                      <div>
                        {rec.question.instruction} <strong>{rec.question.word}</strong>
                      </div>
                      <div className="mt-1">
                        <span className="text-gray-500">Your answer: </span>
                        <span
                          className={`font-semibold ${
                            rec.isCorrect ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {rec.selectedOption || '(Time Out)'}
                        </span>
                        {!rec.isCorrect && (
                          <span className="ml-3 text-emerald-700">
                            <strong>Correct:</strong> {rec.question.correctAnswer}
                          </span>
                        )}
                      </div>
                      {rec.question.relationText && (
                        <div className="mt-1 text-gray-500 italic">
                          {rec.question.relationText}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : currentQuestion ? (
          /* ── Main Quiz Card (Matches User's Reference Screenshot) ── */
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-lg border border-gray-200/80 p-6 sm:p-10 transition-all">
            {/* Header: Title, Merriam-Webster Badge, and Start / Stop Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-dotted border-gray-300">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-3xl sm:text-4xl font-sans font-black text-student-ink tracking-tight flex items-center">
                  <span className="text-[#e11d48] mr-1.5 font-sans font-black">?!</span>
                  Vocabulary Quiz
                </h1>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-[#f0f9ff] text-[#0284c7] border border-[#bae6fd]">
                  Merriam-Webster Database
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleStartQuiz}
                  disabled={isQuizRunning && !isQuizFinished}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 disabled:bg-emerald-100 disabled:text-emerald-700 disabled:opacity-65 transition-all shadow-xs cursor-pointer disabled:cursor-not-allowed"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Start</span>
                </button>
                <button
                  type="button"
                  onClick={handleStopQuiz}
                  disabled={!isQuizRunning}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-rose-700 disabled:bg-gray-100 disabled:text-gray-400 border border-transparent disabled:border-gray-200 transition-all shadow-xs cursor-pointer disabled:cursor-not-allowed"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>Stop</span>
                </button>
              </div>
            </div>

            {/* Time Left row */}
            <div className="mt-4 mb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div
                  className={`text-sm sm:text-base font-bold transition-colors ${
                    !isQuizRunning
                      ? 'text-gray-500'
                      : timeLeft <= 4
                        ? 'text-rose-600 animate-pulse font-extrabold'
                        : 'text-[#e11d48]'
                  }`}
                >
                  Time left: {timeLeft} seconds
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold border ${
                    isQuizRunning
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
                >
                  {isQuizRunning ? 'Running' : 'Stopped'}
                </span>
              </div>
              {/* Optional progress indicator */}
              <div className="text-xs font-semibold text-gray-400">
                1 mark
              </div>
            </div>

            {!isQuizRunning && !isAnswerSubmitted && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-xs sm:text-sm text-amber-900">
                <span className="font-semibold">
                  {history.length === 0 && timeLeft === 20
                    ? 'Quiz is ready. Click Start to begin the 20-second timer and unlock answers.'
                    : `Quiz is stopped at ${timeLeft}s. Click Start to resume.`}
                </span>
                <button
                  type="button"
                  onClick={handleStartQuiz}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 transition-colors cursor-pointer shadow-card"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Start Quiz</span>
                </button>
              </div>
            )}

            {/* Type badge & Difficulty pill */}
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded text-[11px] font-black tracking-wider uppercase bg-[#e0f2fe] text-[#0284c7]">
                {currentQuestion.type.toUpperCase()}
              </span>
              <span className="text-xs sm:text-sm font-medium text-gray-500">
                {currentQuestion.difficulty} · 1 mark
              </span>
            </div>

            {/* Question Progress Numbering: e.g. "1 of 10." */}
            <div className="text-lg sm:text-xl font-bold text-gray-900 mb-1">
              {currentIndex + 1} of {currentQuestions.length}.
            </div>

            {/* Instruction and Target Word */}
            <div className="text-base sm:text-lg text-gray-900 mb-2 font-normal">
              {currentQuestion.instruction}{' '}
              <span className="font-extrabold text-gray-950">
                {currentQuestion.word}
              </span>
              :
            </div>

            {/* Speaker Icon Button for Pronunciation */}
            <div className="mb-6">
              <button
                type="button"
                onClick={() => speakWord(currentQuestion.word)}
                title={`Listen to pronunciation of "${currentQuestion.word}"`}
                className={`p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors inline-flex items-center gap-1.5 text-xs ${
                  isSpeaking ? 'text-blue-600 ring-2 ring-blue-300' : ''
                }`}
              >
                <Volume2 className="w-5 h-5" />
                {isSpeaking && <span className="text-xs font-medium text-blue-600">Playing...</span>}
              </button>
            </div>

            {/* 4 Answer Options (Centered / Stacked Pills matching screenshot) */}
            <div className="flex flex-col items-start gap-2.5 w-full max-w-md sm:max-w-lg mb-6">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = selectedAnswer === opt;
                const isThisCorrect =
                  opt.trim().toLowerCase() === currentQuestion.correctAnswer.trim().toLowerCase();

                let buttonClass =
                  'w-full py-3 px-6 rounded-2xl border text-center font-bold text-base transition-all duration-150 ';

                if (!isAnswerSubmitted) {
                  // Idle vs active state
                  buttonClass += isQuizRunning
                    ? 'bg-white border-gray-300 text-[#1d4ed8] hover:bg-blue-50/40 hover:border-blue-400 shadow-card active:scale-98 cursor-pointer'
                    : 'bg-slate-50 border-gray-200 text-slate-400 cursor-not-allowed opacity-75';
                } else {
                  // After submission
                  if (isThisCorrect) {
                    buttonClass +=
                      'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-xs ring-2 ring-emerald-400';
                  } else if (isSelected && !isThisCorrect) {
                    buttonClass +=
                      'bg-rose-50 border-rose-500 text-rose-700 shadow-xs ring-2 ring-rose-400';
                  } else {
                    buttonClass +=
                      'bg-gray-50 border-gray-200 text-gray-400 opacity-60';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={!isQuizRunning || isAnswerSubmitted}
                    onClick={() => handleSelectOption(opt)}
                    className={buttonClass}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <span>{opt}</span>
                      {isAnswerSubmitted && isThisCorrect && (
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      )}
                      {isAnswerSubmitted && isSelected && !isThisCorrect && (
                        <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Feedback & Relation / Definition Text after submit */}
            {isAnswerSubmitted && (
              <div
                className={`p-4 rounded-xl border max-w-md sm:max-w-lg text-sm mb-4 animate-in fade-in duration-200 ${
                  isCorrect
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                <div className="font-bold flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>Correct! +1 mark</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        <span>
                          {isTimeOut ? "Time's up!" : 'Incorrect!'} Correct answer:
                        </span>
                      </>
                    )}
                  </div>
                  {!isCorrect && (
                    <span className="font-extrabold text-emerald-700 underline">
                      {currentQuestion.correctAnswer}
                    </span>
                  )}
                </div>

                {currentQuestion.relationText && (
                  <div className="text-xs sm:text-sm text-gray-700 mt-2 font-medium italic border-t border-gray-200/60 pt-2">
                    {currentQuestion.relationText}
                  </div>
                )}

                {/* Manual Next Question Button */}
                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={advanceNextQuestion}
                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold shadow-xs transition-colors"
                  >
                    <span>
                      {currentIndex + 1 < currentQuestions.length
                        ? 'Next Question'
                        : 'View Results'}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Empty / No questions matching filters */
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 text-center">
            <HelpCircle className="w-10 h-10 text-gray-400 mx-auto mb-2" />
            <h3 className="text-lg font-bold text-gray-800">No questions found</h3>
            <p className="text-sm text-gray-500 mb-4">
              Try selecting "Mixed (All Types)" and "All Tiers" to load the question bank.
            </p>
            <button
              type="button"
              onClick={() => {
                setMode('all');
                setTier('all');
                setQuizLength('10');
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700"
            >
              Reset Filters
            </button>
          </div>
        )}

        <LessonSaveExitFooter
          lessonTitle="Advanced Vocabulary"
          onSaveAndExit={() => {
            handleStopQuiz();
            (onSaveAndExit || onBackToDashboard)();
          }}
        />
      </div>
    </div>
  );
}

type AdvVocabC1LessonViewBlocks = AdvVocabC1DataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function AdvVocabC1LessonView(props: AdvVocabC1LessonViewProps) {
  return (
    <LessonContentGate<AdvVocabC1LessonViewBlocks> lessonKey="c1_u02_adv_vocab">
      {(content) => <AdvVocabC1LessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
