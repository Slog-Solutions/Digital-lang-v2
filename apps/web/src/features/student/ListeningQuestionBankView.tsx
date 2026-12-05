import { useState, useRef, useEffect, useMemo } from 'react';
import { NextLessonButton } from './LessonSaveExitFooter';
import {
  ArrowLeft,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  Headphones,
  CheckCircle2,
  XCircle,
  Clock,
  Check,
  Award,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Sparkles,
  HelpCircle,
  FileText,
  Send,
  Eye,
  EyeOff,
  ListChecks,
  Grid3X3,
  Flame,
  AlertCircle,
} from 'lucide-react';
import { LessonContentGate } from './content/LessonContentGate';
import type { ListeningAudioTrack, ListeningQuestion, ListeningQuestionBankDataContent } from './content/types/listeningQuestionBankData';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/10_lis_bank).
// Original import, kept for reference:
// import {
//   LISTENING_QUESTION_BANK_TRACKS,
//   ALL_LISTENING_QUESTIONS,
//   TEACHER_ANSWER_KEY,
//   type ListeningAudioTrack,
//   type ListeningQuestion,
// } from './listeningQuestionBankData';

interface ListeningQuestionBankViewProps {
  onBackToDashboard: () => void;
  onLessonCompleted?: (score: number, total: number) => void;
  studentId?: string;
  studentName?: string;
}

