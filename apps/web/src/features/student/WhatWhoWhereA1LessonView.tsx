import { useEffect, useState } from 'react';
import { NextLessonButton } from './LessonSaveExitFooter';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  KeyRound,
  Layers,
  ListChecks,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  WH_DIFFERENCE_ROWS,
  WH_PRACTICE_CHOICES,
  WH_PRACTICE_ITEMS,
  WH_WORD_SECTIONS,
} from './whatWhoWhereA1Data';

export interface WhatWhoWhereCompletionPayload {
  score: number;
  total: number;
  errors: Array<{ prompt: string; given: string | null; correct: string | null }>;
}

interface WhatWhoWhereA1LessonViewProps {
  onBackToDashboard: () => void;
  onLessonCompleted?: (payload: WhatWhoWhereCompletionPayload) => void;
  initialMode?: 'study' | 'assessment';
}

export function WhatWhoWhereA1LessonView({
  onBackToDashboard,
  onLessonCompleted,
  initialMode = 'study',
}: WhatWhoWhereA1LessonViewProps) {
  const [audioSpeed, setAudioSpeed] = useState<'0.75×' | '1×' | '1.25×'>('1×');
  const [playingAudioKey, setPlayingAudioKey] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<number, 'What' | 'Who' | 'Where'>>({});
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

  const totalQuestions = WH_PRACTICE_ITEMS.length;
  const totalAttempted = Object.keys(answers).length;
  const totalScore = WH_PRACTICE_ITEMS.reduce(
    (sum, item) => sum + (answers[item.id] === item.answer ? 1 : 0),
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
    const errors: WhatWhoWhereCompletionPayload['errors'] = [];
    for (const item of WH_PRACTICE_ITEMS) {
      const given = answers[item.id] ?? null;
      if (given !== item.answer) {
        errors.push({
          prompt: `${item.id}. ______ ${item.afterBlank}`,
          given,
          correct: item.answer,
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
              onClick={() => {
                stopAudio();
                onBackToDashboard();
              }}
              className="flex items-center gap-1.5 rounded-xl border border-[#e2e4ea] bg-slate-50 px-3 py-1.5 text-xs font-bold text-[#3b4154] hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Dashboard</span>
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#5555d9]">
                <span>Level A1 Foundation · Questions And Answers</span>
              </div>
              <h1 className="truncate text-base font-extrabold text-[#202438] sm:text-xl">
                WH Questions – What, Who, Where
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#73798b]">Audio</span>
              {(['0.75×', '1×', '1.25×'] as const).map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setAudioSpeed(sp)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                    audioSpeed === sp
                      ? 'bg-[#5555d9] text-white'
                      : 'border border-[#e2e4ea] bg-slate-50 text-[#5a6072] hover:bg-slate-100'
                  }`}
                >
                  {sp}
                </button>
              ))}
            </div>
            <span className="rounded-full bg-[#eeedff] px-3 py-1 text-xs font-bold text-[#5555d9] tabular-nums">
              {totalAttempted}/{totalQuestions}
            </span>
          </div>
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
              Read before starting (शुरू करने से पहले पढ़ें)
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs sm:text-sm text-[#202438] space-y-1">
            <p className="font-bold">WH questions are used to ask questions and get information.</p>
            <p className="font-medium text-[#5a6072]">
              WH Questions का उपयोग सवाल पूछने और जानकारी प्राप्त करने के लिए किया जाता है।
            </p>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 text-xs text-[#202438]">
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/50 p-3">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#202438] text-[11px] font-black text-white">
                1
              </span>
              <p className="font-medium leading-relaxed">
                Read Sections 1 to 3 (WHAT, WHO, WHERE) and the Difference Table, and tap <strong>Listen</strong> to hear each example.
              </p>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/50 p-3">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#202438] text-[11px] font-black text-white">
                2
              </span>
              <p className="font-medium leading-relaxed">
                Answer all 10 Fill in the Blanks questions, click <strong>Submit Practice</strong>, then click <strong>Save &amp; Exit</strong> to mark the lesson done.
              </p>
            </div>
          </div>
        </div>

        {/* ── 1, 2, 3: WHAT, WHO, WHERE SECTIONS ── */}
        {WH_WORD_SECTIONS.map((sec) => (
          <section
            key={sec.number}
            className="rounded-2xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-xs space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#eeedff] text-xs font-black text-[#5555d9]">
                  <HelpCircle className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-[#202438] sm:text-lg">
                    {sec.number}. {sec.word} – {sec.titleHindi}
                  </h2>
                  <p className="text-xs font-bold text-[#5555d9]">{sec.meaningText}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => speakText(sec.word, `wh-word-${sec.number}`)}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer ${
                  playingAudioKey === `wh-word-${sec.number}`
                    ? 'bg-[#5555d9] text-white'
                    : 'border border-slate-200 bg-slate-50 text-[#5555d9] hover:bg-[#eeedff]'
                }`}
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Listen</span>
              </button>
            </div>

            <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-4 space-y-1 text-xs sm:text-sm">
              <p className="font-semibold text-[#202438]">{sec.descEn}</p>
              <p className="font-medium text-[#5a6072]">{sec.descHi}</p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#73798b]">Examples:</h3>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {sec.examples.map((ex, idx) => {
                  const k = `wh-${sec.number}-ex-${idx}`;
                  const active = playingAudioKey === k;
                  return (
                    <button
                      key={ex.en}
                      type="button"
                      onClick={() => speakText(ex.en, k)}
                      className={`flex items-start justify-between gap-2 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#5555d9] bg-[#eeedff]'
                          : 'border-slate-200 bg-slate-50/50 hover:bg-[#eeedff]/40'
                      }`}
                    >
                      <div className="text-xs sm:text-sm">
                        <p className="font-bold text-[#202438]">
                          {idx + 1}. {ex.en}
                        </p>
                        <p className="text-[#5a6072] mt-0.5">– {ex.hi}</p>
                      </div>
                      <Volume2 className={`h-4 w-4 shrink-0 mt-0.5 ${active ? 'text-[#5555d9]' : 'text-slate-400'}`} />
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        ))}

        {/* ── DIFFERENCE BETWEEN WHAT, WHO AND WHERE ── */}
        <section className="rounded-2xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#eeedff] text-[#5555d9]">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#202438] sm:text-lg">
                Difference Between What, Who and Where
              </h2>
              <p className="text-xs text-[#73798b]">Quick comparison table</p>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-[#5a6072]">
                <tr>
                  <th className="px-4 py-2.5">WH Word</th>
                  <th className="px-4 py-2.5">Hindi Meaning</th>
                  <th className="px-4 py-2.5">Used for</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {WH_DIFFERENCE_ROWS.map((row) => (
                  <tr key={row.whWord} className="hover:bg-slate-50/70">
                    <td className="px-4 py-2.5 font-extrabold text-[#5555d9]">{row.whWord}</td>
                    <td className="px-4 py-2.5 font-semibold text-[#202438]">{row.hindiMeaning}</td>
                    <td className="px-4 py-2.5 text-[#3b4154]">{row.usedFor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ── PRACTICE – FILL IN THE BLANKS ── */}
        <section id="assessment-section" data-assessment-section="true" className="rounded-2xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#eeedff] text-[#5555d9]">
                <BookOpen className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-[#202438] sm:text-lg">
                  Practice – Fill in the Blanks
                </h2>
                <p className="text-xs text-[#73798b]">
                  Choose What, Who or Where ({totalAttempted}/{totalQuestions} answered)
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            {WH_PRACTICE_ITEMS.map((item) => {
              const selected = answers[item.id];
              const isCorrect = submitted && selected === item.answer;
              const isWrong = submitted && selected !== item.answer;
              return (
                <div
                  key={item.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-3.5 ${
                    isCorrect
                      ? 'border-emerald-300 bg-emerald-50/50'
                      : isWrong
                        ? 'border-rose-300 bg-rose-50/50'
                        : 'border-slate-200 bg-slate-50/40'
                  }`}
                >
                  <p className="text-sm font-semibold text-[#202438]">
                    <span className="mr-1.5 text-xs text-[#73798b]">{item.id}.</span>
                    <span className="inline-block min-w-16 border-b-2 border-[#5555d9] px-1 text-center font-extrabold text-[#5555d9]">
                      {selected ?? '______'}
                    </span>{' '}
                    {item.afterBlank}
                  </p>
                  <div className="flex items-center gap-2 shrink-0">
                    {WH_PRACTICE_CHOICES.map((choice) => (
                      <button
                        key={choice}
                        type="button"
                        disabled={submitted}
                        onClick={() => setAnswers((prev) => ({ ...prev, [item.id]: choice }))}
                        className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer disabled:cursor-default ${
                          selected === choice
                            ? 'bg-[#5555d9] text-white'
                            : 'border border-slate-200 bg-white text-[#202438] hover:border-[#5555d9]/50'
                        }`}
                      >
                        {choice}
                      </button>
                    ))}
                    {submitted && (
                      <span
                        className={`ml-1 inline-flex items-center gap-1 text-xs font-bold ${
                          isCorrect ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {isCorrect ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : (
                          <>
                            <XCircle className="h-4 w-4" />
                            <span>{item.answer}</span>
                          </>
                        )}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── SUBMIT GATE / SCORE BANNER + ANSWER KEY + SAVE & EXIT ── */}
        {!submitted ? (
          <div className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#202438]">
                <ListChecks className="h-4 w-4 text-[#5555d9]" />
                <span>Attempt All 10 Questions to Submit</span>
              </div>
              <p className="text-xs text-[#5a6072]">
                {totalAttempted === totalQuestions
                  ? 'All 10 questions answered! Click Submit to check your score and unlock Save & Exit.'
                  : `${totalQuestions - totalAttempted} question(s) remaining.`}
              </p>
            </div>
            <button
              type="button"
              disabled={totalAttempted < totalQuestions}
              onClick={handleSubmit}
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
                      Practice Submitted
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black">
                      Total Score: {totalScore} of {totalQuestions} ({percentage}%)
                    </h3>
                    <p className="text-xs text-emerald-100 mt-0.5">
                      Click Save &amp; Exit to mark this lesson Done in your dashboard.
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

            <section className="rounded-2xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-xs space-y-3">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#eeedff] text-[#5555d9]">
                  <KeyRound className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-[#202438] sm:text-lg">Answers</h2>
                  <p className="text-xs text-[#73798b]">Revealed after submitting all 10 questions</p>
                </div>
              </div>
              <p className="text-xs sm:text-sm font-bold text-[#0c7a59]">
                {WH_PRACTICE_ITEMS.map((item) => `${item.id}. ${item.answer}`).join(', ')}.
              </p>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}

