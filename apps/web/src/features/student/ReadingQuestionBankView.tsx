import { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  BookOpen,
  CheckCircle2,
  XCircle,
  Lock,
  ChevronRight,
  ChevronLeft,
  RotateCcw,
  LayoutGrid,
  FileText,
  Award,
  Check,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { LessonContentGate } from './content/LessonContentGate';
import type { ReadingPassage, ReadingQuestionBankDataContent } from './content/types/readingQuestionBankData';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/10_rd_bank).
// Original import, kept for reference:
// import {
//   READING_QUESTION_BANK_PASSAGES,
//   ALL_READING_QUESTIONS,
//   TOTAL_READING_QUESTIONS,
//   type ReadingPassage,
// } from './readingQuestionBankData';

interface ReadingQuestionBankViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onSaveAndNext?: () => void;
  onLessonCompleted?: (score: number, total: number) => void;
  studentId?: string;
  studentName?: string;
}

function ReadingQuestionBankViewContent({
  onBackToDashboard,
  onSaveAndExit,
  onSaveAndNext,
  onLessonCompleted,
  studentId,
  studentName,
  content,
}: ReadingQuestionBankViewProps & { content: ReadingQuestionBankViewBlocks }) {
  const { READING_QUESTION_BANK_PASSAGES, ALL_READING_QUESTIONS, TOTAL_READING_QUESTIONS } = content;
  // Active selected passage (0 to 8, representing Task 1 to Task 9)
  const [selectedPassageIdx, setSelectedPassageIdx] = useState<number>(0);
  const activePassage: ReadingPassage =
    READING_QUESTION_BANK_PASSAGES[selectedPassageIdx] || READING_QUESTION_BANK_PASSAGES[0];

  // Grid overview modal
  const [showOverview, setShowOverview] = useState<boolean>(false);

  // Student answers mapping: { questionId: 'A' | 'B' | 'C' | 'D' | 'E' }
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, 'A' | 'B' | 'C' | 'D' | 'E'>>({});

  // Submission tracking per task: { 0: true, 1: true, ... 8: true }
  const [submittedTasks, setSubmittedTasks] = useState<Record<number, boolean>>({});

  // Error/validation prompt for current task submission
  const [taskErrorMessage, setTaskErrorMessage] = useState<string | null>(null);

  // Audio Playback State (Web Speech Synthesis)
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);

  // Is the 9th (last) task submitted? -> activates full review mode where all answers are shown!
  const isAllSubmitted = Boolean(submittedTasks[8]);

  // Highest unlocked task index (Task 1 / index 0 is always unlocked; subsequent unlock when previous is submitted)
  const maxUnlockedIdx = useMemo(() => {
    if (isAllSubmitted) return READING_QUESTION_BANK_PASSAGES.length - 1;
    let max = 0;
    for (let i = 0; i < READING_QUESTION_BANK_PASSAGES.length; i++) {
      if (submittedTasks[i]) {
        max = Math.min(i + 1, READING_QUESTION_BANK_PASSAGES.length - 1);
      } else {
        break;
      }
    }
    return max;
  }, [submittedTasks, isAllSubmitted]);

  const isCurrentTaskSubmitted = Boolean(submittedTasks[selectedPassageIdx]);

  // Stop audio on unmount or passage change
  const stopAudio = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAudio(false);
  };

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  const handleSelectPassage = (idx: number) => {
    if (idx > maxUnlockedIdx && !isAllSubmitted) return;
    stopAudio();
    setSelectedPassageIdx(idx);
    setShowOverview(false);
    setTaskErrorMessage(null);
  };

  // Play passage text with Web Speech API
  const togglePlayAudio = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      alert('Speech synthesis is not supported in this browser.');
      return;
    }

    if (isPlayingAudio) {
      stopAudio();
      return;
    }

    stopAudio();
    const utterance = new SpeechSynthesisUtterance(activePassage.text);
    utterance.lang = 'en-US';
    utterance.rate = 0.95;

    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);

    setIsPlayingAudio(true);
    window.speechSynthesis.speak(utterance);
  };

  // Select an option for a question
  const handleSelectOption = (questionId: number, optKey: 'A' | 'B' | 'C' | 'D' | 'E') => {
    if (isCurrentTaskSubmitted) return;
    setTaskErrorMessage(null);
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optKey,
    }));
  };

  // Current passage questions & answered count
  const currentPassageQuestions = activePassage.questions;
  const currentPassageAnsweredCount = useMemo(() => {
    return currentPassageQuestions.filter((q) => selectedAnswers[q.id] !== undefined).length;
  }, [currentPassageQuestions, selectedAnswers]);

  // Overall answered count
  const totalAnsweredCount = Object.keys(selectedAnswers).length;

  // Calculate score evaluation: each question contains 1 mark
  const scoreEvaluation = useMemo(() => {
    let score = 0;
    ALL_READING_QUESTIONS.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctAnswer) {
        score += 1;
      }
    });
    const percentage = Math.round((score / TOTAL_READING_QUESTIONS) * 100);
    const grade =
      percentage >= 85 ? 'A (Mastery)' : percentage >= 70 ? 'B (Proficient)' : percentage >= 50 ? 'C (Developing)' : 'Needs Practice';
    return {
      score,
      totalMarks: TOTAL_READING_QUESTIONS,
      percentage,
      grade,
    };
  }, [selectedAnswers]);

  // Score for current passage
  const currentPassageScore = useMemo(() => {
    return currentPassageQuestions.reduce((acc, q) => {
      return acc + (selectedAnswers[q.id] === q.correctAnswer ? 1 : 0);
    }, 0);
  }, [currentPassageQuestions, selectedAnswers]);

  // Handle submit for current task
  const handleSubmitCurrentTask = () => {
    stopAudio();
    const unansweredInTask = currentPassageQuestions.filter(
      (q) => selectedAnswers[q.id] === undefined
    );

    if (unansweredInTask.length > 0) {
      setTaskErrorMessage(
        `Please answer all ${currentPassageQuestions.length} questions in Task ${activePassage.passageNumber} before submitting (${unansweredInTask.length} pending).`
      );
      return;
    }

    setTaskErrorMessage(null);

    // Mark current task submitted
    setSubmittedTasks((prev) => ({
      ...prev,
      [selectedPassageIdx]: true,
    }));

    // If it's not the final task (Task 1 to 8), advance to the next task
    if (selectedPassageIdx < READING_QUESTION_BANK_PASSAGES.length - 1) {
      const nextIdx = selectedPassageIdx + 1;
      setSelectedPassageIdx(nextIdx);
    } else {
      // 9th task submitted: notify completion
      if (onLessonCompleted) {
        onLessonCompleted(scoreEvaluation.score, TOTAL_READING_QUESTIONS);
      }
    }
  };

  // Retake test from start
  const handleRetakeTest = () => {
    stopAudio();
    setSelectedAnswers({});
    setSubmittedTasks({});
    setTaskErrorMessage(null);
    setSelectedPassageIdx(0);
    setShowOverview(false);
  };

  // Save & Next Action
  const handleSaveAndNext = () => {
    stopAudio();
    if (onSaveAndNext) {
      onSaveAndNext();
    } else if (onSaveAndExit) {
      onSaveAndExit();
      if (typeof window !== 'undefined' && (window as any).labLessonNavigation?.triggerNextLesson) {
        (window as any).labLessonNavigation.triggerNextLesson();
      }
    }
  };

  // Save & Exit Action
  const handleSaveAndExit = () => {
    stopAudio();
    if (onSaveAndExit) {
      onSaveAndExit();
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-student-canvas text-student-ink overflow-hidden">
      {/* ── TOP HEADER (Clean Header: NO Save & Next / Exit here, only at 9th task end) ── */}
      <header className="dark-nav-bar bg-student-sidebar text-student-sidebar-ink border-b border-student-sidebar-border px-6 py-3 flex items-center justify-between shrink-0 shadow-card z-10">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => {
              stopAudio();
              onBackToDashboard();
            }}
            className="flex items-center gap-2 rounded-xl border border-student-border bg-student-canvas px-3.5 py-2 text-xs font-bold text-[#4c5166] hover:bg-student-soft hover:text-student-primary transition-all cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return to Grammar Hub</span>
          </button>

          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary">
                <BookOpen className="h-4 w-4" />
              </div>
              <h1 className="text-base font-extrabold text-student-ink tracking-tight">
                Reading Question Bank
              </h1>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-student-soft px-2.5 py-0.5 text-[11px] font-bold text-student-primary border border-student-primary/25">
                Task {activePassage.passageNumber} of 9 · {activePassage.questionRange}
              </span>
            </div>
          </div>
        </div>

        {/* Header Right Controls */}
        <div className="flex items-center gap-3">
          {/* Progress badge */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-student-canvas border border-student-border text-xs font-bold text-[#4b5166]">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            <span>
              {totalAnsweredCount}/{TOTAL_READING_QUESTIONS} Answered
            </span>
          </div>

          {/* Completed tasks badge or final score */}
          {isAllSubmitted ? (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-black text-emerald-800 shadow-card">
              <Award className="h-4 w-4 text-emerald-600" />
              <span>
                Final Score: {scoreEvaluation.score} / {TOTAL_READING_QUESTIONS} Marks ({scoreEvaluation.percentage}%)
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-student-soft border border-student-primary/25 text-xs font-bold text-student-primary">
              <Award className="h-3.5 w-3.5 text-student-primary" />
              <span>
                {Object.keys(submittedTasks).filter((k) => submittedTasks[Number(k)]).length}/9 Tasks Submitted
              </span>
            </div>
          )}

          {/* Grid Overview toggle button */}
          <button
            type="button"
            onClick={() => setShowOverview(!showOverview)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
              showOverview
                ? 'bg-student-primary text-white border-student-primary shadow-xs'
                : 'bg-white text-[#4b5166] border-student-border hover:border-student-primary'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Tasks Overview</span>
          </button>
        </div>
      </header>

      {/* ── PASSAGE TABS BAR (Sequential unlocking; all unlocked when 9th task submitted) ── */}
      <div className="bg-white border-b border-student-border px-6 py-2 flex items-center justify-between shrink-0 overflow-x-auto gap-2">
        <div className="flex items-center gap-1.5">
          {READING_QUESTION_BANK_PASSAGES.map((p, idx) => {
            const isCurrent = idx === selectedPassageIdx;
            const isUnlocked = isAllSubmitted || idx <= maxUnlockedIdx;
            const isSubmittedTask = Boolean(submittedTasks[idx]);
            const answeredInP = p.questions.filter((q) => selectedAnswers[q.id] !== undefined).length;

            return (
              <button
                key={p.id}
                type="button"
                disabled={!isUnlocked}
                onClick={() => handleSelectPassage(idx)}
                title={
                  !isUnlocked
                    ? `Submit Task ${idx} first to unlock Task ${p.passageNumber}`
                    : `Task ${p.passageNumber}`
                }
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  !isUnlocked
                    ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed opacity-60'
                    : isCurrent
                    ? 'bg-student-primary text-white shadow-card'
                    : isSubmittedTask
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                    : 'bg-student-canvas text-student-muted border border-student-border hover:bg-white hover:text-student-ink'
                }`}
              >
                {!isUnlocked && <Lock className="h-3 w-3" />}
                {isSubmittedTask && <Check className="h-3 w-3 text-emerald-600" />}
                <span>Task {p.passageNumber}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-md ${
                    isCurrent
                      ? 'bg-white/20 text-white'
                      : isSubmittedTask
                      ? 'bg-emerald-200 text-emerald-900 font-black'
                      : 'bg-student-border text-student-muted'
                  }`}
                >
                  {isSubmittedTask ? 'Done' : `${answeredInP}/${p.questions.length}`}
                </span>
              </button>
            );
          })}
        </div>

        {/* Passage Nav Buttons */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            disabled={selectedPassageIdx === 0}
            onClick={() => handleSelectPassage(selectedPassageIdx - 1)}
            className="p-1.5 rounded-lg border border-student-border bg-white text-student-muted hover:text-student-ink disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            title="Previous Task"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-xs font-bold text-student-muted px-2">
            Task {selectedPassageIdx + 1} / {READING_QUESTION_BANK_PASSAGES.length}
          </span>
          <button
            type="button"
            disabled={
              selectedPassageIdx === READING_QUESTION_BANK_PASSAGES.length - 1 ||
              (!isAllSubmitted && selectedPassageIdx >= maxUnlockedIdx)
            }
            onClick={() => handleSelectPassage(selectedPassageIdx + 1)}
            className="p-1.5 rounded-lg border border-student-border bg-white text-student-muted hover:text-student-ink disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            title="Next Task"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* ── MAIN CONTENT (SPLIT PASSAGE + QUESTIONS) ── */}
      <div className="flex-1 overflow-hidden p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Passage Reading Pane */}
        <div className="lg:col-span-6 flex flex-col h-full bg-white rounded-2xl border border-student-border shadow-xs overflow-hidden">
          {/* Passage Header */}
          <div className="p-5 border-b border-student-border flex items-center justify-between shrink-0 bg-student-canvas">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-student-primary">
                  Task {activePassage.passageNumber} of 9
                </span>
                <span className="text-[11px] text-student-muted">·</span>
                <span className="text-[11px] font-semibold text-student-muted">
                  {activePassage.questionRange}
                </span>
                <span className="text-[11px] text-student-muted">·</span>
                <span className="text-[11px] font-semibold text-student-muted">
                  {activePassage.wordCount} words
                </span>
              </div>
              <h2 className="text-base font-extrabold text-student-ink mt-1">
                {activePassage.title}
              </h2>
            </div>

            {/* Read aloud toggle */}
            <button
              type="button"
              onClick={togglePlayAudio}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                isPlayingAudio
                  ? 'bg-student-primary text-white border-student-primary shadow-xs animate-pulse'
                  : 'bg-white text-student-primary border-student-soft hover:bg-student-soft'
              }`}
              title={isPlayingAudio ? 'Stop reading' : 'Read passage aloud'}
            >
              {isPlayingAudio ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              <span>{isPlayingAudio ? 'Stop' : 'Listen'}</span>
            </button>
          </div>

          {/* Passage Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 text-[14px] leading-relaxed text-[#2d3142]">
            {activePassage.text.split('\n\n').map((paragraph, pIdx) => (
              <p key={pIdx} className="indent-4 leading-7 text-justify text-[#2c3044]">
                {paragraph}
              </p>
            ))}
          </div>

          {/* Passage Footer Info */}
          <div className="p-3 border-t border-student-border bg-student-canvas px-6 flex items-center justify-between text-xs text-student-muted">
            <span className="flex items-center gap-1.5 font-medium">
              <FileText className="h-3.5 w-3.5 text-student-primary" />
              Standardized comprehension &amp; vocabulary in context
            </span>
            <span className="font-semibold text-student-primary">
              {isAllSubmitted
                ? `Task Score: ${currentPassageScore} / ${activePassage.questions.length} Marks`
                : `${currentPassageAnsweredCount} of ${activePassage.questions.length} answered`}
            </span>
          </div>
        </div>

        {/* Right Column: Questions List Pane */}
        <div className="lg:col-span-6 flex flex-col h-full bg-white rounded-2xl border border-student-border shadow-xs overflow-hidden">
          {/* Questions Header */}
          <div className="p-5 border-b border-student-border flex items-center justify-between shrink-0 bg-student-canvas">
            <div>
              <h3 className="text-sm font-bold text-student-ink">
                Task {activePassage.passageNumber} Questions ({activePassage.questionRange})
              </h3>
              <p className="text-xs text-student-muted mt-0.5">
                {isAllSubmitted
                  ? 'Reviewing evaluated answers and explanations (1 mark per question).'
                  : 'Answer all questions below based on the passage text, then click Submit Task.'}
              </p>
            </div>
            {isCurrentTaskSubmitted && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                <Check className="h-3.5 w-3.5" />
                <span>
                  {isAllSubmitted
                    ? `${currentPassageScore}/${activePassage.questions.length} Marks`
                    : 'Task Submitted'}
                </span>
              </span>
            )}
          </div>

          {/* Questions Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {activePassage.questions.map((q) => {
              const selectedOpt = selectedAnswers[q.id];
              const isCorrect = selectedOpt === q.correctAnswer;

              return (
                <div
                  key={q.id}
                  id={`q-${q.id}`}
                  className={`p-5 rounded-2xl border transition-all flex flex-col gap-3.5 ${
                    isAllSubmitted
                      ? isCorrect
                        ? 'border-emerald-200 bg-emerald-50/20'
                        : 'border-red-200 bg-red-50/20'
                      : 'border-student-border bg-student-canvas'
                  }`}
                >
                  {/* Question header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-student-primary text-white text-xs font-black mt-0.5">
                        {q.number}
                      </span>
                      <p className="text-sm font-bold text-[#1f2333] leading-snug">
                        {q.question}
                      </p>
                    </div>

                    {/* Question Marks & Result Badge (shown after 9th task submitted) */}
                    {isAllSubmitted && (
                      <span
                        className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                          isCorrect
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : 'bg-red-100 text-red-800 border border-red-200'
                        }`}
                      >
                        {isCorrect ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                            <span>1 / 1 Mark</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3.5 w-3.5 text-red-600" />
                            <span>0 / 1 Mark</span>
                          </>
                        )}
                      </span>
                    )}
                  </div>

                  {/* Options List */}
                  <div className="grid grid-cols-1 gap-2 pt-1">
                    {q.options.map((opt, optIdx) => {
                      const optKey = String.fromCharCode(65 + optIdx) as 'A' | 'B' | 'C' | 'D' | 'E';
                      const isSelected = selectedOpt === optKey;
                      const isOptionCorrect = optKey === q.correctAnswer;

                      let btnStyle =
                        'border-student-border bg-white text-[#2a2e3d] hover:border-student-primary hover:bg-student-canvas';

                      if (isAllSubmitted) {
                        // After last task submitted: highlight correct and incorrect choices
                        if (isOptionCorrect) {
                          btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-bold ring-1 ring-emerald-500/30';
                        } else if (isSelected && !isOptionCorrect) {
                          btnStyle = 'border-red-500 bg-red-50 text-red-950 ring-1 ring-red-500/30';
                        } else {
                          btnStyle = 'border-student-border bg-white text-student-muted opacity-80';
                        }
                      } else if (isSelected) {
                        btnStyle = 'border-student-primary bg-student-soft text-student-primary font-bold shadow-card';
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={isCurrentTaskSubmitted}
                          onClick={() => handleSelectOption(q.id, optKey)}
                          className={`text-left px-3.5 py-2.5 rounded-xl border text-xs font-medium transition-all flex items-center gap-3 ${
                            isCurrentTaskSubmitted ? 'cursor-default' : 'cursor-pointer'
                          } ${btnStyle}`}
                        >
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold ${
                              isAllSubmitted && isOptionCorrect
                                ? 'border-emerald-600 bg-emerald-600 text-white'
                                : isAllSubmitted && isSelected && !isOptionCorrect
                                ? 'border-red-500 bg-red-500 text-white'
                                : isSelected
                                ? 'border-student-primary bg-student-primary text-white'
                                : 'border-[#b9bdcf] text-[#4b5166]'
                            }`}
                          >
                            {optKey}
                          </span>
                          <span className="leading-snug">{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* ── SHOW ALL ANSWERS & EXPLANATIONS (Rendered after 9th task is submitted) ── */}
                  {isAllSubmitted && (
                    <div className="mt-1 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-950 flex flex-col gap-1.5 shadow-card">
                      <div className="flex items-center gap-1.5 font-black text-emerald-800">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                        <span>The correct answer is {q.correctAnswer}!</span>
                      </div>
                      <p className="text-emerald-900 leading-relaxed text-[12px]">{q.explanation}</p>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Error Message if attempting to submit with pending questions */}
            {taskErrorMessage && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-800 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
                <span>{taskErrorMessage}</span>
              </div>
            )}

            {/* ── TASK SUBMIT & ACTION SECTION (At end of each task) ── */}
            <div className="pt-2 pb-6">
              {!isCurrentTaskSubmitted ? (
                /* Unsubmitted Task Banner & Submit Button */
                <div className="p-5 rounded-2xl border border-student-primary/25 bg-student-soft/50 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <h4 className="text-sm font-extrabold text-student-ink">
                      Completed Task {activePassage.passageNumber}?
                    </h4>
                    <p className="text-xs text-student-muted mt-0.5">
                      {currentPassageAnsweredCount} of {activePassage.questions.length} questions answered
                      {currentPassageAnsweredCount < activePassage.questions.length && (
                        <span className="text-amber-700 font-semibold ml-1">
                          ({activePassage.questions.length - currentPassageAnsweredCount} remaining)
                        </span>
                      )}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleSubmitCurrentTask}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-student-primary text-white text-xs font-bold hover:bg-student-primary-hover shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Check className="h-4 w-4" />
                    <span>
                      {selectedPassageIdx === 8
                        ? 'Submit Task 9 & View Results'
                        : `Submit Task ${activePassage.passageNumber} & Next`}
                    </span>
                  </button>
                </div>
              ) : (
                /* Submitted Task Banner */
                <div className="p-5 rounded-2xl border border-emerald-200 bg-emerald-50/70 flex flex-col gap-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                        <Check className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-emerald-950">
                          Task {activePassage.passageNumber} Submitted!
                        </h4>
                        <p className="text-xs text-emerald-800">
                          {isAllSubmitted
                            ? `Score: ${currentPassageScore} / ${activePassage.questions.length} Marks earned in this task.`
                            : `All ${activePassage.questions.length} questions recorded.`}
                        </p>
                      </div>
                    </div>

                    {selectedPassageIdx < 8 && (
                      <button
                        type="button"
                        onClick={() => handleSelectPassage(selectedPassageIdx + 1)}
                        className="px-4 py-2 rounded-xl bg-student-primary text-white text-xs font-bold hover:bg-student-primary-hover shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <span>Proceed to Task {selectedPassageIdx + 2}</span>
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  {/* ── AT LAST 9TH TASK END: SCORECARD & SAVE & NEXT BUTTON ── */}
                  {selectedPassageIdx === 8 && isAllSubmitted && (
                    <div className="mt-2 pt-4 border-t border-emerald-200 flex flex-col gap-4">
                      {/* Overall Marks & Scorecard */}
                      <div className="p-5 rounded-2xl bg-white border border-emerald-300 text-center flex flex-col items-center gap-2 shadow-xs">
                        <div className="flex items-center gap-2">
                          <Award className="h-6 w-6 text-emerald-600" />
                          <span className="text-xs font-black uppercase tracking-wider text-student-primary">
                            Reading Question Bank Evaluation
                          </span>
                        </div>
                        <h3 className="text-2xl font-black text-student-ink">
                          Score: {scoreEvaluation.score} / {TOTAL_READING_QUESTIONS} Marks ({scoreEvaluation.percentage}%)
                        </h3>
                        <p className="text-xs font-bold text-emerald-700">
                          Grade: {scoreEvaluation.grade} · 1 Mark Per Question · All 45 Questions Evaluated
                        </p>
                        <p className="text-[11px] text-student-muted max-w-md">
                          All answers and detailed explanations are now unlocked. You can browse Tasks 1 through 9 to review every question.
                        </p>
                      </div>

                      {/* Action Buttons: Save & Next (Marks Done & Navigates to Next Lesson) */}
                      <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
                        <button
                          type="button"
                          onClick={handleRetakeTest}
                          className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-student-border bg-white text-xs font-bold text-[#4b5166] hover:bg-slate-50 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Retake Bank</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleSaveAndExit}
                          className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-emerald-300 bg-white text-xs font-bold text-emerald-800 hover:bg-emerald-50 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          <span>Save &amp; Exit</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleSaveAndNext}
                          className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition-all shadow-md shrink-0 cursor-pointer"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Save &amp; Next</span>
                          <ArrowRight className="h-4 w-4 ml-0.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Questions Footer Navigation */}
          <div className="p-4 border-t border-student-border bg-student-canvas px-6 flex items-center justify-between shrink-0">
            <button
              type="button"
              disabled={selectedPassageIdx === 0}
              onClick={() => handleSelectPassage(selectedPassageIdx - 1)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-student-border bg-white text-xs font-bold text-[#4b5166] hover:bg-student-soft hover:text-student-primary disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous Task</span>
            </button>

            <span className="text-xs font-bold text-student-muted">
              Task {activePassage.passageNumber} of {READING_QUESTION_BANK_PASSAGES.length}
            </span>

            <button
              type="button"
              disabled={
                selectedPassageIdx === READING_QUESTION_BANK_PASSAGES.length - 1 ||
                (!isAllSubmitted && selectedPassageIdx >= maxUnlockedIdx)
              }
              onClick={() => handleSelectPassage(selectedPassageIdx + 1)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-student-primary text-white text-xs font-bold hover:bg-student-primary-hover disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <span>Next Task</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ── ALL PASSAGES OVERVIEW MODAL ── */}
      {showOverview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl border border-student-border p-6 shadow-2xl max-w-4xl w-full max-h-[85vh] flex flex-col gap-5 overflow-hidden">
            <div className="flex items-center justify-between pb-3 border-b border-student-border">
              <div>
                <h3 className="text-lg font-black text-student-ink">
                  Reading Question Bank — All 9 Tasks
                </h3>
                <p className="text-xs text-student-muted mt-0.5">
                  {isAllSubmitted
                    ? 'All tasks submitted! Select any task to inspect questions and verified answers.'
                    : 'Tasks unlock sequentially: submit Task 1 to unlock Task 2, and so on.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowOverview(false)}
                className="rounded-xl border border-student-border px-3 py-1.5 text-xs font-bold text-student-muted hover:bg-slate-50 cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 p-1">
              {READING_QUESTION_BANK_PASSAGES.map((p, idx) => {
                const isCurrent = idx === selectedPassageIdx;
                const isUnlocked = isAllSubmitted || idx <= maxUnlockedIdx;
                const isSubmittedTask = Boolean(submittedTasks[idx]);
                const answeredInP = p.questions.filter((q) => selectedAnswers[q.id] !== undefined).length;

                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => handleSelectPassage(idx)}
                    className={`text-left p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3 cursor-pointer ${
                      !isUnlocked
                        ? 'border-slate-200 bg-slate-50/60 opacity-60 cursor-not-allowed'
                        : isCurrent
                        ? 'border-student-primary bg-[#f5f5ff] ring-2 ring-student-primary/20'
                        : isSubmittedTask
                        ? 'border-emerald-300 bg-emerald-50/50 hover:bg-emerald-50'
                        : 'border-student-border bg-white hover:border-student-primary hover:bg-student-canvas'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-student-primary uppercase tracking-wider flex items-center gap-1">
                          {!isUnlocked && <Lock className="h-3 w-3" />}
                          Task {p.passageNumber}
                        </span>
                        <span className="text-[11px] font-semibold text-student-muted">
                          {p.questionRange}
                        </span>
                      </div>
                      <h4 className="text-sm font-extrabold text-student-ink mt-1 line-clamp-2">
                        {p.title}
                      </h4>
                      <p className="text-xs text-student-muted mt-1 line-clamp-2">
                        {p.text}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-student-border text-xs font-bold">
                      <span className="text-student-muted">{p.wordCount} words</span>
                      <span
                        className={`px-2 py-0.5 rounded-lg text-[11px] ${
                          !isUnlocked
                            ? 'bg-slate-200 text-slate-500'
                            : isSubmittedTask
                            ? 'bg-emerald-100 text-emerald-800'
                            : answeredInP > 0
                            ? 'bg-student-soft text-student-primary'
                            : 'bg-slate-100 text-student-muted'
                        }`}
                      >
                        {!isUnlocked
                          ? 'Locked'
                          : isSubmittedTask
                          ? '✓ Submitted'
                          : `${answeredInP}/${p.questions.length} Answered`}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

type ReadingQuestionBankViewBlocks = ReadingQuestionBankDataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function ReadingQuestionBankView(props: ReadingQuestionBankViewProps) {
  return (
    <LessonContentGate<ReadingQuestionBankViewBlocks> lessonKey="10_rd_bank">
      {(content) => <ReadingQuestionBankViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
