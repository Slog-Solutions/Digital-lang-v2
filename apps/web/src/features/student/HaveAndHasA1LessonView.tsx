import { useEffect, useRef, useState, type ReactNode } from 'react';
import { NextLessonButton } from './LessonSaveExitFooter';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  HelpCircle,
  KeyRound,
  ListChecks,
  MinusCircle,
  RotateCcw,
  Sparkles,
  Video as VideoIcon,
  Volume2,
  XCircle,
} from 'lucide-react';
import { LessonContentGate } from './content/LessonContentGate';
import type { BilingualExample, HaveAndHasA1DataContent } from './content/types/haveAndHasA1Data';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/a1_u07_have_has).
// Original import, kept for reference:
// import {
//   FILL_IN_THE_BLANKS,
//   HAS_EXAMPLES,
//   HAS_SUBJECTS,
//   HAVE_EXAMPLES,
//   HAVE_HAS_MCQS,
//   HAVE_HAS_VIDEO,
//   HAVE_SUBJECTS,
//   INTERROGATIVE_EXAMPLES,
//   INTERROGATIVE_STRUCTURES,
//   INTRO_EXAMPLES,
//   NEGATIVE_EXAMPLES,
//   NEGATIVE_STRUCTURES,
//   SHORT_ANSWERS,
//   type BilingualExample,
// } from './haveAndHasA1Data';

export interface HaveAndHasCompletionPayload {
  score: number;
  total: number;
  errors: Array<{ prompt: string; given: string | null; correct: string | null }>;
}

