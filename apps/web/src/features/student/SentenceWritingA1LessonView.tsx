import { useEffect, useState, type ReactNode } from 'react';
import { NextLessonButton } from './LessonSaveExitFooter';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  KeyRound,
  Layers,
  ListChecks,
  PenLine,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { LessonContentGate } from './content/LessonContentGate';
import type { SentenceWritingA1DataContent } from './content/types/sentenceWritingA1Data';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/a1_u10_sentence_writing).
// Original import, kept for reference:
// import {
//   ARRANGE_WORDS_ITEMS,
//   OWN_SENTENCE_WORDS,
//   RULE_COMPARISON_EXAMPLES,
//   SENTENCE_ASSESSMENT_MCQS,
//   SENTENCE_INTRO_EXAMPLES,
//   SENTENCE_STRUCTURE_PARTS,
//   SENTENCE_TYPES,
//   SENTENCE_WRITING_RULES,
// } from './sentenceWritingA1Data';

export interface SentenceWritingCompletionPayload {
  score: number;
  total: number;
  errors: Array<{ prompt: string; given: string | null; correct: string | null }>;
}

interface SentenceWritingA1LessonViewProps {
  onBackToDashboard: () => void;
  onLessonCompleted?: (payload: SentenceWritingCompletionPayload) => void;
  onSubmitScores?: (payload: SentenceWritingCompletionPayload) => void;
  initialMode?: 'study' | 'assessment';
}

