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
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { LessonContentGate } from './content/LessonContentGate';
import type { BasicAdjectivesA1DataContent } from './content/types/basicAdjectivesA1Data';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/a1_u07_basic_adjectives).
// Original import, kept for reference:
// import {
//   ADJECTIVE_TYPES,
//   COMMON_DAILY_ADJECTIVES,
//   DEGREE_CARDS,
//   DEGREE_EXAMPLES,
//   EXERCISE_1_ITEMS,
//   EXERCISE_2_ITEMS,
//   EXERCISE_3_ITEMS,
//   EXERCISE_4_ITEMS,
//   INTRO_ADJECTIVE_EXAMPLES,
//   SENTENCE_USAGE_EXAMPLES,
// } from './basicAdjectivesA1Data';

export interface BasicAdjectivesCompletionPayload {
  score: number;
  total: number;
  errors: Array<{ prompt: string; given: string | null; correct: string | null }>;
}

interface BasicAdjectivesA1LessonViewProps {
  onBackToDashboard: () => void;
  onLessonCompleted?: (payload: BasicAdjectivesCompletionPayload) => void;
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

function normalizeAnswer(val: string | undefined): string {
  return (val ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
}

function BasicAdjectivesA1LessonViewContent({
  onBackToDashboard,
  onLessonCompleted,
  initialMode = 'study',
  content,
}: BasicAdjectivesA1LessonViewProps & { content: BasicAdjectivesA1LessonViewBlocks }) {
  const { ADJECTIVE_TYPES, COMMON_DAILY_ADJECTIVES, DEGREE_CARDS, DEGREE_EXAMPLES, EXERCISE_1_ITEMS, EXERCISE_2_ITEMS, EXERCISE_3_ITEMS, EXERCISE_4_ITEMS, INTRO_ADJECTIVE_EXAMPLES, SENTENCE_USAGE_EXAMPLES } = content;
  const [audioSpeed, setAudioSpeed] = useState<'0.75×' | '1×' | '1.25×'>('1×');
  const [playingAudioKey, setPlayingAudioKey] = useState<string | null>(null);

  // Exercise 1 (10 Identify the Adjective text inputs)
  const [ex1Answers, setEx1Answers] = useState<Record<number, string>>({});
  const [ex1Submitted, setEx1Submitted] = useState(false);

  // Exercise 2 (10 Fill in the Blanks two-choice)
  const [ex2Answers, setEx2Answers] = useState<Record<number, string>>({});
  const [ex2Submitted, setEx2Submitted] = useState(false);

  // Exercise 3 (8 rows × 2 inputs = 16 fields)
  const [ex3Answers, setEx3Answers] = useState<Record<number, { comparative: string; superlative: string }>>({});
  const [ex3Submitted, setEx3Submitted] = useState(false);

  // Exercise 4 (10 MCQs)
  const [ex4Answers, setEx4Answers] = useState<Record<number, 'A' | 'B' | 'C' | 'D'>>({});
  const [ex4Submitted, setEx4Submitted] = useState(false);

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

  // Readiness & counts
  const ex1FilledCount = EXERCISE_1_ITEMS.filter((i) => (ex1Answers[i.id] ?? '').trim().length > 0).length;
  const ex2FilledCount = Object.keys(ex2Answers).length;
  const ex3FilledCount = EXERCISE_3_ITEMS.reduce((count, row) => {
    const entry = ex3Answers[row.id];
    const compDone = (entry?.comparative ?? '').trim().length > 0 ? 1 : 0;
    const supDone = (entry?.superlative ?? '').trim().length > 0 ? 1 : 0;
    return count + compDone + supDone;
  }, 0);
  const ex3TotalFields = EXERCISE_3_ITEMS.length * 2;
  const ex4FilledCount = Object.keys(ex4Answers).length;

  // Scores
  const ex1Score = EXERCISE_1_ITEMS.reduce(
    (sum, item) => sum + (normalizeAnswer(ex1Answers[item.id]) === normalizeAnswer(item.answer) ? 1 : 0),
    0,
  );
  const ex2Score = EXERCISE_2_ITEMS.reduce(
    (sum, item) => sum + (normalizeAnswer(ex2Answers[item.id]) === normalizeAnswer(item.answer) ? 1 : 0),
    0,
  );
  const ex3Score = EXERCISE_3_ITEMS.reduce((sum, row) => {
    const entry = ex3Answers[row.id];
    const compMatch = normalizeAnswer(entry?.comparative) === normalizeAnswer(row.comparative) ? 1 : 0;
    const supMatch = normalizeAnswer(entry?.superlative) === normalizeAnswer(row.superlative) ? 1 : 0;
    return sum + compMatch + supMatch;
  }, 0);
  const ex4Score = EXERCISE_4_ITEMS.reduce(
    (sum, q) => sum + (ex4Answers[q.id] === q.correctOption ? 1 : 0),
    0,
  );

  const totalQuestions =
    EXERCISE_1_ITEMS.length + EXERCISE_2_ITEMS.length + ex3TotalFields + EXERCISE_4_ITEMS.length;
  const totalAttempted = ex1FilledCount + ex2FilledCount + ex3FilledCount + ex4FilledCount;
  const allQuizzesSubmitted = ex1Submitted && ex2Submitted && ex3Submitted && ex4Submitted;
  const totalScore = ex1Score + ex2Score + ex3Score + ex4Score;
  const percentage = Math.round((totalScore / totalQuestions) * 100);

  const handleResetAll = () => {
    stopAudio();
    setEx1Answers({});
    setEx2Answers({});
    setEx3Answers({});
    setEx4Answers({});
    setEx1Submitted(false);
    setEx2Submitted(false);
    setEx3Submitted(false);
    setEx4Submitted(false);
  };

  const handleSaveAndExit = () => {
    if (!allQuizzesSubmitted) return;
    stopAudio();
    const errors: BasicAdjectivesCompletionPayload['errors'] = [];

    for (const item of EXERCISE_1_ITEMS) {
      const raw = (ex1Answers[item.id] ?? '').trim();
      if (normalizeAnswer(raw) !== normalizeAnswer(item.answer)) {
        errors.push({
          prompt: `Ex 1 #${item.id}: Identify adjective in "${item.sentence}"`,
          given: raw || null,
          correct: item.answer,
        });
      }
    }
    for (const item of EXERCISE_2_ITEMS) {
      const raw = (ex2Answers[item.id] ?? '').trim();
      if (normalizeAnswer(raw) !== normalizeAnswer(item.answer)) {
        errors.push({
          prompt: `Ex 2 #${item.id}: ${item.before} _____ ${item.after}`,
          given: raw || null,
          correct: item.answer,
        });
      }
    }
    for (const row of EXERCISE_3_ITEMS) {
      const entry = ex3Answers[row.id];
      const givenComp = (entry?.comparative ?? '').trim();
      const givenSup = (entry?.superlative ?? '').trim();
      if (normalizeAnswer(givenComp) !== normalizeAnswer(row.comparative)) {
        errors.push({
          prompt: `Ex 3 #${row.id}: Comparative of ${row.positive}`,
          given: givenComp || null,
          correct: row.comparative,
        });
      }
      if (normalizeAnswer(givenSup) !== normalizeAnswer(row.superlative)) {
        errors.push({
          prompt: `Ex 3 #${row.id}: Superlative of ${row.positive}`,
          given: givenSup || null,
          correct: row.superlative,
        });
      }
    }
    for (const q of EXERCISE_4_ITEMS) {
      const given = ex4Answers[q.id];
      if (given !== q.correctOption) {
        const givenText = q.options.find((o) => o.id === given)?.text ?? null;
        const correctText = q.options.find((o) => o.id === q.correctOption)?.text ?? '';
        errors.push({
          prompt: `Ex 4 #${q.id}: ${q.question}`,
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
                <span>Level A1 Foundation · Daily Life &amp; Basic Grammar</span>
              </div>
              <h1 className="truncate text-base font-extrabold text-student-ink sm:text-xl">
                Basic Adjectives (विशेषण)
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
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
                Read Types of Adjectives (1–6), Degrees of Comparison, Daily Adjectives, and Sentence examples in Sections 1 to 5. (भाग 1 से 5 तक ध्यान से पढ़ें।)
              </p>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/50 p-3">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-student-ink text-[11px] font-black text-white">
                2
              </span>
              <p className="font-medium leading-relaxed">
                Complete and submit each quiz (Exercises 1–4) using its Submit button ({totalAttempted}/{totalQuestions} attempted), then click <strong>Save &amp; Exit</strong> to mark Done.
              </p>
            </div>
          </div>
        </div>

        {/* ── 1. WHAT IS AN ADJECTIVE? ── */}
        <SectionCard
          number="1"
          title="What is an Adjective? (विशेषण क्या है?)"
          subtitle="Understanding describing words in English and Hindi"
          icon={<BookOpen className="h-4 w-4" />}
        >
          <div className="rounded-xl border border-student-primary/25 bg-student-soft/50 p-4 space-y-2 text-sm text-student-ink">
            <p className="font-semibold">An Adjective is a word that describes a noun or pronoun.</p>
            <p className="font-medium text-student-ink">
              Adjective हमें किसी व्यक्ति, वस्तु, जानवर या स्थान के बारे में अधिक जानकारी देता है।
            </p>
            <p className="font-semibold text-student-primary">
              किसी व्यक्ति, वस्तु, जानवर या स्थान की विशेषता बताने वाले शब्द को Adjective (विशेषण) कहते हैं।
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-student-muted">Examples:</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {INTRO_ADJECTIVE_EXAMPLES.map((item, idx) => {
                const k = `intro-adj-${idx}`;
                const active = playingAudioKey === k;
                return (
                  <button
                    key={item.en}
                    type="button"
                    onClick={() => speakText(item.en, k)}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-student-primary bg-student-soft text-student-ink'
                        : 'border-slate-200 bg-slate-50/60 hover:bg-student-soft/50'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-student-ink truncate">{item.en}</p>
                      <p className="text-xs font-medium text-student-muted">– {item.hi}</p>
                    </div>
                    <Volume2 className={`h-4 w-4 shrink-0 ${active ? 'text-student-primary' : 'text-slate-400'}`} />
                  </button>
                );
              })}
            </div>
          </div>
        </SectionCard>

        {/* ── 2. TYPES OF ADJECTIVES (TYPES 1–6) ── */}
        <SectionCard
          number="2"
          title="Types of Adjectives (विशेषण के प्रकार)"
          subtitle="There are different types of adjectives in English."
          icon={<Layers className="h-4 w-4" />}
        >
          <div className="space-y-5">
            {ADJECTIVE_TYPES.map((typeBlock) => (
              <div
                key={typeBlock.typeNumber}
                className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 sm:p-5 space-y-4"
              >
                <div className="space-y-1">
                  <h3 className="text-sm sm:text-base font-extrabold text-student-primary">{typeBlock.title}</h3>
                  <p className="text-xs sm:text-sm font-semibold text-student-ink">{typeBlock.subtitleEn}</p>
                  <p className="text-xs sm:text-sm font-medium text-student-muted">{typeBlock.subtitleHi}</p>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-student-muted">
                      <tr>
                        {typeBlock.columns.map((col) => (
                          <th key={col} className="px-4 py-2.5">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {typeBlock.rows.map((row) => (
                        <tr key={row.en} className="hover:bg-slate-50/70">
                          <td className="px-4 py-2 font-bold text-student-ink">{row.en}</td>
                          <td className="px-4 py-2 font-medium text-student-ink">{row.hi}</td>
                          {typeBlock.columns.includes('Use') && (
                            <td className="px-4 py-2 font-medium text-student-primary">{row.use}</td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-student-muted">Examples:</h4>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {typeBlock.examples.map((ex, exIdx) => {
                      const k = `type-${typeBlock.typeNumber}-ex-${exIdx}`;
                      const active = playingAudioKey === k;
                      return (
                        <button
                          key={ex.en}
                          type="button"
                          onClick={() => speakText(ex.en, k)}
                          className={`flex items-start justify-between gap-2 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                            active
                              ? 'border-student-primary bg-student-soft'
                              : 'border-slate-200 bg-white hover:bg-student-soft/40'
                          }`}
                        >
                          <div className="text-xs sm:text-sm">
                            <p className="font-bold text-student-ink">
                              {exIdx + 1}. {ex.en}
                            </p>
                            <p className="text-student-muted mt-0.5">– {ex.hi}</p>
                          </div>
                          <Volume2 className={`h-4 w-4 shrink-0 mt-0.5 ${active ? 'text-student-primary' : 'text-slate-400'}`} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* ── 3. DEGREES OF ADJECTIVES ── */}
        <SectionCard
          number="3"
          title="Degrees of Adjectives (विशेषण की अवस्थाएँ)"
          subtitle="Adjectives have three degrees of comparison. · विशेषण की तीन अवस्थाएँ होती हैं।"
          icon={<Layers className="h-4 w-4" />}
        >
          <div className="grid gap-3 md:grid-cols-3">
            {DEGREE_CARDS.map((deg, idx) => {
              const k = `degree-card-${idx}`;
              const active = playingAudioKey === k;
              return (
                <div
                  key={deg.number}
                  className="flex flex-col justify-between rounded-xl border border-student-primary/25 bg-student-soft/40 p-4 space-y-3"
                >
                  <div className="space-y-1.5">
                    <h3 className="text-sm font-extrabold text-student-primary">
                      {deg.number}. {deg.title}
                    </h3>
                    <p className="text-xs font-semibold text-student-ink">{deg.descEn}</p>
                    <p className="text-xs text-student-muted">{deg.descHi}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakText(deg.exampleEn, k)}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-all cursor-pointer ${
                      active
                        ? 'border-student-primary bg-student-soft'
                        : 'border-student-primary/80 bg-white hover:bg-student-soft/50'
                    }`}
                  >
                    <div>
                      <p className="font-bold text-student-ink">Example: {deg.exampleEn}</p>
                      <p className="text-student-muted">{deg.exampleHi}</p>
                    </div>
                    <Volume2 className={`h-4 w-4 shrink-0 ${active ? 'text-student-primary' : 'text-slate-400'}`} />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-student-muted">
              Examples of all three degrees:
            </h3>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-student-muted">
                  <tr>
                    <th className="px-4 py-2.5">Positive</th>
                    <th className="px-4 py-2.5">Comparative</th>
                    <th className="px-4 py-2.5">Superlative</th>
                    <th className="px-4 py-2.5">Hindi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {DEGREE_EXAMPLES.map((row) => (
                    <tr key={row.positive} className="hover:bg-slate-50/70">
                      <td className="px-4 py-2 font-bold text-student-ink">{row.positive}</td>
                      <td className="px-4 py-2 font-semibold text-student-primary">{row.comparative}</td>
                      <td className="px-4 py-2 font-semibold text-student-primary">{row.superlative}</td>
                      <td className="px-4 py-2 text-student-muted">{row.hindi}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 space-y-1.5 text-xs sm:text-sm text-amber-950">
            <p className="font-extrabold">Remember these rules:</p>
            <ul className="list-disc pl-5 space-y-1 font-medium">
              <li>
                Short adjectives: add <span className="font-bold">-er</span> and <span className="font-bold">-est</span>.
              </li>
              <li>
                Long adjectives: use <span className="font-bold">more</span> and <span className="font-bold">most</span>.
              </li>
              <li>
                Some adjectives change completely: <span className="font-bold">Good → Better → Best</span>.
              </li>
            </ul>
          </div>
        </SectionCard>

        {/* ── 4. COMMON ADJECTIVES FOR DAILY USE ── */}
        <SectionCard
          number="4"
          title="Common Adjectives for Daily Use"
          subtitle="Tap any word to hear pronunciation"
          icon={<BookOpen className="h-4 w-4" />}
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
            {COMMON_DAILY_ADJECTIVES.map((item, idx) => {
              const k = `common-adj-${idx}`;
              const active = playingAudioKey === k;
              return (
                <button
                  key={item.en}
                  type="button"
                  onClick={() => speakText(item.en, k)}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-student-primary bg-student-soft'
                      : 'border-slate-200 bg-slate-50/50 hover:bg-student-soft/40'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-student-ink truncate">{item.en}</p>
                    <p className="text-xs text-student-muted truncate">{item.hi}</p>
                  </div>
                  <Volume2 className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-student-primary' : 'text-slate-400'}`} />
                </button>
              );
            })}
          </div>
        </SectionCard>

        {/* ── 5. ADJECTIVES IN SENTENCES ── */}
        <SectionCard
          number="5"
          title="Adjectives in Sentences (वाक्यों में विशेषण)"
          subtitle="Understand how adjectives are used in daily English."
          icon={<BookOpen className="h-4 w-4" />}
        >
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-student-muted">
                <tr>
                  <th className="px-4 py-2.5">English Sentence</th>
                  <th className="px-4 py-2.5">Hindi Meaning</th>
                  <th className="px-4 py-2.5 text-right">Audio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {SENTENCE_USAGE_EXAMPLES.map((row, idx) => {
                  const k = `sent-usage-${idx}`;
                  const active = playingAudioKey === k;
                  return (
                    <tr key={row.en} className="hover:bg-slate-50/70">
                      <td className="px-4 py-2.5 font-bold text-student-ink">{row.en}</td>
                      <td className="px-4 py-2.5 text-student-ink">{row.hi}</td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => speakText(row.en, k)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer ${
                            active
                              ? 'bg-student-primary text-white'
                              : 'border border-slate-200 bg-white text-student-primary hover:bg-student-soft'
                          }`}
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          <span>{active ? 'Stop' : 'Listen'}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </SectionCard>

        {/* ── 6. EXERCISE 1 – IDENTIFY THE ADJECTIVE ── */}
        <SectionCard
          id="assessment-section"
          number="6"
          title="Exercise 1 – Identify the Adjective"
          subtitle={`Find the adjective in each sentence (${ex1FilledCount}/${EXERCISE_1_ITEMS.length} answered)`}
          icon={<ListChecks className="h-4 w-4" />}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {EXERCISE_1_ITEMS.map((item) => {
              const val = ex1Answers[item.id] ?? '';
              const isCorrect = ex1Submitted && normalizeAnswer(val) === normalizeAnswer(item.answer);
              const isWrong = ex1Submitted && normalizeAnswer(val) !== normalizeAnswer(item.answer);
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
                  <p className="text-sm font-bold text-student-ink">
                    {item.id}. {item.sentence}
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={val}
                      disabled={ex1Submitted}
                      onChange={(e) => setEx1Answers((prev) => ({ ...prev, [item.id]: e.target.value }))}
                      placeholder="Type the adjective..."
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-student-ink focus:border-student-primary focus:outline-none disabled:bg-slate-100"
                    />
                    {ex1Submitted && (
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-bold shrink-0 ${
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
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <span className="text-xs font-semibold text-student-muted">
              {ex1Submitted
                ? `Submitted · Score: ${ex1Score}/${EXERCISE_1_ITEMS.length}`
                : `${ex1FilledCount}/${EXERCISE_1_ITEMS.length} answered`}
            </span>
            {!ex1Submitted && (
              <button
                type="button"
                disabled={ex1FilledCount < EXERCISE_1_ITEMS.length}
                onClick={() => setEx1Submitted(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Submit Exercise 1 ({ex1FilledCount}/{EXERCISE_1_ITEMS.length})</span>
              </button>
            )}
          </div>
        </SectionCard>

        {/* ── 7. EXERCISE 2 – FILL IN THE BLANKS ── */}
        <SectionCard
          number="7"
          title="Exercise 2 – Fill in the Blanks"
          subtitle={`Choose the correct adjective (${ex2FilledCount}/${EXERCISE_2_ITEMS.length} answered)`}
          icon={<ListChecks className="h-4 w-4" />}
        >
          <div className="space-y-2.5">
            {EXERCISE_2_ITEMS.map((item) => {
              const selected = ex2Answers[item.id];
              const isCorrect = ex2Submitted && normalizeAnswer(selected) === normalizeAnswer(item.answer);
              const isWrong = ex2Submitted && normalizeAnswer(selected) !== normalizeAnswer(item.answer);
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
                  <p className="text-sm font-semibold text-student-ink">
                    <span className="mr-1.5 text-xs text-student-muted">{item.id}.</span>
                    {item.before}{' '}
                    <span className="inline-block min-w-16 border-b-2 border-student-primary px-1 text-center font-extrabold text-student-primary">
                      {selected ?? '_____'}
                    </span>
                    {item.after.startsWith('.') ? item.after : ` ${item.after}`}
                  </p>
                  <div className="flex items-center gap-2 shrink-0">
                    {item.choices.map((choice) => (
                      <button
                        key={choice}
                        type="button"
                        disabled={ex2Submitted}
                        onClick={() => setEx2Answers((prev) => ({ ...prev, [item.id]: choice }))}
                        className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer disabled:cursor-default ${
                          selected === choice
                            ? 'bg-student-primary text-white'
                            : 'border border-slate-200 bg-white text-student-ink hover:border-student-primary/50'
                        }`}
                      >
                        {choice}
                      </button>
                    ))}
                    {ex2Submitted && (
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
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <span className="text-xs font-semibold text-student-muted">
              {ex2Submitted
                ? `Submitted · Score: ${ex2Score}/${EXERCISE_2_ITEMS.length}`
                : `${ex2FilledCount}/${EXERCISE_2_ITEMS.length} answered`}
            </span>
            {!ex2Submitted && (
              <button
                type="button"
                disabled={ex2FilledCount < EXERCISE_2_ITEMS.length}
                onClick={() => setEx2Submitted(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Submit Exercise 2 ({ex2FilledCount}/{EXERCISE_2_ITEMS.length})</span>
              </button>
            )}
          </div>
        </SectionCard>

        {/* ── 8. EXERCISE 3 – CHANGE THE DEGREE ── */}
        <SectionCard
          number="8"
          title="Exercise 3 – Change the Degree"
          subtitle={`Complete the comparative and superlative forms (${ex3FilledCount}/${ex3TotalFields} blanks filled)`}
          icon={<ListChecks className="h-4 w-4" />}
        >
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-student-muted">
                <tr>
                  <th className="px-4 py-2.5">Positive</th>
                  <th className="px-4 py-2.5">Comparative</th>
                  <th className="px-4 py-2.5">Superlative</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {EXERCISE_3_ITEMS.map((row) => {
                  const entry = ex3Answers[row.id] ?? { comparative: '', superlative: '' };
                  const compOk =
                    ex3Submitted && normalizeAnswer(entry.comparative) === normalizeAnswer(row.comparative);
                  const compWrong = ex3Submitted && !compOk;
                  const supOk =
                    ex3Submitted && normalizeAnswer(entry.superlative) === normalizeAnswer(row.superlative);
                  const supWrong = ex3Submitted && !supOk;

                  return (
                    <tr key={row.id} className="hover:bg-slate-50/40">
                      <td className="px-4 py-2.5 font-extrabold text-student-ink whitespace-nowrap">
                        {row.id}. {row.positive}
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={entry.comparative}
                            disabled={ex3Submitted}
                            onChange={(e) =>
                              setEx3Answers((prev) => ({
                                ...prev,
                                [row.id]: {
                                  comparative: e.target.value,
                                  superlative: prev[row.id]?.superlative ?? '',
                                },
                              }))
                            }
                            placeholder="Comparative..."
                            className={`w-full min-w-32 rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-semibold focus:outline-none disabled:bg-slate-50 ${
                              compOk
                                ? 'border-emerald-400 bg-emerald-50/60 text-emerald-900'
                                : compWrong
                                  ? 'border-rose-400 bg-rose-50/60 text-rose-900'
                                  : 'border-slate-300 bg-white text-student-ink focus:border-student-primary'
                            }`}
                          />
                          {ex3Submitted && (
                            <span
                              className={`inline-flex items-center gap-1 text-xs font-bold shrink-0 ${
                                compOk ? 'text-emerald-700' : 'text-rose-700'
                              }`}
                            >
                              {compOk ? (
                                <CheckCircle2 className="h-4 w-4" />
                              ) : (
                                <>
                                  <XCircle className="h-4 w-4" />
                                  <span>{row.comparative}</span>
                                </>
                              )}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={entry.superlative}
                            disabled={ex3Submitted}
                            onChange={(e) =>
                              setEx3Answers((prev) => ({
                                ...prev,
                                [row.id]: {
                                  comparative: prev[row.id]?.comparative ?? '',
                                  superlative: e.target.value,
                                },
                              }))
                            }
                            placeholder="Superlative..."
                            className={`w-full min-w-32 rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-semibold focus:outline-none disabled:bg-slate-50 ${
                              supOk
                                ? 'border-emerald-400 bg-emerald-50/60 text-emerald-900'
                                : supWrong
                                  ? 'border-rose-400 bg-rose-50/60 text-rose-900'
                                  : 'border-slate-300 bg-white text-student-ink focus:border-student-primary'
                            }`}
                          />
                          {ex3Submitted && (
                            <span
                              className={`inline-flex items-center gap-1 text-xs font-bold shrink-0 ${
                                supOk ? 'text-emerald-700' : 'text-rose-700'
                              }`}
                            >
                              {supOk ? (
                                <CheckCircle2 className="h-4 w-4" />
                              ) : (
                                <>
                                  <XCircle className="h-4 w-4" />
                                  <span>{row.superlative}</span>
                                </>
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
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <span className="text-xs font-semibold text-student-muted">
              {ex3Submitted
                ? `Submitted · Score: ${ex3Score}/${ex3TotalFields}`
                : `${ex3FilledCount}/${ex3TotalFields} blanks filled`}
            </span>
            {!ex3Submitted && (
              <button
                type="button"
                disabled={ex3FilledCount < ex3TotalFields}
                onClick={() => setEx3Submitted(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Submit Exercise 3 ({ex3FilledCount}/{ex3TotalFields})</span>
              </button>
            )}
          </div>
        </SectionCard>

        {/* ── 9. EXERCISE 4 – MULTIPLE CHOICE QUESTIONS ── */}
        <SectionCard
          number="9"
          title="Exercise 4 – Multiple Choice Questions (MCQs)"
          subtitle={`Choose the correct answer (${ex4FilledCount}/${EXERCISE_4_ITEMS.length} answered)`}
          icon={<ListChecks className="h-4 w-4" />}
        >
          <div className="space-y-4">
            {EXERCISE_4_ITEMS.map((q) => {
              const chosen = ex4Answers[q.id];
              const isCorrect = ex4Submitted && chosen === q.correctOption;
              return (
                <div
                  key={q.id}
                  className={`rounded-xl border p-4 space-y-2.5 ${
                    ex4Submitted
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
                    {ex4Submitted && (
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
                      const showRight = ex4Submitted && opt.id === q.correctOption;
                      const showWrong = ex4Submitted && active && opt.id !== q.correctOption;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={ex4Submitted}
                          onClick={() => setEx4Answers((prev) => ({ ...prev, [q.id]: opt.id }))}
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
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <span className="text-xs font-semibold text-student-muted">
              {ex4Submitted
                ? `Submitted · Score: ${ex4Score}/${EXERCISE_4_ITEMS.length}`
                : `${ex4FilledCount}/${EXERCISE_4_ITEMS.length} answered`}
            </span>
            {!ex4Submitted && (
              <button
                type="button"
                disabled={ex4FilledCount < EXERCISE_4_ITEMS.length}
                onClick={() => setEx4Submitted(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Submit Exercise 4 ({ex4FilledCount}/{EXERCISE_4_ITEMS.length})</span>
              </button>
            )}
          </div>
        </SectionCard>

        {/* ── GATE BEFORE ALL 4 EXERCISES ARE SUBMITTED ── */}
        {!allQuizzesSubmitted ? (
          <div className="rounded-2xl border border-student-border bg-white p-5 shadow-xs space-y-2">
            <p className="text-sm font-extrabold text-student-ink">
              Attempt and submit all 4 exercises to unlock the Answer Key and Save &amp; Exit
            </p>
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              {[
                { label: 'Exercise 1', done: ex1Submitted },
                { label: 'Exercise 2', done: ex2Submitted },
                { label: 'Exercise 3', done: ex3Submitted },
                { label: 'Exercise 4', done: ex4Submitted },
              ].map((ex) => (
                <span
                  key={ex.label}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 ${
                    ex.done ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {ex.done ? <CheckCircle2 className="h-3.5 w-3.5" /> : null}
                  {ex.label}: {ex.done ? 'Submitted' : 'Pending'}
                </span>
              ))}
            </div>
          </div>
        ) : (
          /* ── FINAL SCORE CARD + 10. ANSWER KEY + SAVE & EXIT ── */
          <div className="space-y-6">
            <div className="rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-student-primary p-6 text-white shadow-md">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-white">
                    <Award className="h-8 w-8" />
                  </div>
                  <div>
                    <span className="text-xs font-bold tracking-wider uppercase text-emerald-100">
                      All Exercises Submitted
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black">
                      Total Score: {totalScore} of {totalQuestions} ({percentage}%)
                    </h3>
                    <p className="text-xs text-emerald-100 mt-0.5">
                      Ex 1: {ex1Score}/10 · Ex 2: {ex2Score}/10 · Ex 3: {ex3Score}/{ex3TotalFields} · Ex 4: {ex4Score}/10
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleResetAll}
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
              number="10"
              title="Answer Key"
              subtitle="Revealed after submitting all 4 exercises"
              icon={<KeyRound className="h-4 w-4" />}
            >
              <div className="space-y-4 text-xs">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
                  <h4 className="font-bold uppercase tracking-wider text-student-ink">Exercise 1:</h4>
                  <p className="font-semibold text-student-primary leading-relaxed">
                    {EXERCISE_1_ITEMS.map((item) => `${item.id}. ${item.answer}`).join(', ')}.
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
                  <h4 className="font-bold uppercase tracking-wider text-student-ink">Exercise 2:</h4>
                  <p className="font-bold text-student-ink leading-relaxed">
                    {EXERCISE_2_ITEMS.map((item) => `${item.id}. ${item.answer}`).join(', ')}.
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
                  <h4 className="font-bold uppercase tracking-wider text-student-ink">Exercise 3:</h4>
                  <p className="font-semibold text-student-ink leading-relaxed">
                    {EXERCISE_3_ITEMS.map((r) => `${r.positive} → ${r.comparative} / ${r.superlative}`).join(' · ')}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
                  <h4 className="font-bold uppercase tracking-wider text-student-ink">Exercise 4:</h4>
                  <p className="font-bold text-student-ink">
                    {EXERCISE_4_ITEMS.map((q) => {
                      const opt = q.options.find((o) => o.id === q.correctOption);
                      return `${q.id}-${q.correctOption} (${opt?.text ?? ''})`;
                    }).join(', ')}
                    .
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


type BasicAdjectivesA1LessonViewBlocks = BasicAdjectivesA1DataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function BasicAdjectivesA1LessonView(props: BasicAdjectivesA1LessonViewProps) {
  return (
    <LessonContentGate<BasicAdjectivesA1LessonViewBlocks> lessonKey="a1_u07_basic_adjectives">
      {(content) => <BasicAdjectivesA1LessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
