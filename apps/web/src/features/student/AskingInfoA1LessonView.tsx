import { useEffect, useState, type ReactNode } from 'react';
import { NextLessonButton } from './LessonSaveExitFooter';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  KeyRound,
  Layers,
  ListChecks,
  MessageCircle,
  Mic,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { LessonContentGate } from './content/LessonContentGate';
import type { AskingInfoA1DataContent } from './content/types/askingInfoA1Data';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/a1_u05_asking_info).
// Original import, kept for reference:
// import {
//   ASKING_INFO_EXAMPLES,
//   ASKING_PRACTICE_ITEMS,
//   COMMON_QUESTION_WORDS,
//   PERSONAL_INFO_CONVERSATION,
//   POLITE_WAYS_EXAMPLES,
//   SITUATION_GROUPS,
//   SPEAKING_ACTIVITY_QUESTIONS,
// } from './askingInfoA1Data';

export interface AskingInfoCompletionPayload {
  score: number;
  total: number;
  errors: Array<{ prompt: string; given: string | null; correct: string | null }>;
}

interface AskingInfoA1LessonViewProps {
  onBackToDashboard: () => void;
  onLessonCompleted?: (payload: AskingInfoCompletionPayload) => void;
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

function normalizeQuestion(val: string | undefined): string {
  return (val ?? '')
    .trim()
    .toLowerCase()
    .replace(/[?.!]+$/g, '')
    .replace(/\s+/g, ' ');
}

function AskingInfoA1LessonViewContent({
  onBackToDashboard,
  onLessonCompleted,
  initialMode = 'study',
  content,
}: AskingInfoA1LessonViewProps & { content: AskingInfoA1LessonViewBlocks }) {
  const { ASKING_INFO_EXAMPLES, ASKING_PRACTICE_ITEMS, COMMON_QUESTION_WORDS, PERSONAL_INFO_CONVERSATION, POLITE_WAYS_EXAMPLES, SITUATION_GROUPS, SPEAKING_ACTIVITY_QUESTIONS } = content;
  const [audioSpeed, setAudioSpeed] = useState<'0.75×' | '1×' | '1.25×'>('1×');
  const [playingAudioKey, setPlayingAudioKey] = useState<string | null>(null);
  const [practiceAnswers, setPracticeAnswers] = useState<Record<number, string>>({});
  const [speakingNotes, setSpeakingNotes] = useState<Record<number, string>>({});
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

  const totalQuestions = ASKING_PRACTICE_ITEMS.length;
  const totalAttempted = ASKING_PRACTICE_ITEMS.filter(
    (item) => (practiceAnswers[item.id] ?? '').trim().length > 0,
  ).length;
  const totalScore = ASKING_PRACTICE_ITEMS.reduce((sum, item) => {
    const given = normalizeQuestion(practiceAnswers[item.id]);
    return sum + (item.acceptedAnswers.includes(given) ? 1 : 0);
  }, 0);
  const percentage = Math.round((totalScore / totalQuestions) * 100);

  const handleReset = () => {
    stopAudio();
    setPracticeAnswers({});
    setSubmitted(false);
  };

  const handleSubmit = () => {
    if (totalAttempted < totalQuestions) return;
    setSubmitted(true);
  };

  const handleSaveAndExit = () => {
    if (!submitted) return;
    stopAudio();
    const errors: AskingInfoCompletionPayload['errors'] = [];
    for (const item of ASKING_PRACTICE_ITEMS) {
      const raw = (practiceAnswers[item.id] ?? '').trim();
      if (!item.acceptedAnswers.includes(normalizeQuestion(raw))) {
        errors.push({
          prompt: `Q${item.id}. Translate "${item.hindi}"`,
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
                <span>Level A1 Foundation · Questions And Answers</span>
              </div>
              <h1 className="truncate text-base font-extrabold text-student-ink sm:text-xl">
                Asking for Information (जानकारी प्राप्त करना)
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
              Asking for information means asking questions to get details about a person, place, thing, or situation.
            </p>
            <p className="font-medium text-student-muted">
              Asking for information = जानकारी प्राप्त करने के लिए सवाल पूछना।
            </p>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 text-xs text-student-ink">
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/50 p-3">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-student-ink text-[11px] font-black text-white">
                1
              </span>
              <p className="font-medium leading-relaxed">
                Study Sections 1 to 5 and tap <strong>Listen</strong> to hear pronunciation. (भाग 1 से 5 पढ़ें और उच्चारण सुनें।)
              </p>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/50 p-3">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-student-ink text-[11px] font-black text-white">
                2
              </span>
              <p className="font-medium leading-relaxed">
                Attempt all 10 translations in Section 6, click <strong>Submit</strong>, then click <strong>Save &amp; Exit</strong> to mark the lesson done. (सभी 10 प्रश्नों का उत्तर देकर Submit और Save &amp; Exit करें।)
              </p>
            </div>
          </div>
        </div>

        {/* ── 1. COMMON WORDS USED TO ASK QUESTIONS ── */}
        <SectionCard
          number="1"
          title="Common Words Used to Ask Questions"
          subtitle="Essential question words with Hindi meaning and usage"
          icon={<Layers className="h-4 w-4" />}
        >
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-student-muted">
                <tr>
                  <th className="px-4 py-2.5">Question word</th>
                  <th className="px-4 py-2.5">Hindi meaning</th>
                  <th className="px-4 py-2.5">Use</th>
                  <th className="px-4 py-2.5 text-right">Audio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {COMMON_QUESTION_WORDS.map((row, idx) => {
                  const k = `qword-${idx}`;
                  const active = playingAudioKey === k;
                  return (
                    <tr key={row.word} className="hover:bg-slate-50/70">
                      <td className="px-4 py-2.5 font-extrabold text-student-primary">{row.word}</td>
                      <td className="px-4 py-2.5 font-semibold text-student-ink">{row.hindi}</td>
                      <td className="px-4 py-2.5 text-student-ink">{row.use}</td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => speakText(row.word, k)}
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

        {/* ── 2. EXAMPLES OF ASKING FOR INFORMATION ── */}
        <SectionCard
          number="2"
          title="Examples of Asking for Information"
          subtitle="English questions with Hindi translations"
          icon={<BookOpen className="h-4 w-4" />}
        >
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-student-muted">
                <tr>
                  <th className="px-4 py-2.5">English question</th>
                  <th className="px-4 py-2.5">Hindi meaning</th>
                  <th className="px-4 py-2.5 text-right">Audio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ASKING_INFO_EXAMPLES.map((row, idx) => {
                  const k = `info-ex-${idx}`;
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

        {/* ── 3. ASKING FOR PERSONAL INFORMATION ── */}
        <SectionCard
          number="3"
          title="Asking for Personal Information"
          subtitle="Conversation Example"
          icon={<MessageCircle className="h-4 w-4" />}
        >
          <div className="space-y-2.5">
            {PERSONAL_INFO_CONVERSATION.map((line, idx) => {
              const k = `conv-${idx}`;
              const active = playingAudioKey === k;
              const isA = line.speaker === 'A';
              return (
                <button
                  key={`${line.speaker}-${idx}`}
                  type="button"
                  onClick={() => speakText(line.en, k)}
                  className={`w-full flex items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-student-primary bg-student-soft'
                      : isA
                        ? 'border-student-primary/25 bg-student-soft/40 hover:bg-student-soft/50'
                        : 'border-emerald-100 bg-emerald-50/40 hover:bg-emerald-50/70'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-black ${
                        isA ? 'bg-student-primary text-white' : 'bg-emerald-600 text-white'
                      }`}
                    >
                      {line.speaker}
                    </span>
                    <div className="text-xs sm:text-sm">
                      <p className="font-bold text-student-ink">{line.en}</p>
                      <p className="text-student-muted mt-0.5">({line.hi})</p>
                    </div>
                  </div>
                  <Volume2 className={`h-4 w-4 shrink-0 mt-1 ${active ? 'text-student-primary' : 'text-slate-400'}`} />
                </button>
              );
            })}
          </div>
        </SectionCard>

        {/* ── 4. POLITE WAYS TO ASK FOR INFORMATION ── */}
        <SectionCard
          number="4"
          title="Polite Ways to Ask for Information"
          subtitle="Courteous phrases for formal & everyday conversation"
          icon={<BookOpen className="h-4 w-4" />}
        >
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-student-muted">
                <tr>
                  <th className="px-4 py-2.5">English</th>
                  <th className="px-4 py-2.5">Hindi</th>
                  <th className="px-4 py-2.5 text-right">Audio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {POLITE_WAYS_EXAMPLES.map((row, idx) => {
                  const k = `polite-${idx}`;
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

        {/* ── 5. ASKING FOR INFORMATION IN DIFFERENT SITUATIONS ── */}
        <SectionCard
          number="5"
          title="Asking for Information in Different Situations"
          subtitle="Real-life questions at a College, Railway Station, and Office"
          icon={<Building2 className="h-4 w-4" />}
        >
          <div className="grid gap-4 md:grid-cols-3">
            {SITUATION_GROUPS.map((group, gIdx) => (
              <div
                key={group.title}
                className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-2.5"
              >
                <h3 className="text-sm font-extrabold text-student-primary">{group.title}</h3>
                <div className="space-y-2">
                  {group.items.map((item, iIdx) => {
                    const k = `sit-${gIdx}-${iIdx}`;
                    const active = playingAudioKey === k;
                    return (
                      <button
                        key={item.en}
                        type="button"
                        onClick={() => speakText(item.en, k)}
                        className={`w-full flex items-start justify-between gap-2 rounded-lg border p-2.5 text-left transition-all cursor-pointer ${
                          active
                            ? 'border-student-primary bg-student-soft'
                            : 'border-slate-200 bg-white hover:bg-student-soft/40'
                        }`}
                      >
                        <div className="text-xs">
                          <p className="font-bold text-student-ink">{item.en}</p>
                          <p className="text-student-muted mt-0.5">({item.hi})</p>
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

        {/* ── 6. PRACTICE EXERCISE ── */}
        <SectionCard
          id="assessment-section"
          number="6"
          title="Practice Exercise"
          subtitle={`Translate these questions into English (${totalAttempted}/${totalQuestions} answered)`}
          icon={<ListChecks className="h-4 w-4" />}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {ASKING_PRACTICE_ITEMS.map((item) => {
              const val = practiceAnswers[item.id] ?? '';
              const isCorrect = submitted && item.acceptedAnswers.includes(normalizeQuestion(val));
              const isWrong = submitted && !isCorrect;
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
                    {item.id}. {item.hindi}
                  </p>
                  <input
                    type="text"
                    value={val}
                    disabled={submitted}
                    onChange={(e) => setPracticeAnswers((prev) => ({ ...prev, [item.id]: e.target.value }))}
                    placeholder="Write English question..."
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
                          <span>Model Answer: {item.modelAnswer}</span>
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </SectionCard>

        {/* ── 7. SPEAKING ACTIVITY ── */}
        <SectionCard
          number="7"
          title="Speaking Activity"
          subtitle="Pair Activity: Ask Your Partner · Student A asks questions. Student B answers them. Then exchange roles."
          icon={<Mic className="h-4 w-4" />}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {SPEAKING_ACTIVITY_QUESTIONS.map((qText, idx) => {
              const num = idx + 1;
              const k = `speak-${num}`;
              const active = playingAudioKey === k;
              return (
                <div
                  key={qText}
                  className="rounded-xl border border-slate-200 bg-slate-50/40 p-3.5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-student-ink">
                      {num}. {qText}
                    </p>
                    <button
                      type="button"
                      onClick={() => speakText(qText, k)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold shrink-0 cursor-pointer ${
                        active
                          ? 'bg-student-primary text-white'
                          : 'border border-slate-200 bg-white text-student-primary hover:bg-student-soft'
                      }`}
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>{active ? 'Stop' : 'Ask'}</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    value={speakingNotes[num] ?? ''}
                    onChange={(e) => setSpeakingNotes((prev) => ({ ...prev, [num]: e.target.value }))}
                    placeholder="Optional Student B partner answer practice..."
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-student-ink focus:border-student-primary focus:outline-none"
                  />
                </div>
              );
            })}
          </div>
        </SectionCard>

        {/* ── SUBMIT GATE / SCORE BANNER + ANSWER KEY + SAVE & EXIT ── */}
        {!submitted ? (
          <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-extrabold text-student-ink">
                <ListChecks className="h-4 w-4 text-student-primary" />
                <span>Attempt All 10 Practice Questions to Submit</span>
              </div>
              <p className="text-xs text-student-muted">
                {totalAttempted === totalQuestions
                  ? 'All 10 questions answered! Click Submit to check your score and unlock Save & Exit.'
                  : `${totalQuestions - totalAttempted} translation question(s) remaining in Section 6.`}
              </p>
            </div>
            <button
              type="button"
              disabled={totalAttempted < totalQuestions}
              onClick={handleSubmit}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-student-primary px-6 py-3 text-sm font-bold text-white hover:bg-student-primary-hover transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Submit Practice ({totalAttempted}/{totalQuestions})</span>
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
                      Practice Submitted
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black">
                      Total Score: {totalScore} of {totalQuestions} ({percentage}%)
                    </h3>
                    <p className="text-xs text-emerald-100 mt-0.5">
                      Click Save &amp; Exit to mark Asking For Information done in your dashboard.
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
                  <h2 className="text-base font-extrabold text-student-ink sm:text-lg">
                    Model Answers (Section 6 Practice Exercise)
                  </h2>
                  <p className="text-xs text-student-muted">Revealed after submitting all 10 translations</p>
                </div>
              </div>
              <div className="grid gap-1.5 sm:grid-cols-2 text-xs font-semibold text-student-primary">
                {ASKING_PRACTICE_ITEMS.map((item) => (
                  <p key={item.id}>
                    {item.id}. {item.modelAnswer}
                  </p>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}


type AskingInfoA1LessonViewBlocks = AskingInfoA1DataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function AskingInfoA1LessonView(props: AskingInfoA1LessonViewProps) {
  return (
    <LessonContentGate<AskingInfoA1LessonViewBlocks> lessonKey="a1_u05_asking_info">
      {(content) => <AskingInfoA1LessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