function ListeningQuestionBankViewContent({
  onBackToDashboard,
  onLessonCompleted,
  studentId,
  studentName,
  content,
}: ListeningQuestionBankViewProps & { content: ListeningQuestionBankViewBlocks }) {
  const { LISTENING_QUESTION_BANK_TRACKS, ALL_LISTENING_QUESTIONS, TEACHER_ANSWER_KEY } = content;
  // Active selected audio task (0 to 9, index for Audio Task 1 to Audio Task 10)
  const [selectedTrackIdx, setSelectedTrackIdx] = useState<number>(0);
  const activeTrack: ListeningAudioTrack =
    LISTENING_QUESTION_BANK_TRACKS[selectedTrackIdx] || LISTENING_QUESTION_BANK_TRACKS[0];

  // Overview toggle: false = show active audio task with its questions; true = show all 10 tasks grid
  const [showTasksOverview, setShowTasksOverview] = useState<boolean>(false);

  // Student answers mapping: { questionId: 'A' | 'B' | 'C' | 'D' }
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, 'A' | 'B' | 'C' | 'D'>>({});

  // Show/Hide transcript for current active audio
  const [showTranscript, setShowTranscript] = useState<boolean>(false);

  // Audio Playback State (Web Speech Synthesis)
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [audioProgress, setAudioProgress] = useState<number>(0);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const progressTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Quiz submission & review state
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isTask10Finished, setIsTask10Finished] = useState<boolean>(false);
  // Optional task-level check: allows checking answers for current task before final submit
  const [checkedTaskMap, setCheckedTaskMap] = useState<Record<number, boolean>>({});

  const totalQuestions = ALL_LISTENING_QUESTIONS.length; // 30

  // Count answered questions overall
  const answeredCount = useMemo(() => {
    return Object.keys(selectedAnswers).length;
  }, [selectedAnswers]);

  // Questions for current audio task (3 questions)
  const currentTaskQuestions = activeTrack.questions;

  // Answered count for current task
  const currentTaskAnsweredCount = useMemo(() => {
    return currentTaskQuestions.filter((q) => selectedAnswers[q.id] !== undefined).length;
  }, [currentTaskQuestions, selectedAnswers]);

  // Stop audio on unmount or track change
  const stopAudio = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setAudioProgress(0);
    if (progressTimerRef.current) {
      clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  // When changing active track, stop audio and reset transcript drawer
  const handleSelectTrack = (idx: number) => {
    stopAudio();
    setSelectedTrackIdx(idx);
    setShowTasksOverview(false);
    setShowTranscript(false);
  };

  // Play audio for current active track using Web Speech API
  const togglePlayAudio = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      alert('Speech synthesis is not supported on this device/browser.');
      return;
    }

    if (isPlaying) {
      stopAudio();
      return;
    }

    stopAudio();

    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }

    const utterance = new SpeechSynthesisUtterance(activeTrack.audioScript);
    utterance.lang = 'en-US';
    utterance.rate = playbackSpeed;
    utterance.pitch = 1.0;

    utteranceRef.current = utterance;
    setIsPlaying(true);
    setAudioProgress(0);

    const durationSec = activeTrack.estimatedDurationSec / playbackSpeed;
    const intervalMs = 250;
    const increment = 100 / ((durationSec * 1000) / intervalMs);

    progressTimerRef.current = setInterval(() => {
      setAudioProgress((prev) => {
        if (prev >= 100) {
          if (progressTimerRef.current) clearInterval(progressTimerRef.current);
          return 100;
        }
        return Math.min(100, prev + increment);
      });
    }, intervalMs);

    utterance.onend = () => {
      setIsPlaying(false);
      setAudioProgress(100);
      if (progressTimerRef.current) {
        clearInterval(progressTimerRef.current);
        progressTimerRef.current = null;
      }
    };

    utterance.onerror = () => {
      setIsPlaying(false);
      if (progressTimerRef.current) {
        clearInterval(progressTimerRef.current);
        progressTimerRef.current = null;
      }
    };

    window.speechSynthesis.speak(utterance);
  };

  // Select an option for a question
  const handleSelectOption = (questionId: number, optionKey: 'A' | 'B' | 'C' | 'D') => {
    if (isSubmitted) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionKey,
    }));
  };

  // Calculate score evaluation
  const scoreEvaluation = useMemo(() => {
    let score = 0;
    ALL_LISTENING_QUESTIONS.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctAnswer) {
        score++;
      }
    });
    const percentage = Math.round((score / totalQuestions) * 100);
    const grade =
      percentage >= 80 ? 'A (Mastery)' : percentage >= 60 ? 'B (Proficient)' : 'C (Developing)';
    return {
      score,
      total: totalQuestions,
      percentage,
      grade,
    };
  }, [selectedAnswers, totalQuestions]);

  // Submit test
  const handleSubmitTest = () => {
    stopAudio();
    setIsSubmitted(true);
    setShowTasksOverview(false);
  };

  // Retake test
  const handleRetakeTest = () => {
    stopAudio();
    setSelectedAnswers({});
    setIsSubmitted(false);
    setIsTask10Finished(false);
    setCheckedTaskMap({});
    setSelectedTrackIdx(0);
    setShowTasksOverview(false);
  };

  // Save and quit
  const handleSaveAndQuit = () => {
    stopAudio();
    if (onLessonCompleted) {
      onLessonCompleted(scoreEvaluation.score, totalQuestions);
    } else {
      onBackToDashboard();
    }
  };

  // Toggle checking answers for this specific task
  const handleToggleCheckTask = () => {
    setCheckedTaskMap((prev) => ({
      ...prev,
      [activeTrack.id]: !prev[activeTrack.id],
    }));
  };

  const isCurrentTaskChecked = isSubmitted || Boolean(checkedTaskMap[activeTrack.id]);

  return (
    <div className="flex-1 flex flex-col h-full bg-student-canvas text-student-ink overflow-hidden">
      {/* ── TOP HEADER ── */}
      <header className="dark-nav-bar bg-student-sidebar text-student-sidebar-ink border-b border-student-sidebar-border px-4 sm:px-6 py-3.5 flex items-center justify-between shrink-0 shadow-card z-10">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              stopAudio();
              onBackToDashboard();
            }}
            className="flex items-center gap-1.5 rounded-xl border border-student-border bg-student-canvas px-3 py-1.5 text-xs font-bold text-[#4c5166] hover:bg-student-soft hover:text-student-primary transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Dashboard</span>
          </button>

          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary">
              <Headphones className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-extrabold text-student-ink tracking-tight">
                  Listening Question Bank
                </h1>
                <span className="hidden md:inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 border border-blue-200">
                  10 Audio Tasks · 30 Questions
                </span>
              </div>
              <p className="text-[11px] text-student-muted hidden sm:block">
                Listen to each audio task and answer its 3 comprehension questions
              </p>
            </div>
          </div>
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Toggle Tasks Overview */}
          <button
            type="button"
            onClick={() => {
              stopAudio();
              setShowTasksOverview(!showTasksOverview);
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
              showTasksOverview
                ? 'bg-student-primary text-white border-student-primary'
                : 'bg-white text-student-muted border-student-border hover:bg-student-canvas'
            }`}
          >
            <Grid3X3 className="h-3.5 w-3.5" />
            <span>{showTasksOverview ? 'Back to Task' : 'All 10 Tasks'}</span>
          </button>

          {/* Answered Counter Pill */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-student-border bg-white text-xs font-bold text-[#3d4255]">
            <CheckCircle2 className="h-4 w-4 text-student-primary" />
            <span>
              {answeredCount} / {totalQuestions}
            </span>
          </div>

          {/* Submit / Finish Button */}
          {!isSubmitted ? (
            <button
              type="button"
              onClick={handleSubmitTest}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-student-primary text-white text-xs font-bold hover:bg-student-primary-hover active:scale-95 transition-all shadow-xs"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Submit Exam</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSaveAndQuit}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 active:scale-95 transition-all shadow-xs"
              >
                <Check className="h-4 w-4" />
                <span>Save & Exit</span>
              </button>
              <NextLessonButton onBeforeNavigate={handleSaveAndQuit} />
            </div>
          )}
        </div>
      </header>

      {/* ── AUDIO TASK SELECTOR DROPDOWN (ALL TASKS DROPDOWN) ── */}
      <div className="bg-white border-b border-student-border px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 shrink-0 shadow-card">
        <div className="flex items-center gap-3 flex-1 min-w-[280px]">
          <label htmlFor="listening-task-select" className="text-xs font-bold text-student-muted whitespace-nowrap flex items-center gap-1.5">
            <Headphones className="h-3.5 w-3.5 text-student-primary" />
            <span>Select Audio Task:</span>
          </label>
          <div className="relative flex-1 max-w-xl">
            <select
              id="listening-task-select"
              value={selectedTrackIdx}
              onChange={(e) => {
                setShowTasksOverview(false);
                handleSelectTrack(Number(e.target.value));
              }}
              className="w-full appearance-none rounded-xl border border-student-border bg-student-canvas hover:bg-white pl-3.5 pr-9 py-2 text-xs font-bold text-student-ink focus:border-student-primary focus:outline-none focus:ring-2 focus:ring-student-primary/20 transition-all cursor-pointer shadow-card"
            >
              {LISTENING_QUESTION_BANK_TRACKS.map((track, idx) => {
                const trackAnswered = track.questions.filter((q) => selectedAnswers[q.id] !== undefined).length;
                const isTrackComplete = trackAnswered === track.questions.length;
                return (
                  <option key={track.id} value={idx}>
                    Task {track.trackNumber}: {track.title} ({track.hindiTitle}) • {trackAnswered}/3 {isTrackComplete ? '✓ Completed' : 'Answered'}
                  </option>
                );
              })}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-student-muted" />
          </div>
          <span className="text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider shrink-0 hidden sm:inline-flex bg-student-soft text-student-primary border border-student-soft">
            {activeTrack.category}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-semibold text-student-muted pr-1 hidden md:inline">
            Task {activeTrack.trackNumber} of {LISTENING_QUESTION_BANK_TRACKS.length}
          </span>
          <div className="flex items-center gap-1 border-l border-student-border pl-2">
            <button
              type="button"
              disabled={selectedTrackIdx === 0}
              onClick={() => {
                setShowTasksOverview(false);
                handleSelectTrack(selectedTrackIdx - 1);
              }}
              className="p-1.5 rounded-lg border border-student-border text-student-muted hover:text-student-ink hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              title="Previous Audio Task"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={selectedTrackIdx === LISTENING_QUESTION_BANK_TRACKS.length - 1}
              onClick={() => {
                setShowTasksOverview(false);
                handleSelectTrack(selectedTrackIdx + 1);
              }}
              className="p-1.5 rounded-lg border border-student-border text-student-muted hover:text-student-ink hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              title="Next Audio Task"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ── MAIN CONTENT BODY ── */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col gap-6">
        {/* Exam Score Summary Banner if submitted */}
        {isSubmitted && (
          <div className="bg-gradient-to-r from-student-soft via-white to-emerald-50 border border-student-soft rounded-2xl p-5 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-2xl bg-student-primary text-white flex items-center justify-center font-black text-2xl shadow-md">
                {scoreEvaluation.score}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-lg font-black text-student-ink">
                    Exam Result: {scoreEvaluation.score} / {scoreEvaluation.total} ({scoreEvaluation.percentage}%)
                  </h2>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-black border ${
                      scoreEvaluation.percentage >= 80
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : scoreEvaluation.percentage >= 60
                        ? 'bg-blue-100 text-blue-800 border-blue-300'
                        : 'bg-amber-100 text-amber-800 border-amber-300'
                    }`}
                  >
                    Grade: {scoreEvaluation.grade}
                  </span>
                </div>
                <p className="text-xs text-student-muted mt-0.5">
                  Review the questions below for each audio task. Explanations and correct answers are revealed.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleRetakeTest}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-student-border bg-white text-xs font-bold text-[#44495e] hover:bg-[#f4f5f8] transition-all shadow-card"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Retake Exam</span>
              </button>
              <button
                type="button"
                onClick={handleSaveAndQuit}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition-all shadow-xs"
              >
                <Check className="h-4 w-4" />
                <span>Save & Exit (मार्क डन)</span>
              </button>
              <NextLessonButton onBeforeNavigate={handleSaveAndQuit} />
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════
            MODE A: ALL 10 TASKS OVERVIEW GRID (when user clicks "All 10 Tasks")
        ══════════════════════════════════════════════════════════════ */}
        {showTasksOverview ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-student-ink">All 10 Listening Audio Tasks</h2>
                <p className="text-xs text-student-muted">
                  Select an audio task below to listen to its audio passage and answer its 3 comprehension questions.
                </p>
              </div>
              <span className="text-xs font-bold text-student-primary bg-student-soft px-3 py-1 rounded-lg">
                Total Answered: {answeredCount} / 30
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {LISTENING_QUESTION_BANK_TRACKS.map((track, idx) => {
                const trackAnswered = track.questions.filter((q) => selectedAnswers[q.id] !== undefined).length;
                const isTrackComplete = trackAnswered === track.questions.length;
                const isCurrent = idx === selectedTrackIdx;

                return (
                  <div
                    key={track.id}
                    onClick={() => handleSelectTrack(idx)}
                    className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-4 hover:shadow-md ${
                      isCurrent
                        ? 'border-student-primary bg-gradient-to-br from-white to-[#f4f3ff] ring-2 ring-student-primary/30'
                        : isTrackComplete
                        ? 'border-emerald-200 bg-white hover:border-emerald-300'
                        : 'border-student-border bg-white hover:border-student-primary'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-student-soft text-student-primary">
                          Task 0{track.trackNumber}
                        </span>
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                            isTrackComplete
                              ? 'bg-emerald-100 text-emerald-800'
                              : trackAnswered > 0
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {trackAnswered} / 3 Answered
                        </span>
                      </div>

                      <h3 className="text-base font-black text-student-ink leading-snug">{track.title}</h3>
                      <p className="text-xs text-student-muted font-medium">{track.hindiTitle}</p>
                      <p className="text-[11px] text-student-muted line-clamp-2">
                        Questions {track.questions[0].questionNumber} to{' '}
                        {track.questions[track.questions.length - 1].questionNumber} · {track.category}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-student-border flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-student-muted flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        ~{track.estimatedDurationSec}s audio
                      </span>
                      <button
                        type="button"
                        className="flex items-center gap-1 text-xs font-bold text-student-primary hover:underline"
                      >
                        <span>Open Task {track.trackNumber}</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* ══════════════════════════════════════════════════════════════
              MODE B: 1 AUDIO VISIBLE AT A TIME WITH ITS QUESTIONS
          ══════════════════════════════════════════════════════════════ */
          <div className="flex flex-col gap-6">
            {/* ── INSTRUCTIONS IN BLACK LETTERS AT THE TOP ── */}
            <div className="rounded-2xl border-2 border-black/30 bg-white p-4 sm:p-5 shadow-xs flex flex-col gap-3">
              <div className="flex items-center justify-between border-b border-black/15 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-black text-white text-xs font-black">
                    ℹ
                  </span>
                  <h3 className="text-sm sm:text-base font-black uppercase tracking-wider text-black">
                    Instructions (निर्देश)
                  </h3>
                </div>
                <span className="text-[11px] font-bold text-black bg-slate-100 px-2.5 py-0.5 rounded-md border border-black/20">
                  Read before starting (शुरू करने से पहले ध्यानपूर्वक पढ़ें)
                </span>
              </div>

              {/* All instructions written in one div sequentially one by one */}
              <div className="flex flex-col gap-2.5 text-xs text-black font-semibold leading-relaxed">
                <div className="flex items-start gap-2.5 bg-slate-50/90 p-3 rounded-xl border border-black/15">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-black text-white text-[11px] font-black">
                    1
                  </span>
                  <div className="text-black">
                    <span className="font-black text-black">Listen to the Audio (ऑडियो ध्यान से सुनें):</span>
                    <p className="text-black font-medium mt-0.5">
                      Click the <strong>"Play Audio Passage"</strong> button to listen. You can replay the audio multiple times to understand all the facts.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 bg-slate-50/90 p-3 rounded-xl border border-black/15">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-black text-white text-[11px] font-black">
                    2
                  </span>
                  <div className="text-black">
                    <span className="font-black text-black">Adjust Playback Speed (गति नियंत्रित करें):</span>
                    <p className="text-black font-medium mt-0.5">
                      Choose <strong>0.75x Slow</strong>, <strong>1.0x Normal</strong>, or <strong>1.25x Fast</strong> according to your listening comfort.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 bg-slate-50/90 p-3 rounded-xl border border-black/15">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-black text-white text-[11px] font-black">
                    3
                  </span>
                  <div className="text-black">
                    <span className="font-black text-black">Answer All 3 Questions (3 प्रश्नों के उत्तर दें):</span>
                    <p className="text-black font-medium mt-0.5">
                      Read each question below carefully and select the best answer (A, B, C, or D) based on what you heard.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 bg-slate-50/90 p-3 rounded-xl border border-black/15">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-black text-white text-[11px] font-black">
                    4
                  </span>
                  <div className="text-black">
                    <span className="font-black text-black">Proceed & Submit (आगे बढ़ें व सबमिट करें):</span>
                    <p className="text-black font-medium mt-0.5">
                      Click <strong>"Next: Audio Task"</strong> to proceed to the next passage. At Task 10, click <strong>"Finish Task"</strong> and the <strong>"Save &amp; Exit"</strong> button will appear to mark the lesson completed in your dashboard.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* ── HIGH VISIBILITY AUDIO PLAYER STATION (PROMINENT CONTROLS) ── */}
            <div className="rounded-2xl border-2 border-student-primary/30 bg-white p-5 sm:p-6 shadow-md flex flex-col gap-5 relative overflow-hidden">
              {/* Audio Header Details */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-student-border pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-student-primary text-white">
                      AUDIO TASK 0{activeTrack.trackNumber} OF 10
                    </span>
                    <span className="text-xs text-student-primary font-bold bg-student-soft px-2.5 py-0.5 rounded-lg">
                      {activeTrack.category}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-student-ink mt-1.5 tracking-tight">
                    {activeTrack.title}
                  </h2>
                  <p className="text-xs text-student-muted font-medium mt-0.5">
                    {activeTrack.hindiTitle} · Est. Duration: ~{activeTrack.estimatedDurationSec}s · Questions{' '}
                    {activeTrack.questions[0].questionNumber} to{' '}
                    {activeTrack.questions[activeTrack.questions.length - 1].questionNumber}
                  </p>
                </div>

                {/* Speed Controls */}
                <div className="flex items-center gap-1 bg-student-canvas p-1 rounded-xl border border-student-border self-start sm:self-center">
                  <span className="text-[10px] font-black uppercase text-student-muted px-2">Speed:</span>
                  <button
                    type="button"
                    onClick={() => {
                      setPlaybackSpeed(0.75);
                      if (isPlaying) stopAudio();
                    }}
                    className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all ${
                      playbackSpeed === 0.75 ? 'bg-white text-student-primary shadow-card' : 'text-student-muted'
                    }`}
                  >
                    0.75x Slow
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPlaybackSpeed(1.0);
                      if (isPlaying) stopAudio();
                    }}
                    className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all ${
                      playbackSpeed === 1.0 ? 'bg-white text-student-primary shadow-card' : 'text-student-muted'
                    }`}
                  >
                    1.0x Normal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPlaybackSpeed(1.25);
                      if (isPlaying) stopAudio();
                    }}
                    className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all ${
                      playbackSpeed === 1.25 ? 'bg-white text-student-primary shadow-card' : 'text-student-muted'
                    }`}
                  >
                    1.25x Fast
                  </button>
                </div>
              </div>

              {/* ── AUDIO PLAY / PAUSE ACTION ROW (CLEARLY VISIBLE BUTTONS) ── */}
              <div className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-[#f7f8fe] via-student-canvas to-[#f4f3ff] p-4 rounded-xl border border-[#e3e6fc]">
                <div className="flex items-center gap-3">
                  {/* Primary PLAY / PAUSE Button */}
                  <button
                    type="button"
                    onClick={togglePlayAudio}
                    className={`flex items-center gap-3 px-6 py-3.5 rounded-xl font-black text-sm transition-all shadow-md active:scale-95 cursor-pointer ${
                      isPlaying
                        ? 'bg-amber-500 hover:bg-amber-600 text-white ring-4 ring-amber-200 animate-pulse'
                        : 'bg-student-primary hover:bg-student-primary-hover text-white ring-4 ring-student-soft'
                    }`}
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="h-5 w-5 fill-current" />
                        <span>Pause Audio</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-5 w-5 fill-current ml-0.5" />
                        <span>Play Audio Passage</span>
                      </>
                    )}
                  </button>

                  {/* Replay Button */}
                  <button
                    type="button"
                    onClick={() => {
                      stopAudio();
                      togglePlayAudio();
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-3.5 rounded-xl border border-student-border bg-white text-xs font-bold text-[#44495e] hover:bg-student-soft hover:text-student-primary transition-all shadow-card cursor-pointer"
                    title="Replay Audio from start"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span className="hidden sm:inline">Replay</span>
                  </button>
                </div>

                {/* Audio Status & Transcript Toggle */}
                <div className="flex items-center gap-3">
                  {isPlaying && (
                    <div className="flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200">
                      <Volume2 className="h-4 w-4 animate-bounce" />
                      <span>Audio Playing...</span>
                    </div>
                  )}

                  {/* Show/Hide Transcript Toggle */}
                  <button
                    type="button"
                    onClick={() => setShowTranscript(!showTranscript)}
                    className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      showTranscript
                        ? 'bg-student-soft text-student-primary border-student-soft'
                        : 'bg-white text-[#636982] border-student-border hover:text-student-ink hover:bg-student-canvas'
                    }`}
                  >
                    {showTranscript ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    <span>{showTranscript ? 'Hide Audio Script' : 'Show Audio Script'}</span>
                  </button>
                </div>
              </div>

              {/* Playback Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-semibold text-student-muted">
                  <span>Progress</span>
                  <span>{Math.round(audioProgress)}%</span>
                </div>
                <div className="w-full bg-student-canvas rounded-full h-2.5 overflow-hidden">
                  <div
                    className="bg-student-primary h-2.5 transition-all duration-300 rounded-full"
                    style={{ width: `${audioProgress}%` }}
                  />
                </div>
              </div>

              {/* Collapsible Audio Script Box */}
              {showTranscript && (
                <div className="rounded-xl border border-student-soft bg-student-canvas p-4 text-xs leading-relaxed text-[#33374b] animate-in fade-in duration-200">
                  <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-[#e9ebfa]">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-student-primary" />
                      <span className="font-extrabold uppercase tracking-wider text-student-primary text-[11px]">
                        Audio Script / Transcript (ऑडियो स्क्रिप्ट):
                      </span>
                    </div>
                    <span className="text-[10px] text-student-muted">Listen carefully before reading</span>
                  </div>
                  <p className="text-sm font-medium text-student-ink leading-relaxed">
                    {activeTrack.audioScript}
                  </p>
                </div>
              )}
            </div>

            {/* ── ALL QUESTIONS FOR THIS ACTIVE AUDIO TASK ── */}
            <div className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-xs flex flex-col gap-6">
              <div className="flex items-center justify-between pb-3 border-b border-student-border">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft text-student-primary text-xs font-black">
                    <ListChecks className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="text-sm sm:text-base font-extrabold text-student-ink">
                      Questions for Audio Task {activeTrack.trackNumber}
                    </h3>
                    <p className="text-xs text-student-muted">
                      Answer all 3 questions based on the spoken audio passage above
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-student-primary bg-student-soft px-2.5 py-1 rounded-lg">
                    {currentTaskAnsweredCount} / 3 Answered
                  </span>
                </div>
              </div>

              {/* List of the 3 questions for this audio task */}
              <div className="space-y-6">
                {currentTaskQuestions.map((question, qIdx) => {
                  const studentAnswer = selectedAnswers[question.id];
                  const isAnswered = studentAnswer !== undefined;
                  const isCorrect = studentAnswer === question.correctAnswer;

                  return (
                    <div
                      key={question.id}
                      className="p-4 sm:p-5 rounded-2xl border border-student-border bg-student-canvas flex flex-col gap-4"
                    >
                      {/* Question Header & Prompt */}
                      <div className="flex items-start gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-student-primary text-white text-xs font-black shadow-xs">
                          {question.questionNumber}
                        </span>
                        <div className="flex-1">
                          <h4 className="text-sm sm:text-base font-bold text-student-ink leading-snug">
                            {question.question}
                          </h4>
                          <span className="text-[11px] text-student-muted font-medium">
                            Question {qIdx + 1} of 3 in Task {activeTrack.trackNumber}
                          </span>
                        </div>
                      </div>

                      {/* 4 Options Grid (A, B, C, D) */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {question.options.map((opt) => {
                          const isSelected = studentAnswer === opt.key;
                          const isCorrectChoice = opt.key === question.correctAnswer;

                          let optionStyle =
                            'border-student-border bg-white text-student-ink hover:border-student-primary hover:bg-student-canvas';

                          if (isCurrentTaskChecked) {
                            if (isCorrectChoice) {
                              optionStyle =
                                'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold ring-2 ring-emerald-300';
                            } else if (isSelected && !isCorrectChoice) {
                              optionStyle =
                                'border-red-500 bg-red-50 text-red-900 ring-1 ring-red-300';
                            }
                          } else if (isSelected) {
                            optionStyle =
                              'border-student-primary bg-student-soft text-student-primary font-bold ring-2 ring-student-soft';
                          }

                          return (
                            <button
                              key={opt.key}
                              type="button"
                              disabled={isSubmitted}
                              onClick={() => handleSelectOption(question.id, opt.key)}
                              className={`text-left p-3.5 rounded-xl border text-xs font-medium transition-all flex items-center gap-3 cursor-pointer ${optionStyle}`}
                            >
                              <span
                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-black border transition-all ${
                                  isCurrentTaskChecked && isCorrectChoice
                                    ? 'bg-emerald-600 text-white border-emerald-600'
                                    : isCurrentTaskChecked && isSelected && !isCorrectChoice
                                    ? 'bg-red-600 text-white border-red-600'
                                    : isSelected
                                    ? 'bg-student-primary text-white border-student-primary'
                                    : 'border-[#d0d4e4] bg-student-canvas text-student-muted'
                                }`}
                              >
                                {opt.key}
                              </span>
                              <span className="leading-relaxed text-sm font-semibold">{opt.text}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Explanation Callout (when checked or submitted) */}
                      {isCurrentTaskChecked && (
                        <div
                          className={`p-3.5 rounded-xl text-xs font-medium border animate-in fade-in duration-200 ${
                            isCorrect
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                              : 'bg-amber-50 border-amber-200 text-amber-900'
                          }`}
                        >
                          <div className="font-bold flex items-center gap-1.5 mb-1">
                            {isCorrect ? (
                              <>
                                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                                <span>Correct Answer! (Option {question.correctAnswer})</span>
                              </>
                            ) : (
                              <>
                                <XCircle className="h-4 w-4 text-red-600" />
                                <span>
                                  Correct Answer: Option {question.correctAnswer} (Your answer:{' '}
                                  {studentAnswer || 'Not answered'})
                                </span>
                              </>
                            )}
                          </div>
                          <p className="leading-relaxed text-xs opacity-90">{question.explanation}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* ── TASK NAVIGATION FOOTER ── */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-student-border">
                {/* Previous Task Button */}
                <button
                  type="button"
                  disabled={selectedTrackIdx === 0}
                  onClick={() => {
                    handleSelectTrack(selectedTrackIdx - 1);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-student-border bg-student-canvas text-xs font-bold text-[#44495e] hover:bg-student-soft hover:text-student-primary disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Previous Task</span>
                </button>

                {/* Middle Action: Check Task Answers / Review */}
                {!isSubmitted && (
                  <button
                    type="button"
                    onClick={handleToggleCheckTask}
                    className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                      checkedTaskMap[activeTrack.id]
                        ? 'bg-student-soft text-student-primary border-student-soft'
                        : 'bg-white text-student-muted border-student-border hover:bg-student-canvas'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4 text-student-primary" />
                    <span>
                      {checkedTaskMap[activeTrack.id]
                        ? 'Hide Task Explanations'
                        : `Check Task ${activeTrack.trackNumber} Answers`}
                    </span>
                  </button>
                )}

                {/* Next Task or Finish Button */}
                {selectedTrackIdx < LISTENING_QUESTION_BANK_TRACKS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      handleSelectTrack(selectedTrackIdx + 1);
                    }}
                    className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-student-primary text-white text-xs font-bold hover:bg-student-primary-hover transition-all shadow-xs cursor-pointer"
                  >
                    <span>Next: Audio Task {selectedTrackIdx + 2}</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        handleSubmitTest();
                        setIsTask10Finished(true);
                      }}
                      className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-student-primary text-white text-xs font-bold hover:bg-student-primary-hover transition-all shadow-xs cursor-pointer"
                    >
                      <Check className="h-4 w-4" />
                      <span>Finish Task</span>
                    </button>
                    {(isTask10Finished || isSubmitted) && (
                      <button
                        type="button"
                        onClick={handleSaveAndQuit}
                        className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer animate-in fade-in"
                        title="Save responses and mark lesson done in dashboard"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Save & Exit</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

type ListeningQuestionBankViewBlocks = ListeningQuestionBankDataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function ListeningQuestionBankView(props: ListeningQuestionBankViewProps) {
  return (
    <LessonContentGate<ListeningQuestionBankViewBlocks> lessonKey="10_lis_bank">
      {(content) => <ListeningQuestionBankViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
