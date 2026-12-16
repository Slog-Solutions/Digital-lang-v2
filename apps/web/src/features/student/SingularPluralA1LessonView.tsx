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
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { LessonContentGate } from './content/LessonContentGate';
import type { PictureWordCard, PluralRuleRow, SingularPluralA1DataContent } from './content/types/singularPluralA1Data';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/a1_u07_singular_plural).
// Original import, kept for reference:
// import {
//   EXERCISE_1_ITEMS,
//   EXERCISE_2_ITEMS,
//   EXERCISE_3_ITEMS,
//   EXERCISE_4_ITEMS,
//   IS_ARE_SINGULAR_PLURAL,
//   NOUN_INTRO_EXAMPLES,
//   PLURAL_MORE_EXAMPLES,
//   PLURAL_PICTURE_CARDS,
//   RULE_1_ROWS,
//   RULE_2_ROWS,
//   RULE_3_ROWS,
//   RULE_3_VOWEL_ROWS,
//   RULE_4_ROWS,
//   RULE_5_ROWS,
//   RULE_6_ROWS,
//   SENTENCE_EXAMPLES,
//   SINGULAR_MORE_EXAMPLES,
//   SINGULAR_PICTURE_CARDS,
//   type PictureWordCard,
//   type PluralRuleRow,
// } from './singularPluralA1Data';

export interface SingularPluralCompletionPayload {
  score: number;
  total: number;
  errors: Array<{ prompt: string; given: string | null; correct: string | null }>;
}

