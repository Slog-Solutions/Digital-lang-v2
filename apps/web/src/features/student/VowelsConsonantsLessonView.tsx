import { useState, useRef, useEffect } from 'react';
import { NextLessonButton } from './LessonSaveExitFooter';
import {
  ArrowLeft,
  Volume2,
  Sparkles,
  BookOpen,
  Video as VideoIcon,
  CheckCircle2,
  GraduationCap,
  Music,
  Check,
  RotateCcw,
  HelpCircle,
  Award,
} from 'lucide-react';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/a1_u01_vowels_consonants).
// Original import, kept for reference:
// import {
//   VOWELS_CONSONANTS_MASTERCLASS_VIDEO,
//   FIVE_VOWELS,
//   TWENTY_ONE_CONSONANTS,
//   VOWEL_BASIC_EXAMPLES,
//   VOWEL_SOUNDS_TABLE,
//   CONSONANT_EXAMPLES,
//   WORD_BREAKDOWN_EXAMPLES,
// } from './vowelsConsonantsData';
import { studentTelemetry } from '../../lib/student-telemetry';
import type { StudentAttemptRecord } from './LingoWorkspace';
import { LessonContentGate } from './content/LessonContentGate';
import type { VowelsConsonantsDataContent } from './content/types/vowelsConsonantsData';

interface VowelsConsonantsLessonViewProps {
  onBackToDashboard: () => void;
  onLessonCompleted?: (score: number, total: number) => void;
  studentId?: string;
  studentName?: string;
  initialMode?: 'study' | 'assessment';
}

