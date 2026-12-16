import { useEffect, useRef, useState, type ReactNode } from 'react';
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
  Video as VideoIcon,
  Volume2,
  XCircle,
} from 'lucide-react';
import { LessonContentGate } from './content/LessonContentGate';
import type { PrepositionsPlaceA1DataContent } from './content/types/prepositionsPlaceA1Data';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/a1_u07_prep_place).
// Original import, kept for reference:
// import {
//   COMMON_DIFFERENCE_ROWS,
//   IMPORTANT_PREPOSITIONS,
//   INTRO_PREPOSITION_EXAMPLES,
//   PREPOSITIONS_VIDEO,
//   PREP_EX1_ITEMS,
//   PREP_EX2_ITEMS,
//   PREP_EX3_ITEMS,
//   QUICK_REVISION_ROWS,
// } from './prepositionsPlaceA1Data';

export interface PrepositionsPlaceCompletionPayload {
  score: number;
  total: number;
  errors: Array<{ prompt: string; given: string | null; correct: string | null }>;
}

interface PrepositionsPlaceA1LessonViewProps {
  onBackToDashboard: () => void;
  onLessonCompleted?: (payload: PrepositionsPlaceCompletionPayload) => void;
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

function normalizeChoice(val: string | undefined): string {
  return (val ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
}

function normalizeSentence(val: string | undefined): string {
  return (val ?? '')
    .trim()
    .toLowerCase()
    .replace(/[.!?]+$/g, '')
    .replace(/\s+/g, ' ');
}

function PrepositionsPlaceA1LessonViewContent({
  onBackToDashboard,
  onLessonCompleted,
  initialMode = 'study',
  content,
}: PrepositionsPlaceA1LessonViewProps & { content: PrepositionsPlaceA1LessonViewBlocks }) {
  const { COMMON_DIFFERENCE_ROWS, IMPORTANT_PREPOSITIONS, INTRO_PREPOSITION_EXAMPLES, PREPOSITIONS_VIDEO, PREP_EX1_ITEMS, PREP_EX2_ITEMS, PREP_EX3_ITEMS, QUICK_REVISION_ROWS } = content;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoPlaybackRate, setVideoPlaybackRate] = useState(1);
  const [audioSpeed, setAudioSpeed] = useState<'0.75×' | '1×' | '1.25×'>('1×');
  const [playingAudioKey, setPlayingAudioKey] = useState<string | null>(null);

  // Exercise 1 (10 Fill in the Blanks)
  const [ex1Answers, setEx1Answers] = useState<Record<number, string>>({});
  const [ex1Submitted, setEx1Submitted] = useState(false);

  // Exercise 2 (10 MCQs)
  const [ex2Answers, setEx2Answers] = useState<Record<number, 'A' | 'B' | 'C' | 'D'>>({});
  const [ex2Submitted, setEx2Submitted] = useState(false);

  // Exercise 3 (10 Translate into English)
  const [ex3Answers, setEx3Answers] = useState<Record<number, string>>({});
  const [ex3Submitted, setEx3Submitted] = useState(false);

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

  const handleVideoSpeedChange = (speed: number) => {
    setVideoPlaybackRate(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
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

  // Readiness & scores
  const ex1FilledCount = Object.keys(ex1Answers).length;
  const ex2FilledCount = Object.keys(ex2Answers).length;
  const ex3FilledCount = PREP_EX3_ITEMS.filter((i) => (ex3Answers[i.id] ?? '').trim().length > 0).length;

  const ex1Score = PREP_EX1_ITEMS.reduce(
    (sum, item) => sum + (normalizeChoice(ex1Answers[item.id]) === normalizeChoice(item.answer) ? 1 : 0),
    0,
  );
  const ex2Score = PREP_EX2_ITEMS.reduce(
    (sum, q) => sum + (ex2Answers[q.id] === q.correctOption ? 1 : 0),
    0,
  );
  const ex3Score = PREP_EX3_ITEMS.reduce((sum, item) => {
    const given = normalizeSentence(ex3Answers[item.id]);
    return sum + (item.acceptedAnswers.includes(given) ? 1 : 0);
  }, 0);

  const totalQuestions = PREP_EX1_ITEMS.length + PREP_EX2_ITEMS.length + PREP_EX3_ITEMS.length;
  const totalAttempted = ex1FilledCount + ex2FilledCount + ex3FilledCount;
  const allQuizzesSubmitted = ex1Submitted && ex2Submitted && ex3Submitted;
  const totalScore = ex1Score + ex2Score + ex3Score;
  const percentage = Math.round((totalScore / totalQuestions) * 100);

  const handleResetAll = () => {
    stopAudio();
    setEx1Answers({});
    setEx2Answers({});
    setEx3Answers({});
    setEx1Submitted(false);
    setEx2Submitted(false);
    setEx3Submitted(false);
  };

  const handleSaveAndExit = () => {
    if (!allQuizzesSubmitted) return;
    stopAudio();
    const errors: PrepositionsPlaceCompletionPayload['errors'] = [];

    for (const item of PREP_EX1_ITEMS) {
      const raw = (ex1Answers[item.id] ?? '').trim();
      if (normalizeChoice(raw) !== normalizeChoice(item.answer)) {
        errors.push({
          prompt: `Ex 1 #${item.id}: ${item.before} _____ ${item.after}`,
          given: raw || null,
          correct: item.answer,
        });
      }
    }
    for (const q of PREP_EX2_ITEMS) {
      const given = ex2Answers[q.id];
      if (given !== q.correctOption) {
        const givenText = q.options.find((o) => o.id === given)?.text ?? null;
        const correctText = q.options.find((o) => o.id === q.correctOption)?.text ?? '';
        errors.push({
          prompt: `Ex 2 #${q.id}: ${q.question}`,
          given: given ? `${given}) ${givenText}` : null,
          correct: `${q.correctOption}) ${correctText}`,
        });
      }
    }
    for (const item of PREP_EX3_ITEMS) {
      const raw = (ex3Answers[item.id] ?? '').trim();
      if (!item.acceptedAnswers.includes(normalizeSentence(raw))) {
        errors.push({
          prompt: `Ex 3 #${item.id}: Translate "${item.hindi}"`,
          given: raw || null,
          correct: item.modelAnswer,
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
                Prepositions of Place (स्थान बताने वाले संबंधबोधक शब्द)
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
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${audioSpeed === sp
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

        {/* ── MASTERCLASS VIDEO PLACEHOLDER (FIRST) ── */}
        <section className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-xs">
          <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-student-soft text-student-primary">
                <VideoIcon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-student-ink">{PREPOSITIONS_VIDEO.title}</h2>
                <p className="text-xs text-student-muted">{PREPOSITIONS_VIDEO.description}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 self-start sm:self-auto">
              <span className="text-[11px] font-semibold text-student-muted">Video Speed:</span>
              {[0.75, 1, 1.25, 1.5].map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => handleVideoSpeedChange(speed)}
                  className={`rounded-md px-2 py-0.5 text-xs font-bold transition-all cursor-pointer ${videoPlaybackRate === speed
                      ? 'bg-student-primary text-white'
                      : 'bg-slate-100 text-student-muted hover:bg-slate-200'
                    }`}
                >
                  {speed}×
                </button>
              ))}
            </div>
          </div>

          <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-900 shadow-inner flex flex-col items-center justify-center text-white">
            <video ref={videoRef} className="h-full w-full object-cover" controls playsInline>
              {PREPOSITIONS_VIDEO.videoUrl ? <source src={PREPOSITIONS_VIDEO.videoUrl} type="video/mp4" /> : null}
            </video>
            {!PREPOSITIONS_VIDEO.videoUrl && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-tr from-slate-950 via-slate-900 to-student-primary p-6 text-center">
                <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-student-primary/30 text-white shadow-lg backdrop-blur-md border border-white/20">
                  <VideoIcon className="h-8 w-8 text-student-soft" />
                </div>
                <span className="rounded-full bg-student-primary px-3 py-1 text-[11px] font-bold tracking-wide uppercase text-white shadow-xs">
                  Prepositions of Place Masterclass Video Place
                </span>
                <p className="mt-2.5 text-base sm:text-lg font-extrabold text-white">{PREPOSITIONS_VIDEO.title}</p>
                <p className="mt-1 text-xs text-student-soft">{PREPOSITIONS_VIDEO.hindiTitle}</p>
                <p className="mt-2 text-[11px] text-slate-300 max-w-md">
                  Video lesson placeholder ready — study the 12 Prepositions of Place below, then submit all 3 exercises to unlock the Answer Key and Save &amp; Exit.
                </p>
              </div>
            )}
          </div>
        </section>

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
              PREPOSITIONS OF PLACE (स्थान बताने वाले संबंधबोधक शब्द)
            </span>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 text-xs text-student-ink">
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/50 p-3">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-student-ink text-[11px] font-black text-white">
                1
              </span>
              <p className="font-medium leading-relaxed">
                Study all 12 Prepositions of Place, the Quick Revision Table, and Common Differences in Sections 1 to 4. (भाग 1 से 4 तक ध्यान से पढ़ें।)
              </p>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/50 p-3">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-student-ink text-[11px] font-black text-white">
                2
              </span>
              <p className="font-medium leading-relaxed">
                Attempt and submit Exercises 1, 2, and 3 individually, then click <strong>Save &amp; Exit</strong> to mark the lesson done in your dashboard.
              </p>
            </div>
          </div>
        </div>

        {/* ── 1. WHAT IS A PREPOSITION OF PLACE? ── */}
        <SectionCard
          number="1"
          title="What is a Preposition of Place?"
          subtitle="स्थान बताने वाले संबंधबोधक शब्द क्या हैं?"
          icon={<BookOpen className="h-4 w-4" />}
        >
          <div className="rounded-xl border border-student-primary/25 bg-student-soft/50 p-4 space-y-2 text-sm text-student-ink">
            <p className="font-semibold">
              A Preposition of Place is a word that tells us where a person, animal, or thing is located.
            </p>
            <p className="font-medium text-student-primary">
              Preposition of Place हमें बताता है कि कोई व्यक्ति, जानवर या वस्तु कहाँ पर है।
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-student-muted">Examples:</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {INTRO_PREPOSITION_EXAMPLES.map((item, idx) => {
                const k = `intro-prep-${idx}`;
                const active = playingAudioKey === k;
                return (
                  <button
                    key={item.en}
                    type="button"
                    onClick={() => speakText(item.en, k)}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${active
                        ? 'border-student-primary bg-student-soft'
                        : 'border-slate-200 bg-slate-50/60 hover:bg-student-soft/40'
                      }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-student-ink">{item.en}</p>
                      <p className="text-xs font-medium text-student-muted">– {item.hi}</p>
                    </div>
                    <Volume2 className={`h-4 w-4 shrink-0 ${active ? 'text-student-primary' : 'text-slate-400'}`} />
                  </button>
                );
              })}
            </div>
          </div>
        </SectionCard>

        {/* ── 2. IMPORTANT PREPOSITIONS OF PLACE (1–12) ── */}
        <SectionCard
          number="2"
          title="Important Prepositions of Place"
          subtitle="All 12 essential prepositions of place with Hindi explanations and spoken examples"
          icon={<Layers className="h-4 w-4" />}
        >
          <div className="space-y-4">
            {IMPORTANT_PREPOSITIONS.map((prep) => (
              <div
                key={prep.number}
                className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm sm:text-base font-extrabold text-student-primary">
                    {prep.number}. {prep.word} ({prep.hindiTitle})
                  </h3>
                  <button
                    type="button"
                    onClick={() => speakText(prep.word, `prep-word-${prep.number}`)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer ${playingAudioKey === `prep-word-${prep.number}`
                        ? 'bg-student-primary text-white'
                        : 'border border-slate-200 bg-white text-student-primary hover:bg-student-soft'
                      }`}
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Listen</span>
                  </button>
                </div>

                <div className="space-y-1 text-xs sm:text-sm">
                  <p className="font-semibold text-student-ink">{prep.descEn}</p>
                  <p className="text-student-muted">{prep.descHi}</p>
                </div>

                <div className="space-y-1.5">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-student-muted">Examples:</h4>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {prep.examples.map((ex, exIdx) => {
                      const k = `prep-${prep.number}-ex-${exIdx}`;
                      const active = playingAudioKey === k;
                      return (
                        <button
                          key={ex.en}
                          type="button"
                          onClick={() => speakText(ex.en, k)}
                          className={`flex items-start justify-between gap-2 rounded-xl border p-3 text-left transition-all cursor-pointer ${active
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

        {/* ── 3. QUICK REVISION TABLE & 4. DIFFERENCE BETWEEN COMMON PREPOSITIONS ── */}
        <div className="grid gap-6 lg:grid-cols-2">
          <SectionCard
            number="3"
            title="Quick Revision Table"
            subtitle="Preposition & Hindi Meaning"
            icon={<BookOpen className="h-4 w-4" />}
          >
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-student-muted">
                  <tr>
                    <th className="px-4 py-2.5">Preposition</th>
                    <th className="px-4 py-2.5">Hindi Meaning</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {QUICK_REVISION_ROWS.map((row) => (
                    <tr key={row.preposition} className="hover:bg-slate-50/70">
                      <td className="px-4 py-2 font-bold text-student-ink">{row.preposition}</td>
                      <td className="px-4 py-2 text-student-ink">{row.hindi}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>

          <SectionCard
            number="4"
            title="Difference Between Common Prepositions"
            subtitle="Key distinctions at a glance"
            icon={<Layers className="h-4 w-4" />}
          >
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-student-muted">
                  <tr>
                    <th className="px-4 py-2.5">Words</th>
                    <th className="px-4 py-2.5">Difference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {COMMON_DIFFERENCE_ROWS.map((row) => (
                    <tr key={row.words} className="hover:bg-slate-50/70">
                      <td className="px-4 py-2.5 font-bold text-student-primary">{row.words}</td>
                      <td className="px-4 py-2.5 text-student-ink font-medium">{row.difference}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </div>

        {/* ── 5. EXERCISE 1 – FILL IN THE BLANKS ── */}
        <SectionCard
          id="assessment-section"
          number="5"
          title="Exercise 1 – Fill in the Blanks"
          subtitle={`Choose the correct preposition (${ex1FilledCount}/${PREP_EX1_ITEMS.length} answered)`}
          icon={<ListChecks className="h-4 w-4" />}
        >
          <div className="space-y-2.5">
            {PREP_EX1_ITEMS.map((item) => {
              const selected = ex1Answers[item.id];
              const isCorrect = ex1Submitted && normalizeChoice(selected) === normalizeChoice(item.answer);
              const isWrong = ex1Submitted && normalizeChoice(selected) !== normalizeChoice(item.answer);
              return (
                <div
                  key={item.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-3.5 ${isCorrect
                      ? 'border-emerald-300 bg-emerald-50/50'
                      : isWrong
                        ? 'border-rose-300 bg-rose-50/50'
                        : 'border-slate-200 bg-slate-50/40'
                    }`}
                >
                  <p className="text-sm font-semibold text-student-ink">
                    <span className="mr-1.5 text-xs text-student-muted">{item.id}.</span>
                    {item.before}{' '}
                    <span className="inline-block min-w-20 border-b-2 border-student-primary px-1 text-center font-extrabold text-student-primary">
                      {selected ?? '_____'}
                    </span>{' '}
                    {item.after}
                  </p>
                  <div className="flex items-center gap-2 shrink-0">
                    {item.choices.map((choice) => (
                      <button
                        key={choice}
                        type="button"
                        disabled={ex1Submitted}
                        onClick={() => setEx1Answers((prev) => ({ ...prev, [item.id]: choice }))}
                        className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer disabled:cursor-default ${selected === choice
                            ? 'bg-student-primary text-white'
                            : 'border border-slate-200 bg-white text-student-ink hover:border-student-primary/50'
                          }`}
                      >
                        {choice}
                      </button>
                    ))}
                    {ex1Submitted && (
                      <span
                        className={`ml-1 inline-flex items-center gap-1 text-xs font-bold ${isCorrect ? 'text-emerald-700' : 'text-rose-700'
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
                ? `Submitted · Score: ${ex1Score}/${PREP_EX1_ITEMS.length}`
                : `${ex1FilledCount}/${PREP_EX1_ITEMS.length} answered`}
            </span>
            {!ex1Submitted && (
              <button
                type="button"
                disabled={ex1FilledCount < PREP_EX1_ITEMS.length}
                onClick={() => setEx1Submitted(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Submit Exercise 1 ({ex1FilledCount}/{PREP_EX1_ITEMS.length})</span>
              </button>
            )}
          </div>
        </SectionCard>

        {/* ── 6. EXERCISE 2 – MULTIPLE CHOICE QUESTIONS (MCQs) ── */}
        <SectionCard
          number="6"
          title="Exercise 2 – Multiple Choice Questions (MCQs)"
          subtitle={`Choose the correct answer (${ex2FilledCount}/${PREP_EX2_ITEMS.length} answered)`}
          icon={<ListChecks className="h-4 w-4" />}
        >
          <div className="space-y-4">
            {PREP_EX2_ITEMS.map((q) => {
              const chosen = ex2Answers[q.id];
              const isCorrect = ex2Submitted && chosen === q.correctOption;
              return (
                <div
                  key={q.id}
                  className={`rounded-xl border p-4 space-y-2.5 ${ex2Submitted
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
                    {ex2Submitted && (
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${isCorrect ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                          }`}
                      >
                        {isCorrect ? 'Correct' : `Ans: ${q.correctOption}`}
                      </span>
                    )}
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                    {q.options.map((opt) => {
                      const active = chosen === opt.id;
                      const showRight = ex2Submitted && opt.id === q.correctOption;
                      const showWrong = ex2Submitted && active && opt.id !== q.correctOption;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={ex2Submitted}
                          onClick={() => setEx2Answers((prev) => ({ ...prev, [q.id]: opt.id }))}
                          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-bold transition-all cursor-pointer disabled:cursor-default ${showRight
                              ? 'border-emerald-500 bg-emerald-100 text-emerald-900'
                              : showWrong
                                ? 'border-rose-500 bg-rose-100 text-rose-900'
                                : active
                                  ? 'border-student-primary bg-student-soft text-student-ink ring-1 ring-student-primary'
                                  : 'border-slate-200 bg-white text-student-ink hover:border-slate-300'
                            }`}
                        >
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[11px] font-black ${active ? 'bg-student-primary text-white' : 'bg-slate-100 text-slate-600'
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
              {ex2Submitted
                ? `Submitted · Score: ${ex2Score}/${PREP_EX2_ITEMS.length}`
                : `${ex2FilledCount}/${PREP_EX2_ITEMS.length} answered`}
            </span>
            {!ex2Submitted && (
              <button
                type="button"
                disabled={ex2FilledCount < PREP_EX2_ITEMS.length}
                onClick={() => setEx2Submitted(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Submit Exercise 2 ({ex2FilledCount}/{PREP_EX2_ITEMS.length})</span>
              </button>
            )}
          </div>
        </SectionCard>

        {/* ── 7. EXERCISE 3 – TRANSLATE INTO ENGLISH ── */}
        <SectionCard
          number="7"
          title="Exercise 3 – Translate into English"
          subtitle={`Translate these Hindi sentences into English (${ex3FilledCount}/${PREP_EX3_ITEMS.length} answered)`}
          icon={<ListChecks className="h-4 w-4" />}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {PREP_EX3_ITEMS.map((item) => {
              const val = ex3Answers[item.id] ?? '';
              const isCorrect = ex3Submitted && item.acceptedAnswers.includes(normalizeSentence(val));
              const isWrong = ex3Submitted && !isCorrect;
              return (
                <div
                  key={item.id}
                  className={`rounded-xl border p-3.5 space-y-2 ${isCorrect
                      ? 'border-emerald-300 bg-emerald-50/50'
                      : isWrong
                        ? 'border-rose-300 bg-rose-50/50'
                        : 'border-slate-200 bg-slate-50/40'
                    }`}
                >
                  <p className="text-sm font-bold text-student-ink">
                    {item.id}. {item.hindi}
                  </p>
                  <input
                    type="text"
                    value={val}
                    disabled={ex3Submitted}
                    onChange={(e) => setEx3Answers((prev) => ({ ...prev, [item.id]: e.target.value }))}
                    placeholder="Write English translation..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-student-ink focus:border-student-primary focus:outline-none disabled:bg-slate-100"
                  />
                  {ex3Submitted && (
                    <div
                      className={`flex items-start gap-1.5 text-xs font-bold ${isCorrect ? 'text-emerald-700' : 'text-rose-700'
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
                          <span>Answer: {item.modelAnswer}</span>
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <span className="text-xs font-semibold text-student-muted">
              {ex3Submitted
                ? `Submitted · Score: ${ex3Score}/${PREP_EX3_ITEMS.length}`
                : `${ex3FilledCount}/${PREP_EX3_ITEMS.length} answered`}
            </span>
            {!ex3Submitted && (
              <button
                type="button"
                disabled={ex3FilledCount < PREP_EX3_ITEMS.length}
                onClick={() => setEx3Submitted(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Submit Exercise 3 ({ex3FilledCount}/{PREP_EX3_ITEMS.length})</span>
              </button>
            )}
          </div>
        </SectionCard>

        {/* ── GATE BEFORE ALL 3 EXERCISES ARE SUBMITTED ── */}
        {!allQuizzesSubmitted ? (
          <div className="rounded-2xl border border-student-border bg-white p-5 shadow-xs space-y-2">
            <p className="text-sm font-extrabold text-student-ink">
              Attempt and submit all 3 exercises to unlock the Answer Key and Save &amp; Exit
            </p>
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              {[
                { label: 'Exercise 1', done: ex1Submitted },
                { label: 'Exercise 2', done: ex2Submitted },
                { label: 'Exercise 3', done: ex3Submitted },
              ].map((ex) => (
                <span
                  key={ex.label}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 ${ex.done ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                    }`}
                >
                  {ex.done ? <CheckCircle2 className="h-3.5 w-3.5" /> : null}
                  {ex.label}: {ex.done ? 'Submitted' : 'Pending'}
                </span>
              ))}
            </div>
          </div>
        ) : (
          /* ── FINAL SCORE CARD + 8. ANSWER KEY + SAVE & EXIT ── */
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
                      Ex 1: {ex1Score}/10 · Ex 2: {ex2Score}/10 · Ex 3: {ex3Score}/10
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
              number="8"
              title="Answer Key"
              subtitle="Revealed after submitting all 3 exercises"
              icon={<KeyRound className="h-4 w-4" />}
            >
              <div className="space-y-4 text-xs">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
                  <h4 className="font-bold uppercase tracking-wider text-student-ink">Exercise 1:</h4>
                  <p className="font-semibold text-student-primary leading-relaxed">
                    {PREP_EX1_ITEMS.map((item) => `${item.id}. ${item.answer}`).join(', ')}.
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
                  <h4 className="font-bold uppercase tracking-wider text-student-ink">Exercise 2:</h4>
                  <p className="font-bold text-student-ink">
                    {PREP_EX2_ITEMS.map((q) => `${q.id}-${q.correctOption}`).join(', ')}.
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
                  <h4 className="font-bold uppercase tracking-wider text-student-ink">Exercise 3 (Model Translations):</h4>
                  <div className="grid gap-1 sm:grid-cols-2 font-semibold text-student-ink">
                    {PREP_EX3_ITEMS.map((item) => (
                      <p key={item.id}>
                        {item.id}. {item.modelAnswer}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            </SectionCard>
          </div>
        )}
      </div>
    </main>
  );
}


type PrepositionsPlaceA1LessonViewBlocks = PrepositionsPlaceA1DataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function PrepositionsPlaceA1LessonView(props: PrepositionsPlaceA1LessonViewProps) {
  return (
    <LessonContentGate<PrepositionsPlaceA1LessonViewBlocks> lessonKey="a1_u07_prep_place">
      {(content) => <PrepositionsPlaceA1LessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
