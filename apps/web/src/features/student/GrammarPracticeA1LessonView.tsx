import { useState } from 'react';
import { NextLessonButton } from './LessonSaveExitFooter';
import {
  ArrowLeft,
  Award,
  Check,
  CheckCircle2,
  KeyRound,
  ListChecks,
  RotateCcw,
} from 'lucide-react';
import {
  ALL_GRAMMAR_PRACTICE_QUESTIONS,
  GRAMMAR_PRACTICE_SECTIONS,
  type OptionKey,
} from './grammarPracticeA1Data';

export interface GrammarPracticeCompletionPayload {
  score: number;
  total: number;
  errors: Array<{ prompt: string; given: string | null; correct: string | null }>;
}

interface GrammarPracticeA1LessonViewProps {
  onBackToDashboard: () => void;
  onLessonCompleted?: (payload: GrammarPracticeCompletionPayload) => void;
  initialMode?: 'study' | 'assessment';
}

export function GrammarPracticeA1LessonView({
  onBackToDashboard,
  onLessonCompleted,
  initialMode = 'study',
}: GrammarPracticeA1LessonViewProps) {
  const [answers, setAnswers] = useState<Record<number, OptionKey>>({});
  const [submitted, setSubmitted] = useState(false);

  const totalQuestions = ALL_GRAMMAR_PRACTICE_QUESTIONS.length;
  const totalAttempted = Object.keys(answers).length;
  const totalScore = ALL_GRAMMAR_PRACTICE_QUESTIONS.reduce(
    (sum, q) => sum + (answers[q.id] === q.correctOption ? 1 : 0),
    0,
  );
  const percentage = Math.round((totalScore / totalQuestions) * 100);

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  const handleSubmitAll = () => {
    if (totalAttempted < totalQuestions) return;
    setSubmitted(true);
  };

  const handleSaveAndExit = () => {
    if (!submitted) return;
    const errors: GrammarPracticeCompletionPayload['errors'] = [];
    for (const q of ALL_GRAMMAR_PRACTICE_QUESTIONS) {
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
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e7e9ef] bg-white px-5 py-4 shadow-xs">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToDashboard}
              className="flex items-center gap-1.5 rounded-xl border border-[#e2e4ea] bg-slate-50 px-3 py-1.5 text-xs font-bold text-[#3b4154] hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Dashboard</span>
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#5555d9]">
                <span>Level A1 Foundation · Daily Life &amp; Basic Grammar</span>
              </div>
              <h1 className="truncate text-base font-extrabold text-[#202438] sm:text-xl">
                Grammar Practice (35-Question Assessment)
              </h1>
            </div>
          </div>

          <span className="rounded-full bg-[#eeedff] px-3 py-1 text-xs font-bold text-[#5555d9] tabular-nums">
            {totalAttempted}/{totalQuestions} attempted
          </span>
        </div>

        {/* ── INSTRUCTIONS BOX ── */}
        <div className="rounded-2xl border border-[#e7e9ef] bg-white p-5 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#202438] text-white text-xs font-black">
                i
              </span>
              <h2 className="text-sm font-black uppercase tracking-wider text-[#202438]">
                Instructions (महत्वपूर्ण निर्देश)
              </h2>
            </div>
            <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-bold text-[#3b4154]">
              7 Grammar Sections · 35 Questions
            </span>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 text-xs text-[#202438]">
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/50 p-3">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#202438] text-[11px] font-black text-white">
                1
              </span>
              <p className="font-medium leading-relaxed">
                Attempt all 35 questions across Sections 1 to 7 (Have/Has, There Is/Are, Singular &amp; Plural, Adjectives, Prepositions of Place, Mixed Grammar, Correct Sentence).
              </p>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/50 p-3">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#202438] text-[11px] font-black text-white">
                2
              </span>
              <p className="font-medium leading-relaxed">
                Click <strong>Submit Practice ({totalAttempted}/{totalQuestions})</strong> at the bottom once all questions are answered, then click <strong>Save &amp; Exit</strong> to mark Done.
              </p>
            </div>
          </div>
        </div>

        {/* ── SECTIONS 1 TO 7 ── */}
        {GRAMMAR_PRACTICE_SECTIONS.map((sec, idx) => {
          const secAnswered = sec.questions.filter((q) => answers[q.id] !== undefined).length;
          const secScore = sec.questions.reduce(
            (sum, q) => sum + (answers[q.id] === q.correctOption ? 1 : 0),
            0,
          );

          return (
            <section
              key={sec.sectionNumber}
              id={idx === 0 ? 'assessment-section' : undefined}
              data-assessment-section={idx === 0 ? 'true' : undefined}
              className="rounded-2xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-xs space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#eeedff] text-xs font-black text-[#5555d9]">
                    {sec.sectionNumber}
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-[#202438] sm:text-lg">
                      {sec.sectionNumber}. {sec.title}
                    </h2>
                    <p className="text-xs text-[#73798b]">
                      Questions Q{sec.questions[0].id}–Q{sec.questions[sec.questions.length - 1].id}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    submitted
                      ? 'bg-emerald-50 text-emerald-700'
                      : secAnswered === sec.questions.length
                        ? 'bg-[#eeedff] text-[#5555d9]'
                        : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {submitted
                    ? `Score: ${secScore}/${sec.questions.length}`
                    : `${secAnswered}/${sec.questions.length} answered`}
                </span>
              </div>

              <div className="space-y-3.5">
                {sec.questions.map((q) => {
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
                        <p className="text-sm font-bold text-[#202438]">
                          Q{q.id}. {q.question}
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
                                      ? 'border-[#5555d9] bg-[#eeedff] text-[#202438] ring-1 ring-[#5555d9]'
                                      : 'border-slate-200 bg-white text-[#3b4154] hover:border-slate-300'
                              }`}
                            >
                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[11px] font-black ${
                                  active ? 'bg-[#5555d9] text-white' : 'bg-slate-100 text-slate-600'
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
          );
        })}

        {/* ── SUBMIT GATE / FINAL RESULT + ANSWER KEY + SAVE & EXIT ── */}
        {!submitted ? (
          <div className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#202438]">
                <ListChecks className="h-4 w-4 text-[#5555d9]" />
                <span>Complete All 35 Questions to Submit</span>
              </div>
              <p className="text-xs text-[#5a6072]">
                {totalAttempted === totalQuestions
                  ? 'All 35 questions answered! Click Submit to check your score and unlock Save & Exit.'
                  : `${totalQuestions - totalAttempted} question(s) remaining across Sections 1–7.`}
              </p>
            </div>
            <button
              type="button"
              disabled={totalAttempted < totalQuestions}
              onClick={handleSubmitAll}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5555d9] px-6 py-3 text-sm font-bold text-white hover:bg-[#4343c4] transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Submit Practice ({totalAttempted}/{totalQuestions})</span>
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-700 p-6 text-white shadow-md">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-white">
                    <Award className="h-8 w-8" />
                  </div>
                  <div>
                    <span className="text-xs font-bold tracking-wider uppercase text-emerald-100">
                      Grammar Practice Submitted
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black">
                      Total Score: {totalScore} of {totalQuestions} ({percentage}%)
                    </h3>
                    <p className="text-xs text-emerald-100 mt-0.5">
                      Click Save &amp; Exit to record your score and mark Grammar Practice done in the dashboard.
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

            <section className="rounded-2xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#eeedff] text-[#5555d9]">
                  <KeyRound className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-[#202438] sm:text-lg">Answer Key</h2>
                  <p className="text-xs text-[#73798b]">Complete answers for all 7 grammar practice sections</p>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 text-xs">
                {GRAMMAR_PRACTICE_SECTIONS.map((sec) => (
                  <div
                    key={sec.sectionNumber}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-1"
                  >
                    <h4 className="font-extrabold text-[#202438]">
                      {sec.sectionNumber}. {sec.title}
                    </h4>
                    <p className="font-bold text-[#0c7a59]">Answers: {sec.answerSummary}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}