function VowelsConsonantsLessonViewContent({
  onBackToDashboard,
  onLessonCompleted,
  studentId,
  studentName,
  initialMode = 'study',
  content,
}: VowelsConsonantsLessonViewProps & { content: VowelsConsonantsLessonViewBlocks }) {
  const { VOWELS_CONSONANTS_MASTERCLASS_VIDEO, FIVE_VOWELS, TWENTY_ONE_CONSONANTS, VOWEL_BASIC_EXAMPLES, VOWEL_SOUNDS_TABLE, CONSONANT_EXAMPLES, WORD_BREAKDOWN_EXAMPLES } = content;
  // Navigation / section tab
  const [activeTab, setActiveTab] = useState<
    'all' | 'video' | 'vowels' | 'consonants' | 'difference' | 'words' | 'practice' | 'remember'
  >(initialMode === 'assessment' ? 'practice' : 'all');

  // Video state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1);

  // Audio / Speech Synthesis state
  const [playingAudioKey, setPlayingAudioKey] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<'1×' | '0.75×' | '1.25×'>('1×');

  // ── Practice Exercise State ──
  // A. Vowel Selection (wordIndex -> selected letter indices)
  const [vowelSelections, setVowelSelections] = useState<Record<number, number[]>>({});
  // B. Consonant Selection (wordIndex -> selected letter indices)
  const [consonantSelections, setConsonantSelections] = useState<Record<number, number[]>>({});
  // C. Fill in the blanks
  const [fillAnswers, setFillAnswers] = useState<Record<number, string>>({});

  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState<number | null>(null);

  // Stop audio on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Telemetry log on open
  useEffect(() => {
    studentTelemetry.log({
      kind: 'MODULE_OPEN',
      title: 'A1 Foundation — Vowels and Consonants Masterclass',
      category: 'Phonics + Alphabet',
    });
  }, []);

  function stopAudio() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setPlayingAudioKey(null);
  }

  function playSpeech(text: string, key: string, lang = 'en-US') {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    if (playingAudioKey === key) {
      setPlayingAudioKey(null);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = audioSpeed === '0.75×' ? 0.75 : audioSpeed === '1.25×' ? 1.25 : 1.0;

    utterance.onstart = () => setPlayingAudioKey(key);
    utterance.onend = () => setPlayingAudioKey(null);
    utterance.onerror = () => setPlayingAudioKey(null);

    window.speechSynthesis.speak(utterance);
  }

  const handleSpeedChange = (speed: number) => {
    setVideoPlaybackRate(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  };

  // Practice A Words (Vowels to identify)
  const VOWEL_PRACTICE_WORDS = content.VOWEL_PRACTICE_WORDS /* lesson content from the database; original in content-source/VowelsConsonantsLessonView.content.ts */;

  // Practice B Words (Consonants to identify)
  const CONSONANT_PRACTICE_WORDS = content.CONSONANT_PRACTICE_WORDS /* lesson content from the database; original in content-source/VowelsConsonantsLessonView.content.ts */;

  // Practice C Fill In Blanks Questions
  const FILL_BLANK_QUESTIONS = content.FILL_BLANK_QUESTIONS /* lesson content from the database; original in content-source/VowelsConsonantsLessonView.content.ts */;

  const toggleVowelLetter = (wordIdx: number, charIdx: number) => {
    if (quizSubmitted) return;
    setVowelSelections((prev) => {
      const current = prev[wordIdx] || [];
      const exists = current.includes(charIdx);
      const updated = exists ? current.filter((i) => i !== charIdx) : [...current, charIdx];
      return { ...prev, [wordIdx]: updated };
    });
  };

  const toggleConsonantLetter = (wordIdx: number, charIdx: number) => {
    if (quizSubmitted) return;
    setConsonantSelections((prev) => {
      const current = prev[wordIdx] || [];
      const exists = current.includes(charIdx);
      const updated = exists ? current.filter((i) => i !== charIdx) : [...current, charIdx];
      return { ...prev, [wordIdx]: updated };
    });
  };

  // Grade calculation
  const calculateTotalScore = () => {
    let score = 0;

    // Part A: 5 points
    VOWEL_PRACTICE_WORDS.forEach((item, wIdx) => {
      const chosen = vowelSelections[wIdx] || [];
      const correct = item.vowelIndices;
      const isPerfect =
        chosen.length === correct.length && correct.every((c) => chosen.includes(c));
      if (isPerfect) score++;
    });

    // Part B: 5 points
    CONSONANT_PRACTICE_WORDS.forEach((item, wIdx) => {
      const chosen = consonantSelections[wIdx] || [];
      const correct = item.consonantIndices;
      const isPerfect =
        chosen.length === correct.length && correct.every((c) => chosen.includes(c));
      if (isPerfect) score++;
    });

    // Part C: 5 points
    FILL_BLANK_QUESTIONS.forEach((item) => {
      if (fillAnswers[item.id] === item.correct) score++;
    });

    return score;
  };

  const handleSubmitQuiz = () => {
    stopAudio();
    const finalScore = calculateTotalScore();
    setQuizScore(finalScore);
    setQuizSubmitted(true);
  };

  const handleSaveAndExit = () => {
    stopAudio();
    const finalScore = quizScore ?? calculateTotalScore();
    const totalPossible = 15;
    if (onLessonCompleted) {
      onLessonCompleted(finalScore, totalPossible);
    } else {
      onBackToDashboard();
    }
  };

  const handleResetQuiz = () => {
    setVowelSelections({});
    setConsonantSelections({});
    setFillAnswers({});
    setQuizSubmitted(false);
    setQuizScore(null);
  };

  return (
    <main className="flex-1 overflow-hidden p-4 sm:p-6 flex flex-col justify-between gap-4 h-full bg-student-canvas">
      {/* ── TOP SUBHEADER ── */}
      <div className="flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={() => {
            stopAudio();
            onBackToDashboard();
          }}
          className="flex items-center gap-2 text-xs font-semibold text-student-muted hover:text-student-ink transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to dashboard</span>
        </button>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1.5 rounded-lg border border-student-border bg-white px-2.5 py-1 text-xs">
            <span className="text-student-muted font-medium">Audio Speed:</span>
            {(['0.75×', '1×', '1.25×'] as const).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => setAudioSpeed(spd)}
                className={`px-1.5 py-0.5 rounded text-[11px] font-bold transition-all ${
                  audioSpeed === spd
                    ? 'bg-student-primary text-white'
                    : 'text-student-muted hover:bg-slate-100'
                }`}
              >
                {spd}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              if (quizSubmitted) {
                handleSaveAndExit();
              } else {
                stopAudio();
                onBackToDashboard();
              }
            }}
            className="flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-3.5 py-1.5 text-xs font-bold text-student-ink hover:bg-slate-50 transition-colors cursor-pointer shadow-card"
          >
            <span>Save & exit</span>
          </button>
        </div>
      </div>

      {/* ── LESSON BANNER ── */}
      <div className="flex items-center justify-between rounded-2xl border border-student-border bg-white px-5 py-3.5 shadow-card shrink-0">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="rounded-md bg-student-soft px-2.5 py-0.5 text-[10px] font-bold text-student-primary">
              A1 · FOUNDATION
            </span>
            <span className="rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200/80 px-2 py-0.5 text-[10px] font-bold">
              Level: Beginner (शुरुआती स्तर)
            </span>
            <span className="text-xs font-medium text-student-muted">
              Unit 01 · Alphabet & Basic Sounds
            </span>
          </div>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-student-ink">
            Vowels and Consonants (स्वर और व्यंजन)
          </h1>
        </div>

        <div className="hidden md:flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl bg-amber-50 border border-amber-200/80 px-3 py-1.5 text-xs font-bold text-amber-800">
            <Sparkles className="h-4 w-4 text-amber-600" />
            <span>5 Vowels + 21 Consonants</span>
          </div>
        </div>
      </div>

      {/* ── SECTION NAVIGATION TABS ── */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 shrink-0 border-b border-student-border">
        {[
          { id: 'all', label: 'All Sections' },
          { id: 'video', label: '1. Masterclass Video', icon: VideoIcon },
          { id: 'vowels', label: '2. What are Vowels? (5 स्वर)', icon: BookOpen },
          { id: 'consonants', label: '3. What are Consonants? (21 व्यंजन)', icon: GraduationCap },
          { id: 'difference', label: '4. Difference Table', icon: HelpCircle },
          { id: 'words', label: '5. Vowels & Consonants in Words', icon: Sparkles },
          { id: 'practice', label: '6. Practice Exercise (अभ्यास)', icon: Award },
          { id: 'remember', label: '7. Points to Remember', icon: BookOpen },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-student-primary text-white shadow-card'
                  : 'bg-white text-student-muted border border-student-border hover:border-student-primary/40 hover:text-student-ink'
              }`}
            >
              {Icon && <Icon className="h-3.5 w-3.5" />}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ── SCROLLABLE LESSON CONTENT ── */}
      <div className="flex-1 min-h-0 overflow-y-auto space-y-6 pr-1">
        {/* ══════════════════════════════════════════════════════════════
            VIDEO MASTERCLASS PLACEHOLDER & PLAYER
        ══════════════════════════════════════════════════════════════ */}
        {(activeTab === 'all' || activeTab === 'video') && (
          <div className="rounded-2xl border border-student-border bg-white p-5 shadow-card space-y-4">
            <div className="flex items-center justify-between border-b border-student-border pb-3 flex-wrap gap-2">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-rose-50 border border-rose-200 px-2 py-0.5 text-[10px] font-bold text-rose-700 uppercase tracking-wide">
                    VIDEO MASTERCLASS
                  </span>
                  <span className="text-xs text-student-muted font-medium">
                    {VOWELS_CONSONANTS_MASTERCLASS_VIDEO.duration} • 1080p HD
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-bold text-student-ink">
                  {VOWELS_CONSONANTS_MASTERCLASS_VIDEO.title}
                </h2>
                <p className="text-xs text-student-muted">
                  {VOWELS_CONSONANTS_MASTERCLASS_VIDEO.description}
                </p>
              </div>

              {/* Speed Controls for Video */}
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                {[0.75, 1, 1.25, 1.5].map((speed) => (
                  <button
                    key={speed}
                    type="button"
                    onClick={() => handleSpeedChange(speed)}
                    className={`px-2 py-1 text-[11px] font-bold rounded-lg transition-all ${
                      videoPlaybackRate === speed
                        ? 'bg-white text-student-primary shadow-xs'
                        : 'text-student-muted hover:text-student-ink'
                    }`}
                  >
                    {speed}×
                  </button>
                ))}
              </div>
            </div>

            {/* Video Player Box */}
            <div className="max-w-4xl mx-auto">
              <div className="aspect-video w-full rounded-2xl overflow-hidden bg-slate-950 shadow-lg border border-slate-800 flex items-center justify-center relative group">
                <video
                  ref={videoRef}
                  controls
                  className="w-full h-full object-cover"
                >
                  <source src={VOWELS_CONSONANTS_MASTERCLASS_VIDEO.primarySrc} type="video/mp4" />
                  <source src={VOWELS_CONSONANTS_MASTERCLASS_VIDEO.secondarySrc} type="video/mp4" />
                  <source src={VOWELS_CONSONANTS_MASTERCLASS_VIDEO.fallbackSrc} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>

                {/* Stylish Video Tag Overlay */}
                <div className="absolute top-3 left-3 pointer-events-none flex items-center gap-1.5 rounded-lg bg-black/60 backdrop-blur-md px-2.5 py-1 text-[10px] font-bold text-white border border-white/10">
                  <VideoIcon className="h-3 w-3 text-red-400" />
                  <span>A1 FOUNDATION · VOWELS & CONSONANTS</span>
                </div>
              </div>

              {/* Video Takeaways */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
                <div className="rounded-xl border border-student-border bg-slate-50 p-3 text-xs">
                  <span className="font-bold text-student-primary block mb-0.5">1. Free Airflow (Vowels)</span>
                  <p className="text-student-muted text-[11px]">
                    A, E, I, O, U are voiced with an open mouth without blocking the airflow.
                  </p>
                </div>
                <div className="rounded-xl border border-student-border bg-slate-50 p-3 text-xs">
                  <span className="font-bold text-student-primary block mb-0.5">2. Restricted Airflow (Consonants)</span>
                  <p className="text-student-muted text-[11px]">
                    21 consonants shape sounds using lips, teeth, or tongue restrictions.
                  </p>
                </div>
                <div className="rounded-xl border border-student-border bg-slate-50 p-3 text-xs">
                  <span className="font-bold text-student-primary block mb-0.5">3. Essential Word Rule</span>
                  <p className="text-student-muted text-[11px]">
                    Every English word must contain at least one vowel letter.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════
            SECTION 1: WHAT ARE VOWELS? (स्वर क्या होते हैं?)
        ══════════════════════════════════════════════════════════════ */}
        {(activeTab === 'all' || activeTab === 'vowels') && (
          <div className="rounded-2xl border border-student-border bg-white p-6 shadow-card space-y-5">
            <div className="flex items-center justify-between border-b border-student-border pb-3">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-student-primary text-xs font-black text-white">
                  1
                </span>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-student-ink">
                    What are Vowels? (स्वर क्या होते हैं?)
                  </h3>
                  <p className="text-xs text-student-muted">
                    There are 5 vowels in the English alphabet (अंग्रेज़ी वर्णमाला में 5 स्वर होते हैं)
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold text-student-primary bg-student-soft px-2.5 py-1 rounded-md">
                5 English Vowels
              </span>
            </div>

            {/* Five English Vowels Display */}
            <div className="rounded-2xl border-2 border-student-primary/30 bg-gradient-to-r from-student-soft/40 via-white to-student-soft/40 p-5 space-y-3 text-center">
              <span className="text-xs font-extrabold uppercase tracking-wider text-student-primary">
                Five English Vowels (पाँच अंग्रेज़ी स्वर)
              </span>
              <div className="flex items-center justify-center gap-3 sm:gap-6 pt-1 flex-wrap">
                {FIVE_VOWELS.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => playSpeech(v, `vowel_${v}`)}
                    className={`h-14 w-14 sm:h-16 sm:w-16 rounded-2xl text-2xl sm:text-3xl font-black transition-all cursor-pointer flex flex-col items-center justify-center ${
                      playingAudioKey === `vowel_${v}`
                        ? 'bg-student-primary text-white shadow-md scale-110'
                        : 'bg-white text-student-primary border-2 border-student-primary/30 hover:border-student-primary hover:shadow-xs'
                    }`}
                    title={`Click to listen vowel ${v}`}
                  >
                    <span>{v}</span>
                    <span className="text-[10px] opacity-70 font-bold">{v.toLowerCase()}</span>
                  </button>
                ))}
              </div>
              <p className="text-xs text-student-ink pt-2">
                <strong>स्वर की परिभाषा:</strong> स्वर ऐसे अक्षर हैं जिन्हें बोलते समय मुँह खुला रहता है और हवा को पूरी तरह रोका नहीं जाता। (Pronounced with an open mouth, without blocking airflow.)
              </p>
            </div>

            {/* Vowel Basic Examples */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-student-muted">
                Examples (उदाहरण):
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {VOWEL_BASIC_EXAMPLES.map((item) => (
                  <div
                    key={item.vowel}
                    className="rounded-xl border border-student-border bg-slate-50 p-3 space-y-1 text-center"
                  >
                    <span className="text-lg font-black text-student-primary">{item.vowel}</span>
                    <h5 className="text-xs font-bold text-student-ink">{item.word}</h5>
                    <p className="text-[11px] text-amber-800 font-bold">{item.hindiMeaning}</p>
                    <button
                      type="button"
                      onClick={() => playSpeech(item.word, `vwl_word_${item.vowel}`)}
                      className="mt-1 p-1 rounded-lg bg-white border border-student-border text-student-primary hover:bg-student-primary hover:text-white transition-all cursor-pointer w-full text-[11px] font-bold flex items-center justify-center gap-1"
                    >
                      <Volume2 className="h-3 w-3" />
                      <span>Listen</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Vowel Sounds Table (Short vs Long) */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-student-ink">
                  Vowel Sounds (स्वरों की आवाज़): Each vowel can make different sounds in different words
                </h4>
              </div>
              <div className="overflow-x-auto rounded-xl border border-student-border">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-student-border text-student-muted font-bold uppercase text-[11px]">
                      <th className="py-2.5 px-4 w-20 text-center">Letter</th>
                      <th className="py-2.5 px-4 w-32">Word</th>
                      <th className="py-2.5 px-32">Sound (आवाज़)</th>
                      <th className="py-2.5 px-4 w-32">Hindi Meaning</th>
                      <th className="py-2.5 px-4 text-center w-28">Audio</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-student-border">
                    {VOWEL_SOUNDS_TABLE.map((row, idx) => (
                      <tr key={idx} className="hover:bg-student-soft/20 transition-colors">
                        <td className="py-2 px-4 text-center font-black text-sm text-student-primary">
                          {row.letter}
                        </td>
                        <td className="py-2 px-4 font-bold text-student-ink">
                          {row.word}
                        </td>
                        <td className="py-2 px-4">
                          <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 mr-2">
                            {row.sound}
                          </span>
                          <span className="text-[10px] text-student-muted">({row.type})</span>
                        </td>
                        <td className="py-2 px-4 text-amber-800 font-bold">
                          {row.hindiMeaning}
                        </td>
                        <td className="py-2 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => playSpeech(row.word, `vsound_${idx}`)}
                            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 hover:bg-student-primary hover:text-white px-2 py-0.5 text-xs font-bold text-student-primary transition-all cursor-pointer"
                          >
                            <Volume2 className="h-3 w-3" />
                            <span>Listen</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════
            SECTION 2: WHAT ARE CONSONANTS? (व्यंजन क्या होते हैं?)
        ══════════════════════════════════════════════════════════════ */}
        {(activeTab === 'all' || activeTab === 'consonants') && (
          <div className="rounded-2xl border border-student-border bg-white p-6 shadow-card space-y-5">
            <div className="flex items-center justify-between border-b border-student-border pb-3">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-600 text-xs font-black text-white">
                  2
                </span>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-student-ink">
                    What are Consonants? (व्यंजन क्या होते हैं?)
                  </h3>
                  <p className="text-xs text-student-muted">
                    There are 21 consonants in the English alphabet (अंग्रेज़ी वर्णमाला में 21 व्यंजन होते हैं)
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md">
                21 Consonants
              </span>
            </div>

            <div className="rounded-2xl border-2 border-emerald-500/30 bg-gradient-to-r from-emerald-50/40 via-white to-emerald-50/40 p-5 space-y-3 text-center">
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                Twenty-One Consonants (इक्कीस व्यंजन)
              </span>
              <div className="flex items-center justify-center gap-2 sm:gap-2.5 pt-1 flex-wrap max-w-2xl mx-auto">
                {TWENTY_ONE_CONSONANTS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => playSpeech(c, `cons_${c}`)}
                    className={`h-9 w-9 sm:h-10 sm:w-10 rounded-xl text-sm sm:text-base font-black transition-all cursor-pointer flex items-center justify-center ${
                      playingAudioKey === `cons_${c}`
                        ? 'bg-emerald-600 text-white shadow-xs scale-105'
                        : 'bg-white text-emerald-800 border border-emerald-200 hover:bg-emerald-50'
                    }`}
                    title={`Click to listen consonant ${c}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <p className="text-xs text-student-ink pt-2">
                <strong>व्यंजन की परिभाषा:</strong> व्यंजनों को बोलते समय हम अपने होंठ, दाँत या जीभ की मदद से हवा को रोकते या सीमित करते हैं। (Stopping or restricting airflow using lips, teeth or tongue.)
              </p>
            </div>

            {/* Consonant Examples */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-student-muted">
                Examples (उदाहरण):
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
                {CONSONANT_EXAMPLES.map((item) => (
                  <div
                    key={item.consonant}
                    className="rounded-xl border border-student-border bg-slate-50 p-2.5 space-y-1 text-center"
                  >
                    <span className="text-base font-black text-emerald-700">{item.consonant}</span>
                    <h5 className="text-xs font-bold text-student-ink">{item.word}</h5>
                    <p className="text-[11px] text-amber-800 font-bold">{item.hindiMeaning}</p>
                    <button
                      type="button"
                      onClick={() => playSpeech(item.word, `cword_${item.consonant}`)}
                      className="mt-1 p-1 rounded-lg bg-white border border-student-border text-emerald-700 hover:bg-emerald-600 hover:text-white transition-all cursor-pointer w-full text-[10px] font-bold flex items-center justify-center gap-1"
                    >
                      <Volume2 className="h-3 w-3" />
                      <span>Listen</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════
            SECTION 3: DIFFERENCE BETWEEN VOWELS AND CONSONANTS
        ══════════════════════════════════════════════════════════════ */}
        {(activeTab === 'all' || activeTab === 'difference') && (
          <div className="rounded-2xl border border-student-border bg-white p-6 shadow-card space-y-4">
            <div className="flex items-center gap-2 border-b border-student-border pb-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-student-primary text-xs font-black text-white">
                3
              </span>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-student-ink">
                  Difference Between Vowels and Consonants (स्वर और व्यंजन में अंतर)
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Vowels Column */}
              <div className="rounded-2xl border-2 border-student-primary/30 bg-gradient-to-br from-student-soft/30 to-white p-5 space-y-3">
                <div className="flex items-center justify-between border-b border-student-primary/20 pb-2">
                  <h4 className="text-sm font-bold text-student-primary">Vowels (स्वर)</h4>
                  <span className="text-xs font-black text-student-primary bg-student-soft px-2 py-0.5 rounded">
                    5 Letters
                  </span>
                </div>
                <ul className="space-y-2 text-xs text-student-ink">
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-student-primary shrink-0 mt-0.5" />
                    <span><strong>There are 5 vowels:</strong> A, E, I, O, U (5 स्वर हैं।)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-student-primary shrink-0 mt-0.5" />
                    <span><strong>Airflow:</strong> Air flows freely without blocking. (हवा बिना रुकावट स्वतंत्र रूप से निकलती है।)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-student-primary shrink-0 mt-0.5" />
                    <span><strong>Mouth shape:</strong> Open mouth pronunciation. (खुले मुँह से उच्चारण होता है।)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-student-primary shrink-0 mt-0.5" />
                    <span><strong>Example:</strong> Apple (सेब), Egg (अंडा), Ice (बर्फ)</span>
                  </li>
                </ul>
              </div>

              {/* Consonants Column */}
              <div className="rounded-2xl border-2 border-emerald-500/30 bg-gradient-to-br from-emerald-50/30 to-white p-5 space-y-3">
                <div className="flex items-center justify-between border-b border-emerald-500/20 pb-2">
                  <h4 className="text-sm font-bold text-emerald-800">Consonants (व्यंजन)</h4>
                  <span className="text-xs font-black text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                    21 Letters
                  </span>
                </div>
                <ul className="space-y-2 text-xs text-student-ink">
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span><strong>There are 21 consonants:</strong> B, C, D, F, G, H, J, K... (21 व्यंजन हैं।)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span><strong>Airflow:</strong> Airflow is stopped or restricted. (हवा होंठ, दाँत या जीभ से रोकी जाती है।)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span><strong>Contact:</strong> Lips, tongue or teeth touch. (होंठ, दाँत या जीभ आपस में मिलते हैं।)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span><strong>Example:</strong> Ball (गेंद), Dog (कुत्ता), Sun (सूरज)</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════
            SECTION 4: VOWELS AND CONSONANTS IN WORDS
        ══════════════════════════════════════════════════════════════ */}
        {(activeTab === 'all' || activeTab === 'words') && (
          <div className="rounded-2xl border border-student-border bg-white p-6 shadow-card space-y-4">
            <div className="flex items-center gap-2 border-b border-student-border pb-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-student-primary text-xs font-black text-white">
                4
              </span>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-student-ink">
                  Vowels and Consonants in Words (शब्दों में स्वर और व्यंजन)
                </h3>
                <p className="text-xs text-student-muted">
                  Let&apos;s understand with simple words (आइए आसान शब्दों से समझते हैं)
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {WORD_BREAKDOWN_EXAMPLES.map((item, idx) => (
                <div
                  key={item.word}
                  className="rounded-2xl border border-student-border bg-slate-50/70 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-extrabold uppercase text-student-muted">
                        Example {idx + 1}
                      </span>
                      <h4 className="text-xl font-black text-student-ink">{item.word}</h4>
                    </div>
                    <span className="text-xs font-bold text-amber-800 bg-white px-2 py-0.5 rounded border border-student-border">
                      {item.hindiMeaning}
                    </span>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    {item.letters.map((l, lIdx) => (
                      <div
                        key={lIdx}
                        className={`flex items-center justify-between p-2 rounded-xl border text-xs ${
                          l.isVowel
                            ? 'bg-student-soft/60 border-student-primary/30 text-student-primary'
                            : 'bg-white border-student-border text-student-ink'
                        }`}
                      >
                        <span className="font-black text-base">{l.char}</span>
                        <span className="font-bold">
                          = {l.type} ({l.hindiType})
                        </span>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => playSpeech(item.word, `bk_${item.word}`)}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-student-border hover:bg-student-primary hover:text-white py-1.5 text-xs font-bold text-student-primary transition-all cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Speak {item.word}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════
            SECTION 5: PRACTICE EXERCISE (अभ्यास) + SUBMIT & SAVE BUTTON
        ══════════════════════════════════════════════════════════════ */}
        {(activeTab === 'all' || activeTab === 'practice') && (
          <div id="assessment-section" data-assessment-section="true" className="rounded-2xl border-2 border-student-primary/30 bg-white p-6 shadow-card space-y-6">
            <div className="flex items-center justify-between border-b border-student-border pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-student-primary text-xs font-black text-white">
                  5
                </span>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-student-ink">
                    Practice Exercise (अभ्यास)
                  </h3>
                  <p className="text-xs text-student-muted">
                    Complete all 3 sections below, then click &quot;Submit and Save &amp; Exit&quot;
                  </p>
                </div>
              </div>

              {quizSubmitted && (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-student-primary bg-student-soft border border-student-border px-3 py-1 rounded-lg">
                    Score: {quizScore} / 15 ({Math.round(((quizScore || 0) / 15) * 100)}%)
                  </span>
                  <button
                    type="button"
                    onClick={handleResetQuiz}
                    className="flex items-center gap-1 text-xs font-bold text-student-primary hover:underline cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Retake</span>
                  </button>
                </div>
              )}
            </div>

            {/* Part A: Identify the Vowels */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-student-ink flex items-center gap-1.5">
                  <span className="h-5 w-5 rounded bg-student-soft text-student-primary flex items-center justify-center font-bold text-[11px]">
                    A
                  </span>
                  <span>Identify the Vowels (स्वर पहचानें): Click all vowels in each word</span>
                </h4>
                <span className="text-[11px] text-student-muted">5 Points</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {VOWEL_PRACTICE_WORDS.map((item, wIdx) => {
                  const selectedIndices = vowelSelections[wIdx] || [];
                  return (
                    <div
                      key={item.word}
                      className="rounded-xl border border-student-border bg-slate-50/70 p-3 space-y-2 text-center"
                    >
                      <span className="text-[10px] font-bold text-student-muted uppercase">
                        Word {wIdx + 1}
                      </span>
                      <div className="flex items-center justify-center gap-1 flex-wrap">
                        {item.word.split('').map((char, cIdx) => {
                          const isSelected = selectedIndices.includes(cIdx);
                          const isActuallyVowel = item.vowelIndices.includes(cIdx);
                          let btnStyle = 'bg-white text-student-ink border-student-border hover:border-student-primary';

                          if (quizSubmitted) {
                            if (isActuallyVowel) {
                              btnStyle = 'bg-student-primary text-white border-student-primary font-bold';
                            } else if (isSelected) {
                              btnStyle = 'bg-red-500 text-white border-red-500';
                            }
                          } else if (isSelected) {
                            btnStyle = 'bg-student-primary text-white border-student-primary shadow-xs';
                          }

                          return (
                            <button
                              key={cIdx}
                              type="button"
                              onClick={() => toggleVowelLetter(wIdx, cIdx)}
                              className={`h-8 w-8 rounded-lg text-sm font-black border transition-all cursor-pointer ${btnStyle}`}
                            >
                              {char}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Part B: Identify the Consonants */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-student-ink flex items-center gap-1.5">
                  <span className="h-5 w-5 rounded bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-[11px]">
                    B
                  </span>
                  <span>Identify the Consonants (व्यंजन पहचानें): Click all consonants in each word</span>
                </h4>
                <span className="text-[11px] text-student-muted">5 Points</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {CONSONANT_PRACTICE_WORDS.map((item, wIdx) => {
                  const selectedIndices = consonantSelections[wIdx] || [];
                  return (
                    <div
                      key={item.word}
                      className="rounded-xl border border-student-border bg-slate-50/70 p-3 space-y-2 text-center"
                    >
                      <span className="text-[10px] font-bold text-student-muted uppercase">
                        Word {wIdx + 1}
                      </span>
                      <div className="flex items-center justify-center gap-1 flex-wrap">
                        {item.word.split('').map((char, cIdx) => {
                          const isSelected = selectedIndices.includes(cIdx);
                          const isActuallyConsonant = item.consonantIndices.includes(cIdx);
                          let btnStyle = 'bg-white text-student-ink border-student-border hover:border-emerald-600';

                          if (quizSubmitted) {
                            if (isActuallyConsonant) {
                              btnStyle = 'bg-emerald-600 text-white border-emerald-600 font-bold';
                            } else if (isSelected) {
                              btnStyle = 'bg-red-500 text-white border-red-500';
                            }
                          } else if (isSelected) {
                            btnStyle = 'bg-emerald-600 text-white border-emerald-600 shadow-xs';
                          }

                          return (
                            <button
                              key={cIdx}
                              type="button"
                              onClick={() => toggleConsonantLetter(wIdx, cIdx)}
                              className={`h-8 w-8 rounded-lg text-sm font-black border transition-all cursor-pointer ${btnStyle}`}
                            >
                              {char}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Part C: Fill in the Blanks */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-student-ink flex items-center gap-1.5">
                  <span className="h-5 w-5 rounded bg-amber-50 text-amber-800 flex items-center justify-center font-bold text-[11px]">
                    C
                  </span>
                  <span>Fill in the Blanks (खाली स्थान भरें): Choose the correct option</span>
                </h4>
                <span className="text-[11px] text-student-muted">5 Points</span>
              </div>

              <div className="space-y-3">
                {FILL_BLANK_QUESTIONS.map((qItem) => {
                  const chosen = fillAnswers[qItem.id];
                  return (
                    <div
                      key={qItem.id}
                      className="rounded-xl border border-student-border bg-slate-50/60 p-3 space-y-2"
                    >
                      <div>
                        <h5 className="text-xs font-bold text-student-ink">
                          {qItem.id}. {qItem.q}
                        </h5>
                        <p className="text-[11px] text-student-muted">{qItem.hi}</p>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        {qItem.options.map((opt) => {
                          const isSelected = chosen === opt;
                          let optStyle = 'bg-white text-student-ink border-student-border hover:border-student-primary';

                          if (quizSubmitted) {
                            if (opt === qItem.correct) {
                              optStyle = 'bg-student-primary text-white border-student-primary font-bold';
                            } else if (isSelected) {
                              optStyle = 'bg-red-500 text-white border-red-500';
                            }
                          } else if (isSelected) {
                            optStyle = 'bg-student-primary text-white border-student-primary shadow-xs';
                          }

                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={quizSubmitted}
                              onClick={() =>
                                setFillAnswers((prev) => ({
                                  ...prev,
                                  [qItem.id]: opt,
                                }))
                              }
                              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${optStyle}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ── FINAL SUBMIT & SAVE & EXIT BUTTON (As requested by user) ── */}
            <div className="pt-4 border-t border-student-border flex flex-col sm:flex-row items-center justify-between gap-3 bg-gradient-to-r from-student-soft/40 via-white to-student-soft/40 p-4 rounded-2xl border-2 border-student-primary/30">
              <div className="space-y-0.5 text-center sm:text-left">
                <h4 className="text-sm font-bold text-student-ink flex items-center justify-center sm:justify-start gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-student-primary" />
                  <span>
                    {!quizSubmitted
                      ? 'Ready to evaluate your answers?'
                      : `Practice Test Score: ${quizScore ?? calculateTotalScore()} / 15 (${Math.round((((quizScore ?? calculateTotalScore())) / 15) * 100)}%)`}
                  </span>
                </h4>
                <p className="text-xs text-student-muted">
                  {!quizSubmitted
                    ? 'Click Submit to evaluate your score across Parts A, B, and C.'
                    : 'Click Save & Exit to record your test score and return to the dashboard.'}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {quizSubmitted && (
                  <button
                    type="button"
                    onClick={handleResetQuiz}
                    className="flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-3.5 py-2.5 text-xs font-bold text-student-ink hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Try Again</span>
                  </button>
                )}

                {!quizSubmitted ? (
                  <button
                    type="button"
                    onClick={handleSubmitQuiz}
                    className="inline-flex items-center gap-2 rounded-xl bg-student-primary hover:bg-student-primary-hover px-6 py-3 text-xs font-bold text-white shadow-xs active:scale-98 transition-all shrink-0 cursor-pointer"
                    title="Submit test answers for evaluation"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Submit</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSaveAndExit}
                      className="inline-flex items-center gap-2 rounded-xl bg-student-primary hover:bg-student-primary px-6 py-3 text-xs font-bold text-white shadow-xs active:scale-98 transition-all shrink-0 cursor-pointer"
                      title="Save test score and return to dashboard"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Save &amp; Exit</span>
                    </button>
                    <NextLessonButton onBeforeNavigate={handleSaveAndExit} />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════
            SECTION 6: IMPORTANT POINTS TO REMEMBER
        ══════════════════════════════════════════════════════════════ */}
        {(activeTab === 'all' || activeTab === 'remember') && (
          <div className="rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-amber-50/70 via-white to-amber-50/40 p-6 shadow-card space-y-4">
            <div className="flex items-center gap-2 border-b border-amber-200 pb-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-600 text-xs font-black text-white">
                6
              </span>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-student-ink">
                  Important Points to Remember (महत्वपूर्ण बातें याद रखें)
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { no: 1, en: 'English has 26 letters.', hi: 'अंग्रेज़ी में 26 अक्षर होते हैं।' },
                { no: 2, en: 'English has 5 vowels.', hi: 'अंग्रेज़ी में 5 स्वर होते हैं।' },
                { no: 3, en: 'English has 21 consonants.', hi: 'अंग्रेज़ी में 21 व्यंजन होते हैं।' },
                {
                  no: 4,
                  en: 'Every English word has at least one vowel letter.',
                  hi: 'हर अंग्रेज़ी शब्द में कम से कम एक स्वर अक्षर होता है।',
                },
                {
                  no: 5,
                  en: 'Vowels and consonants help us read and write words.',
                  hi: 'स्वर और व्यंजन हमें शब्द पढ़ने और लिखने में मदद करते हैं।',
                },
              ].map((item) => (
                <div
                  key={item.no}
                  className="rounded-xl border border-amber-200/80 bg-white p-3.5 space-y-1 shadow-card flex items-start gap-3"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-600 text-xs font-black text-white mt-0.5">
                    {item.no}
                  </span>
                  <div>
                    <h5 className="text-xs font-bold text-student-ink">{item.en}</h5>
                    <p className="text-[11px] text-student-muted font-medium">{item.hi}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}


type VowelsConsonantsLessonViewBlocks = VowelsConsonantsDataContent & { VOWEL_PRACTICE_WORDS: { word: string; vowels: string[]; vowelIndices: number[]; }[] } & { CONSONANT_PRACTICE_WORDS: { word: string; consonants: string[]; consonantIndices: number[]; }[] } & { FILL_BLANK_QUESTIONS: { id: number; q: string; hi: string; options: string[]; correct: string; }[] };

/** Loads this lesson's content from the database, then shows the lesson. */
export function VowelsConsonantsLessonView(props: VowelsConsonantsLessonViewProps) {
  return (
    <LessonContentGate<VowelsConsonantsLessonViewBlocks> lessonKey="a1_u01_vowels_consonants">
      {(content) => <VowelsConsonantsLessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
