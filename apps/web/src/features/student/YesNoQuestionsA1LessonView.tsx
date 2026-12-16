import { useEffect, useState } from 'react';
import { NextLessonButton } from './LessonSaveExitFooter';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  HelpCircle,
  KeyRound,
  Layers,
  ListChecks,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { LessonContentGate } from './content/LessonContentGate';
import type { YesNoQuestionsA1DataContent } from './content/types/yesNoQuestionsA1Data';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/a1_u05_yes_no_questions).
// Original import, kept for reference:
// import {
//   HELPING_VERBS_TABLE,
//   SHORT_ANSWER_TABLE,
//   YES_NO_INTRO_EXAMPLES,
//   YES_NO_MCQS,
//   YES_NO_STRUCTURE_SECTIONS,
// } from './yesNoQuestionsA1Data';

export interface YesNoQuestionsCompletionPayload {
  score: number;
  total: number;
  errors: Array<{ prompt: string; given: string | null; correct: string | null }>;
}

interface YesNoQuestionsA1LessonViewProps {
  onBackToDashboard: () => void;
  onLessonCompleted?: (payload: YesNoQuestionsCompletionPayload) => void;
  initialMode?: 'study' | 'assessment';
}

function YesNoQuestionsA1LessonViewContent({
  onBackToDashboard,
  onLessonCompleted,
  initialMode = 'study',
  content,
}: YesNoQuestionsA1LessonViewProps & { content: YesNoQuestionsA1LessonViewBlocks }) {
  const { HELPING_VERBS_TABLE, SHORT_ANSWER_TABLE, YES_NO_INTRO_EXAMPLES, YES_NO_MCQS, YES_NO_STRUCTURE_SECTIONS } = content;
  const [audioSpeed, setAudioSpeed] = useState<'0.75×' | '1×' | '1.25×'>('1×');
  const [playingAudioKey, setPlayingAudioKey] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<number, 'A' | 'B' | 'C' | 'D'>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (initialMode === 'assessment') {
      const timer = setTimeout(() => {
        const el = document.getElementById('assessment-section');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [initialMode]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopAudio = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setPlayingAudioKey(null);
  };

  const speakText = (text: string, key: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (playingAudioKey === key) {
      setPlayingAudioKey(null);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = audioSpeed === '0.75×' ? 0.72 : audioSpeed === '1.25×' ? 1.15 : 0.92;
    utterance.onstart = () => setPlayingAudioKey(key);
    utterance.onend = () => setPlayingAudioKey(null);
    utterance.onerror = () => setPlayingAudioKey(null);
    window.speechSynthesis.speak(utterance);
  };

  const totalQuestions = YES_NO_MCQS.length;
  const totalAttempted = Object.keys(answers).length;
  const totalScore = YES_NO_MCQS.reduce(
    (sum, q) => sum + (answers[q.id] === q.correctOption ? 1 : 0),
    0,
  );
  const percentage = Math.round((totalScore / totalQuestions) * 100);

  const handleReset = () => {
    stopAudio();
    setAnswers({});
    setSubmitted(false);
  };

  const handleSubmit = () => {
    if (totalAttempted < totalQuestions) return;
    setSubmitted(true);
  };

  const handleSaveAndExit = () => {
    if (!submitted) return;
    stopAudio();
    const errors: YesNoQuestionsCompletionPayload['errors'] = [];
    for (const q of YES_NO_MCQS) {
      const given = answers[q.id];
      if (given !== q.correctOption) {
        const givenText = q.options.find((o) => o.id === given)?.text ?? null;
        const correctText = q.options.find((o) => o.id === q.correctOption)?.text ?? '';
        errors.push({
          prompt: `Q${q.id}. ${q.question}`,
          given: given ? `${given}) ${givenText}` : null,
          correct: `${q.correctOption}) ${correctText}`,
        });
      }
    }
    if (onLessonCompleted) {
      onLessonCompleted({ score: totalScore, total: totalQuestions, errors });
    } else {
      onBackToDashboard();
    }
  };

  return (
    <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="mx-auto max-w-5xl space-y-6 pb-12">
        {/* ── HEADER BAR ── */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-student-border bg-white px-5 py-4 shadow-xs">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                stopAudio();
                onBackToDashboard();
              }}
              className="flex items-center gap-1.5 rounded-xl border border-student-border bg-slate-50 px-3 py-1.5 text-xs font-bold text-student-ink hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Dashboard</span>
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-student-primary">
                <span>Level A1 Foundation · Questions And Answers</span>
              </div>
              <h1 className="truncate text-base font-extrabold text-student-ink sm:text-xl">
                Yes/No Questions in English (हाँ / नहीं वाले प्रश्न)
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-student-muted">Audio</span>
              {(['0.75×', '1×', '1.25×'] as const).map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setAudioSpeed(sp)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                    audioSpeed === sp
                      ? 'bg-student-primary text-white'
                      : 'border border-student-border bg-slate-50 text-student-muted hover:bg-slate-100'
                  }`}
                >
                  {sp}
                </button>
              ))}
            </div>
            <span className="rounded-full bg-student-soft px-3 py-1 text-xs font-bold text-student-primary tabular-nums">
              {totalAttempted}/{totalQuestions}
            </span>
          </div>
        </div>

        {/* ── INSTRUCTIONS BOX ── */}
        <div className="rounded-2xl border border-student-border bg-white p-5 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-student-ink text-white text-xs font-black">
                i
              </span>
              <h2 className="text-sm font-black uppercase tracking-wider text-student-ink">
                Instructions (महत्वपूर्ण निर्देश)
              </h2>
            </div>
            <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-bold text-student-ink">
              Read before starting (शुरू करने से पहले पढ़ें)
            </span>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 text-xs text-student-ink">
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/50 p-3">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-student-ink text-[11px] font-black text-white">
                1
              </span>
              <p className="font-medium leading-relaxed">
                Read Sections 1 to 7 covering helping verbs, structures with Is/Am/Are, Do/Does, Did, Can/Will, and short Yes/No answers.
              </p>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/50 p-3">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-student-ink text-[11px] font-black text-white">
                2
              </span>
              <p className="font-medium leading-relaxed">
                Attempt all 20 MCQs in the Practice Test, click <strong>Submit Practice Test</strong>, then click <strong>Save &amp; Exit</strong> to mark Done.
              </p>
            </div>
          </div>
        </div>

        {/* ── 1. WHAT ARE YES/NO QUESTIONS? ── */}
        <section className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-student-soft text-student-primary">
              <HelpCircle className="h-4 w-4" />
            </div>
            <h2 className="text-base font-extrabold text-student-ink sm:text-lg">
              1. What are Yes/No Questions?
            </h2>
          </div>

          <div className="rounded-xl border border-student-primary/25 bg-student-soft/50 p-4 space-y-1.5 text-sm">
            <p className="font-semibold text-student-ink">
              Yes/No questions are questions whose answers are usually Yes or No.
            </p>
            <p className="font-medium text-student-primary">
              Yes/No Questions वे सवाल होते हैं जिनका जवाब हम आमतौर पर हाँ (Yes) या नहीं (No) में देते हैं।
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-student-muted">Examples:</h3>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {YES_NO_INTRO_EXAMPLES.map((ex, idx) => {
                const k = `intro-ex-${idx}`;
                const active = playingAudioKey === k;
                return (
                  <button
                    key={ex.en}
                    type="button"
                    onClick={() => speakText(ex.en, k)}
                    className={`flex items-start justify-between gap-2 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-student-primary bg-student-soft'
                        : 'border-slate-200 bg-slate-50/50 hover:bg-student-soft/40'
                    }`}
                  >
                    <div className="text-xs sm:text-sm">
                      <p className="font-bold text-student-ink">{ex.en}</p>
                      <p className="text-student-muted mt-0.5">– {ex.hi}</p>
                    </div>
                    <Volume2 className={`h-4 w-4 shrink-0 mt-0.5 ${active ? 'text-student-primary' : 'text-slate-400'}`} />
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── 2. HOW TO MAKE YES/NO QUESTIONS? ── */}
        <section className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-student-soft text-student-primary">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-student-ink sm:text-lg">
                2. How to Make Yes/No Questions?
              </h2>
              <p className="text-xs text-student-muted">We generally start these questions with helping verbs.</p>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-student-muted">
                <tr>
                  <th className="px-4 py-2.5">Helping Verb</th>
                  <th className="px-4 py-2.5">Hindi Meaning</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {HELPING_VERBS_TABLE.map((row) => (
                  <tr key={row.verb} className="hover:bg-slate-50/70">
                    <td className="px-4 py-2 font-extrabold text-student-primary">{row.verb}</td>
                    <td className="px-4 py-2 font-medium text-student-ink">{row.hindi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ── SECTIONS 3, 4, 5, 6 ── */}
        {YES_NO_STRUCTURE_SECTIONS.map((sec) => (
          <section
            key={sec.number}
            className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-xs space-y-4"
          >
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-student-soft text-xs font-black text-student-primary">
                {sec.number}
              </div>
              <h2 className="text-base font-extrabold text-student-ink sm:text-lg">
                {sec.number}. {sec.title}
              </h2>
            </div>

            <div className="rounded-xl border border-student-primary/25 bg-student-soft/50 px-4 py-3 text-xs sm:text-sm">
              <span className="font-extrabold text-student-primary">Structure: </span>
              <span className="font-bold text-student-ink">{sec.structure}</span>
            </div>

            {sec.notes && sec.notes.length > 0 && (
              <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm font-medium text-student-ink">
                {sec.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            )}

            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-student-muted">Examples:</h3>
              <div className="grid gap-2 sm:grid-cols-2">
                {sec.examples.map((ex, idx) => {
                  const k = `sec-${sec.number}-ex-${idx}`;
                  const active = playingAudioKey === k;
                  return (
                    <button
                      key={ex.en}
                      type="button"
                      onClick={() => speakText(ex.en, k)}
                      className={`flex items-start justify-between gap-2 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-student-primary bg-student-soft'
                          : 'border-slate-200 bg-slate-50/50 hover:bg-student-soft/40'
                      }`}
                    >
                      <div className="text-xs sm:text-sm">
                        <p className="font-bold text-student-ink">
                          {idx + 1}. {ex.en}
                        </p>
                        <p className="text-student-muted mt-0.5">– {ex.hi}</p>
                      </div>
                      <Volume2 className={`h-4 w-4 shrink-0 mt-0.5 ${active ? 'text-student-primary' : 'text-slate-400'}`} />
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        ))}

        {/* ── 7. HOW TO ANSWER YES/NO QUESTIONS? ── */}
        <section className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-student-soft text-xs font-black text-student-primary">
              7
            </div>
            <h2 className="text-base font-extrabold text-student-ink sm:text-lg">
              7. How to Answer Yes/No Questions?
            </h2>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-student-muted">
                <tr>
                  <th className="px-4 py-2.5">Question</th>
                  <th className="px-4 py-2.5">Yes Answer</th>
                  <th className="px-4 py-2.5">No Answer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {SHORT_ANSWER_TABLE.map((row) => (
                  <tr key={row.question} className="hover:bg-slate-50/70">
                    <td className="px-4 py-2.5 font-bold text-student-ink">{row.question}</td>
                    <td className="px-4 py-2.5 font-semibold text-emerald-700">{row.yesAnswer}</td>
                    <td className="px-4 py-2.5 font-semibold text-rose-700">{row.noAnswer}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ── PRACTICE TEST – YES/NO QUESTIONS (20 MCQs) ── */}
        <section id="assessment-section" data-assessment-section="true" className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-student-soft text-student-primary">
                <BookOpen className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-student-ink sm:text-lg">
                  Practice Test – Yes/No Questions
                </h2>
                <p className="text-xs text-student-muted">
                  20 MCQs · Beginner Level · Choose the correct option ({totalAttempted}/{totalQuestions} answered)
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3.5">
            {YES_NO_MCQS.map((q) => {
              const chosen = answers[q.id];
              const isCorrect = submitted && chosen === q.correctOption;
              return (
                <div
                  key={q.id}
                  className={`rounded-xl border p-4 space-y-2.5 ${
                    submitted
                      ? isCorrect
                        ? 'border-emerald-300 bg-emerald-50/40'
                        : 'border-rose-300 bg-rose-50/40'
                      : 'border-slate-200 bg-slate-50/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-student-ink">
                      {q.id}. {q.question}
                    </p>
                    {submitted && (
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                          isCorrect ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                        }`}
                      >
                        {isCorrect ? 'Correct' : `Ans: ${q.correctOption}`}
                      </span>
                    )}
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                    {q.options.map((opt) => {
                      const active = chosen === opt.id;
                      const showRight = submitted && opt.id === q.correctOption;
                      const showWrong = submitted && active && opt.id !== q.correctOption;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={submitted}
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))}
                          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-bold transition-all cursor-pointer disabled:cursor-default ${
                            showRight
                              ? 'border-emerald-500 bg-emerald-100 text-emerald-900'
                              : showWrong
                                ? 'border-rose-500 bg-rose-100 text-rose-900'
                                : active
                                  ? 'border-student-primary bg-student-soft text-student-ink ring-1 ring-student-primary'
                                  : 'border-slate-200 bg-white text-student-ink hover:border-slate-300'
                          }`}
                        >
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[11px] font-black ${
                              active ? 'bg-student-primary text-white' : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {active ? <Check className="h-3 w-3" /> : opt.id}
                          </span>
                          <span>
                            {opt.id}) {opt.text}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── SUBMIT GATE / RESULT BANNER + ANSWER KEY + SAVE & EXIT ── */}
        {!submitted ? (
          <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-extrabold text-student-ink">
                <ListChecks className="h-4 w-4 text-student-primary" />
                <span>Attempt All 20 MCQs to Submit</span>
              </div>
              <p className="text-xs text-student-muted">
                {totalAttempted === totalQuestions
                  ? 'All 20 questions answered! Click Submit to see your score and unlock Save & Exit.'
                  : `${totalQuestions - totalAttempted} question(s) remaining.`}
              </p>
            </div>
            <button
              type="button"
              disabled={totalAttempted < totalQuestions}
              onClick={handleSubmit}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-student-primary px-6 py-3 text-sm font-bold text-white hover:bg-student-primary-hover transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Submit Practice Test ({totalAttempted}/{totalQuestions})</span>
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-student-primary p-6 text-white shadow-md">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-white">
                    <Award className="h-8 w-8" />
                  </div>
                  <div>
                    <span className="text-xs font-bold tracking-wider uppercase text-emerald-100">
                      Practice Test Submitted
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black">
                      Total Score: {totalScore} of {totalQuestions} ({percentage}%)
                    </h3>
                    <p className="text-xs text-emerald-100 mt-0.5">
                      Click Save &amp; Exit to record your score and mark Yes And No Questions done in your dashboard.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/20 px-4 py-2 text-xs font-bold text-white hover:bg-white/30 transition-all cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Try Again</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveAndExit}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white px-5 py-2.5 text-xs font-black text-emerald-900 hover:bg-emerald-50 transition-all shadow-md cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span>Save &amp; Exit (Mark Lesson Done)</span>
                  </button>
                  <NextLessonButton onBeforeNavigate={handleSaveAndExit} />
                </div>
              </div>
            </div>

            <section className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-xs space-y-3">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-student-soft text-student-primary">
                  <KeyRound className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-student-ink sm:text-lg">Answer Key</h2>
                  <p className="text-xs text-student-muted">Revealed after submitting all 20 MCQs</p>
                </div>
              </div>
              <p className="text-xs sm:text-sm font-bold text-student-primary">
                {YES_NO_MCQS.map((q) => `${q.id}-${q.correctOption}`).join(', ')}.
              </p>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}


type YesNoQuestionsA1LessonViewBlocks = YesNoQuestionsA1DataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function YesNoQuestionsA1LessonView(props: YesNoQuestionsA1LessonViewProps) {
  return (
    <LessonContentGate<YesNoQuestionsA1LessonViewBlocks> lessonKey="a1_u05_yes_no_questions">
      {(content) => <YesNoQuestionsA1LessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
