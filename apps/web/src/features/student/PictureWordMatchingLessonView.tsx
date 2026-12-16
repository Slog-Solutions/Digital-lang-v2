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
  RotateCcw,
  Search,
  Check,
  HelpCircle,
  Award,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { LessonContentGate } from './content/LessonContentGate';
import type { PictureWordItem, PictureWordMatchingDataContent } from './content/types/pictureWordMatchingData';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/a1_u02_picture_word_matching).
// Original import, kept for reference:
// import {
//   PICTURE_WORD_MATCHING_VIDEO,
//   PICTURE_WORD_LIST,
//   COLUMN_A_PICTURES,
//   COLUMN_B_WORDS,
//   PICTURE_PRACTICE_QUESTIONS,
//   type PictureWordItem,
// } from './pictureWordMatchingData';

interface PictureWordMatchingLessonViewProps {
  onBackToDashboard: () => void;
  onLessonCompleted?: (score: number, total: number) => void;
  studentId?: string;
  studentName?: string;
  initialMode?: 'study' | 'assessment';
}

function PictureWordMatchingLessonViewContent({
  onBackToDashboard,
  onLessonCompleted,
  studentId,
  studentName,
  initialMode = 'study',
  content,
}: PictureWordMatchingLessonViewProps & { content: PictureWordMatchingLessonViewBlocks }) {
  const { PICTURE_WORD_MATCHING_VIDEO, PICTURE_WORD_LIST, COLUMN_A_PICTURES, COLUMN_B_WORDS, PICTURE_PRACTICE_QUESTIONS } = content;
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<
    'all' | 'video' | 'concept' | 'match_list' | 'exercise' | 'practice_quiz'
  >(initialMode === 'assessment' ? 'practice_quiz' : 'all');

  // Video state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1);

  // Audio / Speech Synthesis state
  const [playingAudioKey, setPlayingAudioKey] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<'1×' | '0.75×' | '1.25×'>('1×');

  // Section 2 search query
  const [wordSearchQuery, setWordSearchQuery] = useState<string>('');

  // Section 3: Interactive Match A with B state
  const [selectedMatches, setSelectedMatches] = useState<Record<number, string>>({});
  const [matchingChecked, setMatchingChecked] = useState<boolean>(false);
  const [matchingScore, setMatchingScore] = useState<number | null>(null);

  // Section 4: Practice Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number | null>(null);

  // Stop audio on unmount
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

  // Section 3 Matching handling
  const handleSelectMatchingOption = (questionNo: number, optionLetter: string) => {
    if (matchingChecked) return;
    setSelectedMatches((prev) => ({ ...prev, [questionNo]: optionLetter }));
  };

  const handleCheckMatching = () => {
    stopAudio();
    let score = 0;
    COLUMN_A_PICTURES.forEach((item) => {
      if (selectedMatches[item.no] === item.correctOption) {
        score++;
      }
    });
    setMatchingScore(score);
    setMatchingChecked(true);
  };

  const handleResetMatching = () => {
    setSelectedMatches({});
    setMatchingChecked(false);
    setMatchingScore(null);
  };

  // Section 4 Quiz handling
  const handleSelectQuizOption = (questionId: number, option: string) => {
    if (quizSubmitted) return;
    setQuizAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  const calculateQuizScore = () => {
    let score = 0;
    PICTURE_PRACTICE_QUESTIONS.forEach((q) => {
      if (quizAnswers[q.id] === q.correct) {
        score++;
      }
    });
    return score;
  };

  const handleSubmitQuiz = () => {
    stopAudio();
    const finalScore = calculateQuizScore();
    setQuizScore(finalScore);
    setQuizSubmitted(true);
  };

  const handleSaveAndExit = () => {
    stopAudio();
    const finalScore = quizScore ?? calculateQuizScore();
    const totalPossible = PICTURE_PRACTICE_QUESTIONS.length;
    if (onLessonCompleted) {
      onLessonCompleted(finalScore, totalPossible);
    } else {
      onBackToDashboard();
    }
  };

  const handleResetQuiz = () => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizScore(null);
  };

  const filteredPictures = PICTURE_WORD_LIST.filter((item) => {
    const q = wordSearchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      item.englishWord.toLowerCase().includes(q) ||
      item.hindiMeaning.includes(q) ||
      item.picture.includes(q)
    );
  });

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
                <span>Picture and Word Matching</span>
                <span className="text-xs font-normal text-student-muted">(चित्र और शब्द मिलान)</span>
              </h1>
            </div>
          </div>

          {/* Audio TTS Speed Controller */}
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
              onClick={() => {
                speakText(
                  'Picture and Word Matching. Look at a picture and match it with its correct English word.',
                  'header_title'
                );
              }}
              className="flex items-center gap-1 rounded-xl border border-student-border bg-white px-2.5 py-1.5 text-xs font-bold text-student-primary hover:bg-student-soft transition-all shadow-card cursor-pointer"
              title="Listen to lesson title pronunciation"
            >
              <Volume2 className="h-4 w-4" />
              <span className="hidden md:inline">Pronounce Title</span>
            </button>
          </div>
        </div>

        {/* Quick Navigation Filter Pills */}
        <div className="mx-auto mt-2.5 flex max-w-6xl items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
          {[
            { id: 'all', label: 'All Content' },
            { id: 'video', label: '📹 Video Masterclass' },
            { id: 'concept', label: '1. What is Picture Matching?' },
            { id: 'match_list', label: '2. 15 Picture Words' },
            { id: 'exercise', label: '3. Match A with B Exercise' },
            { id: 'practice_quiz', label: '4. Picture Recognition Quiz' },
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
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-student-ink via-[#2e334d] to-[#1a1c2e] p-6 text-white shadow-md">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur-xs text-amber-300">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                <span>Level A1 Foundation · Masterclass Lesson</span>
              </div>
              <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
                Picture and Word Matching
              </h2>
              <p className="text-sm font-medium text-slate-200">
                चित्र और शब्द मिलान · Look at pictures, identify their English names, and build sight vocabulary.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
                <span className="block text-2xl font-black text-white">15</span>
                <span className="text-[11px] text-slate-300 font-medium">Core Words</span>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
                <span className="block text-2xl font-black text-amber-300">8</span>
                <span className="text-[11px] text-slate-300 font-medium">A with B Pairs</span>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
                <span className="block text-2xl font-black text-emerald-300">20</span>
                <span className="text-[11px] text-slate-300 font-medium">Practice MCQs</span>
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
                    {PICTURE_WORD_MATCHING_VIDEO.title}
                  </h3>
                  <p className="text-xs text-student-muted">
                    {PICTURE_WORD_MATCHING_VIDEO.hindiTitle} · Duration: {PICTURE_WORD_MATCHING_VIDEO.duration}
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

            {/* Video Player Display Container */}
            <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-900 shadow-inner flex flex-col items-center justify-center text-white">
              <video
                ref={videoRef}
                controls
                className="h-full w-full object-contain"
                poster="/images/picture_matching_poster.png"
              >
                <source src={PICTURE_WORD_MATCHING_VIDEO.primarySrc} type="video/mp4" />
                <source src={PICTURE_WORD_MATCHING_VIDEO.secondarySrc} type="video/mp4" />
                <source src={PICTURE_WORD_MATCHING_VIDEO.fallbackSrc} type="video/mp4" />
                Your browser does not support the video tag.
              </video>

              {/* Ambient visual overlay when video file is offline */}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-t from-black/80 via-black/40 to-black/60 p-6 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white shadow-lg mb-3">
                  <VideoIcon className="h-8 w-8 text-amber-300" />
                </div>
                <h4 className="text-lg font-black tracking-wide sm:text-xl text-white">
                  Picture and Word Matching Masterclass
                </h4>
                <p className="mt-1 max-w-lg text-xs text-slate-200 line-clamp-2">
                  {PICTURE_WORD_MATCHING_VIDEO.description}
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <span className="rounded-full bg-student-primary/80 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-xs">
                    🍎 Visual Vocabulary
                  </span>
                  <span className="rounded-full bg-emerald-500/80 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-xs">
                    🐘 8 Matching Pairs
                  </span>
                  <span className="rounded-full bg-amber-500/80 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-xs">
                    🦋 20 Recognition MCQs
                  </span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ── SECTION 1: WHAT IS PICTURE AND WORD MATCHING? ── */}
        {(activeTab === 'all' || activeTab === 'concept') && (
          <section className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-student-border pb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary font-bold text-sm">
                1
              </div>
              <div>
                <h3 className="text-base font-bold text-student-ink">
                  What is Picture and Word Matching?
                </h3>
                <p className="text-xs text-student-muted">चित्र और शब्द मिलान क्या है?</p>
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
                        'Picture and Word Matching is an activity in which students look at a picture and identify the correct English word for it.',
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
                  Picture and Word Matching is an activity in which students look at a picture and identify the correct English word for it.
                </p>
              </div>

              {/* Hindi Explanation */}
              <div className="rounded-xl border border-amber-100 bg-amber-50/40 p-4 space-y-2">
                <span className="text-xs font-bold text-amber-700 uppercase tracking-wider">
                  Hindi Explanation (हिंदी व्याख्या)
                </span>
                <p className="text-sm text-student-ink leading-relaxed">
                  <strong>Picture and Word Matching</strong> एक ऐसी गतिविधि है जिसमें विद्यार्थी किसी चित्र को देखकर उसके सही अंग्रेजी शब्द की पहचान करते हैं और चित्र को शब्द से मिलाते हैं।
                </p>
              </div>
            </div>

            {/* Example Card (🍎 Apple सेब) */}
            <div className="rounded-xl border-2 border-dashed border-student-primary/30 bg-student-soft/30 p-5">
              <span className="text-xs font-bold text-student-primary uppercase tracking-wider">
                Example (उदाहरण)
              </span>
              <div className="mt-3 flex flex-col sm:flex-row items-center gap-4 bg-white rounded-xl p-4 border border-student-border shadow-card">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-5xl shadow-inner border border-red-100">
                  🍎
                </div>
                <div className="space-y-1 text-center sm:text-left flex-1">
                  <div className="flex items-center justify-center sm:justify-start gap-2">
                    <span className="text-2xl font-black text-student-ink">Apple</span>
                    <button
                      type="button"
                      onClick={() => speakText('Apple. A-P-P-L-E. Apple.', 'ex_apple')}
                      className="rounded-full bg-student-soft p-1.5 text-student-primary hover:bg-student-primary hover:text-white transition-colors cursor-pointer"
                      title="Listen pronunciation"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-sm font-semibold text-student-primary">सेब</p>
                  <p className="text-xs text-student-muted">
                    When you look at the picture of 🍎, you identify it as an <strong>Apple</strong> (सेब).
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ── SECTION 2: MATCH THE PICTURES WITH WORDS (15 ITEMS) ── */}
        {(activeTab === 'all' || activeTab === 'match_list') && (
          <section className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-student-border pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary font-bold text-sm">
                  2
                </div>
                <div>
                  <h3 className="text-base font-bold text-student-ink">
                    Match the Pictures with Words
                  </h3>
                  <p className="text-xs text-student-muted">
                    Look at the pictures and learn their English names. (चित्रों को देखें और उनके अंग्रेजी नाम सीखें।)
                  </p>
                </div>
              </div>

              {/* Search filter */}
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-student-muted" />
                <input
                  type="text"
                  value={wordSearchQuery}
                  onChange={(e) => setWordSearchQuery(e.target.value)}
                  placeholder="Search pictures or words…"
                  className="w-full rounded-xl border border-student-border bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-student-ink outline-none focus:border-student-primary focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* Grid of 15 Picture Words */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
              {filteredPictures.map((item) => (
                <div
                  key={item.id}
                  className="group relative flex flex-col items-center justify-between rounded-xl border border-student-border bg-white p-4 text-center transition-all hover:border-student-primary hover:shadow-md"
                >
                  <div className="mb-2 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50 text-4xl shadow-inner group-hover:scale-110 transition-transform">
                    {item.picture}
                  </div>
                  <div className="space-y-0.5">
                    <span className="block text-base font-bold text-student-ink">
                      {item.englishWord}
                    </span>
                    <span className="block text-xs font-semibold text-student-primary">
                      {item.hindiMeaning}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      speakText(`${item.englishWord}. ${item.hindiMeaning}`, `word_${item.id}`)
                    }
                    className="mt-3 flex items-center gap-1 rounded-lg bg-student-soft px-2.5 py-1 text-[11px] font-bold text-student-primary hover:bg-student-primary hover:text-white transition-colors cursor-pointer"
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>Listen</span>
                  </button>
                </div>
              ))}
            </div>

            {filteredPictures.length === 0 && (
              <div className="py-8 text-center text-xs text-student-muted">
                No matching picture found for &quot;{wordSearchQuery}&quot;.
              </div>
            )}
          </section>
        )}

        {/* ── SECTION 3: MATCHING EXERCISE – MATCH A WITH B ── */}
        {(activeTab === 'all' || activeTab === 'exercise') && (
          <section className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-student-border pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary font-bold text-sm">
                  3
                </div>
                <div>
                  <h3 className="text-base font-bold text-student-ink">
                    Matching Exercise – Match A with B
                  </h3>
                  <p className="text-xs text-student-muted">
                    Instructions: Match each picture with the correct English word. (प्रत्येक चित्र को सही शब्द से मिलाएँ।)
                  </p>
                </div>
              </div>

              {matchingChecked && (
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                    Matching Score: {matchingScore} / {COLUMN_A_PICTURES.length}
                  </span>
                  <button
                    type="button"
                    onClick={handleResetMatching}
                    className="flex items-center gap-1 rounded-lg border border-student-border bg-white px-2.5 py-1 text-xs font-bold text-student-ink hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset</span>
                  </button>
                </div>
              )}
            </div>

            {/* Word Bank Reference (Column B) */}
            <div className="rounded-xl border border-student-border bg-slate-50/60 p-4">
              <span className="text-xs font-bold text-student-muted uppercase tracking-wider block mb-2">
                Column B – Words Bank (शब्द सूची):
              </span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {COLUMN_B_WORDS.map((opt) => (
                  <div
                    key={opt.optionLetter}
                    className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 border border-student-border shadow-card"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-student-soft text-xs font-black text-student-primary">
                      {opt.optionLetter}
                    </span>
                    <div className="leading-tight">
                      <span className="block text-xs font-bold text-student-ink">
                        {opt.englishWord}
                      </span>
                      <span className="block text-[10px] text-student-muted">
                        {opt.hindiMeaning}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Matching Pairs Table */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-student-ink uppercase tracking-wider block">
                Column A – Pictures &amp; Answer Selection:
              </span>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {COLUMN_A_PICTURES.map((item) => {
                  const selectedOpt = selectedMatches[item.no];
                  const isCorrect = selectedOpt === item.correctOption;

                  return (
                    <div
                      key={item.no}
                      className={`flex flex-col rounded-xl border p-3.5 transition-all ${
                        matchingChecked
                          ? isCorrect
                            ? 'border-emerald-300 bg-emerald-50/40'
                            : 'border-rose-300 bg-rose-50/40'
                          : 'border-student-border bg-white hover:border-student-primary/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-student-muted">
                            {item.no}
                          </span>
                          <span className="text-3xl">{item.picture}</span>
                          <div>
                            <span className="text-xs text-student-muted font-medium">Picture {item.no}</span>
                            <span className="block text-xs font-semibold text-student-ink">({item.hindi})</span>
                          </div>
                        </div>

                        {matchingChecked ? (
                          <div className="text-right">
                            <span
                              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-bold ${
                                isCorrect
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {isCorrect ? '✓ ' : '✗ '}
                              Option {selectedOpt || 'None'}
                            </span>
                            {!isCorrect && (
                              <span className="block text-[11px] font-bold text-emerald-700 mt-0.5">
                                Correct: {item.correctOption} ({item.word})
                              </span>
                            )}
                          </div>
                        ) : null}
                      </div>

                      {/* Pill options for selecting A..H */}
                      {!matchingChecked && (
                        <div className="mt-2.5 flex flex-wrap items-center gap-1 border-t border-slate-100 pt-2">
                          <span className="text-[10px] text-student-muted font-semibold mr-1">Match:</span>
                          {COLUMN_B_WORDS.map((b) => (
                            <button
                              key={b.optionLetter}
                              type="button"
                              onClick={() => handleSelectMatchingOption(item.no, b.optionLetter)}
                              className={`rounded-md px-2 py-0.5 text-[11px] font-bold transition-all cursor-pointer ${
                                selectedOpt === b.optionLetter
                                  ? 'bg-student-primary text-white shadow-card'
                                  : 'bg-slate-100 text-student-ink hover:bg-student-soft hover:text-student-primary'
                              }`}
                              title={`${b.optionLetter}: ${b.englishWord} (${b.hindiMeaning})`}
                            >
                              {b.optionLetter}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {!matchingChecked && (
                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={handleCheckMatching}
                    disabled={Object.keys(selectedMatches).length === 0}
                    className="flex items-center gap-2 rounded-xl bg-student-primary px-5 py-2.5 text-xs font-bold text-white hover:bg-student-primary-hover transition-all shadow-md cursor-pointer disabled:opacity-50"
                  >
                    <Check className="h-4 w-4" />
                    <span>Check Matching (उत्तर जांचें)</span>
                  </button>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ── SECTION 4: PICTURE RECOGNITION PRACTICE (5 QUESTIONS) ── */}
        {(activeTab === 'all' || activeTab === 'practice_quiz') && (
          <section id="assessment-section" data-assessment-section="true" className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-student-border pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary font-bold text-sm">
                  4
                </div>
                <div>
                  <h3 className="text-base font-bold text-student-ink">
                    Picture Recognition Practice
                  </h3>
                  <p className="text-xs text-student-muted">
                    Identify the picture and select its correct name. (सही शब्द चुनें)
                  </p>
                </div>
              </div>

              {quizSubmitted && (
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                    Quiz Score: {quizScore} / {PICTURE_PRACTICE_QUESTIONS.length}
                  </span>
                  <button
                    type="button"
                    onClick={handleResetQuiz}
                    className="flex items-center gap-1 rounded-lg border border-student-border bg-white px-2.5 py-1 text-xs font-bold text-student-ink hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Try Again</span>
                  </button>
                </div>
              )}
            </div>

            {/* Score Banner when Submitted */}
            {quizSubmitted && (
              <div className="rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 p-5 text-white shadow-md">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 backdrop-blur-xs text-white">
                      <Award className="h-7 w-7" />
                    </div>
                    <div>
                      <h4 className="text-lg font-black">
                        Evaluation Complete: {quizScore} of {PICTURE_PRACTICE_QUESTIONS.length} Correct
                      </h4>
                      <p className="text-xs text-emerald-100">
                        {quizScore === PICTURE_PRACTICE_QUESTIONS.length
                          ? '🌟 Outstanding! You recognized all 20 pictures with 100% accuracy.'
                          : '👍 Good effort! Review the explanations below and proceed to Save & Exit.'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveAndExit}
                    className="flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-50 transition-all shadow-md cursor-pointer shrink-0"
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span>Save &amp; Exit (पूरा करें और बाहर निकलें)</span>
                  </button>
                  <NextLessonButton onBeforeNavigate={handleSaveAndExit} />
                </div>
              </div>
            )}

            {/* 5 Recognition Questions */}
            <div className="space-y-6">
              {PICTURE_PRACTICE_QUESTIONS.map((q) => {
                const selectedOpt = quizAnswers[q.id];
                const isCorrect = selectedOpt === q.correct;

                return (
                  <div
                    key={q.id}
                    className={`rounded-2xl border p-5 transition-all ${
                      quizSubmitted
                        ? isCorrect
                          ? 'border-emerald-300 bg-emerald-50/20 shadow-card'
                          : 'border-rose-300 bg-rose-50/20 shadow-card'
                        : 'border-student-border bg-white hover:border-student-primary/30'
                    }`}
                  >
                    {/* Question Header with Picture */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                      <div className="flex items-center gap-4">
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-slate-50 text-5xl shadow-inner border border-slate-100">
                          {q.picture}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="rounded-md bg-student-soft px-2 py-0.5 text-xs font-bold text-student-primary">
                              Question {q.questionNumber}
                            </span>
                            <span className="text-xs text-student-muted">Picture Recognition</span>
                          </div>
                          <h4 className="mt-1 text-xl font-black text-student-ink">
                            {q.hindiPrompt}
                          </h4>
                          <p className="text-xs text-student-muted">
                            Choose the correct English word for this picture.
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          speakText(
                            `Question ${q.questionNumber}. What is the English word for ${q.hindiPrompt}?`,
                            `quiz_prompt_${q.id}`
                          )
                        }
                        className="flex items-center gap-1 self-start sm:self-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-student-primary hover:bg-student-soft transition-colors cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>Listen Prompt</span>
                      </button>
                    </div>

                    {/* 4 Options Grid */}
                    <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-4">
                      {q.options.map((option, optIdx) => {
                        const isThisSelected = selectedOpt === option;
                        const isThisCorrect = option === q.correct;

                        let optStyles =
                          'border-student-border bg-white text-student-ink hover:border-student-primary hover:bg-student-soft/30';

                        if (quizSubmitted) {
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
                          <button
                            key={option}
                            type="button"
                            disabled={quizSubmitted}
                            onClick={() => handleSelectQuizOption(q.id, option)}
                            className={`flex items-center justify-between rounded-xl border p-3.5 text-left text-sm transition-all cursor-pointer ${optStyles}`}
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-student-muted">
                                {String.fromCharCode(65 + optIdx)}
                              </span>
                              <span className="font-semibold">{option}</span>
                            </div>

                            {quizSubmitted && isThisCorrect && (
                              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Explanation Box when submitted */}
                    {quizSubmitted && (
                      <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-xs text-student-ink">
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
                {Object.keys(quizAnswers).length} of {PICTURE_PRACTICE_QUESTIONS.length} answered
              </div>

              <div className="flex items-center gap-2">
                {quizSubmitted && (
                  <button
                    type="button"
                    onClick={handleResetQuiz}
                    className="flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-3.5 py-2 text-xs font-bold text-student-ink hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Try Again</span>
                  </button>
                )}

                {!quizSubmitted ? (
                  <button
                    type="button"
                    onClick={handleSubmitQuiz}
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


type PictureWordMatchingLessonViewBlocks = PictureWordMatchingDataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function PictureWordMatchingLessonView(props: PictureWordMatchingLessonViewProps) {
  return (
    <LessonContentGate<PictureWordMatchingLessonViewBlocks> lessonKey="a1_u02_picture_word_matching">
      {(content) => <PictureWordMatchingLessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