interface SingularPluralA1LessonViewProps {
  onBackToDashboard: () => void;
  onLessonCompleted?: (payload: SingularPluralCompletionPayload) => void;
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

function PictureCardsGrid({
  cards,
  keyPrefix,
  playingKey,
  onSpeak,
}: {
  cards: PictureWordCard[];
  keyPrefix: string;
  playingKey: string | null;
  onSpeak: (text: string, key: string) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {cards.map((card, idx) => {
        const k = `${keyPrefix}-${idx}`;
        const active = playingKey === k;
        return (
          <div
            key={card.word}
            className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-3 text-center shadow-card"
          >
            <div className="flex h-28 w-full items-center justify-center overflow-hidden rounded-lg bg-white p-2">
              <img
                src={card.imageUrl}
                alt={card.alt}
                className="max-h-24 w-auto object-contain"
                loading="lazy"
              />
            </div>
            <p className="mt-2 text-sm font-extrabold text-student-ink">
              {card.word} <span className="font-semibold text-student-muted">– {card.hindi}</span>
            </p>
            <button
              type="button"
              onClick={() => onSpeak(card.word, k)}
              className={`mt-2 inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                active
                  ? 'bg-student-primary text-white'
                  : 'border border-slate-200 bg-slate-50 text-student-primary hover:bg-student-soft'
              }`}
            >
              <Volume2 className="h-3 w-3" />
              <span>{active ? 'Stop' : 'Listen'}</span>
            </button>
          </div>
        );
      })}
    </div>
  );
}

function RuleTable({
  title,
  description,
  rows,
  includeHindi = true,
  note,
}: {
  title: string;
  description: string;
  rows: PluralRuleRow[];
  includeHindi?: boolean;
  note?: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
      <div>
        <h3 className="text-sm font-extrabold text-student-primary">{title}</h3>
        <p className="text-xs text-student-ink mt-0.5">{description}</p>
      </div>
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-student-muted">
            <tr>
              <th className="px-4 py-2">Singular</th>
              <th className="px-4 py-2">Plural</th>
              {includeHindi && <th className="px-4 py-2">Hindi</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => (
              <tr key={`${row.singular}-${row.plural}`}>
                <td className="px-4 py-2 font-semibold text-student-ink">{row.singular}</td>
                <td className="px-4 py-2 font-bold text-student-primary">{row.plural}</td>
                {includeHindi && <td className="px-4 py-2 text-student-muted">{row.hindi}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {note && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
          {note}
        </p>
      )}
    </div>
  );
}

function SingularPluralA1LessonViewContent({
  onBackToDashboard,
  onLessonCompleted,
  initialMode = 'study',
  content,
}: SingularPluralA1LessonViewProps & { content: SingularPluralA1LessonViewBlocks }) {
  const { EXERCISE_1_ITEMS, EXERCISE_2_ITEMS, EXERCISE_3_ITEMS, EXERCISE_4_ITEMS, IS_ARE_SINGULAR_PLURAL, NOUN_INTRO_EXAMPLES, PLURAL_MORE_EXAMPLES, PLURAL_PICTURE_CARDS, RULE_1_ROWS, RULE_2_ROWS, RULE_3_ROWS, RULE_3_VOWEL_ROWS, RULE_4_ROWS, RULE_5_ROWS, RULE_6_ROWS, SENTENCE_EXAMPLES, SINGULAR_MORE_EXAMPLES, SINGULAR_PICTURE_CARDS } = content;
  const [playingAudioKey, setPlayingAudioKey] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<'0.75×' | '1×' | '1.25×'>('1×');

  // Exercise 1 (text inputs for 15 plural forms)
  const [ex1Answers, setEx1Answers] = useState<Record<number, string>>({});
  const [ex1Submitted, setEx1Submitted] = useState(false);

  // Exercise 2 (10 Singular vs Plural A/B questions)
  const [ex2Answers, setEx2Answers] = useState<Record<number, 'A' | 'B'>>({});
  const [ex2Submitted, setEx2Submitted] = useState(false);

  // Exercise 3 (10 Fill-in-the-Blanks)
  const [ex3Answers, setEx3Answers] = useState<Record<number, string>>({});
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

  // Answer counts & readiness
  const ex1FilledCount = EXERCISE_1_ITEMS.filter((i) => (ex1Answers[i.id] ?? '').trim().length > 0).length;
  const ex2FilledCount = Object.keys(ex2Answers).length;
  const ex3FilledCount = Object.keys(ex3Answers).length;
  const ex4FilledCount = Object.keys(ex4Answers).length;

  const ex1Score = EXERCISE_1_ITEMS.reduce((sum, item) => {
    const given = (ex1Answers[item.id] ?? '').trim().toLowerCase();
    return sum + (given === item.plural.toLowerCase() ? 1 : 0);
  }, 0);
  const ex2Score = EXERCISE_2_ITEMS.reduce((sum, item) => {
    const given = ex2Answers[item.id];
    return sum + (given && item.accepted.includes(given) ? 1 : 0);
  }, 0);
  const ex3Score = EXERCISE_3_ITEMS.reduce(
    (sum, item) => sum + (ex3Answers[item.id] === item.answer ? 1 : 0),
    0,
  );
  const ex4Score = EXERCISE_4_ITEMS.reduce(
    (sum, item) => sum + (ex4Answers[item.id] === item.correctOption ? 1 : 0),
    0,
  );

  const totalQuestions =
    EXERCISE_1_ITEMS.length + EXERCISE_2_ITEMS.length + EXERCISE_3_ITEMS.length + EXERCISE_4_ITEMS.length;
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
    const errors: SingularPluralCompletionPayload['errors'] = [];

    for (const item of EXERCISE_1_ITEMS) {
      const raw = (ex1Answers[item.id] ?? '').trim();
      if (raw.toLowerCase() !== item.plural.toLowerCase()) {
        errors.push({
          prompt: `Ex 1 #${item.id}: Plural of ${item.singular}`,
          given: raw || null,
          correct: item.plural,
        });
      }
    }
    for (const item of EXERCISE_2_ITEMS) {
      const given = ex2Answers[item.id];
      if (!given || !item.accepted.includes(given)) {
        errors.push({
          prompt: `Ex 2 #${item.id}: Singular or Plural — ${item.word}`,
          given: given ? (given === 'A' ? 'A) Singular' : 'B) Plural') : null,
          correct: item.accepted.map((c) => (c === 'A' ? 'A) Singular' : 'B) Plural')).join(' or '),
        });
      }
    }
    for (const item of EXERCISE_3_ITEMS) {
      const given = ex3Answers[item.id] ?? null;
      if (given !== item.answer) {
        errors.push({
          prompt: `Ex 3 #${item.id}: ${item.before} _____ ${item.after}`,
          given,
          correct: item.answer,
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
    <main className="flex-1 overflow-y-auto bg-[#f8fafc] pb-24">
      {/* ── STICKY HEADER ── */}
      <header className="sticky top-0 z-20 border-b border-student-sidebar-border dark-nav-bar bg-student-sidebar text-student-sidebar-ink px-4 py-3 backdrop-blur-md shadow-card">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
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
              <span className="rounded-md bg-student-soft px-2 py-0.5 text-[10px] font-bold tracking-wider text-student-primary uppercase">
                A1 Foundation · Daily Life And Basic Grammar
              </span>
              <h1 className="text-base font-black tracking-tight text-student-ink sm:text-lg">
                SINGULAR AND PLURAL NOUNS (एकवचन और बहुवचन संज्ञा)
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-1 rounded-xl border border-student-border bg-slate-50 p-1 text-[11px] font-semibold text-student-muted sm:flex">
              <span className="px-1 text-[10px] text-muted-foreground uppercase">Audio Speed:</span>
              {(['0.75×', '1×', '1.25×'] as const).map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => setAudioSpeed(speed)}
                  className={`rounded-lg px-2 py-0.5 transition-all cursor-pointer ${
                    audioSpeed === speed ? 'bg-white font-bold text-student-primary shadow-card' : 'hover:text-student-ink'
                  }`}
                >
                  {speed}
                </button>
              ))}
            </div>
            <span className="rounded-full bg-student-soft px-3 py-1 text-xs font-bold text-student-primary tabular-nums">
              {totalAttempted}/{totalQuestions} attempted
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
        {/* ── 1. WHAT IS A NOUN? ── */}
        <SectionCard number="1" title="What is a Noun? (संज्ञा क्या है?)" icon={<BookOpen className="h-4 w-4" />}>
          <div className="space-y-1 text-sm">
            <p className="font-semibold text-student-ink">
              A Noun is the name of a person, place, animal, or thing.
            </p>
            <p className="text-student-muted">
              किसी व्यक्ति, स्थान, जानवर या वस्तु के नाम को Noun (संज्ञा) कहते हैं।
            </p>
          </div>
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-student-muted">Examples</h3>
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-student-muted">
                  <tr>
                    <th className="px-4 py-2">English</th>
                    <th className="px-4 py-2">Hindi</th>
                    <th className="px-4 py-2 text-right w-24">Audio</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {NOUN_INTRO_EXAMPLES.map((row) => {
                    const key = `noun-${row.en}`;
                    const active = playingAudioKey === key;
                    return (
                      <tr key={row.en} className="bg-white">
                        <td className="px-4 py-2.5 font-bold text-student-primary">{row.en}</td>
                        <td className="px-4 py-2.5 text-student-ink">{row.hi}</td>
                        <td className="px-4 py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => speakText(row.en, key)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                              active ? 'bg-student-primary text-white' : 'border border-slate-200 text-student-primary hover:bg-student-soft'
                            }`}
                          >
                            <Volume2 className="h-3 w-3" />
                            <span>{active ? 'Stop' : 'Listen'}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </SectionCard>

        {/* ── 2. WHAT IS A SINGULAR NOUN? ── */}
        <SectionCard number="2" title="What is a Singular Noun? (एकवचन संज्ञा)">
          <div className="space-y-1 text-sm">
            <p className="font-semibold text-student-ink">
              A Singular Noun means only ONE person, animal, place, or thing.
            </p>
            <p className="text-student-muted">
              जब किसी संज्ञा से केवल एक व्यक्ति, जानवर, स्थान या वस्तु का पता चलता है, तो उसे Singular Noun कहते हैं।
            </p>
          </div>
          <PictureCardsGrid
            cards={SINGULAR_PICTURE_CARDS}
            keyPrefix="sing-pic"
            playingKey={playingAudioKey}
            onSpeak={speakText}
          />
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-student-muted">More examples</h3>
            <div className="flex flex-wrap gap-2">
              {SINGULAR_MORE_EXAMPLES.map((w) => (
                <button
                  key={w.en}
                  type="button"
                  onClick={() => speakText(w.en, `sing-${w.en}`)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-student-ink hover:border-student-primary hover:bg-student-soft/60 cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5 text-student-primary" />
                  <span>
                    {w.en} – {w.hi}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <p className="rounded-xl border border-student-primary/25 bg-student-soft/70 px-4 py-2.5 text-sm font-extrabold text-student-primary">
            Remember: One = Singular (एकवचन)
          </p>
        </SectionCard>

        {/* ── 3. WHAT IS A PLURAL NOUN? ── */}
        <SectionCard number="3" title="What is a Plural Noun? (बहुवचन संज्ञा)">
          <div className="space-y-1 text-sm">
            <p className="font-semibold text-student-ink">
              A Plural Noun means MORE THAN ONE person, animal, place, or thing.
            </p>
            <p className="text-student-muted">
              जब किसी संज्ञा से एक से अधिक व्यक्ति, जानवर, स्थान या वस्तुओं का पता चलता है, तो उसे Plural Noun कहते हैं।
            </p>
          </div>
          <PictureCardsGrid
            cards={PLURAL_PICTURE_CARDS}
            keyPrefix="plu-pic"
            playingKey={playingAudioKey}
            onSpeak={speakText}
          />
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-student-muted">More examples</h3>
            <div className="flex flex-wrap gap-2">
              {PLURAL_MORE_EXAMPLES.map((w) => (
                <button
                  key={w.en}
                  type="button"
                  onClick={() => speakText(w.en, `plu-${w.en}`)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-student-ink hover:border-student-primary hover:bg-emerald-50/60 cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5 text-student-primary" />
                  <span>
                    {w.en} – {w.hi}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <p className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-sm font-extrabold text-student-primary">
            Remember: More than one = Plural (बहुवचन)
          </p>
        </SectionCard>

        {/* ── 4. RULES FOR MAKING PLURAL NOUNS ── */}
        <SectionCard
          number="4"
          title="Rules for Making Plural Nouns"
          subtitle="Most plural nouns are made by adding S or ES to singular nouns."
          icon={<Layers className="h-4 w-4" />}
        >
          <div className="space-y-4">
            <RuleTable title="Rule 1: Add S" description="Most nouns become plural by adding S." rows={RULE_1_ROWS} />
            <RuleTable
              title="Rule 2: Add ES"
              description="When a noun ends in S, SS, SH, CH, X or Z, generally add ES."
              rows={RULE_2_ROWS}
            />
            <div className="space-y-3">
              <RuleTable
                title="Rule 3: Change Y into IES"
                description="When a noun ends in a consonant + Y, remove Y and add IES."
                rows={RULE_3_ROWS}
              />
              <RuleTable
                title="Important: Vowel + Y → simply add S"
                description="If there is a vowel before Y (a, e, i, o, u), simply add S."
                rows={RULE_3_VOWEL_ROWS}
                includeHindi={false}
              />
            </div>
            <RuleTable
              title="Rule 4: Change F or FE into VES"
              description="Some nouns ending in F or FE change into VES."
              rows={RULE_4_ROWS}
              note="Note: Not all F-ending words follow this rule. For example, Roof → Roofs."
            />
            <RuleTable
              title="Rule 5: Irregular Plural Nouns (अनियमित बहुवचन)"
              description="Some nouns change completely. We do not simply add S or ES."
              rows={RULE_5_ROWS}
            />
            <RuleTable
              title="Rule 6: Same Singular and Plural"
              description="Some nouns remain the same in both singular and plural forms."
              rows={RULE_6_ROWS}
            />
          </div>
        </SectionCard>

        {/* ── 5. SINGULAR VS PLURAL – SENTENCE EXAMPLES ── */}
        <SectionCard number="5" title="Singular vs Plural – Sentence Examples">
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-student-muted">
                <tr>
                  <th className="px-4 py-2.5 text-student-primary">Singular Sentence</th>
                  <th className="px-4 py-2.5 text-student-primary">Plural Sentence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {SENTENCE_EXAMPLES.map((row) => (
                  <tr key={row.singular} className="bg-white">
                    <td className="px-4 py-2.5 font-semibold text-student-ink">{row.singular}</td>
                    <td className="px-4 py-2.5 font-semibold text-student-ink">{row.plural}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        {/* ── 6. USE OF IS AND ARE WITH SINGULAR AND PLURAL ── */}
        <SectionCard number="6" title="Use of Is and Are with Singular and Plural" icon={<Sparkles className="h-4 w-4" />}>
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-student-muted">
                <tr>
                  <th className="px-4 py-2.5 text-student-primary">Singular</th>
                  <th className="px-4 py-2.5 text-student-primary">Plural</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {IS_ARE_SINGULAR_PLURAL.map((row) => (
                  <tr key={row.singular} className="bg-white">
                    <td className="px-4 py-2.5 font-semibold text-student-ink">{row.singular}</td>
                    <td className="px-4 py-2.5 font-semibold text-student-ink">{row.plural}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-4 text-xs font-extrabold">
            <div className="rounded-xl border border-student-primary/25 bg-student-soft/70 px-3 py-2 text-student-primary">Singular + Is</div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-student-primary">Plural + Are</div>
            <div className="rounded-xl border border-student-primary/25 bg-student-soft/70 px-3 py-2 text-student-primary">Singular + This / That</div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-student-primary">Plural + These / Those</div>
          </div>
        </SectionCard>

        {/* ── 7. EXERCISE 1 – CHANGE INTO PLURAL ── */}
        <SectionCard
          id="assessment-section"
          number="7"
          title="Exercise 1 – Change into Plural"
          subtitle={`Write the plural form of these words (${ex1FilledCount}/${EXERCISE_1_ITEMS.length} answered)`}
          icon={<ListChecks className="h-4 w-4" />}
        >
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {EXERCISE_1_ITEMS.map((item) => {
              const val = ex1Answers[item.id] ?? '';
              const isCorrect = ex1Submitted && val.trim().toLowerCase() === item.plural.toLowerCase();
              const isWrong = ex1Submitted && !isCorrect;
              return (
                <div
                  key={item.id}
                  className={`rounded-xl border p-3 space-y-1.5 ${
                    isCorrect
                      ? 'border-emerald-300 bg-emerald-50/50'
                      : isWrong
                        ? 'border-rose-300 bg-rose-50/50'
                        : 'border-slate-200 bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor={`ex1-${item.id}`} className="text-sm font-bold text-student-ink">
                      {item.id}. {item.singular} =
                    </label>
                    {ex1Submitted && (
                      <span className={`text-xs font-bold ${isCorrect ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {isCorrect ? '✓' : item.plural}
                      </span>
                    )}
                  </div>
                  <input
                    id={`ex1-${item.id}`}
                    type="text"
                    disabled={ex1Submitted}
                    value={val}
                    onChange={(e) => setEx1Answers((prev) => ({ ...prev, [item.id]: e.target.value }))}
                    placeholder="Type plural…"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-student-ink focus:border-student-primary focus:outline-none disabled:bg-slate-100"
                  />
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <span className="text-xs font-semibold text-student-muted">
              {ex1Submitted
                ? `Submitted · Score: ${ex1Score}/${EXERCISE_1_ITEMS.length}`
                : `${ex1FilledCount}/${EXERCISE_1_ITEMS.length} filled`}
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

        {/* ── 8. EXERCISE 2 – CHOOSE SINGULAR OR PLURAL ── */}
        <SectionCard
          number="8"
          title="Exercise 2 – Choose Singular or Plural"
          subtitle={`Identify whether the given noun is Singular or Plural (${ex2FilledCount}/${EXERCISE_2_ITEMS.length} answered)`}
          icon={<ListChecks className="h-4 w-4" />}
        >
          <div className="grid gap-2.5 sm:grid-cols-2">
            {EXERCISE_2_ITEMS.map((item) => {
              const chosen = ex2Answers[item.id];
              const isCorrect = ex2Submitted && Boolean(chosen && item.accepted.includes(chosen));
              const isWrong = ex2Submitted && !isCorrect;
              return (
                <div
                  key={item.id}
                  className={`flex flex-col justify-between gap-2 rounded-xl border p-3.5 ${
                    isCorrect
                      ? 'border-emerald-300 bg-emerald-50/50'
                      : isWrong
                        ? 'border-rose-300 bg-rose-50/50'
                        : 'border-slate-200 bg-slate-50/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-student-ink">
                      {item.id}. {item.word}
                    </span>
                    {ex2Submitted && (
                      <span className={`text-xs font-bold ${isCorrect ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {isCorrect ? '✓ Correct' : `Ans: ${item.accepted.join(' or ')}`}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {([
                      { id: 'A' as const, label: 'A) Singular' },
                      { id: 'B' as const, label: 'B) Plural' },
                    ]).map((opt) => {
                      const active = chosen === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={ex2Submitted}
                          onClick={() => setEx2Answers((prev) => ({ ...prev, [item.id]: opt.id }))}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-all cursor-pointer disabled:cursor-default ${
                            active
                              ? 'border-student-primary bg-student-primary text-white'
                              : 'border-slate-200 bg-white text-student-ink hover:border-student-primary/50'
                          }`}
                        >
                          {opt.label}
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

        {/* ── 9. EXERCISE 3 – FILL IN THE BLANKS ── */}
        <SectionCard
          number="9"
          title="Exercise 3 – Fill in the Blanks"
          subtitle={`Choose the correct word (${ex3FilledCount}/${EXERCISE_3_ITEMS.length} answered)`}
          icon={<ListChecks className="h-4 w-4" />}
        >
          <div className="space-y-2.5">
            {EXERCISE_3_ITEMS.map((item) => {
              const selected = ex3Answers[item.id];
              const isCorrect = ex3Submitted && selected === item.answer;
              const isWrong = ex3Submitted && selected !== item.answer;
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
                        disabled={ex3Submitted}
                        onClick={() => setEx3Answers((prev) => ({ ...prev, [item.id]: choice }))}
                        className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer disabled:cursor-default ${
                          selected === choice
                            ? 'bg-student-primary text-white'
                            : 'border border-slate-200 bg-white text-student-ink hover:border-student-primary/50'
                        }`}
                      >
                        {choice}
                      </button>
                    ))}
                    {ex3Submitted && (
                      <span className={`ml-1 inline-flex items-center gap-1 text-xs font-bold ${isCorrect ? 'text-emerald-700' : 'text-rose-700'}`}>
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
              {ex3Submitted
                ? `Submitted · Score: ${ex3Score}/${EXERCISE_3_ITEMS.length}`
                : `${ex3FilledCount}/${EXERCISE_3_ITEMS.length} answered`}
            </span>
            {!ex3Submitted && (
              <button
                type="button"
                disabled={ex3FilledCount < EXERCISE_3_ITEMS.length}
                onClick={() => setEx3Submitted(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Submit Exercise 3 ({ex3FilledCount}/{EXERCISE_3_ITEMS.length})</span>
              </button>
            )}
          </div>
        </SectionCard>

        {/* ── 10. EXERCISE 4 – MULTIPLE CHOICE QUESTIONS ── */}
        <SectionCard
          number="10"
          title="Exercise 4 – Multiple Choice Questions"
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

        {/* ── LESSON PROGRESS GATE BEFORE ALL 4 EXERCISES ARE SUBMITTED ── */}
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
          /* ── FINAL SCORE CARD + 11. ANSWER KEY + SAVE & EXIT ── */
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
                      Ex 1: {ex1Score}/15 · Ex 2: {ex2Score}/10 · Ex 3: {ex3Score}/10 · Ex 4: {ex4Score}/10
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
              number="11"
              title="Answer Key"
              subtitle="Revealed after submitting all 4 exercises"
              icon={<KeyRound className="h-4 w-4" />}
            >
              <div className="space-y-4 text-xs">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                  <h4 className="font-bold uppercase tracking-wider text-student-ink">Exercise 1:</h4>
                  <p className="font-semibold text-student-primary leading-relaxed">
                    {EXERCISE_1_ITEMS.map((item) => `${item.id}. ${item.plural}`).join(', ')}.
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
                  <h4 className="font-bold uppercase tracking-wider text-student-ink">Exercise 2:</h4>
                  <p className="font-bold text-student-ink">
                    1-B, 2-A, 3-B, 4-B, 5-A, 6-B, 7-B, 8-A, 9-B, 10-A and B (Sheep has the same form in singular and plural).
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
                  <h4 className="font-bold uppercase tracking-wider text-student-ink">Exercise 3:</h4>
                  <p className="font-bold text-student-ink">
                    {EXERCISE_3_ITEMS.map((item) => `${item.id}. ${item.answer}`).join(', ')}.
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
                  <h4 className="font-bold uppercase tracking-wider text-student-ink">Exercise 4:</h4>
                  <p className="font-bold text-student-ink">
                    {EXERCISE_4_ITEMS.map((q) => `${q.id}-${q.correctOption}`).join(', ')}.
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


type SingularPluralA1LessonViewBlocks = SingularPluralA1DataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function SingularPluralA1LessonView(props: SingularPluralA1LessonViewProps) {
  return (
    <LessonContentGate<SingularPluralA1LessonViewBlocks> lessonKey="a1_u07_singular_plural">
      {(content) => <SingularPluralA1LessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