function SectionCard({
  id,
  number,
  title,
  subtitle,
  icon,
  children,
}: {
  id?: string;
  number: string;
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} data-assessment-section={id === 'assessment-section' ? 'true' : undefined} className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex items-start gap-3 border-b border-slate-100 pb-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-student-soft text-xs font-black text-student-primary">
          {icon ?? number}
        </div>
        <div className="min-w-0">
          <h2 className="text-base font-extrabold text-student-ink sm:text-lg">
            {number}. {title}
          </h2>
          {subtitle && <p className="mt-0.5 text-xs text-student-muted">{subtitle}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

function normalizeSentence(val: string | undefined): string {
  return (val ?? '')
    .trim()
    .toLowerCase()
    .replace(/[.!?]+$/g, '')
    .replace(/\s+/g, ' ');
}

function SentenceWritingA1LessonViewContent({
  onBackToDashboard,
  onLessonCompleted,
  onSubmitScores,
  initialMode = 'study',
  content,
}: SentenceWritingA1LessonViewProps & { content: SentenceWritingA1LessonViewBlocks }) {
  const { ARRANGE_WORDS_ITEMS, OWN_SENTENCE_WORDS, RULE_COMPARISON_EXAMPLES, SENTENCE_ASSESSMENT_MCQS, SENTENCE_INTRO_EXAMPLES, SENTENCE_STRUCTURE_PARTS, SENTENCE_TYPES, SENTENCE_WRITING_RULES } = content;
  const [audioSpeed, setAudioSpeed] = useState<'0.75×' | '1×' | '1.25×'>('1×');
  const [playingAudioKey, setPlayingAudioKey] = useState<string | null>(null);

  // Section 5: 8 jumbled sentences
  const [arrangeAnswers, setArrangeAnswers] = useState<Record<number, string>>({});
  // Section 6: 10 own sentences keyed by word
  const [ownSentenceAnswers, setOwnSentenceAnswers] = useState<Record<string, string>>({});
  // Section 7: 5 MCQs
  const [mcqAnswers, setMcqAnswers] = useState<Record<number, 'A' | 'B' | 'C'>>({});

  const [submitted, setSubmitted] = useState(false);
  const [scoreSubmitted, setScoreSubmitted] = useState(false);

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

  const arrangeFilled = ARRANGE_WORDS_ITEMS.filter((i) => (arrangeAnswers[i.id] ?? '').trim().length > 0).length;
  const ownFilled = OWN_SENTENCE_WORDS.filter((w) => (ownSentenceAnswers[w.word] ?? '').trim().length > 0).length;
  const mcqFilled = Object.keys(mcqAnswers).length;

  const totalQuestions = ARRANGE_WORDS_ITEMS.length + OWN_SENTENCE_WORDS.length + SENTENCE_ASSESSMENT_MCQS.length;
  const totalAttempted = arrangeFilled + ownFilled + mcqFilled;

  const arrangeScore = ARRANGE_WORDS_ITEMS.reduce(
    (sum, item) => sum + (item.acceptedAnswers.includes(normalizeSentence(arrangeAnswers[item.id])) ? 1 : 0),
    0,
  );
  const isOwnSentenceValid = (targetWord: string, inputVal: string | undefined) => {
    const trimmed = (inputVal ?? '').trim().toLowerCase();
    return trimmed.length >= targetWord.length + 2 && trimmed.includes(targetWord.toLowerCase());
  };
  const ownScore = OWN_SENTENCE_WORDS.reduce(
    (sum, w) => sum + (isOwnSentenceValid(w.word, ownSentenceAnswers[w.word]) ? 1 : 0),
    0,
  );
  const mcqScore = SENTENCE_ASSESSMENT_MCQS.reduce(
    (sum, q) => sum + (mcqAnswers[q.id] === q.correctOption ? 1 : 0),
    0,
  );

  const totalScore = arrangeScore + ownScore + mcqScore;
  const percentage = Math.round((totalScore / totalQuestions) * 100);

  const handleReset = () => {
    stopAudio();
    setArrangeAnswers({});
    setOwnSentenceAnswers({});
    setMcqAnswers({});
    setSubmitted(false);
    setScoreSubmitted(false);
  };

  const getErrorsList = () => {
    const errors: SentenceWritingCompletionPayload['errors'] = [];

    for (const item of ARRANGE_WORDS_ITEMS) {
      const raw = (arrangeAnswers[item.id] ?? '').trim();
      if (!item.acceptedAnswers.includes(normalizeSentence(raw))) {
        errors.push({
          prompt: `Arrange #${item.id}: ${item.jumbled}`,
          given: raw || null,
          correct: item.answer,
        });
      }
    }
    for (const w of OWN_SENTENCE_WORDS) {
      const raw = (ownSentenceAnswers[w.word] ?? '').trim();
      if (!isOwnSentenceValid(w.word, raw)) {
        errors.push({
          prompt: `Write a sentence with "${w.word}"`,
          given: raw || null,
          correct: `Must contain "${w.word}" in a complete sentence.`,
        });
      }
    }
    for (const q of SENTENCE_ASSESSMENT_MCQS) {
      const given = mcqAnswers[q.id];
      if (given !== q.correctOption) {
        const givenText = q.options.find((o) => o.id === given)?.text ?? null;
        const correctText = q.options.find((o) => o.id === q.correctOption)?.text ?? '';
        errors.push({
          prompt: `MCQ #${q.id}: ${q.question}`,
          given: given ? `${given}) ${givenText}` : null,
          correct: `${q.correctOption}) ${correctText}`,
        });
      }
    }
    return errors;
  };

  const handleSubmit = () => {
    if (totalAttempted < totalQuestions) return;
    setSubmitted(true);
    const errors = getErrorsList();
    if (onSubmitScores) {
      onSubmitScores({ score: totalScore, total: totalQuestions, errors });
      setScoreSubmitted(true);
    }
  };

  const handleSaveAndExit = () => {
    stopAudio();
    const errors = getErrorsList();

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
                <span>Level A1 Foundation · Basic Writing</span>
              </div>
              <h1 className="truncate text-base font-extrabold text-student-ink sm:text-xl">
                Sentence Writing (वाक्य लेखन)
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

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs sm:text-sm text-student-ink space-y-1">
            <p className="font-bold">
              Sentence writing means arranging words in the correct order to express a complete meaning.
            </p>
            <p className="font-medium text-student-muted">
              Sentence Writing = शब्दों को सही क्रम में लगाकर पूरा अर्थ बताने वाला वाक्य बनाना।
            </p>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 text-xs text-student-ink">
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/50 p-3">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-student-ink text-[11px] font-black text-white">
                1
              </span>
              <p className="font-medium leading-relaxed">
                Study Sections 1 to 4 (Sentence definition, Subject+Verb+Object structure, Sentence Types, and Writing Rules).
              </p>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/50 p-3">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-student-ink text-[11px] font-black text-white">
                2
              </span>
              <p className="font-medium leading-relaxed">
                Complete Sections 5, 6, and 7 ({totalAttempted}/{totalQuestions} attempted), then click <strong>Submit</strong> and <strong>Save &amp; Exit</strong> to mark the lesson done.
              </p>
            </div>
          </div>
        </div>

        {/* ── 1. WHAT IS A SENTENCE? ── */}
        <SectionCard
          number="1"
          title="What is a Sentence? (वाक्य क्या है?)"
          subtitle="Understanding complete meaning"
          icon={<BookOpen className="h-4 w-4" />}
        >
          <div className="rounded-xl border border-student-primary/25 bg-student-soft/50 p-4 space-y-1 text-sm">
            <p className="font-semibold text-student-ink">
              A sentence is a group of words that gives a complete meaning.
            </p>
            <p className="font-medium text-student-primary">
              (शब्दों का ऐसा समूह जो पूरा अर्थ देता है, वाक्य कहलाता है।)
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-student-muted">Examples:</h3>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {SENTENCE_INTRO_EXAMPLES.map((ex, idx) => {
                const k = `intro-${idx}`;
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
        </SectionCard>

        {/* ── 2. BASIC STRUCTURE OF A SENTENCE ── */}
        <SectionCard
          number="2"
          title="Basic Structure of a Sentence"
          subtitle="Most simple English sentences follow Subject + Verb + Object"
          icon={<Layers className="h-4 w-4" />}
        >
          <div className="grid gap-3 md:grid-cols-3">
            {SENTENCE_STRUCTURE_PARTS.map((item) => (
              <div
                key={item.part}
                className="rounded-xl border border-student-primary/25 bg-student-soft/40 p-4 space-y-1"
              >
                <p className="text-sm font-extrabold text-student-primary">{item.part}</p>
                <p className="text-xs font-semibold text-student-ink">{item.descEn}</p>
                <p className="text-xs text-student-muted">({item.descHi})</p>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* ── 3. TYPES OF SENTENCES ── */}
        <SectionCard
          number="3"
          title="Types of Sentences"
          subtitle="Positive, Negative, Interrogative, and Imperative sentences"
          icon={<Layers className="h-4 w-4" />}
        >
          <div className="grid gap-4 md:grid-cols-2">
            {SENTENCE_TYPES.map((group) => (
              <div
                key={group.number}
                className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-2.5"
              >
                <h3 className="text-sm font-extrabold text-student-primary">
                  {group.number}. {group.title}
                </h3>
                <div className="space-y-2">
                  {group.examples.map((ex, idx) => {
                    const k = `stype-${group.number}-${idx}`;
                    const active = playingAudioKey === k;
                    return (
                      <button
                        key={ex.en}
                        type="button"
                        onClick={() => speakText(ex.en, k)}
                        className={`w-full flex items-start justify-between gap-2 rounded-lg border p-2.5 text-left transition-all cursor-pointer ${
                          active
                            ? 'border-student-primary bg-student-soft'
                            : 'border-slate-200 bg-white hover:bg-student-soft/40'
                        }`}
                      >
                        <div className="text-xs">
                          <p className="font-bold text-student-ink">{ex.en}</p>
                          <p className="text-student-muted mt-0.5">– {ex.hi}</p>
                        </div>
                        <Volume2 className={`h-3.5 w-3.5 shrink-0 mt-0.5 ${active ? 'text-student-primary' : 'text-slate-400'}`} />
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* ── 4. RULES FOR WRITING SENTENCES ── */}
        <SectionCard
          number="4"
          title="Rules for Writing Sentences"
          subtitle="Capitalization, word order, verb agreement, and punctuation"
          icon={<BookOpen className="h-4 w-4" />}
        >
          <ol className="grid gap-2 sm:grid-cols-2 text-xs sm:text-sm">
            {SENTENCE_WRITING_RULES.map((rule, idx) => (
              <li
                key={rule}
                className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/50 p-3 font-semibold text-student-ink"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-student-primary text-[11px] font-black text-white">
                  {idx + 1}
                </span>
                <span>{rule}</span>
              </li>
            ))}
          </ol>

          <div className="space-y-2 pt-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-student-muted">Examples:</h3>
            <div className="grid gap-2.5 md:grid-cols-3">
              {RULE_COMPARISON_EXAMPLES.map((ex) => (
                <div
                  key={ex.correct}
                  className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5 text-xs"
                >
                  <p className="font-semibold text-rose-700">
                    <span className="font-extrabold">Incorrect:</span> {ex.incorrect}
                  </p>
                  <p className="font-bold text-emerald-700">
                    <span className="font-extrabold">Correct:</span> {ex.correct}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </SectionCard>

        {/* ── 5. PRACTICE: ARRANGE THE WORDS ── */}
        <SectionCard
          id="assessment-section"
          number="5"
          title="Practice: Arrange the Words"
          subtitle={`Arrange these words to make correct sentences (${arrangeFilled}/${ARRANGE_WORDS_ITEMS.length} answered)`}
          icon={<ListChecks className="h-4 w-4" />}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {ARRANGE_WORDS_ITEMS.map((item) => {
              const val = arrangeAnswers[item.id] ?? '';
              const isCorrect = submitted && item.acceptedAnswers.includes(normalizeSentence(val));
              const isWrong = submitted && !isCorrect;
              const chips = item.jumbled.split(' / ');

              return (
                <div
                  key={item.id}
                  className={`rounded-xl border p-3.5 space-y-2 ${
                    isCorrect
                      ? 'border-emerald-300 bg-emerald-50/50'
                      : isWrong
                        ? 'border-rose-300 bg-rose-50/50'
                        : 'border-slate-200 bg-slate-50/40'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-extrabold text-student-muted mr-1">{item.id}.</span>
                    {chips.map((word) => (
                      <button
                        key={word}
                        type="button"
                        disabled={submitted}
                        onClick={() =>
                          setArrangeAnswers((prev) => {
                            const cur = (prev[item.id] ?? '').trim();
                            return { ...prev, [item.id]: cur ? `${cur} ${word}` : word };
                          })
                        }
                        className="rounded-lg border border-student-primary/25 bg-white px-2 py-0.5 text-xs font-bold text-student-primary hover:bg-student-soft cursor-pointer disabled:cursor-default"
                        title="Click to append word"
                      >
                        {word}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={val}
                    disabled={submitted}
                    onChange={(e) => setArrangeAnswers((prev) => ({ ...prev, [item.id]: e.target.value }))}
                    placeholder="Type or click words in correct order..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-student-ink focus:border-student-primary focus:outline-none disabled:bg-slate-100"
                  />
                  {submitted && (
                    <div
                      className={`flex items-start gap-1.5 text-xs font-bold ${
                        isCorrect ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                          <span>Correct!</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4 shrink-0 mt-0.5" />
                          <span>Answer: {item.answer}</span>
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </SectionCard>

        {/* ── 6. PRACTICE: WRITE YOUR OWN SENTENCES ── */}
        <SectionCard
          number="6"
          title="Practice: Write Your Own Sentences"
          subtitle={`Write one sentence using each word (${ownFilled}/${OWN_SENTENCE_WORDS.length} written)`}
          icon={<PenLine className="h-4 w-4" />}
        >
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-student-muted">
                <tr>
                  <th className="px-4 py-2.5 w-32">Word</th>
                  <th className="px-4 py-2.5 w-32">Hindi meaning</th>
                  <th className="px-4 py-2.5">Your Sentence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {OWN_SENTENCE_WORDS.map((row) => {
                  const val = ownSentenceAnswers[row.word] ?? '';
                  const valid = submitted && isOwnSentenceValid(row.word, val);
                  const invalid = submitted && !valid;
                  return (
                    <tr key={row.word} className="hover:bg-slate-50/40">
                      <td className="px-4 py-2.5 font-extrabold text-student-primary">{row.word}</td>
                      <td className="px-4 py-2.5 font-medium text-student-ink">{row.hindi}</td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={val}
                            disabled={submitted}
                            onChange={(e) =>
                              setOwnSentenceAnswers((prev) => ({ ...prev, [row.word]: e.target.value }))
                            }
                            placeholder={`Write one sentence using "${row.word}"...`}
                            className={`w-full rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-semibold focus:outline-none disabled:bg-slate-100 ${
                              valid
                                ? 'border-emerald-400 bg-emerald-50/50 text-emerald-900'
                                : invalid
                                  ? 'border-rose-400 bg-rose-50/50 text-rose-900'
                                  : 'border-slate-300 bg-white text-student-ink focus:border-student-primary'
                            }`}
                          />
                          {submitted && (
                            <span className="shrink-0">
                              {valid ? (
                                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                              ) : (
                                <XCircle className="h-4 w-4 text-rose-600" />
                              )}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </SectionCard>

        {/* ── 7. SENTENCE WRITING ASSESSMENT (5 MCQs) ── */}
        <SectionCard
          number="7"
          title="Sentence Writing Assessment"
          subtitle={`Multiple Choice Questions · 5 Questions (${mcqFilled}/${SENTENCE_ASSESSMENT_MCQS.length} answered)`}
          icon={<ListChecks className="h-4 w-4" />}
        >
          <div className="space-y-3.5">
            {SENTENCE_ASSESSMENT_MCQS.map((q) => {
              const chosen = mcqAnswers[q.id];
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
                  <div className="grid gap-2 sm:grid-cols-3">
                    {q.options.map((opt) => {
                      const active = chosen === opt.id;
                      const showRight = submitted && opt.id === q.correctOption;
                      const showWrong = submitted && active && opt.id !== q.correctOption;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={submitted}
                          onClick={() => setMcqAnswers((prev) => ({ ...prev, [q.id]: opt.id }))}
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
                          <span>{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>

        {/* ── SUBMIT GATE / RESULT + ANSWER KEY + SAVE & EXIT ── */}
        {!submitted ? (
          <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-extrabold text-student-ink">
                <ListChecks className="h-4 w-4 text-student-primary" />
                <span>Complete Sections 5, 6, and 7 to Submit</span>
              </div>
              <p className="text-xs text-student-muted">
                Sec 5: {arrangeFilled}/8 · Sec 6: {ownFilled}/10 · Sec 7: {mcqFilled}/5
              </p>
            </div>
            <button
              type="button"
              disabled={totalAttempted < totalQuestions}
              onClick={handleSubmit}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-student-primary px-6 py-3 text-sm font-bold text-white hover:bg-student-primary-hover transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Submit ({totalAttempted}/{totalQuestions})</span>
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
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold tracking-wider uppercase text-emerald-100">
                        Lesson Submitted
                      </span>
                      {scoreSubmitted && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-black text-emerald-100 border border-emerald-300/40">
                          <CheckCircle2 className="h-3 w-3 text-emerald-200" />
                          Scores Saved to Scores &amp; Progress
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black mt-1">
                      Total Score: {totalScore} of {totalQuestions} ({percentage}%)
                    </h3>
                    <p className="text-xs text-emerald-100 mt-0.5">
                      Arrange: {arrangeScore}/8 · Own Sentences: {ownScore}/10 · Assessment MCQs: {mcqScore}/5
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

            <SectionCard
              number="8"
              title="Answer Key"
              subtitle="Correct answers for Arrange the Words & Sentence Writing Assessment"
              icon={<KeyRound className="h-4 w-4" />}
            >
              <div className="space-y-3 text-xs">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
                  <h4 className="font-bold uppercase tracking-wider text-student-ink">
                    Section 5 – Arrange the Words:
                  </h4>
                  <div className="grid gap-1 sm:grid-cols-2 font-semibold text-student-primary">
                    {ARRANGE_WORDS_ITEMS.map((item) => (
                      <p key={item.id}>
                        {item.id}. {item.answer}
                      </p>
                    ))}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
                  <h4 className="font-bold uppercase tracking-wider text-student-ink">
                    Section 7 – Assessment MCQs:
                  </h4>
                  <p className="font-bold text-student-ink">
                    {SENTENCE_ASSESSMENT_MCQS.map((q) => {
                      const opt = q.options.find((o) => o.id === q.correctOption);
                      return `${q.id}. ${opt?.text ?? q.correctOption}`;
                    }).join(' · ')}
                  </p>
                </div>
              </div>
            </SectionCard>
          </div>
        )}
      </div>
    </main>
  );
}


type SentenceWritingA1LessonViewBlocks = SentenceWritingA1DataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function SentenceWritingA1LessonView(props: SentenceWritingA1LessonViewProps) {
  return (
    <LessonContentGate<SentenceWritingA1LessonViewBlocks> lessonKey="a1_u10_sentence_writing">
      {(content) => <SentenceWritingA1LessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