interface HaveAndHasA1LessonViewProps {
  onBackToDashboard: () => void;
  onLessonCompleted?: (payload: HaveAndHasCompletionPayload) => void;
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
          {subtitle && <p className="text-xs text-student-muted mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

function ExampleList({
  examples,
  keyPrefix,
  playingKey,
  onSpeak,
  numbered = true,
}: {
  examples: BilingualExample[];
  keyPrefix: string;
  playingKey: string | null;
  onSpeak: (text: string, key: string) => void;
  numbered?: boolean;
}) {
  return (
    <div className="space-y-2">
      {examples.map((ex, idx) => {
        const key = `${keyPrefix}-${idx}`;
        const active = playingKey === key;
        return (
          <div
            key={key}
            className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
          >
            <div className="min-w-0">
              <p className="text-sm font-bold text-student-ink">
                {numbered ? `${idx + 1}. ` : ''}
                {ex.en}{' '}
                <span className="font-medium text-student-muted">– {ex.hi}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSpeak(ex.en, key)}
              className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                active
                  ? 'bg-student-primary text-white'
                  : 'border border-slate-200 bg-white text-student-primary hover:bg-student-soft'
              }`}
              title="Listen pronunciation"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>{active ? 'Stop' : 'Listen'}</span>
            </button>
          </div>
        );
      })}
    </div>
  );
}

function HaveAndHasA1LessonViewContent({
  onBackToDashboard,
  onLessonCompleted,
  initialMode = 'study',
  content,
}: HaveAndHasA1LessonViewProps & { content: HaveAndHasA1LessonViewBlocks }) {
  const { FILL_IN_THE_BLANKS, HAS_EXAMPLES, HAS_SUBJECTS, HAVE_EXAMPLES, HAVE_HAS_MCQS, HAVE_HAS_VIDEO, HAVE_SUBJECTS, INTERROGATIVE_EXAMPLES, INTERROGATIVE_STRUCTURES, INTRO_EXAMPLES, NEGATIVE_EXAMPLES, NEGATIVE_STRUCTURES, SHORT_ANSWERS } = content;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1);
  const [playingAudioKey, setPlayingAudioKey] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<'0.75×' | '1×' | '1.25×'>('1×');

  const [fillAnswers, setFillAnswers] = useState<Record<number, 'Have' | 'Has'>>({});
  const [mcqAnswers, setMcqAnswers] = useState<Record<number, 'A' | 'B' | 'C' | 'D'>>({});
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

  const handleVideoSpeedChange = (rate: number) => {
    setVideoPlaybackRate(rate);
    if (videoRef.current) videoRef.current.playbackRate = rate;
  };

  const fillAnsweredCount = Object.keys(fillAnswers).length;
  const mcqAnsweredCount = Object.keys(mcqAnswers).length;
  const totalQuestions = FILL_IN_THE_BLANKS.length + HAVE_HAS_MCQS.length;
  const totalAnswered = fillAnsweredCount + mcqAnsweredCount;
  const allAttempted = totalAnswered === totalQuestions;

  const fillScore = FILL_IN_THE_BLANKS.reduce(
    (sum, item) => sum + (fillAnswers[item.id] === item.answer ? 1 : 0),
    0,
  );
  const mcqScore = HAVE_HAS_MCQS.reduce(
    (sum, q) => sum + (mcqAnswers[q.id] === q.correctOption ? 1 : 0),
    0,
  );
  const totalScore = fillScore + mcqScore;
  const percentage = Math.round((totalScore / totalQuestions) * 100);

  const handleSubmitAll = () => {
    if (!allAttempted) return;
    stopAudio();
    setSubmitted(true);
  };

  const handleRetake = () => {
    stopAudio();
    setFillAnswers({});
    setMcqAnswers({});
    setSubmitted(false);
  };

  const handleSaveAndExit = () => {
    if (!submitted) return;
    stopAudio();
    const errors: HaveAndHasCompletionPayload['errors'] = [];
    for (const item of FILL_IN_THE_BLANKS) {
      const given = fillAnswers[item.id] ?? null;
      if (given !== item.answer) {
        errors.push({
          prompt: `Fill in the blank #${item.id}: ${item.before} _____ ${item.after}`,
          given,
          correct: item.answer,
        });
      }
    }
    for (const q of HAVE_HAS_MCQS) {
      const givenId = mcqAnswers[q.id] ?? null;
      if (givenId !== q.correctOption) {
        const givenText = q.options.find((o) => o.id === givenId)?.text ?? null;
        const correctText = q.options.find((o) => o.id === q.correctOption)?.text ?? '';
        errors.push({
          prompt: `MCQ #${q.id}: ${q.question}`,
          given: givenId ? `${givenId}) ${givenText}` : null,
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
      {/* ── STICKY TOP BAR ── */}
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
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-student-soft px-2 py-0.5 text-[10px] font-bold tracking-wider text-student-primary uppercase">
                  A1 Foundation · Daily Life And Basic Grammar
                </span>
              </div>
              <h1 className="text-base font-black tracking-tight text-student-ink sm:text-lg">
                Have and Has Masterclass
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
              {totalAnswered}/{totalQuestions} attempted
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
        {/* ── VIDEO MASTERCLASS PLACEHOLDER ── */}
        <section className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-xs">
          <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-student-soft text-student-primary">
                <VideoIcon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-student-ink">{HAVE_HAS_VIDEO.title}</h2>
                <p className="text-xs text-student-muted">{HAVE_HAS_VIDEO.description}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 self-start sm:self-auto">
              <span className="text-[11px] font-semibold text-student-muted">Video Speed:</span>
              {[0.75, 1, 1.25, 1.5].map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => handleVideoSpeedChange(speed)}
                  className={`rounded-md px-2 py-0.5 text-xs font-bold transition-all cursor-pointer ${
                    videoPlaybackRate === speed ? 'bg-student-primary text-white' : 'bg-slate-100 text-student-muted hover:bg-slate-200'
                  }`}
                >
                  {speed}×
                </button>
              ))}
            </div>
          </div>

          <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-900 shadow-inner flex flex-col items-center justify-center text-white">
            <video ref={videoRef} className="h-full w-full object-cover" controls playsInline>
              {HAVE_HAS_VIDEO.videoUrl ? <source src={HAVE_HAS_VIDEO.videoUrl} type="video/mp4" /> : null}
            </video>
            {!HAVE_HAS_VIDEO.videoUrl && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-tr from-slate-950 via-slate-900 to-student-primary p-6 text-center">
                <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-student-primary/30 text-white shadow-lg backdrop-blur-md border border-white/20">
                  <VideoIcon className="h-8 w-8 text-student-soft" />
                </div>
                <span className="rounded-full bg-student-primary px-3 py-1 text-[11px] font-bold tracking-wide uppercase text-white shadow-xs">
                  Have and Has Masterclass Video Place
                </span>
                <p className="mt-2.5 text-base sm:text-lg font-extrabold text-white">{HAVE_HAS_VIDEO.title}</p>
                <p className="mt-1 text-xs text-student-soft">{HAVE_HAS_VIDEO.hindiTitle}</p>
                <p className="mt-2 text-[11px] text-slate-300 max-w-md">
                  Video lesson placeholder ready — study Sections 1 to 7 below, then complete all 20 questions to submit and mark the lesson Done.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* ── 1. WHAT ARE HAVE AND HAS? ── */}
        <SectionCard number="1" title="What are Have and Has?" icon={<BookOpen className="h-4 w-4" />}>
          <p className="text-sm leading-relaxed text-student-ink">
            <strong>Have</strong> and <strong>Has</strong> are helping verbs. We use them to talk about{' '}
            <strong>possession (किसी के पास कुछ होना)</strong>.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-student-primary/25 bg-student-soft/60 px-4 py-3 text-sm font-bold text-student-ink">
              Have = पास है / रखते हैं
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 text-sm font-bold text-student-ink">
              Has = पास है / रखता है / रखती है
            </div>
          </div>
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-student-muted">Examples</h3>
            <ExampleList
              examples={INTRO_EXAMPLES}
              keyPrefix="intro"
              playingKey={playingAudioKey}
              onSpeak={speakText}
              numbered={false}
            />
          </div>
        </SectionCard>

        {/* ── 2. WHEN DO WE USE HAVE? ── */}
        <SectionCard number="2" title="When do we use HAVE?">
          <p className="text-sm font-medium text-student-ink">We use HAVE with:</p>
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-student-muted">
                <tr>
                  <th className="px-4 py-2.5">Subject</th>
                  <th className="px-4 py-2.5">Hindi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {HAVE_SUBJECTS.map((row) => (
                  <tr key={row.subject} className="bg-white">
                    <td className="px-4 py-2.5 font-bold text-student-primary">{row.subject}</td>
                    <td className="px-4 py-2.5 text-student-ink">{row.hindi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-student-muted">Examples</h3>
            <ExampleList
              examples={HAVE_EXAMPLES}
              keyPrefix="have"
              playingKey={playingAudioKey}
              onSpeak={speakText}
            />
          </div>
        </SectionCard>

        {/* ── 3. WHEN DO WE USE HAS? ── */}
        <SectionCard number="3" title="When do we use HAS?">
          <p className="text-sm font-medium text-student-ink">We use HAS with:</p>
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-student-muted">
                <tr>
                  <th className="px-4 py-2.5">Subject</th>
                  <th className="px-4 py-2.5">Hindi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {HAS_SUBJECTS.map((row) => (
                  <tr key={row.subject} className="bg-white">
                    <td className="px-4 py-2.5 font-bold text-student-primary">{row.subject}</td>
                    <td className="px-4 py-2.5 text-student-ink">{row.hindi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-student-muted">Examples</h3>
            <ExampleList
              examples={HAS_EXAMPLES}
              keyPrefix="has"
              playingKey={playingAudioKey}
              onSpeak={speakText}
            />
          </div>
        </SectionCard>

        {/* ── 4. HAVE VS HAS ── */}
        <SectionCard number="4" title="Have vs Has" icon={<Sparkles className="h-4 w-4" />}>
          <p className="text-sm font-medium text-student-ink">Remember this simple rule:</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-student-primary/25 bg-student-soft/60 p-4 space-y-2">
              <span className="inline-block rounded-md bg-student-primary px-2.5 py-0.5 text-xs font-black text-white">
                HAVE
              </span>
              <p className="text-base font-extrabold text-student-ink">I, We, You, They</p>
              <p className="text-sm font-medium text-student-ink">I have a pen. – मेरे पास पेन है।</p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-2">
              <span className="inline-block rounded-md bg-student-primary px-2.5 py-0.5 text-xs font-black text-white">
                HAS
              </span>
              <p className="text-base font-extrabold text-student-ink">He, She, It, One Name</p>
              <p className="text-sm font-medium text-student-ink">He has a pen. – उसके पास पेन है।</p>
            </div>
          </div>
        </SectionCard>

        {/* ── 5. NEGATIVE SENTENCES ── */}
        <SectionCard
          number="5"
          title="Negative Sentences (नकारात्मक वाक्य)"
          icon={<MinusCircle className="h-4 w-4" />}
        >
          <p className="text-sm text-student-ink">
            To make negative sentences, use <strong>do not (don&apos;t)</strong> or{' '}
            <strong>does not (doesn&apos;t)</strong>.
          </p>
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-student-muted">
                <tr>
                  <th className="px-4 py-2.5">Subject</th>
                  <th className="px-4 py-2.5">Structure</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {NEGATIVE_STRUCTURES.map((row) => (
                  <tr key={row.subject} className="bg-white">
                    <td className="px-4 py-2.5 font-semibold text-student-ink">{row.subject}</td>
                    <td className="px-4 py-2.5 font-bold text-student-primary">{row.structure}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-student-muted">Examples</h3>
            <ExampleList
              examples={NEGATIVE_EXAMPLES}
              keyPrefix="neg"
              playingKey={playingAudioKey}
              onSpeak={speakText}
            />
          </div>
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 space-y-1.5 text-sm">
            <p className="flex items-center gap-1.5 font-extrabold text-amber-900">
              <AlertTriangle className="h-4 w-4 text-amber-700" />
              Important: After DOES NOT, always use HAVE, not HAS.
            </p>
            <p className="text-emerald-800 font-semibold">✓ Correct: She does not have a pen.</p>
            <p className="text-rose-700 font-semibold">✗ Incorrect: She does not has a pen.</p>
          </div>
        </SectionCard>

        {/* ── 6. INTERROGATIVE SENTENCES ── */}
        <SectionCard
          number="6"
          title="Interrogative Sentences (प्रश्नवाचक वाक्य)"
          icon={<HelpCircle className="h-4 w-4" />}
        >
          <p className="text-sm text-student-ink">
            To make questions, use <strong>Do</strong> or <strong>Does</strong> at the beginning.
          </p>
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-student-muted">
                <tr>
                  <th className="px-4 py-2.5">Subject</th>
                  <th className="px-4 py-2.5">Structure</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {INTERROGATIVE_STRUCTURES.map((row) => (
                  <tr key={row.subject} className="bg-white">
                    <td className="px-4 py-2.5 font-semibold text-student-ink">{row.subject}</td>
                    <td className="px-4 py-2.5 font-bold text-student-primary">{row.structure}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-student-muted">Examples</h3>
            <ExampleList
              examples={INTERROGATIVE_EXAMPLES}
              keyPrefix="int"
              playingKey={playingAudioKey}
              onSpeak={speakText}
            />
          </div>
        </SectionCard>

        {/* ── 7. SHORT ANSWERS ── */}
        <SectionCard number="7" title="Short Answers (छोटे उत्तर)">
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-student-muted">
                <tr>
                  <th className="px-4 py-2.5">Question</th>
                  <th className="px-4 py-2.5">Answer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {SHORT_ANSWERS.map((row) => (
                  <tr key={row.question} className="bg-white">
                    <td className="px-4 py-2.5 font-semibold text-student-ink">{row.question}</td>
                    <td className="px-4 py-2.5 font-bold text-student-primary">{row.answer}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        {/* ── 8. PRACTICE – FILL IN THE BLANKS ── */}
        <SectionCard
          id="assessment-section"
          number="8"
          title="Practice – Fill in the Blanks"
          subtitle={`Choose HAVE or HAS (${fillAnsweredCount}/${FILL_IN_THE_BLANKS.length} answered)`}
          icon={<ListChecks className="h-4 w-4" />}
        >
          <div className="space-y-2.5">
            {FILL_IN_THE_BLANKS.map((item) => {
              const selected = fillAnswers[item.id];
              const isCorrect = submitted && selected === item.answer;
              const isWrong = submitted && selected !== item.answer;
              return (
                <div
                  key={item.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors ${
                    isCorrect
                      ? 'border-emerald-300 bg-emerald-50/50'
                      : isWrong
                        ? 'border-rose-300 bg-rose-50/50'
                        : 'border-slate-200 bg-slate-50/50'
                  }`}
                >
                  <p className="text-sm font-semibold text-student-ink">
                    <span className="mr-1.5 text-xs text-student-muted">{item.id}.</span>
                    {item.before}{' '}
                    <span className="inline-block min-w-14 border-b-2 border-student-primary px-1 text-center font-extrabold text-student-primary">
                      {selected ?? '_____'}
                    </span>{' '}
                    {item.after}
                  </p>

                  <div className="flex items-center gap-2 shrink-0">
                    {(['Have', 'Has'] as const).map((choice) => {
                      const active = selected === choice;
                      return (
                        <button
                          key={choice}
                          type="button"
                          disabled={submitted}
                          onClick={() => setFillAnswers((prev) => ({ ...prev, [item.id]: choice }))}
                          className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer disabled:cursor-default ${
                            active
                              ? 'bg-student-primary text-white shadow-xs'
                              : 'border border-slate-200 bg-white text-student-ink hover:border-student-primary/50'
                          }`}
                        >
                          {choice}
                        </button>
                      );
                    })}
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
                            <span>Ans: {item.answer}</span>
                          </>
                        )}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>

        {/* ── 9. MULTIPLE CHOICE QUESTIONS (MCQs) ── */}
        <SectionCard
          number="9"
          title="Multiple Choice Questions (MCQs)"
          subtitle={`Choose the correct answer (${mcqAnsweredCount}/${HAVE_HAS_MCQS.length} answered)`}
          icon={<ListChecks className="h-4 w-4" />}
        >
          <div className="space-y-4">
            {HAVE_HAS_MCQS.map((q) => {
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
        </SectionCard>

        {/* ── SUBMIT BAR (BEFORE SUBMISSION) ── */}
        {!submitted && (
          <div className="rounded-2xl border border-student-border bg-white p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-extrabold text-student-ink">
                {allAttempted
                  ? 'All 20 questions attempted! Click Submit to view your score and Answer Key.'
                  : `Attempt all questions before submitting (${totalAnswered} of ${totalQuestions} answered)`}
              </p>
              <p className="text-xs text-student-muted mt-0.5">
                Fill in the Blanks: {fillAnsweredCount}/{FILL_IN_THE_BLANKS.length} · MCQs: {mcqAnsweredCount}/
                {HAVE_HAS_MCQS.length}
              </p>
            </div>
            <button
              type="button"
              disabled={!allAttempted}
              onClick={handleSubmitAll}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-student-primary px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-student-primary-hover transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Submit ({totalAnswered}/{totalQuestions})</span>
            </button>
          </div>
        )}

        {/* ── SUBMITTED RESULTS + 10. ANSWER KEY + SAVE & EXIT ── */}
        {submitted && (
          <div className="space-y-6">
            <div className="rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-student-primary p-6 text-white shadow-md">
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
                      You Scored {totalScore} of {totalQuestions} ({percentage}%)
                    </h3>
                    <p className="text-xs text-emerald-100 mt-0.5">
                      Fill in the Blanks: {fillScore}/{FILL_IN_THE_BLANKS.length} · MCQs: {mcqScore}/
                      {HAVE_HAS_MCQS.length}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleRetake}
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
              subtitle="Revealed after submitting all 20 practice questions"
              icon={<KeyRound className="h-4 w-4" />}
            >
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-student-ink">
                    Fill in the blanks:
                  </h4>
                  <ol className="grid grid-cols-2 gap-1.5 text-xs font-semibold text-student-ink">
                    {FILL_IN_THE_BLANKS.map((item) => (
                      <li key={item.id}>
                        {item.id}. <span className="text-student-primary font-bold">{item.answer}</span>
                      </li>
                    ))}
                  </ol>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-student-ink">MCQs:</h4>
                  <p className="text-xs font-bold leading-relaxed text-student-ink">
                    {HAVE_HAS_MCQS.map((q) => `${q.id}-${q.correctOption}`).join(', ')}.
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


type HaveAndHasA1LessonViewBlocks = HaveAndHasA1DataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function HaveAndHasA1LessonView(props: HaveAndHasA1LessonViewProps) {
  return (
    <LessonContentGate<HaveAndHasA1LessonViewBlocks> lessonKey="a1_u07_have_has">
      {(content) => <HaveAndHasA1LessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
