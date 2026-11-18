import { useState, useRef, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Sparkles,
  BookOpen,
  CheckCircle2,
  XCircle,
  Clock3,
  Send,
  Check,
  Search,
  Filter,
  Layers,
  Award,
  AlertCircle,
  HelpCircle,
  GraduationCap,
  ListOrdered,
  ChevronRight,
  BookCheck,
  Table as TableIcon,
} from 'lucide-react';
import {
  VERB_FORMS_CURRICULUM_DATA,
  type VerbTableRow,
  type VerbQuizQuestion,
} from './verbFormsData';
import { studentTelemetry } from '../../lib/student-telemetry';
import { recordExerciseAttempt } from './resultTracker';
import { LessonSaveExitFooter } from './LessonSaveExitFooter';

interface VerbFormsLessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  studentId?: string;
  studentName?: string;
}

export function VerbFormsLessonView({
  onBackToDashboard,
  onSaveAndExit,
  studentId,
  studentName,
}: VerbFormsLessonViewProps) {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'all' | 'part1' | 'part2' | 'part3' | 'part4' | 'part5' | 'part6'>('all');

  // Audio / Speech state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [activeAudioId, setActiveAudioId] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<'1×' | '0.75×' | '1.25×'>('1×');

  // Part 3: Search and filter for verbs table
  const [tableSearch, setTableSearch] = useState('');
  const [tableFilter, setTableFilter] = useState<'all' | 'regular' | 'irregular'>('all');

  // Part 6: Practice Test State
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, 'A' | 'B' | 'C' | 'D'>>({});
  const [isTestSubmitted, setIsTestSubmitted] = useState(false);
  const [showSubmitConfirmModal, setShowSubmitConfirmModal] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(20 * 60); // 20 minutes
  const [isTimerRunning, setIsTimerRunning] = useState(true);

  // Stop TTS on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Timer countdown
  useEffect(() => {
    if (!isTimerRunning || isTestSubmitted) return;
    const interval = setInterval(() => {
      setTimerSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerRunning, isTestSubmitted]);

  function formatTimer(totalSec: number) {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  function stopAudio() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAudio(false);
    setActiveAudioId(null);
  }

  function playAudio(text: string, id: string) {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();

      if (isPlayingAudio && activeAudioId === id) {
        setIsPlayingAudio(false);
        setActiveAudioId(null);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      const speedNum = audioSpeed === '0.75×' ? 0.75 : audioSpeed === '1.25×' ? 1.25 : 1.0;
      utterance.rate = speedNum;

      utterance.onstart = () => {
        setIsPlayingAudio(true);
        setActiveAudioId(id);
      };

      utterance.onend = () => {
        setIsPlayingAudio(false);
        setActiveAudioId(null);
      };

      utterance.onerror = () => {
        setIsPlayingAudio(false);
        setActiveAudioId(null);
      };

      window.speechSynthesis.speak(utterance);
    }
  }

  // Filtered verbs table
  const filteredVerbs = useMemo(() => {
    return VERB_FORMS_CURRICULUM_DATA.part3.verbsTable.filter((row) => {
      const matchSearch =
        tableSearch.trim() === '' ||
        row.v1.toLowerCase().includes(tableSearch.toLowerCase()) ||
        row.v2.toLowerCase().includes(tableSearch.toLowerCase()) ||
        row.v3.toLowerCase().includes(tableSearch.toLowerCase()) ||
        row.v4.toLowerCase().includes(tableSearch.toLowerCase()) ||
        row.v5.toLowerCase().includes(tableSearch.toLowerCase()) ||
        row.hindi.toLowerCase().includes(tableSearch.toLowerCase());

      const matchFilter =
        tableFilter === 'all' ||
        (tableFilter === 'irregular' && row.isIrregular) ||
        (tableFilter === 'regular' && !row.isIrregular);

      return matchSearch && matchFilter;
    });
  }, [tableSearch, tableFilter]);

  // Test Evaluation
  const questions = VERB_FORMS_CURRICULUM_DATA.part6.questions;
  const answeredCount = Object.keys(selectedAnswers).length;
  const unansweredCount = questions.length - answeredCount;

  const testEvaluation = useMemo(() => {
    let score = 0;
    const errors: Array<{ qId: number; question: string; chosen: string; correct: string }> = [];

    questions.forEach((q) => {
      const chosen = selectedAnswers[q.id];
      if (chosen === q.correctAnswer) {
        score++;
      } else {
        errors.push({
          qId: q.id,
          question: q.question,
          chosen: chosen ? `${chosen}. ${q.options[chosen]}` : 'Unanswered',
          correct: `${q.correctAnswer}. ${q.options[q.correctAnswer]}`,
        });
      }
    });

    const total = questions.length;
    const percentage = Math.round((score / total) * 100);
    let grade = 'Proficient (A2)';
    if (percentage >= 90) grade = 'Distinction (A2+)';
    else if (percentage >= 75) grade = 'Proficient (A2)';
    else if (percentage >= 50) grade = 'Developing';
    else grade = 'Needs Practice';

    return { score, total, percentage, grade, errors };
  }, [selectedAnswers, questions]);

  function handleSelectOption(qId: number, optionKey: 'A' | 'B' | 'C' | 'D') {
    if (isTestSubmitted) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [qId]: optionKey,
    }));
  }

  function handleConfirmSubmit() {
    setShowSubmitConfirmModal(false);
    setIsTestSubmitted(true);
    setIsTimerRunning(false);

    recordExerciseAttempt({
      spaceId: '02_level_a1_foundation',
      spaceName: 'Level A1 Foundation',
      unitName: 'Verb and Its Forms',
      topicName: 'Verb and Its Forms Assessment',
      category: 'Verb Forms & Conjugation',
      score: testEvaluation.score,
      total: testEvaluation.total,
      percentage: testEvaluation.percentage,
      difficulty: 'A1 Foundation',
      cefrLevel: 'A1',
      timeSpentSeconds: 20 * 60 - timerSeconds || 120,
      paperType: 'standard',
      weakAreas: testEvaluation.errors.map((e) => e.question),
      recommendations: testEvaluation.percentage >= 80 ? 'Solid understanding of base, past, and participle verb forms.' : 'Review irregular verb forms (V1, V2, V3) and auxiliary helping verbs.',
      teacherNotes: `Verb forms test completed: ${testEvaluation.score}/${testEvaluation.total} (${testEvaluation.percentage}%). Grade: ${testEvaluation.grade}.`,
      errors: testEvaluation.errors.map((e) => ({
        prompt: e.question,
        given: e.chosen || 'Not answered',
        correct: e.correct,
      })),
    });

    // Telemetry upload
    studentTelemetry.log({
      kind: 'TEST_FINISH',
      title: 'Verb and Its Forms Assessment',
      category: 'Grammar & Conjugation',
      score: testEvaluation.score,
      total: testEvaluation.total,
      percentage: testEvaluation.percentage,
      durationSec: 20 * 60 - timerSeconds,
      payload: {
        spaceId: VERB_FORMS_CURRICULUM_DATA.header.level,
        unitName: VERB_FORMS_CURRICULUM_DATA.header.unitName,
        totalQuestions: testEvaluation.total,
        answeredCount,
        errors: testEvaluation.errors.slice(0, 10),
      },
    });
  }

  function handleRetakeTest() {
    setSelectedAnswers({});
    setIsTestSubmitted(false);
    setTimerSeconds(20 * 60);
    setIsTimerRunning(true);
  }

  return (
    <main className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 flex flex-col gap-6 h-full bg-[#f8f9fb]">
      {/* ── TOP HEADER / NAVIGATION BAR ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <button
          type="button"
          onClick={() => {
            stopAudio();
            onBackToDashboard();
          }}
          className="flex items-center gap-2 rounded-xl border border-[#e7e9ef] bg-white px-4 py-2 text-xs font-bold text-[#202438] hover:bg-slate-50 transition-colors shadow-2xs"
        >
          <ArrowLeft className="h-4 w-4 text-[#5555d9]" />
          <span>Back to dashboard</span>
        </button>

        <div className="flex items-center gap-2">
          {/* Audio speed pill */}
          <div className="flex items-center gap-1 rounded-xl border border-[#e7e9ef] bg-white px-3 py-1.5 text-xs font-semibold text-[#73798b] shadow-2xs">
            <Volume2 className="h-3.5 w-3.5 text-[#5555d9]" />
            <span className="text-[11px]">Speech:</span>
            <button
              type="button"
              onClick={() => {
                const speeds: Array<'0.75×' | '1×' | '1.25×'> = ['0.75×', '1×', '1.25×'];
                const next = speeds[(speeds.indexOf(audioSpeed) + 1) % speeds.length];
                setAudioSpeed(next);
              }}
              className="text-[11px] font-bold text-[#5555d9] hover:underline"
              title="Click to toggle speech rate"
            >
              {audioSpeed}
            </button>
          </div>

          {isPlayingAudio && (
            <button
              type="button"
              onClick={stopAudio}
              className="flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 border border-rose-200 hover:bg-rose-100 transition-colors"
            >
              <VolumeX className="h-3.5 w-3.5" />
              <span>Stop Audio</span>
            </button>
          )}

          {isTestSubmitted && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 border border-emerald-200">
              <Award className="h-3.5 w-3.5" />
              <span>Test: {testEvaluation.score}/25 ({testEvaluation.percentage}%)</span>
            </div>
          )}
        </div>
      </div>

      {/* ── LESSON BANNER & JUMP TABS ── */}
      <div className="rounded-2xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[#eeedff] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#5555d9]">
                {VERB_FORMS_CURRICULUM_DATA.header.badge}
              </span>
              <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 border border-amber-200">
                CEFR A2
              </span>
            </div>
            <h1 className="text-2xl font-black text-[#202438]">
              {VERB_FORMS_CURRICULUM_DATA.header.displayName}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('part6')}
              className="flex items-center gap-2 rounded-xl bg-[#5555d9] px-4 py-2 text-xs font-bold text-white hover:bg-[#4343c4] transition-all shadow-xs"
            >
              <BookCheck className="h-4 w-4" />
              <span>Start 25-Q Practice Test</span>
            </button>
          </div>
        </div>

        {/* Section Jump Tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#f0f1f5]">
          <span className="text-[11px] font-bold text-[#73798b] mr-1">Parts:</span>
          {[
            { id: 'all', label: 'All Parts' },
            { id: 'part1', label: '1. What is a Verb?' },
            { id: 'part2', label: '2. 5 Verb Forms (V1–V5)' },
            { id: 'part3', label: '3. 20-Verb Master Table' },
            { id: 'part4', label: '4. Sentence Usage' },
            { id: 'part5', label: '5. 5 Rules' },
            { id: 'part6', label: '6. Practice Test (25 Qs)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                activeTab === tab.id
                  ? 'bg-[#5555d9] text-white shadow-2xs'
                  : 'bg-slate-100 text-[#73798b] hover:bg-slate-200 hover:text-[#202438]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── PART 1: WHAT IS A VERB? (Verb क्या होता है?) ── */}
      {(activeTab === 'all' || activeTab === 'part1') && (
        <section className="rounded-2xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#eeedff] text-xs font-bold text-[#5555d9]">
              1
            </span>
            <h2 className="text-lg font-black text-[#202438]">
              {VERB_FORMS_CURRICULUM_DATA.part1.title} ({VERB_FORMS_CURRICULUM_DATA.part1.hindiTitle})
            </h2>
          </div>

          {/* Dual Definition Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* English Definition */}
            <div className="rounded-xl bg-[#f8f9ff] border border-[#e2e5fb] p-4 space-y-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#5555d9] flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5" />
                1. Definition in English
              </span>
              <ul className="text-xs text-[#202438] space-y-1.5 leading-relaxed">
                {VERB_FORMS_CURRICULUM_DATA.part1.definitionEnglish.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#5555d9] mt-1.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Hindi Definition */}
            <div className="rounded-xl bg-amber-50/70 border border-amber-200/80 p-4 space-y-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
                <GraduationCap className="h-3.5 w-3.5" />
                हिंदी में समझें
              </span>
              <ul className="text-xs text-[#202438] space-y-1.5 leading-relaxed font-sans">
                {VERB_FORMS_CURRICULUM_DATA.part1.definitionHindi.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-600 mt-1.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Examples Table */}
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#73798b]">
              Examples (उदाहरण)
            </h3>
            <div className="overflow-x-auto rounded-xl border border-[#e7e9ef]">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-[#e7e9ef] text-[#73798b] font-bold">
                    <th className="py-2.5 px-4">English Sentence</th>
                    <th className="py-2.5 px-4">Hindi Meaning</th>
                    <th className="py-2.5 px-4">Verb</th>
                    <th className="py-2.5 px-4 text-right">Listen</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0f1f5]">
                  {VERB_FORMS_CURRICULUM_DATA.part1.examples.map((ex, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-4 font-semibold text-[#202438]">
                        {ex.english}
                      </td>
                      <td className="py-2.5 px-4 text-[#404456]">
                        {ex.hindi}
                      </td>
                      <td className="py-2.5 px-4">
                        <span className="inline-block rounded-md bg-[#eeedff] px-2 py-0.5 font-bold text-[#5555d9]">
                          {ex.verb}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => playAudio(ex.english, `p1_ex_${idx}`)}
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border transition-all ${
                            activeAudioId === `p1_ex_${idx}`
                              ? 'bg-[#5555d9] text-white border-[#5555d9] animate-pulse'
                              : 'border-slate-200 bg-white text-[#73798b] hover:text-[#5555d9]'
                          }`}
                          title={`Listen: ${ex.english}`}
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Teacher Explanation Callout */}
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-2">
            <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-emerald-600" />
              Teacher explanation: Ask students (छात्रों से पूछें):
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              {VERB_FORMS_CURRICULUM_DATA.part1.teacherPrompts.map((prompt, idx) => (
                <div
                  key={idx}
                  className="rounded-lg bg-white p-2.5 border border-emerald-200/60 shadow-2xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-[#202438]">{prompt.english}</p>
                    <button
                      type="button"
                      onClick={() => playAudio(prompt.english, `prompt_${idx}`)}
                      className="text-[#5555d9] hover:text-[#4343c4]"
                      title="Listen prompt"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="text-[11px] text-[#73798b] font-medium">{prompt.hindi}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── PART 2: WHAT ARE VERB FORMS? (V1–V5) ── */}
      {(activeTab === 'all' || activeTab === 'part2') && (
        <section className="rounded-2xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-xs space-y-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#eeedff] text-xs font-bold text-[#5555d9]">
                2
              </span>
              <h2 className="text-lg font-black text-[#202438]">
                {VERB_FORMS_CURRICULUM_DATA.part2.title} ({VERB_FORMS_CURRICULUM_DATA.part2.hindiTitle})
              </h2>
            </div>
            <p className="text-xs text-[#73798b]">
              {VERB_FORMS_CURRICULUM_DATA.part2.introEnglish} · {VERB_FORMS_CURRICULUM_DATA.part2.introHindi}
            </p>
          </div>

          {/* Sample Verb Shift Pill */}
          <div className="rounded-xl bg-[#fafbff] border border-[#dcdcfa] p-3.5 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-bold text-[#202438]">
              For example (उदाहरण के लिए):
            </span>
            <div className="flex flex-wrap items-center gap-3">
              {VERB_FORMS_CURRICULUM_DATA.part2.introSample.map((s, idx) => (
                <div key={idx} className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-1 border border-[#e7e9ef] shadow-2xs">
                  <span className="text-xs font-bold text-[#5555d9]">{s.verb}</span>
                  <span className="text-xs text-[#73798b]">–</span>
                  <span className="text-xs text-[#202438]">{s.hindi}</span>
                </div>
              ))}
            </div>
            <span className="text-[11px] text-[#73798b] italic">
              These are different forms of the same verb.
            </span>
          </div>

          {/* 5 Commonly Taught Verb Forms Overview Table */}
          <div className="space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#73798b]">
              There are five commonly taught verb forms:
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              {VERB_FORMS_CURRICULUM_DATA.part2.formsSummary.map((item) => (
                <div
                  key={item.form}
                  className="rounded-xl border border-[#e7e9ef] bg-white p-3 space-y-1 shadow-2xs hover:border-[#5555d9]/60 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-md bg-[#eeedff] px-2 py-0.5 text-xs font-black text-[#5555d9]">
                      {item.form}
                    </span>
                    <span className="text-xs font-bold text-[#202438]">{item.name}</span>
                  </div>
                  <p className="text-[11px] text-[#73798b] leading-tight pt-1">
                    {item.explanation}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Deep-Dive into Each Form (1 to 5) */}
          <div className="space-y-4 pt-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#73798b]">
              Detailed Explanation of Each Verb Form
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {VERB_FORMS_CURRICULUM_DATA.part2.detailedForms.map((df) => (
                <div
                  key={df.form}
                  className="rounded-2xl border border-[#e7e9ef] bg-white p-4 flex flex-col justify-between space-y-3 shadow-2xs hover:border-[#5555d9]/60 transition-all"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between border-b border-[#f0f1f5] pb-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded-lg bg-[#5555d9] px-2.5 py-1 text-xs font-black text-white shadow-2xs">
                          {df.form}
                        </span>
                        <h4 className="text-xs font-black text-[#202438]">
                          {df.name}
                        </h4>
                      </div>
                      <span className="text-[11px] text-[#73798b] font-medium">
                        {df.hindiName}
                      </span>
                    </div>

                    <p className="text-xs text-[#202438] leading-relaxed">
                      {df.englishExplanation}
                    </p>
                    <p className="text-[11px] text-[#73798b] leading-relaxed">
                      {df.hindiExplanation}
                    </p>

                    {/* Verbs Pills */}
                    <div className="pt-1">
                      <span className="text-[10px] font-bold text-[#73798b] uppercase tracking-wider block mb-1">
                        Examples:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {df.examples.map((ex, exIdx) => (
                          <span
                            key={exIdx}
                            className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-[#202438] border border-slate-200"
                          >
                            {ex.v1 ? `${ex.v1} → ${ex.formText}` : `${ex.formText}${ex.hindi ? ` (${ex.hindi})` : ''}`}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Sample Sentence Box */}
                  <div className="rounded-xl bg-[#f8f9ff] border border-[#e0e2fb] p-2.5 flex items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-bold text-[#5555d9] uppercase tracking-wider block">
                        Sentence:
                      </span>
                      <p className="text-xs font-bold text-[#202438]">{df.sentence.english}</p>
                      <p className="text-[11px] text-[#73798b]">{df.sentence.hindi}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => playAudio(df.sentence.english, `df_${df.form}`)}
                      className={`h-7 w-7 flex items-center justify-center rounded-lg border transition-all shrink-0 ${
                        activeAudioId === `df_${df.form}`
                          ? 'bg-[#5555d9] text-white border-[#5555d9] animate-pulse'
                          : 'border-slate-200 bg-white text-[#73798b] hover:text-[#5555d9]'
                      }`}
                      title="Listen sentence"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── PART 3: COMPLETE VERB FORMS TABLE & TYPES ── */}
      {(activeTab === 'all' || activeTab === 'part3') && (
        <section className="rounded-2xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#eeedff] text-xs font-bold text-[#5555d9]">
                  3
                </span>
                <h2 className="text-lg font-black text-[#202438]">
                  {VERB_FORMS_CURRICULUM_DATA.part3.title}
                </h2>
              </div>
              <p className="text-xs text-[#73798b] mt-0.5">
                {VERB_FORMS_CURRICULUM_DATA.part3.intro}
              </p>
            </div>

            {/* Search and Filters */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={tableSearch}
                  onChange={(e) => setTableSearch(e.target.value)}
                  placeholder="Search verb or Hindi..."
                  className="rounded-xl border border-[#e7e9ef] pl-8 pr-3 py-1.5 text-xs text-[#202438] placeholder-slate-400 focus:outline-hidden focus:border-[#5555d9] w-48 shadow-2xs"
                />
              </div>

              <div className="flex items-center rounded-xl border border-[#e7e9ef] bg-slate-50 p-0.5 text-xs font-bold shadow-2xs">
                {(['all', 'regular', 'irregular'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setTableFilter(f)}
                    className={`rounded-lg px-2.5 py-1 capitalize transition-all ${
                      tableFilter === f ? 'bg-white text-[#5555d9] shadow-2xs' : 'text-[#73798b] hover:text-[#202438]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 20-Verb Table */}
          <div className="overflow-x-auto rounded-xl border border-[#e7e9ef]">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#fafbff] border-b border-[#e7e9ef] text-[#73798b] font-bold">
                  <th className="py-2.5 px-4 text-center w-12">#</th>
                  <th className="py-2.5 px-4">V1 (Base)</th>
                  <th className="py-2.5 px-4">V2 (Past)</th>
                  <th className="py-2.5 px-4">V3 (Participle)</th>
                  <th className="py-2.5 px-4">V4 (-ing)</th>
                  <th className="py-2.5 px-4">V5 (s/es)</th>
                  <th className="py-2.5 px-4">Hindi (अर्थ)</th>
                  <th className="py-2.5 px-4 text-center">Type</th>
                  <th className="py-2.5 px-4 text-right">Listen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0f1f5]">
                {filteredVerbs.map((row, idx) => (
                  <tr key={row.v1} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2 px-4 text-center text-[#73798b] font-mono font-medium">
                      {idx + 1}
                    </td>
                    <td className="py-2 px-4 font-bold text-[#5555d9]">
                      {row.v1}
                    </td>
                    <td className="py-2 px-4 font-semibold text-[#202438]">
                      {row.v2}
                    </td>
                    <td className="py-2 px-4 font-semibold text-[#202438]">
                      {row.v3}
                    </td>
                    <td className="py-2 px-4 font-semibold text-[#202438]">
                      {row.v4}
                    </td>
                    <td className="py-2 px-4 font-semibold text-[#202438]">
                      {row.v5}
                    </td>
                    <td className="py-2 px-4 text-[#404456] font-medium">
                      {row.hindi}
                    </td>
                    <td className="py-2 px-4 text-center">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                          row.isIrregular
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {row.isIrregular ? 'Irregular' : 'Regular'}
                      </span>
                    </td>
                    <td className="py-2 px-4 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          playAudio(
                            `${row.v1}, ${row.v2}, ${row.v3}, ${row.v4}, ${row.v5}`,
                            `table_${row.v1}`
                          )
                        }
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border transition-all ${
                          activeAudioId === `table_${row.v1}`
                            ? 'bg-[#5555d9] text-white border-[#5555d9] animate-pulse'
                            : 'border-slate-200 bg-white text-[#73798b] hover:text-[#5555d9]'
                        }`}
                        title={`Listen all 5 forms for ${row.v1}`}
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Regular vs Irregular Verbs Explanation */}
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#73798b]">
              Important: Two types of verbs (क्रियाओं के दो प्रकार)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Regular */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-2">
                <span className="text-xs font-extrabold text-emerald-950 block">
                  {VERB_FORMS_CURRICULUM_DATA.part3.verbTypes.regular.title}
                </span>
                <p className="text-xs text-[#202438]">
                  {VERB_FORMS_CURRICULUM_DATA.part3.verbTypes.regular.description}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {VERB_FORMS_CURRICULUM_DATA.part3.verbTypes.regular.examples.map((ex, i) => (
                    <span key={i} className="rounded bg-white px-2 py-0.5 text-xs font-mono font-bold text-emerald-800 border border-emerald-200">
                      {ex}
                    </span>
                  ))}
                </div>
              </div>

              {/* Irregular */}
              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 space-y-2">
                <span className="text-xs font-extrabold text-amber-950 block">
                  {VERB_FORMS_CURRICULUM_DATA.part3.verbTypes.irregular.title}
                </span>
                <p className="text-xs text-[#202438]">
                  {VERB_FORMS_CURRICULUM_DATA.part3.verbTypes.irregular.description}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {VERB_FORMS_CURRICULUM_DATA.part3.verbTypes.irregular.examples.map((ex, i) => (
                    <span key={i} className="rounded bg-white px-2 py-0.5 text-xs font-mono font-bold text-amber-800 border border-amber-200">
                      {ex}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Note box */}
            <div className="rounded-xl bg-[#fafbff] border border-[#dcdcfa] p-3 text-xs text-[#202438] flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-[#5555d9] shrink-0 mt-0.5" />
              <p>{VERB_FORMS_CURRICULUM_DATA.part3.verbTypes.note}</p>
            </div>
          </div>
        </section>
      )}

      {/* ── PART 4: HOW TO USE VERB FORMS IN SENTENCES ── */}
      {(activeTab === 'all' || activeTab === 'part4') && (
        <section className="rounded-2xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#eeedff] text-xs font-bold text-[#5555d9]">
              4
            </span>
            <h2 className="text-lg font-black text-[#202438]">
              {VERB_FORMS_CURRICULUM_DATA.part4.title}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {VERB_FORMS_CURRICULUM_DATA.part4.demonstrations.map((demo, dIdx) => (
              <div
                key={dIdx}
                className="rounded-2xl border border-[#e7e9ef] bg-[#fafbff] p-4 sm:p-5 space-y-3"
              >
                <div className="flex items-center justify-between border-b border-[#e7e9ef] pb-2.5">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-[#5555d9]" />
                    <h3 className="text-sm font-black text-[#202438]">
                      Verb Example: {demo.verbName}
                    </h3>
                  </div>
                  <span className="text-xs font-semibold text-[#73798b]">
                    5 Conjugations
                  </span>
                </div>

                <div className="space-y-2">
                  {demo.items.map((item) => (
                    <div
                      key={item.form}
                      className="rounded-xl bg-white p-3 border border-[#e7e9ef] flex items-center justify-between gap-3 shadow-2xs hover:border-[#5555d9]/40 transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <span className="rounded-md bg-[#eeedff] px-2 py-0.5 text-xs font-extrabold text-[#5555d9] shrink-0 mt-0.5">
                          {item.form}
                        </span>
                        <div>
                          <p className="text-xs font-bold text-[#202438]">
                            {item.english}
                          </p>
                          <p className="text-[11px] text-[#73798b]">
                            {item.hindi}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => playAudio(item.english, `p4_${demo.verbName}_${item.form}`)}
                        className={`h-7 w-7 flex items-center justify-center rounded-lg border transition-all shrink-0 ${
                          activeAudioId === `p4_${demo.verbName}_${item.form}`
                            ? 'bg-[#5555d9] text-white border-[#5555d9] animate-pulse'
                            : 'border-slate-200 bg-white text-[#73798b] hover:text-[#5555d9]'
                        }`}
                        title="Pronounce sentence"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── PART 5: IMPORTANT RULES TO REMEMBER ── */}
      {(activeTab === 'all' || activeTab === 'part5') && (
        <section className="rounded-2xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#eeedff] text-xs font-bold text-[#5555d9]">
              5
            </span>
            <h2 className="text-lg font-black text-[#202438]">
              {VERB_FORMS_CURRICULUM_DATA.part5.title}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {VERB_FORMS_CURRICULUM_DATA.part5.rules.map((rule) => (
              <div
                key={rule.ruleNumber}
                className="rounded-2xl border border-[#e7e9ef] bg-[#fcfdff] p-4 flex flex-col justify-between space-y-3 shadow-2xs hover:shadow-xs transition-shadow"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#5555d9] text-white text-[11px] font-bold">
                      {rule.ruleNumber}
                    </span>
                    <h3 className="text-xs font-extrabold text-[#202438]">
                      {rule.title}
                    </h3>
                  </div>

                  <p className="text-xs text-[#5555d9] font-semibold bg-[#eeedff]/60 p-2 rounded-lg border border-[#e4e6fb]">
                    {rule.description}
                  </p>
                </div>

                <div className="space-y-1.5 pt-1">
                  <span className="text-[10px] font-bold text-[#73798b] uppercase tracking-wider block">
                    Examples:
                  </span>
                  <div className="space-y-1">
                    {rule.examples.map((ex, exIdx) => (
                      <div
                        key={exIdx}
                        className="flex items-center justify-between text-xs font-medium text-[#202438] bg-white px-2.5 py-1 rounded-md border border-[#f0f1f5]"
                      >
                        <span>• {ex}</span>
                        <button
                          type="button"
                          onClick={() => playAudio(ex, `rule_${rule.ruleNumber}_${exIdx}`)}
                          className="text-[#73798b] hover:text-[#5555d9] ml-2"
                        >
                          <Volume2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── PART 6: PRACTICE TEST – VERBS AND THEIR FORMS (25 MCQs) ── */}
      {(activeTab === 'all' || activeTab === 'part6') && (
        <section className="rounded-2xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-xs space-y-6">
          {/* Header Banner */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#f0f1f5] pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#eeedff] text-xs font-bold text-[#5555d9]">
                  6
                </span>
                <h2 className="text-lg font-black text-[#202438]">
                  {VERB_FORMS_CURRICULUM_DATA.part6.title}
                </h2>
              </div>
              <p className="text-xs text-[#73798b] mt-0.5">
                {VERB_FORMS_CURRICULUM_DATA.part6.subtitle}
              </p>
            </div>

            {/* Test Stats Badges */}
            <div className="flex items-center gap-3">
              <div className="rounded-xl border border-[#e7e9ef] bg-slate-50 px-3.5 py-1.5 text-center shadow-2xs">
                <span className="text-sm font-extrabold text-[#202438] block">25</span>
                <span className="text-[10px] text-[#73798b] font-medium uppercase">Questions</span>
              </div>
              <div className="rounded-xl border border-[#e7e9ef] bg-slate-50 px-3.5 py-1.5 text-center shadow-2xs">
                <span className="text-sm font-extrabold text-[#202438] block">25</span>
                <span className="text-[10px] text-[#73798b] font-medium uppercase">Total Marks</span>
              </div>
              <div className="rounded-xl border border-[#e7e9ef] bg-slate-50 px-3.5 py-1.5 text-center shadow-2xs flex items-center gap-1.5">
                <Clock3 className="h-4 w-4 text-[#5555d9]" />
                <div>
                  <span className="text-xs font-mono font-bold text-[#202438] block">
                    {formatTimer(timerSeconds)}
                  </span>
                  <span className="text-[9px] text-[#73798b] uppercase">Remaining</span>
                </div>
              </div>
            </div>
          </div>

          {/* Test Status Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#fafbff] p-3 rounded-xl border border-[#e7e9ef]">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-[#73798b]">Answered:</span>
              <span className="font-bold text-[#5555d9]">
                {answeredCount} / {questions.length} answered
              </span>
              {unansweredCount > 0 && !isTestSubmitted && (
                <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded text-[11px] font-bold">
                  ({unansweredCount} remaining)
                </span>
              )}
            </div>

            {!isTestSubmitted ? (
              <button
                type="button"
                onClick={() => {
                  if (unansweredCount > 0) {
                    setShowSubmitConfirmModal(true);
                  } else {
                    handleConfirmSubmit();
                  }
                }}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-xs transition-all"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Submit Test</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRetakeTest}
                className="flex items-center gap-1.5 rounded-xl bg-[#5555d9] px-4 py-2 text-xs font-bold text-white hover:bg-[#4343c4] shadow-xs transition-all"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Retake Test</span>
              </button>
            )}
          </div>

          {/* Result Banner when submitted */}
          {isTestSubmitted && (
            <div className="rounded-2xl border border-emerald-300 bg-emerald-50/80 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-xs">
                    <Award className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-emerald-950">
                      Assessment Complete!
                    </h3>
                    <p className="text-xs text-emerald-800">
                      You scored <strong>{testEvaluation.score}</strong> out of <strong>25</strong> marks ({testEvaluation.percentage}%).
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-extrabold text-white shadow-2xs">
                    {testEvaluation.grade}
                  </span>
                </div>
              </div>

              {testEvaluation.errors.length > 0 && (
                <div className="rounded-xl bg-white p-3.5 border border-emerald-200 text-xs text-[#202438] space-y-1">
                  <span className="font-bold text-amber-800 block">
                    Review {testEvaluation.errors.length} Incorrect/Unanswered Questions:
                  </span>
                  <p className="text-[11px] text-[#73798b]">
                    Scroll below to see the correct answer and grammatical explanation for every question.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* 25 Questions List */}
          <div className="space-y-4">
            {questions.map((q) => {
              const selected = selectedAnswers[q.id];
              const isCorrect = isTestSubmitted && selected === q.correctAnswer;
              const isWrong = isTestSubmitted && selected !== q.correctAnswer;

              return (
                <div
                  key={q.id}
                  className={`rounded-2xl border p-4 sm:p-5 transition-all ${
                    isTestSubmitted
                      ? isCorrect
                        ? 'border-emerald-300 bg-emerald-50/20'
                        : 'border-rose-300 bg-rose-50/20'
                      : selected
                      ? 'border-[#5555d9]/60 bg-[#fafbff]'
                      : 'border-[#e7e9ef] bg-white'
                  }`}
                >
                  <div className="space-y-3">
                    {/* Question Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-100 text-xs font-mono font-bold text-[#202438] shrink-0 mt-0.5">
                          {q.id}
                        </span>
                        <h4 className="text-sm font-bold text-[#202438] leading-snug">
                          {q.question}
                        </h4>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {isTestSubmitted && (
                          isCorrect ? (
                            <span className="flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>+1</span>
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 rounded-md bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-800">
                              <XCircle className="h-3.5 w-3.5" />
                              <span>0</span>
                            </span>
                          )
                        )}
                        <button
                          type="button"
                          onClick={() => playAudio(q.question, `q_${q.id}`)}
                          className="h-7 w-7 flex items-center justify-center rounded-lg border border-slate-200 text-[#73798b] hover:text-[#5555d9]"
                          title="Listen question"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Options (A, B, C, D) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      {(['A', 'B', 'C', 'D'] as const).map((key) => {
                        const optText = q.options[key];
                        const isChosen = selected === key;
                        const isTheCorrectOption = isTestSubmitted && q.correctAnswer === key;

                        let btnStyle = 'border-[#e7e9ef] bg-white text-[#202438] hover:border-[#5555d9]/60 hover:bg-slate-50';
                        if (isTestSubmitted) {
                          if (isTheCorrectOption) {
                            btnStyle = 'border-emerald-500 bg-emerald-100 text-emerald-950 font-bold';
                          } else if (isChosen && !isTheCorrectOption) {
                            btnStyle = 'border-rose-400 bg-rose-100 text-rose-950 font-semibold line-through';
                          } else {
                            btnStyle = 'border-slate-200 bg-slate-50 text-slate-400 opacity-60';
                          }
                        } else if (isChosen) {
                          btnStyle = 'border-[#5555d9] bg-[#eeedff] text-[#5555d9] font-bold shadow-2xs';
                        }

                        return (
                          <button
                            key={key}
                            type="button"
                            disabled={isTestSubmitted}
                            onClick={() => handleSelectOption(q.id, key)}
                            className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left text-xs transition-all ${btnStyle}`}
                          >
                            <span
                              className={`flex h-5 w-5 items-center justify-center rounded-md text-[11px] font-bold shrink-0 ${
                                isChosen || isTheCorrectOption
                                  ? 'bg-[#5555d9] text-white'
                                  : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              {key}
                            </span>
                            <span className="truncate">{optText}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Explanation when submitted */}
                    {isTestSubmitted && q.explanation && (
                      <div className="rounded-xl bg-slate-50 p-3 border border-slate-200 text-xs text-[#202438] space-y-0.5">
                        <span className="font-bold text-[#5555d9] block">
                          Explanation:
                        </span>
                        <p className="text-[11px] text-[#404456] leading-relaxed">
                          {q.explanation}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Submit / Retake Button */}
          <div className="flex items-center justify-between pt-4 border-t border-[#f0f1f5]">
            <span className="text-xs text-[#73798b]">
              {answeredCount} of 25 answered
            </span>

            {!isTestSubmitted ? (
              <button
                type="button"
                onClick={() => {
                  if (unansweredCount > 0) {
                    setShowSubmitConfirmModal(true);
                  } else {
                    handleConfirmSubmit();
                  }
                }}
                className="flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 shadow-xs transition-all"
              >
                <Check className="h-4 w-4" />
                <span>Submit test</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRetakeTest}
                className="flex items-center gap-2 rounded-xl bg-[#5555d9] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#4343c4] shadow-xs transition-all"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Retake test</span>
              </button>
            )}
          </div>
        </section>
      )}

      <LessonSaveExitFooter
        lessonTitle="Verb and Its Forms"
        onCheckPendingTasks={() => {
          if (!isTestSubmitted) {
            return {
              hasPending: true,
              message: 'Task pending of this lesson: Please answer the questions and click "Submit Test".',
            };
          }
          return null;
        }}
        onSaveAndExit={() => {
          stopAudio();
          (onSaveAndExit || onBackToDashboard)();
        }}
      />

      {/* ── SUBMIT CONFIRMATION MODAL ── */}
      {showSubmitConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-[#e7e9ef] space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-700 shrink-0">
                <AlertCircle className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#202438]">
                  Ready to submit your test?
                </h3>
                <p className="text-xs text-[#73798b]">
                  You have answered <strong>{answeredCount}</strong> of 25 questions ({unansweredCount} remaining).
                </p>
              </div>
            </div>

            {unansweredCount > 0 && (
              <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900 border border-amber-200">
                ⚠️ Unanswered questions will receive 0 marks. Once submitted, your score will be calculated and saved to your progress report.
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowSubmitConfirmModal(false)}
                className="rounded-xl border border-[#e7e9ef] px-4 py-2 text-xs font-bold text-[#73798b] hover:bg-slate-50 transition-colors"
              >
                Continue test
              </button>
              <button
                type="button"
                onClick={handleConfirmSubmit}
                className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-xs transition-all"
              >
                Yes, Submit now
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

