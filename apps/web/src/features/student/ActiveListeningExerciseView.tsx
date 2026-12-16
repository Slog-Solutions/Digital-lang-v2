import React, { useState } from 'react';
import {
  Volume2,
  VolumeX,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  CheckCheck,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Sparkles,
  HelpCircle,
  RotateCcw,
} from 'lucide-react';
// Types now come from content/types (this screen gets its data through props).
// Original import, kept for reference:
// import { ExtendedActiveListeningExercise } from './activeListeningExtendedData';
import type { StudentAttemptRecord } from './LingoWorkspace';
import type { ExtendedActiveListeningExercise } from './content/types/activeListeningExtendedData';

interface ActiveListeningExerciseViewProps {
  exercise: ExtendedActiveListeningExercise;
  onNext?: () => void;
  onSaveAndExit?: () => void;
  isLastExercise?: boolean;
  onSubmitSuccess?: () => void;
  playAudio: (text: string) => void;
  stopAudio: () => void;
  isPlayingAudio: boolean;
  audioSpeed: '0.75×' | '1×' | '1.25×';
  setAudioSpeed: (s: '0.75×' | '1×' | '1.25×') => void;
  onSaveAttempt: (record: StudentAttemptRecord) => void;
  displayStudentId: string;
}

export function ActiveListeningExerciseView({
  exercise,
  onNext,
  onSaveAndExit,
  isLastExercise,
  onSubmitSuccess,
  playAudio,
  stopAudio,
  isPlayingAudio,
  audioSpeed,
  setAudioSpeed,
  onSaveAttempt,
  displayStudentId,
}: ActiveListeningExerciseViewProps) {
  const [showTranscript, setShowTranscript] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Input states for different exercise types
  const [fillInputs, setFillInputs] = useState<Record<number, string>>({});
  const [arrangedOrder, setArrangedOrder] = useState<string[]>(
    exercise.orderItems ? exercise.orderItems.map((item) => item.id) : []
  );
  const [qaInputs, setQaInputs] = useState<Record<number, string>>({});
  const [mainIdeaChoice, setMainIdeaChoice] = useState<number | null>(null);
  const [detectAnswers, setDetectAnswers] = useState<Record<number, boolean>>({});
  const [noteInputs, setNoteInputs] = useState<Record<number, string>>({});
  const [situationChoices, setSituationChoices] = useState<Record<number, number>>({});
  const [reflectionText, setReflectionText] = useState('');

  // Reset all state when exercise changes or on Reset button
  const handleReset = () => {
    stopAudio();
    setIsSubmitted(false);
    setFillInputs({});
    if (exercise.orderItems) {
      setArrangedOrder(exercise.orderItems.map((item) => item.id));
    }
    setQaInputs({});
    setMainIdeaChoice(null);
    setDetectAnswers({});
    setNoteInputs({});
    setSituationChoices({});
    setReflectionText('');
  };

  // Helper matching function
  const matchAnswer = (userText: string, accepted: string[]): boolean => {
    const cleaned = userText.trim().toLowerCase();
    if (!cleaned) return false;
    return accepted.some((ans) => {
      const target = ans.trim().toLowerCase();
      return cleaned === target || cleaned.includes(target) || target.includes(cleaned);
    });
  };

  // Calculate score and total items depending on exercise type
  let score = 0;
  let total = 0;
  let isComplete = false;

  if (exercise.type === 'fill' && exercise.fillQuestions) {
    total = exercise.fillQuestions.length;
    const filledCount = Object.values(fillInputs).filter((v) => v.trim().length > 0).length;
    isComplete = filledCount === total;
    score = exercise.fillQuestions.filter((q) => matchAnswer(fillInputs[q.id] || '', q.acceptedAnswers)).length;
  } else if (exercise.type === 'arrange' && exercise.correctOrder && exercise.orderItems) {
    total = exercise.correctOrder.length;
    isComplete = true; // Always arrangeable
    score = arrangedOrder.filter((id, idx) => id === exercise.correctOrder![idx]).length;
  } else if (exercise.type === 'qa' && exercise.qaQuestions) {
    total = exercise.qaQuestions.length;
    const filledCount = Object.values(qaInputs).filter((v) => v.trim().length > 0).length;
    isComplete = filledCount === total;
    score = exercise.qaQuestions.filter((q) => matchAnswer(qaInputs[q.id] || '', q.acceptedAnswers)).length;
  } else if (exercise.type === 'main_idea' && exercise.qaQuestions && exercise.mainIdeaMCQ) {
    total = 1 + exercise.qaQuestions.length;
    const qaFilled = Object.values(qaInputs).filter((v) => v.trim().length > 0).length;
    isComplete = mainIdeaChoice !== null && qaFilled === exercise.qaQuestions.length;
    const mcqCorrect = mainIdeaChoice === exercise.mainIdeaMCQ.correctIndex ? 1 : 0;
    const qaCorrect = exercise.qaQuestions.filter((q) => matchAnswer(qaInputs[q.id] || '', q.acceptedAnswers)).length;
    score = mcqCorrect + qaCorrect;
  } else if (exercise.type === 'detect' && exercise.detectItems) {
    total = exercise.detectItems.length;
    isComplete = Object.keys(detectAnswers).length === total;
    score = exercise.detectItems.filter((item) => detectAnswers[item.id] === item.isCorrect).length;
  } else if (exercise.type === 'notes' && exercise.noteItems) {
    total = exercise.noteItems.length;
    const filledCount = Object.values(noteInputs).filter((v) => v.trim().length > 0).length;
    isComplete = filledCount === total;
    score = exercise.noteItems.filter((item) => matchAnswer(noteInputs[item.id] || '', item.acceptedAnswers)).length;
  } else if (exercise.type === 'problem' && exercise.qaQuestions) {
    total = exercise.qaQuestions.length;
    const filledCount = Object.values(qaInputs).filter((v) => v.trim().length > 0).length;
    isComplete = filledCount === total && reflectionText.trim().length > 5;
    score = exercise.qaQuestions.filter((q) => matchAnswer(qaInputs[q.id] || '', q.acceptedAnswers)).length;
  } else if (exercise.type === 'respond' && exercise.situations) {
    total = exercise.situations.length;
    isComplete = Object.keys(situationChoices).length === total;
    score = exercise.situations.filter((s) => situationChoices[s.id] === s.correctIndex).length;
  } else if (exercise.type === 'reconstruct' && exercise.qaQuestions) {
    total = exercise.qaQuestions.length;
    const filledCount = Object.values(qaInputs).filter((v) => v.trim().length > 0).length;
    isComplete = filledCount === total && reflectionText.trim().length > 10;
    score = exercise.qaQuestions.filter((q) => matchAnswer(qaInputs[q.id] || '', q.acceptedAnswers)).length;
  }

  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

  // Submit Handler
  const handleSubmit = () => {
    stopAudio();
    setIsSubmitted(true);

    const record: StudentAttemptRecord = {
      attemptId: `al_ex${exercise.exNumber}_${Date.now()}`,
      studentId: displayStudentId,
      timestamp: new Date().toISOString(),
      formattedDate:
        new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
        ' ' +
        new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      spaceId: '09_reading_and_listening_lab',
      spaceName: 'Reading & Listening Lab',
      unitName: 'Active Listening',
      topicName: exercise.title,
      category: `Active Listening • ${exercise.subtitle.split('•')[0]?.trim() || 'Comprehension'}`,
      score,
      total,
      percentage,
      difficulty: exercise.levelBadge,
      cefrLevel: exercise.levelCode === 'easy' ? 'A2' : exercise.levelCode === 'medium' ? 'B1' : 'B2',
      timeSpentSeconds: 95,
      formattedDuration: '1m 35s',
      grade: percentage >= 75 ? 'A (Mastery)' : percentage >= 50 ? 'B (Proficient)' : 'C (Developing)',
      weakAreas: percentage < 100 ? [`${exercise.title} key points`] : [],
      recommendations:
        percentage >= 75
          ? 'Strong auditory retention and analytical accuracy. Proceed to the next exercise.'
          : 'Replay narration at 0.75× speed and focus on key nouns, sequences, and informational cues.',
      teacherNotes: `Completed ${exercise.title} (${exercise.levelBadge}). Scored ${score}/${total} (${percentage}%).`,
    };

    onSaveAttempt(record);
    onSubmitSuccess?.();
  };

  // Reorder helper for Exercise 5
  const moveItem = (index: number, direction: 'up' | 'down') => {
    if (isSubmitted) return;
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= arrangedOrder.length) return;
    const updated = [...arrangedOrder];
    const [moved] = updated.splice(index, 1);
    updated.splice(newIndex, 0, moved);
    setArrangedOrder(updated);
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto rounded-2xl border border-student-border bg-white p-6 shadow-card space-y-6">
      {/* ── HEADER BANNER + AUDIO BAR ────────────────────────────────────── */}
      <div className="space-y-4 pb-4 border-b border-student-border">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-student-soft px-2 py-0.5 text-[10px] font-bold text-student-primary">
                EXERCISE {exercise.exNumber} • {exercise.levelBadge.toUpperCase()}
              </span>
              <span className="text-xs text-student-muted font-medium">{exercise.subtitle}</span>
            </div>
            <h2 className="text-lg font-bold text-student-ink">{exercise.title}</h2>
            <p className="text-xs text-student-muted">{exercise.instruction}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowTranscript(!showTranscript)}
              className="flex items-center gap-1.5 rounded-lg border border-student-border px-3 py-1.5 text-xs font-semibold text-student-muted hover:bg-slate-50 transition-colors"
            >
              {showTranscript ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              <span>{showTranscript ? 'Hide Transcript' : 'Show Transcript'}</span>
            </button>
          </div>
        </div>

        {/* Audio Player Bar */}
        <div className="rounded-xl border border-student-border bg-slate-50 p-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (isPlayingAudio) stopAudio();
                else playAudio(exercise.passage);
              }}
              className="flex items-center gap-2 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs transition-all"
            >
              {isPlayingAudio ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              <span>{isPlayingAudio ? 'Pause Narration' : 'Play Audio Recording'}</span>
            </button>
            <span className="text-xs text-student-muted">Listen attentively before submitting your answers.</span>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-white border border-student-border p-0.5 text-[11px] font-semibold text-student-muted">
            {(['0.75×', '1×', '1.25×'] as const).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => setAudioSpeed(spd)}
                className={`rounded px-1.5 py-0.5 transition-all ${
                  audioSpeed === spd ? 'bg-student-primary font-bold text-white shadow-card' : 'hover:text-student-ink'
                }`}
              >
                {spd}
              </button>
            ))}
          </div>
        </div>

        {/* Collapsible Transcript */}
        {showTranscript && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-900 space-y-1">
            <span className="font-bold text-amber-950 block">Spoken Audio Script:</span>
            <p className="leading-relaxed italic whitespace-pre-line">"{exercise.passage}"</p>
          </div>
        )}
      </div>

      {/* ── EXERCISE CONTENT BY TYPE ──────────────────────────────────────── */}

      {/* 1. FILL IN THE BLANKS (Exercise 4) */}
      {exercise.type === 'fill' && exercise.fillQuestions && (
        <div className="space-y-4 max-w-2xl mx-auto">
          {exercise.fillQuestions.map((q, idx) => {
            const userAns = fillInputs[q.id] || '';
            const isMatch = matchAnswer(userAns, q.acceptedAnswers);

            return (
              <div key={q.id} className="rounded-xl border border-student-border bg-white p-4 space-y-2.5 shadow-card">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-student-primary">Blank #{idx + 1}</span>
                  {isSubmitted && (
                    <span className={`font-bold flex items-center gap-1 ${isMatch ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {isMatch ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                      {isMatch ? 'Correct' : 'Needs Correction'}
                    </span>
                  )}
                </div>

                <div className="text-sm text-student-ink flex flex-wrap items-center gap-1.5 font-medium leading-relaxed">
                  <span>{q.promptPrefix}</span>
                  <input
                    type="text"
                    disabled={isSubmitted}
                    value={userAns}
                    onChange={(e) => setFillInputs((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    placeholder="type word here..."
                    className={`rounded-lg border px-3 py-1 text-sm font-semibold transition-all outline-hidden w-40 ${
                      isSubmitted
                        ? isMatch
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-200'
                          : 'border-rose-500 bg-rose-50 text-rose-950 ring-2 ring-rose-200'
                        : userAns.trim()
                        ? 'border-student-primary bg-student-soft/30 text-student-ink'
                        : 'border-student-border bg-slate-50 focus:border-student-primary focus:bg-white'
                    }`}
                  />
                  <span>{q.promptSuffix || ''}</span>
                </div>

                {isSubmitted && (
                  <div className="rounded-lg bg-slate-50 p-2.5 border border-student-border text-xs text-student-muted">
                    Expected: <strong className="text-emerald-700">{q.displayAnswer}</strong>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* 2. ARRANGE THE EVENTS (Exercise 5) */}
      {exercise.type === 'arrange' && exercise.orderItems && (
        <div className="space-y-4 max-w-2xl mx-auto">
          <p className="text-xs text-student-muted font-medium">
            Use the buttons to arrange Aman's activities in the order they occurred (1 = First, 6 = Last):
          </p>
          <div className="space-y-2">
            {arrangedOrder.map((itemId, idx) => {
              const item = exercise.orderItems!.find((it) => it.id === itemId);
              if (!item) return null;
              const isCorrectPos = exercise.correctOrder ? itemId === exercise.correctOrder[idx] : false;

              return (
                <div
                  key={itemId}
                  className={`flex items-center justify-between p-3 rounded-xl border text-xs font-semibold transition-all ${
                    isSubmitted
                      ? isCorrectPos
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                        : 'border-rose-500 bg-rose-50 text-rose-950'
                      : 'border-student-border bg-white hover:border-student-primary/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-student-primary text-[11px] font-bold text-white">
                      {idx + 1}
                    </span>
                    <span className="font-bold text-student-muted">[{item.id}]</span>
                    <span className="text-sm font-medium text-student-ink">{item.text}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {isSubmitted ? (
                      isCorrectPos ? (
                        <span className="flex items-center gap-1 text-emerald-700 font-bold">
                          <CheckCircle2 className="h-4 w-4" /> Correct Position
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-rose-700 font-bold">
                          <XCircle className="h-4 w-4" /> Position #{exercise.correctOrder!.indexOf(itemId) + 1}
                        </span>
                      )
                    ) : (
                      <>
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveItem(idx, 'up')}
                          className="p-1 rounded-md border border-student-border hover:bg-slate-100 disabled:opacity-30"
                          title="Move earlier"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === arrangedOrder.length - 1}
                          onClick={() => moveItem(idx, 'down')}
                          className="p-1 rounded-md border border-student-border hover:bg-slate-100 disabled:opacity-30"
                          title="Move later"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {isSubmitted && exercise.correctOrder && (
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-blue-950 space-y-1">
              <span className="font-bold block">Correct Sequence:</span>
              <p className="font-semibold text-blue-900">
                {exercise.correctOrder.join(' → ')} (Woke up early → Brushed teeth → Took bath → Prepared breakfast → Went to college → Completed homework)
              </p>
            </div>
          )}
        </div>
      )}

      {/* 3. QUESTION & ANSWER (Exercises 6, 7) */}
      {exercise.type === 'qa' && exercise.qaQuestions && (
        <div className="space-y-4 max-w-2xl mx-auto">
          {exercise.qaQuestions.map((q) => {
            const userAns = qaInputs[q.id] || '';
            const isMatch = matchAnswer(userAns, q.acceptedAnswers);

            return (
              <div key={q.id} className="rounded-xl border border-student-border bg-white p-4 space-y-2.5 shadow-card">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-student-primary">Question {q.id}</span>
                  {isSubmitted && (
                    <span className={`font-bold flex items-center gap-1 ${isMatch ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {isMatch ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                      {isMatch ? 'Correct' : 'Needs Review'}
                    </span>
                  )}
                </div>

                <h4 className="text-sm font-bold text-student-ink">{q.question}</h4>

                <input
                  type="text"
                  disabled={isSubmitted}
                  value={userAns}
                  onChange={(e) => setQaInputs((prev) => ({ ...prev, [q.id]: e.target.value }))}
                  placeholder="type your answer here..."
                  className={`w-full rounded-lg border px-3 py-2 text-sm font-semibold transition-all outline-hidden ${
                    isSubmitted
                      ? isMatch
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-200'
                        : 'border-rose-500 bg-rose-50 text-rose-950 ring-2 ring-rose-200'
                      : userAns.trim()
                      ? 'border-student-primary bg-student-soft/30 text-student-ink'
                      : 'border-student-border bg-slate-50 focus:border-student-primary focus:bg-white'
                  }`}
                />

                {isSubmitted && (
                  <div className="rounded-lg bg-slate-50 p-2.5 border border-student-border text-xs text-student-muted">
                    Expected Answer: <strong className="text-emerald-700">{q.displayAnswer}</strong>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* 4. MAIN IDEA & RECALL (Exercise 8) */}
      {exercise.type === 'main_idea' && exercise.mainIdeaMCQ && exercise.qaQuestions && (
        <div className="space-y-6 max-w-2xl mx-auto">
          {/* Main Idea MCQ */}
          <div className="rounded-xl border border-student-border bg-white p-4 space-y-3 shadow-card">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-student-primary">Part 1: Main Idea</span>
              {isSubmitted && (
                <span className={`font-bold ${mainIdeaChoice === exercise.mainIdeaMCQ.correctIndex ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {mainIdeaChoice === exercise.mainIdeaMCQ.correctIndex ? '✓ Correct' : '✗ Incorrect'}
                </span>
              )}
            </div>
            <h4 className="text-sm font-bold text-student-ink">{exercise.mainIdeaMCQ.question}</h4>

            <div className="space-y-2">
              {exercise.mainIdeaMCQ.options.map((opt, idx) => {
                const isSelected = mainIdeaChoice === idx;
                const isCorrect = idx === exercise.mainIdeaMCQ!.correctIndex;
                let style = 'border-student-border bg-slate-50/60 hover:border-student-primary/60 text-student-ink';
                if (isSubmitted) {
                  if (isCorrect) style = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-bold';
                  else if (isSelected) style = 'border-rose-500 bg-rose-50 text-rose-950';
                  else style = 'border-student-border bg-slate-50 text-slate-400 opacity-60';
                } else if (isSelected) {
                  style = 'border-student-primary bg-student-soft text-student-primary font-bold shadow-card ring-1 ring-student-primary/30';
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={isSubmitted}
                    onClick={() => setMainIdeaChoice(idx)}
                    className={`flex w-full items-center justify-between rounded-lg border p-2.5 text-xs text-left transition-all ${style}`}
                  >
                    <span>{opt}</span>
                    {isSubmitted ? (
                      <>
                        {isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                        {isSelected && !isCorrect && <XCircle className="h-4 w-4 text-rose-600" />}
                      </>
                    ) : (
                      <div className={`h-4 w-4 rounded-full border flex items-center justify-center ${isSelected ? 'border-student-primary bg-student-primary' : 'border-slate-300'}`}>
                        {isSelected && <div className="h-1.5 w-1.5 rounded-full bg-white" />}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Additional Detail Questions */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-student-muted">Part 2: Specific Details</h4>
            {exercise.qaQuestions.map((q) => {
              const userAns = qaInputs[q.id] || '';
              const isMatch = matchAnswer(userAns, q.acceptedAnswers);

              return (
                <div key={q.id} className="rounded-xl border border-student-border bg-white p-4 space-y-2 shadow-card">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-student-ink">{q.question}</span>
                    {isSubmitted && (
                      <span className={`font-bold ${isMatch ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {isMatch ? '✓ Correct' : '✗ Needs Review'}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    disabled={isSubmitted}
                    value={userAns}
                    onChange={(e) => setQaInputs((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    placeholder="type answer..."
                    className="w-full rounded-lg border border-student-border bg-slate-50 px-3 py-1.5 text-xs font-semibold focus:border-student-primary focus:bg-white outline-hidden"
                  />
                  {isSubmitted && (
                    <p className="text-[11px] text-slate-500">Expected: <strong className="text-emerald-700">{q.displayAnswer}</strong></p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. DETECT INCORRECT INFORMATION (Exercise 9) */}
      {exercise.type === 'detect' && exercise.detectItems && (
        <div className="space-y-3 max-w-2xl mx-auto">
          {exercise.detectItems.map((item) => {
            const chosen = detectAnswers[item.id];
            const hasChosen = typeof chosen === 'boolean';
            const isAnswerCorrect = chosen === item.isCorrect;

            return (
              <div key={item.id} className="rounded-xl border border-student-border bg-white p-3.5 space-y-2 shadow-card">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-student-primary">Statement {item.id}</span>
                  {isSubmitted && (
                    <span className={`font-bold ${isAnswerCorrect ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {isAnswerCorrect ? '✓ Correct' : '✗ Incorrect Evaluation'}
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold text-student-ink">"{item.statement}"</p>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={isSubmitted}
                    onClick={() => setDetectAnswers((prev) => ({ ...prev, [item.id]: true }))}
                    className={`flex-1 py-1.5 px-3 rounded-lg border text-xs font-bold transition-all ${
                      chosen === true
                        ? isSubmitted
                          ? item.isCorrect
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                            : 'border-rose-500 bg-rose-50 text-rose-950'
                          : 'border-student-primary bg-student-soft text-student-primary'
                        : 'border-student-border bg-slate-50 text-student-muted hover:bg-slate-100'
                    }`}
                  >
                    ✓ Correct
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitted}
                    onClick={() => setDetectAnswers((prev) => ({ ...prev, [item.id]: false }))}
                    className={`flex-1 py-1.5 px-3 rounded-lg border text-xs font-bold transition-all ${
                      chosen === false
                        ? isSubmitted
                          ? !item.isCorrect
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                            : 'border-rose-500 bg-rose-50 text-rose-950'
                          : 'border-student-primary bg-student-soft text-student-primary'
                        : 'border-student-border bg-slate-50 text-student-muted hover:bg-slate-100'
                    }`}
                  >
                    ✗ Incorrect
                  </button>
                </div>

                {isSubmitted && (
                  <p className="text-[11px] text-blue-900 bg-blue-50/70 p-2 rounded-lg border border-blue-200">
                    💡 {item.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* 6. TAKE NOTES TABLE (Exercise 10) */}
      {exercise.type === 'notes' && exercise.noteItems && (
        <div className="max-w-2xl mx-auto rounded-xl border border-student-border bg-white overflow-hidden shadow-card">
          <div className="bg-slate-50 px-4 py-2.5 border-b border-student-border flex items-center justify-between text-xs font-bold text-student-muted">
            <span>Information Field</span>
            <span>Your Note Answer</span>
          </div>
          <div className="divide-y divide-student-border">
            {exercise.noteItems.map((item) => {
              const userAns = noteInputs[item.id] || '';
              const isMatch = matchAnswer(userAns, item.acceptedAnswers);

              return (
                <div key={item.id} className="p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-student-ink">{item.label}</span>
                    {isSubmitted && (
                      <span className={`font-bold ${isMatch ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {isMatch ? '✓ Verified' : '✗ Incorrect'}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    disabled={isSubmitted}
                    value={userAns}
                    onChange={(e) => setNoteInputs((prev) => ({ ...prev, [item.id]: e.target.value }))}
                    placeholder="fill note detail..."
                    className="w-full rounded-lg border border-student-border bg-slate-50 px-3 py-1.5 text-xs font-semibold focus:border-student-primary focus:bg-white outline-hidden"
                  />
                  {isSubmitted && (
                    <p className="text-[11px] text-slate-500">Expected: <strong className="text-emerald-700">{item.displayAnswer}</strong></p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 7. UNDERSTAND A PROBLEM (Exercise 11) */}
      {exercise.type === 'problem' && exercise.qaQuestions && (
        <div className="space-y-4 max-w-2xl mx-auto">
          {exercise.qaQuestions.map((q) => {
            const userAns = qaInputs[q.id] || '';
            const isMatch = matchAnswer(userAns, q.acceptedAnswers);

            return (
              <div key={q.id} className="rounded-xl border border-student-border bg-white p-4 space-y-2 shadow-card">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-student-ink">{q.id}. {q.question}</span>
                  {isSubmitted && (
                    <span className={`font-bold ${isMatch ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {isMatch ? '✓ Correct' : '✗ Needs Review'}
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  disabled={isSubmitted}
                  value={userAns}
                  onChange={(e) => setQaInputs((prev) => ({ ...prev, [q.id]: e.target.value }))}
                  placeholder="type answer..."
                  className="w-full rounded-lg border border-student-border bg-slate-50 px-3 py-2 text-xs font-semibold focus:border-student-primary focus:bg-white outline-hidden"
                />
                {isSubmitted && (
                  <p className="text-[11px] text-slate-500">Expected: <strong className="text-emerald-700">{q.displayAnswer}</strong></p>
                )}
              </div>
            );
          })}

          {/* Reflection Question */}
          <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 space-y-2">
            <span className="text-xs font-bold text-blue-950 block">6. {exercise.reflectionPrompt}</span>
            <textarea
              disabled={isSubmitted}
              value={reflectionText}
              onChange={(e) => setReflectionText(e.target.value)}
              rows={3}
              placeholder="In your own words, what would you have done in his situation?..."
              className="w-full rounded-lg border border-student-border bg-white p-2.5 text-xs text-student-ink outline-hidden focus:border-student-primary"
            />
            {isSubmitted && (
              <p className="text-[11px] text-blue-900 bg-white p-2 rounded-lg border border-blue-200">
                💡 <strong>Model Perspective:</strong> "{exercise.modelAnswer}"
              </p>
            )}
          </div>
        </div>
      )}

      {/* 8. RESPOND APPROPRIATELY (Exercise 12) */}
      {exercise.type === 'respond' && exercise.situations && (
        <div className="space-y-4 max-w-2xl mx-auto">
          {exercise.situations.map((sit) => {
            const chosen = situationChoices[sit.id];
            const hasChosen = typeof chosen === 'number';
            const isCorrect = chosen === sit.correctIndex;

            return (
              <div key={sit.id} className="rounded-xl border border-student-border bg-white p-4 space-y-3 shadow-card">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-student-primary">Situation {sit.id} ({sit.speaker})</span>
                  {isSubmitted && (
                    <span className={`font-bold ${isCorrect ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {isCorrect ? '✓ Correct Response' : '✗ Inappropriate'}
                    </span>
                  )}
                </div>
                <p className="text-sm font-bold text-student-ink bg-slate-50 p-3 rounded-lg border border-student-border">
                  {sit.situation}
                </p>

                <div className="space-y-2">
                  {sit.options.map((opt, idx) => {
                    const isSelected = chosen === idx;
                    const isOptCorrect = idx === sit.correctIndex;
                    let style = 'border-student-border bg-slate-50/60 hover:border-student-primary/60 text-student-ink';
                    if (isSubmitted) {
                      if (isOptCorrect) style = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-bold';
                      else if (isSelected) style = 'border-rose-500 bg-rose-50 text-rose-950';
                      else style = 'border-student-border bg-slate-50 text-slate-400 opacity-60';
                    } else if (isSelected) {
                      style = 'border-student-primary bg-student-soft text-student-primary font-bold shadow-card ring-1 ring-student-primary/30';
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={isSubmitted}
                        onClick={() => setSituationChoices((prev) => ({ ...prev, [sit.id]: idx }))}
                        className={`flex w-full items-center justify-between rounded-lg border p-2.5 text-xs text-left transition-all ${style}`}
                      >
                        <span>{opt}</span>
                        {isSubmitted ? (
                          <>
                            {isOptCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                            {isSelected && !isOptCorrect && <XCircle className="h-4 w-4 text-rose-600" />}
                          </>
                        ) : (
                          <div className={`h-4 w-4 rounded-full border flex items-center justify-center ${isSelected ? 'border-student-primary bg-student-primary' : 'border-slate-300'}`}>
                            {isSelected && <div className="h-1.5 w-1.5 rounded-full bg-white" />}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {isSubmitted && (
                  <p className="text-[11px] text-blue-900 bg-blue-50/70 p-2 rounded-lg border border-blue-200">
                    💡 {sit.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* 9. RECONSTRUCT THE CONVERSATION (Exercise 13) */}
      {exercise.type === 'reconstruct' && exercise.qaQuestions && (
        <div className="space-y-4 max-w-2xl mx-auto">
          {exercise.qaQuestions.map((q) => {
            const userAns = qaInputs[q.id] || '';
            const isMatch = matchAnswer(userAns, q.acceptedAnswers);

            return (
              <div key={q.id} className="rounded-xl border border-student-border bg-white p-4 space-y-2 shadow-card">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-student-ink">{q.id}. {q.question}</span>
                  {isSubmitted && (
                    <span className={`font-bold ${isMatch ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {isMatch ? '✓ Correct' : '✗ Needs Review'}
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  disabled={isSubmitted}
                  value={userAns}
                  onChange={(e) => setQaInputs((prev) => ({ ...prev, [q.id]: e.target.value }))}
                  placeholder="type answer..."
                  className="w-full rounded-lg border border-student-border bg-slate-50 px-3 py-2 text-xs font-semibold focus:border-student-primary focus:bg-white outline-hidden"
                />
                {isSubmitted && (
                  <p className="text-[11px] text-slate-500">Expected: <strong className="text-emerald-700">{q.displayAnswer}</strong></p>
                )}
              </div>
            );
          })}

          {/* Conversation Summary Textarea */}
          <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 space-y-2">
            <span className="text-xs font-bold text-blue-950 block">7. {exercise.reflectionPrompt}</span>
            <textarea
              disabled={isSubmitted}
              value={reflectionText}
              onChange={(e) => setReflectionText(e.target.value)}
              rows={4}
              placeholder="In your own words, summarize the customer service interaction..."
              className="w-full rounded-lg border border-student-border bg-white p-3 text-xs text-student-ink outline-hidden focus:border-student-primary"
            />
            {isSubmitted && (
              <p className="text-[11px] text-blue-900 bg-white p-2.5 rounded-lg border border-blue-200">
                💡 <strong>Model Summary:</strong> "{exercise.modelAnswer}"
              </p>
            )}
          </div>
        </div>
      )}

      {/* ── FOOTER ACTIONS & SUBMISSION BAR ──────────────────────────────── */}
      <div className="rounded-xl border border-student-border bg-slate-50 p-4 flex items-center justify-between max-w-2xl mx-auto">
        <div className="space-y-0.5">
          {isSubmitted ? (
            <>
              <span className="text-xs font-bold text-student-ink">
                Completed: {score} of {total} items correct
              </span>
              <p className="text-[11px] font-bold text-emerald-700">
                Score: {score} / {total} ({percentage}%)
              </p>
            </>
          ) : (
            <>
              <span className="text-xs font-bold text-student-ink">
                {exercise.title}
              </span>
              <p className="text-[11px] text-student-muted">
                {isComplete ? 'All questions answered! Click Submit to verify.' : 'Answer all questions to enable submission.'}
              </p>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-student-border px-3 py-1.5 text-xs font-semibold text-student-muted hover:bg-white transition-colors"
          >
            Reset
          </button>

          <button
            type="button"
            disabled={!isComplete || isSubmitted}
            onClick={handleSubmit}
            className={`flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold shadow-xs transition-all ${
              isSubmitted
                ? 'bg-emerald-600 text-white cursor-default'
                : 'bg-student-primary text-white hover:bg-student-primary-hover disabled:opacity-40 cursor-pointer'
            }`}
          >
            <CheckCheck className="h-3.5 w-3.5" />
            <span>{isSubmitted ? '✓ Submitted & Saved' : 'Submit Answers'}</span>
          </button>

          {isSubmitted && (
            isLastExercise ? (
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  onSaveAndExit?.();
                }}
                className="flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs transition-all animate-in fade-in cursor-pointer"
                title="Save and exit, marking Active Listening Done in dashboard"
              >
                <span>Save &amp; Exit</span>
                <CheckCircle2 className="h-3.5 w-3.5" />
              </button>
            ) : onNext ? (
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  onNext();
                }}
                className="flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs transition-all animate-in fade-in cursor-pointer"
                title="Start Next Exercise"
              >
                <span>Next Exercise</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : null
          )}
        </div>
      </div>
    </div>
  );
}
