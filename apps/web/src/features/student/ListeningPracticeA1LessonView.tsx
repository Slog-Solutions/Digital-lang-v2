import { useState, useRef, useEffect } from 'react';
import { NextLessonButton } from './LessonSaveExitFooter';
import {
  ArrowLeft,
  Volume2,
  Sparkles,
  BookOpen,
  Video as VideoIcon,
  CheckCircle2,
  RotateCcw,
  Headphones,
  Award,
  ListChecks,
  Check,
  HelpCircle,
} from 'lucide-react';
import { LessonContentGate } from './content/LessonContentGate';
import type { ListeningPracticeQuestion, ListeningPracticeA1DataContent } from './content/types/listeningPracticeA1Data';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/a1_u02_listening_practice).
// Original import, kept for reference:
// import {
//   LISTENING_PRACTICE_A1_VIDEO,
//   LISTENING_PRACTICE_QUESTIONS,
//   type ListeningPracticeQuestion,
// } from './listeningPracticeA1Data';

interface ListeningPracticeA1LessonViewProps {
  onBackToDashboard: () => void;
  onLessonCompleted?: (score: number, total: number) => void;
  studentId?: string;
  studentName?: string;
  initialMode?: 'study' | 'assessment';
}

function ListeningPracticeA1LessonViewContent({
  onBackToDashboard,
  onLessonCompleted,
  studentId,
  studentName,
  initialMode = 'study',
  content,
}: ListeningPracticeA1LessonViewProps & { content: ListeningPracticeA1LessonViewBlocks }) {
  const { LISTENING_PRACTICE_A1_VIDEO, LISTENING_PRACTICE_QUESTIONS } = content;
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'all' | 'video' | 'concept' | 'instructions' | 'test'>(
    initialMode === 'assessment' ? 'test' : 'all'
  );

  // Video player state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1);

  // Speech synthesis audio state
  const [playingAudioKey, setPlayingAudioKey] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<'1×' | '0.75×' | '1.25×'>('1×');

  // Test answers & evaluation state
  const [testAnswers, setTestAnswers] = useState<Record<number, string>>({});
  const [testSubmitted, setTestSubmitted] = useState<boolean>(false);
  const [testScore, setTestScore] = useState<number | null>(null);

  // Cleanup speech synthesis on unmount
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

  const speakText = (text: string, key: string, customRate?: number) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    if (playingAudioKey === key) {
      setPlayingAudioKey(null);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';

    let rate = 0.9;
    if (customRate) {
      rate = customRate;
    } else if (audioSpeed === '0.75×') {
      rate = 0.7;
    } else if (audioSpeed === '1.25×') {
      rate = 1.15;
    }
    utterance.rate = rate;

    utterance.onstart = () => setPlayingAudioKey(key);
    utterance.onend = () => setPlayingAudioKey(null);
    utterance.onerror = () => setPlayingAudioKey(null);

    window.speechSynthesis.speak(utterance);
  };

  const handleVideoSpeedChange = (rate: number) => {
    setVideoPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
  };

  const handleSelectAnswer = (questionId: number, option: string) => {
    if (testSubmitted) return;
    setTestAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  const calculateScore = () => {
    let score = 0;
    LISTENING_PRACTICE_QUESTIONS.forEach((q) => {
      if (testAnswers[q.id] === q.correct) {
        score++;
      }
    });
    return score;
  };

  const handleSubmitTest = () => {
    stopAudio();
    const finalScore = calculateScore();
    setTestScore(finalScore);
    setTestSubmitted(true);
  };

  const handleSaveAndExit = () => {
    stopAudio();
    const finalScore = testScore ?? calculateScore();
    const totalPossible = LISTENING_PRACTICE_QUESTIONS.length;
    if (onLessonCompleted) {
      onLessonCompleted(finalScore, totalPossible);
    } else {
      onBackToDashboard();
    }
  };

  const handleResetTest = () => {
    setTestAnswers({});
    setTestSubmitted(false);
    setTestScore(null);
  };

  const answeredCount = Object.keys(testAnswers).length;
  const totalQuestions = LISTENING_PRACTICE_QUESTIONS.length;

  return (
    <main className="flex-1 overflow-y-auto bg-[#f8fafc] pb-24">
      {/* ── STICKY TOP HEADER BAR ── */}
      <header className="sticky top-0 z-20 border-b border-student-sidebar-border dark-nav-bar bg-student-sidebar text-student-sidebar-ink px-4 py-3 backdrop-blur-md shadow-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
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
                  A1 Foundation · Unit 2
                </span>
                <span className="text-xs text-student-muted">Phonic And First words</span>
              </div>
              <h1 className="text-base font-bold text-student-ink sm:text-lg flex items-center gap-2">
                <span>Listening Practice</span>
                <span className="text-xs font-normal text-student-muted">
                  (Listen and Identify the Correct Word · सुनकर सही शब्द पहचानें)
                </span>
              </h1>
            </div>
          </div>

          {/* Audio TTS Speed Controls */}
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1 rounded-xl border border-student-border bg-slate-50 px-2 py-1 text-xs">
              <Volume2 className="h-3.5 w-3.5 text-student-primary" />
              <span className="text-[11px] font-medium text-student-muted">Voice Speed:</span>
              {(['0.75×', '1×', '1.25×'] as const).map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setAudioSpeed(spd)}
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold transition-all cursor-pointer ${
                    audioSpeed === spd
                      ? 'bg-student-primary text-white'
                      : 'text-student-muted hover:text-student-ink'
                  }`}
                >
                  {spd}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                speakText(
                  'Listening Practice: Listen and Identify the Correct Word.',
                  'header_title'
                )
              }
              className="flex items-center gap-1 rounded-xl border border-student-border bg-white px-2.5 py-1.5 text-xs font-bold text-student-primary hover:bg-student-soft transition-all shadow-card cursor-pointer"
              title="Pronounce lesson title"
            >
              <Volume2 className="h-4 w-4" />
              <span className="hidden md:inline">Pronounce Title</span>
            </button>
          </div>
        </div>

        {/* Section Navigation Tabs */}
        <div className="mx-auto mt-2.5 flex max-w-6xl items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
          {[
            { id: 'all', label: 'All Content' },
            { id: 'video', label: '📹 Masterclass Video' },
            { id: 'concept', label: '1. What is this activity?' },
            { id: 'instructions', label: '2. Instructions (निर्देश)' },
            { id: 'test', label: '3. Word Recognition Test (15 Qs)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`shrink-0 rounded-lg px-3 py-1 font-semibold transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-student-primary text-white shadow-card'
                  : 'bg-white text-student-muted border border-student-border hover:bg-slate-50 hover:text-student-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-6 px-4 pt-6">
        {/* ── TOP HERO BANNER ── */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-student-ink via-[#334155] to-[#0f172a] p-6 text-white shadow-md">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur-xs text-amber-300">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                <span>Level A1 Foundation · Auditory Recognition Lab</span>
              </div>
              <h2 className="text-2xl font-black tracking-tight sm:text-3xl flex items-center gap-2">
                <span>Listening Practice</span>
                <Headphones className="h-6 w-6 text-sky-400" />
              </h2>
              <p className="text-sm font-medium text-slate-200">
                Listen and Identify the Correct Word · सुनकर सही शब्द पहचानें
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
                <span className="block text-2xl font-black text-sky-300">15</span>
                <span className="text-[11px] text-slate-300 font-medium">Listening Qs</span>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
                <span className="block text-2xl font-black text-emerald-300">100%</span>
                <span className="text-[11px] text-slate-300 font-medium">Spoken Audio</span>
              </div>
            </div>
          </div>
        </section>

        {/* ── SECTION 0: MASTERCLASS VIDEO PLACEHOLDER ── */}
        {(activeTab === 'all' || activeTab === 'video') && (
          <section className="rounded-2xl border border-student-border bg-white p-5 shadow-xs">
            <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-student-border pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-student-soft text-student-primary">
                  <VideoIcon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-student-ink">
                    {LISTENING_PRACTICE_A1_VIDEO.title}
                  </h3>
                  <p className="text-xs text-student-muted">
                    {LISTENING_PRACTICE_A1_VIDEO.hindiTitle} · Duration: {LISTENING_PRACTICE_A1_VIDEO.duration}
                  </p>
                </div>
              </div>

              {/* Video Speed Selector */}
              <div className="flex items-center gap-1 text-xs">
                <span className="text-[11px] font-medium text-student-muted">Speed:</span>
                {[0.75, 1, 1.25, 1.5, 2].map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => handleVideoSpeedChange(spd)}
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold transition-all cursor-pointer ${
                      videoPlaybackRate === spd
                        ? 'bg-student-primary text-white'
                        : 'bg-slate-100 text-student-muted hover:bg-slate-200'
                    }`}
                  >
                    {spd}×
                  </button>
                ))}
              </div>
            </div>

            {/* Video Container */}
            <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-900 shadow-inner flex flex-col items-center justify-center text-white">
              <video
                ref={videoRef}
                controls
                className="h-full w-full object-contain"
                poster="/images/listening_practice_poster.png"
              >
                <source src={LISTENING_PRACTICE_A1_VIDEO.primarySrc} type="video/mp4" />
                <source src={LISTENING_PRACTICE_A1_VIDEO.secondarySrc} type="video/mp4" />
                <source src={LISTENING_PRACTICE_A1_VIDEO.fallbackSrc} type="video/mp4" />
                Your browser does not support the video tag.
              </video>

              {/* Ambient visual overlay when video file is offline */}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-t from-black/85 via-black/40 to-black/70 p-6 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white shadow-lg mb-3">
                  <Headphones className="h-8 w-8 text-sky-300" />
                </div>
                <h4 className="text-lg font-black tracking-wide sm:text-xl text-white">
                  Listening Practice: Listen &amp; Identify the Correct Word
                </h4>
                <p className="mt-1 max-w-lg text-xs text-slate-200 line-clamp-2">
                  {LISTENING_PRACTICE_A1_VIDEO.description}
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <span className="rounded-full bg-sky-500/80 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-xs">
                    🎧 Native Spoken Words
                  </span>
                  <span className="rounded-full bg-student-primary/80 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-xs">
                    🔍 15 Minimal Pairs
                  </span>
                  <span className="rounded-full bg-emerald-500/80 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-xs">
                    ✓ Immediate Feedback
                  </span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ── SECTION 1: WHAT IS THIS ACTIVITY? ── */}
        {(activeTab === 'all' || activeTab === 'concept') && (
          <section className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-student-border pb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary font-bold text-sm">
                1
              </div>
              <div>
                <h3 className="text-base font-bold text-student-ink">
                  What is this activity? (यह गतिविधि क्या है?)
                </h3>
                <p className="text-xs text-student-muted">Listen to the spoken word and select the matching English word</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {/* English Explanation */}
              <div className="rounded-xl border border-student-border bg-slate-50/70 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-student-primary uppercase tracking-wider">
                    English Explanation
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        'In this activity, students listen to a spoken English word and choose the correct word from four options.',
                        'explanation_en'
                      )
                    }
                    className="flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-student-primary border border-student-border hover:bg-student-soft transition-colors cursor-pointer"
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>Listen</span>
                  </button>
                </div>
                <p className="text-sm text-student-ink leading-relaxed font-medium">
                  In this activity, students listen to a spoken English word and choose the correct word from four options.
                </p>
              </div>

              {/* Hindi Explanation */}
              <div className="rounded-xl border border-sky-100 bg-sky-50/40 p-4 space-y-2">
                <span className="text-xs font-bold text-sky-800 uppercase tracking-wider">
                  Hindi Explanation (हिंदी व्याख्या)
                </span>
                <p className="text-sm text-student-ink leading-relaxed">
                  इस गतिविधि में विद्यार्थी अंग्रेज़ी में बोले गए शब्द को सुनेंगे और चार विकल्पों में से सही शब्द चुनेंगे।
                </p>
              </div>
            </div>

            {/* Example Card */}
            <div className="rounded-xl border-2 border-dashed border-student-primary/30 bg-student-soft/30 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-student-primary uppercase tracking-wider">
                  Example (उदाहरण)
                </span>
                <span className="text-xs text-student-muted font-medium">Spoken word test sample</span>
              </div>

              <div className="mt-3 rounded-xl border border-student-border bg-white p-4 space-y-3 shadow-card">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => speakText('Apple', 'sample_apple')}
                      className="flex h-11 w-11 items-center justify-center rounded-xl bg-student-primary text-white hover:bg-student-primary-hover transition-all shadow-sm cursor-pointer"
                      title="Click to listen spoken word"
                    >
                      <Volume2 className="h-5 w-5" />
                    </button>
                    <div>
                      <span className="text-xs text-student-muted">Spoken word (बोला गया शब्द):</span>
                      <h4 className="text-base font-black text-student-ink flex items-center gap-1.5">
                        <span>Apple</span>
                        <span className="text-xs font-semibold text-student-primary">(सेब)</span>
                      </h4>
                    </div>
                  </div>

                  <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 border border-emerald-200">
                    Correct Answer: Apple (सेब)
                  </span>
                </div>

                <div>
                  <span className="text-xs text-student-muted font-semibold block mb-2">
                    Options to choose from (चार विकल्प):
                  </span>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {['Apply', 'Apple', 'April', 'People'].map((opt) => (
                      <div
                        key={opt}
                        className={`flex items-center justify-between rounded-lg p-2.5 border text-xs font-bold transition-all ${
                          opt === 'Apple'
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20'
                            : 'border-student-border bg-slate-50 text-slate-600'
                        }`}
                      >
                        <span>{opt}</span>
                        {opt === 'Apple' ? (
                          <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                        ) : (
                          <button
                            type="button"
                            onClick={() => speakText(opt, `sample_opt_${opt}`)}
                            className="text-slate-400 hover:text-student-primary"
                            title={`Listen ${opt}`}
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ── SECTION 2: LISTEN AND CHOOSE THE CORRECT WORD - INSTRUCTIONS ── */}
        {(activeTab === 'all' || activeTab === 'instructions') && (
          <section className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-student-border pb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary font-bold text-sm">
                2
              </div>
              <div>
                <h3 className="text-base font-bold text-student-ink">
                  Listen and Choose the Correct Word – Instructions
                </h3>
                <p className="text-xs text-student-muted">निर्देश: हर प्रश्न में स्पीकर पर क्लिक करके शब्द सुनें और सही विकल्प चुनें।</p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
              {[
                {
                  step: 1,
                  en: 'Click the speaker to listen to the word.',
                  hi: 'स्पीकर पर क्लिक करके शब्द सुनें।',
                  icon: Volume2,
                  color: 'text-sky-600 bg-sky-50 border-sky-200',
                },
                {
                  step: 2,
                  en: 'Listen carefully to the sound.',
                  hi: 'आवाज़ को ध्यान से सुनें।',
                  icon: Headphones,
                  color: 'text-student-primary bg-student-soft border-student-primary/25',
                },
                {
                  step: 3,
                  en: 'Select the correct English word.',
                  hi: 'सही अंग्रेज़ी शब्द चुनें।',
                  icon: ListChecks,
                  color: 'text-amber-600 bg-amber-50 border-amber-200',
                },
                {
                  step: 4,
                  en: 'Click Submit & Save & Exit.',
                  hi: 'सबमिट करके अपना स्कोर देखें।',
                  icon: CheckCircle2,
                  color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
                },
              ].map((item) => {
                const IconComponent = item.icon;
                return (
                  <div
                    key={item.step}
                    className="flex flex-col justify-between rounded-xl border border-student-border bg-white p-4 shadow-card hover:shadow-sm transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-xs font-black text-student-ink">
                          {item.step}
                        </span>
                        <div className={`p-1.5 rounded-lg border ${item.color}`}>
                          <IconComponent className="h-4 w-4" />
                        </div>
                      </div>
                      <h4 className="text-xs font-bold text-student-ink">{item.en}</h4>
                      <p className="mt-1 text-[11px] text-student-muted font-medium">{item.hi}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ── SECTION 3: WORD RECOGNITION TEST (15 QUESTIONS) ── */}
        {(activeTab === 'all' || activeTab === 'test') && (
          <section id="assessment-section" data-assessment-section="true" className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-student-border pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-student-soft px-2 py-0.5 text-xs font-bold text-student-primary">
                    Section 3
                  </span>
                  <h3 className="text-lg font-black text-student-ink">
                    Word Recognition Test · 15 Questions
                  </h3>
                </div>
                <p className="mt-0.5 text-xs text-student-muted">
                  Listen to the word, then select your answer. (शब्द सुनें और उत्तर चुनें।)
                </p>
              </div>

              {testSubmitted ? (
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-black text-emerald-800">
                    Final Score: {testScore} / {totalQuestions}
                  </span>
                  <button
                    type="button"
                    onClick={handleResetTest}
                    className="flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-3 py-1.5 text-xs font-bold text-student-ink hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Try Again</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-student-muted">
                    {answeredCount} of {totalQuestions} answered
                  </span>
                  <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full bg-student-primary transition-all duration-300"
                      style={{ width: `${(answeredCount / totalQuestions) * 100}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Score Banner when Submitted */}
            {testSubmitted && (
              <div className="rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 p-5 text-white shadow-md">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 backdrop-blur-xs text-white">
                      <Award className="h-7 w-7" />
                    </div>
                    <div>
                      <h4 className="text-lg font-black">
                        Evaluation Complete: {testScore} of {totalQuestions} Correct
                      </h4>
                      <p className="text-xs text-emerald-100">
                        {testScore === totalQuestions
                          ? '🌟 Outstanding! You accurately identified all 15 spoken words!'
                          : testScore && testScore >= 10
                          ? '👏 Great listening skill! Review the phonetic differences below and click Save & Exit.'
                          : '👍 Good effort! Listen again to train your ear for English sound differences.'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveAndExit}
                    className="flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs font-bold text-emerald-900 hover:bg-emerald-50 transition-all shadow-md cursor-pointer shrink-0"
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span>Save &amp; Exit (पूरा करें और बाहर निकलें)</span>
                  </button>
                  <NextLessonButton onBeforeNavigate={handleSaveAndExit} />
                </div>
              </div>
            )}

            {/* 15 Question Cards */}
            <div className="space-y-5">
              {LISTENING_PRACTICE_QUESTIONS.map((q) => {
                const selectedAnswer = testAnswers[q.id];
                const isCorrect = selectedAnswer === q.correct;
                const isAudioPlaying = playingAudioKey === `q_spoken_${q.id}`;

                return (
                  <div
                    key={q.id}
                    className={`rounded-2xl border p-5 transition-all ${
                      testSubmitted
                        ? isCorrect
                          ? 'border-emerald-300 bg-emerald-50/20 shadow-card'
                          : 'border-rose-300 bg-rose-50/20 shadow-card'
                        : 'border-student-border bg-white hover:border-student-primary/30'
                    }`}
                  >
                    {/* Question Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-student-soft text-xs font-black text-student-primary">
                          {q.questionNumber}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-student-ink">
                              Question {q.questionNumber}
                            </span>
                            <span className="text-xs text-student-muted">· Listen to the spoken word</span>
                          </div>
                          <div className="mt-0.5 flex items-center gap-1.5">
                            <span className="text-xs text-student-muted">Hindi meaning:</span>
                            <span className="rounded-md bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-800 border border-amber-200">
                              {q.hindiMeaning}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Primary Audio Player Button for the Spoken Word */}
                      <button
                        type="button"
                        onClick={() => speakText(q.spokenWord, `q_spoken_${q.id}`)}
                        className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all shadow-sm cursor-pointer ${
                          isAudioPlaying
                            ? 'bg-amber-500 text-white animate-pulse'
                            : 'bg-student-primary text-white hover:bg-student-primary-hover'
                        }`}
                        title="Click to hear the spoken word"
                      >
                        <Volume2 className="h-4 w-4" />
                        <span>{isAudioPlaying ? 'Playing Audio…' : '🔊 Listen Spoken Word'}</span>
                      </button>
                    </div>

                    {/* 4 Options Grid */}
                    <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-4">
                      {q.options.map((option, optIdx) => {
                        const isThisSelected = selectedAnswer === option;
                        const isThisCorrect = option === q.correct;

                        let optStyles =
                          'border-student-border bg-white text-student-ink hover:border-student-primary hover:bg-student-soft/30';

                        if (testSubmitted) {
                          if (isThisCorrect) {
                            optStyles =
                              'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold ring-2 ring-emerald-500/30';
                          } else if (isThisSelected && !isThisCorrect) {
                            optStyles =
                              'border-rose-500 bg-rose-50 text-rose-900 font-bold ring-2 ring-rose-500/30';
                          } else {
                            optStyles = 'border-slate-200 bg-slate-50 text-slate-400 opacity-60';
                          }
                        } else if (isThisSelected) {
                          optStyles =
                            'border-student-primary bg-student-soft text-student-primary font-bold shadow-card ring-2 ring-student-primary/30';
                        }

                        return (
                          <div
                            key={option}
                            className={`flex items-center justify-between rounded-xl border p-3 transition-all ${optStyles}`}
                          >
                            <button
                              type="button"
                              disabled={testSubmitted}
                              onClick={() => handleSelectAnswer(q.id, option)}
                              className="flex flex-1 items-center gap-2.5 text-left cursor-pointer"
                            >
                              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-student-muted">
                                {String.fromCharCode(65 + optIdx)}
                              </span>
                              <span className="font-semibold text-sm">{option}</span>
                            </button>

                            <div className="flex items-center gap-1.5 ml-2">
                              {testSubmitted && isThisCorrect && (
                                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                              )}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  speakText(option, `opt_audio_${q.id}_${option}`);
                                }}
                                className="rounded-md p-1 text-slate-400 hover:text-student-primary hover:bg-slate-100 transition-colors"
                                title={`Pronounce "${option}"`}
                              >
                                <Volume2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Explanation Box when submitted */}
                    {testSubmitted && (
                      <div className="mt-3.5 rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-xs text-student-ink">
                        <span className="font-bold text-student-primary mr-1">Explanation:</span>
                        <span>{q.explanation}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Bottom Actions: Submit first, then Save & Exit (as requested) */}
            <div className="border-t border-student-border pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-student-muted">
                {answeredCount} of {totalQuestions} answered
              </div>

              <div className="flex items-center gap-2">
                {testSubmitted && (
                  <button
                    type="button"
                    onClick={handleResetTest}
                    className="flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-3.5 py-2 text-xs font-bold text-student-ink hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Try Again</span>
                  </button>
                )}

                {!testSubmitted ? (
                  <button
                    type="button"
                    onClick={handleSubmitTest}
                    className="flex items-center gap-2 rounded-xl bg-student-primary px-6 py-2.5 text-xs font-bold text-white hover:bg-student-primary-hover transition-all shadow-md cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Submit</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSaveAndExit}
                      className="flex items-center gap-2 rounded-xl bg-student-primary px-6 py-2.5 text-xs font-bold text-white hover:bg-student-primary transition-all shadow-md cursor-pointer"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Save &amp; Exit</span>
                    </button>
                    <NextLessonButton onBeforeNavigate={handleSaveAndExit} />
                  </div>
                )}
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}


type ListeningPracticeA1LessonViewBlocks = ListeningPracticeA1DataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function ListeningPracticeA1LessonView(props: ListeningPracticeA1LessonViewProps) {
  return (
    <LessonContentGate<ListeningPracticeA1LessonViewBlocks> lessonKey="a1_u02_listening_practice">
      {(content) => <ListeningPracticeA1LessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
