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
  Tag,
  Layers,
  HelpCircle,
  Award,
} from 'lucide-react';
import { LessonContentGate } from './content/LessonContentGate';
import type { CommonWordItem, WordRecognitionDataContent } from './content/types/wordRecognitionData';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/a1_u02_word_recognition).
// Original import, kept for reference:
// import {
//   WORD_RECOGNITION_MASTERCLASS_VIDEO,
//   COMMON_WORDS_LIST,
//   IDENTIFY_CORRECT_WORDS,
//   SIMILAR_WORD_PAIRS,
//   ACTIVITY_1_ITEMS,
//   ACTIVITY_2_ITEMS,
//   ACTIVITY_3_ITEMS,
//   WORD_RECOGNITION_QUIZ,
//   type CommonWordItem,
// } from './wordRecognitionData';

interface WordRecognitionLessonViewProps {
  onBackToDashboard: () => void;
  onLessonCompleted?: (score: number, total: number) => void;
  studentId?: string;
  studentName?: string;
  initialMode?: 'study' | 'assessment';
}

function WordRecognitionLessonViewContent({
  onBackToDashboard,
  onLessonCompleted,
  studentId,
  studentName,
  initialMode = 'study',
  content,
}: WordRecognitionLessonViewProps & { content: WordRecognitionLessonViewBlocks }) {
  const { WORD_RECOGNITION_MASTERCLASS_VIDEO, COMMON_WORDS_LIST, IDENTIFY_CORRECT_WORDS, SIMILAR_WORD_PAIRS, ACTIVITY_1_ITEMS, ACTIVITY_2_ITEMS, ACTIVITY_3_ITEMS, WORD_RECOGNITION_QUIZ } = content;
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<
    'all' | 'video' | 'concept' | 'common_words' | 'identify' | 'similar' | 'activities' | 'quiz'
  >(initialMode === 'assessment' ? 'quiz' : 'all');

  // Video state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1);

  // Audio / Speech Synthesis state
  const [playingAudioKey, setPlayingAudioKey] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<'1×' | '0.75×' | '1.25×'>('1×');

  // Category filter for common words
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [wordSearchQuery, setWordSearchQuery] = useState<string>('');

  // Interactive Activity 3 Missing Letter Fill state
  const [activity3Inputs, setActivity3Inputs] = useState<Record<number, string>>({});

  // Practice Quiz state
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

  // Practice Quiz handling
  const handleSelectQuizOption = (questionId: number, option: string) => {
    if (quizSubmitted) return;
    setQuizAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  const calculateScore = () => {
    let score = 0;
    WORD_RECOGNITION_QUIZ.forEach((q) => {
      if (quizAnswers[q.id] === q.correct) {
        score++;
      }
    });
    return score;
  };

  const handleSubmitQuiz = () => {
    stopAudio();
    const finalScore = calculateScore();
    setQuizScore(finalScore);
    setQuizSubmitted(true);
  };

  const handleSaveAndExit = () => {
    stopAudio();
    const finalScore = quizScore ?? calculateScore();
    const totalPossible = WORD_RECOGNITION_QUIZ.length;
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

  const filteredCommonWords = COMMON_WORDS_LIST.filter((item) => {
    const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
    const matchesSearch =
      item.word.toLowerCase().includes(wordSearchQuery.toLowerCase()) ||
      item.hindiMeaning.includes(wordSearchQuery) ||
      item.category.toLowerCase().includes(wordSearchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const categoryBadgeColor = (cat: CommonWordItem['category']) => {
    switch (cat) {
      case 'Fruit':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Animal':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Object':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Nature':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Colour':
        return 'bg-student-soft text-student-primary border-student-primary/25';
      case 'Feeling':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'Drink':
        return 'bg-cyan-100 text-cyan-800 border-cyan-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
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
          className="flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-3 py-1.5 text-xs font-bold text-student-ink hover:bg-slate-50 transition-colors cursor-pointer shadow-card"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Dashboard</span>
        </button>

        <div className="flex items-center gap-2">
          {/* Audio Speed Selector */}
          <div className="flex items-center gap-1 bg-white border border-student-border rounded-xl px-2 py-1 shadow-card">
            <Volume2 className="h-3.5 w-3.5 text-student-primary" />
            <span className="text-[11px] font-semibold text-student-muted mr-1">Voice:</span>
            {(['0.75×', '1×', '1.25×'] as const).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => setAudioSpeed(spd)}
                className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition-all cursor-pointer ${
                  audioSpeed === spd
                    ? 'bg-student-primary text-white'
                    : 'text-student-muted hover:text-student-ink hover:bg-slate-100'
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
              Unit 02 · Phonic And First words
            </span>
          </div>
          <h2 className="text-lg font-black tracking-tight text-student-ink">
            What is Word Recognition? (शब्द पहचान क्या है?)
          </h2>
          <p className="text-xs text-student-primary font-medium">
            Identify words by sight, categorize common vocabulary, distinguish similar-looking pairs, and complete missing letters
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-student-soft text-student-primary">
            <BookOpen className="h-5 w-5" />
          </div>
          <div className="text-right">
            <div className="text-[11px] font-bold text-student-muted">Mastery Course</div>
            <div className="text-xs font-black text-student-ink">Sight Reading &amp; Meaning</div>
          </div>
        </div>
      </div>

      {/* ── NAVIGATION TABS ── */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 shrink-0 scrollbar-none">
        {[
          { id: 'all', label: 'All Sections' },
          { id: 'video', label: 'Masterclass Video' },
          { id: 'concept', label: '1. What is Word Recognition?' },
          { id: 'common_words', label: '2. Common Words' },
          { id: 'identify', label: '3. Identify Correct Word' },
          { id: 'similar', label: '4. Similar Words' },
          { id: 'activities', label: '5. Recognition Activities' },
          { id: 'quiz', label: '6. Practice Quiz' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              activeTab === tab.id
                ? 'bg-student-primary text-white shadow-card'
                : 'bg-white border border-student-border text-student-muted hover:bg-slate-50 hover:text-student-ink'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── MAIN SCROLLABLE CONTENT AREA ── */}
      <div className="flex-1 overflow-y-auto space-y-6 pr-1">
        {/* ── 0. VIDEO MASTERCLASS SECTION ── */}
        {(activeTab === 'all' || activeTab === 'video') && (
          <section className="rounded-2xl border border-student-border bg-white p-5 shadow-card space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-student-border pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary">
                  <VideoIcon className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-student-ink">
                    {WORD_RECOGNITION_MASTERCLASS_VIDEO.title}
                  </h3>
                  <p className="text-xs text-student-muted">
                    {WORD_RECOGNITION_MASTERCLASS_VIDEO.hindiTitle}
                  </p>
                </div>
              </div>

              {/* Video Speed Controls */}
              <div className="flex items-center gap-1.5 self-start sm:self-auto">
                <span className="text-[11px] font-semibold text-student-muted">Speed:</span>
                {[0.75, 1, 1.25, 1.5].map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => handleVideoSpeedChange(spd)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer transition-all ${
                      videoPlaybackRate === spd
                        ? 'bg-student-primary text-white'
                        : 'bg-[#f4f5f8] text-student-muted hover:bg-slate-200'
                    }`}
                  >
                    {spd}×
                  </button>
                ))}
              </div>
            </div>

            {/* Video Player Box */}
            <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-900 border border-slate-800 shadow-inner flex items-center justify-center">
              <video
                ref={videoRef}
                controls
                className="h-full w-full object-cover"
                poster="/images/word-recognition-poster.png"
              >
                <source src={WORD_RECOGNITION_MASTERCLASS_VIDEO.primarySrc} type="video/mp4" />
                <source src={WORD_RECOGNITION_MASTERCLASS_VIDEO.secondarySrc} type="video/mp4" />
                <source src={WORD_RECOGNITION_MASTERCLASS_VIDEO.fallbackSrc} type="video/mp4" />
                Your browser does not support HTML video.
              </video>

              <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-4 bg-gradient-to-t from-black/60 via-transparent to-black/20">
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-black/40 backdrop-blur-md px-2.5 py-1 text-[10px] font-bold text-white border border-white/20">
                    MASTERCLASS · {WORD_RECOGNITION_MASTERCLASS_VIDEO.duration}
                  </span>
                  <span className="rounded-md bg-student-primary/80 backdrop-blur-md px-2.5 py-1 text-[10px] font-bold text-white">
                    HD Interactive Video
                  </span>
                </div>
              </div>
            </div>

            <p className="text-xs text-student-muted leading-relaxed">
              {WORD_RECOGNITION_MASTERCLASS_VIDEO.description}
            </p>
          </section>
        )}

        {/* ── 1. WHAT IS WORD RECOGNITION? (शब्द पहचान क्या है?) ── */}
        {(activeTab === 'all' || activeTab === 'concept') && (
          <section className="rounded-2xl border border-student-border bg-white p-5 shadow-card space-y-4">
            <div className="flex items-center gap-2.5 border-b border-student-border pb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary font-black text-sm">
                1
              </div>
              <div>
                <h3 className="text-base font-bold text-student-ink">
                  What is Word Recognition? (शब्द पहचान क्या है?)
                </h3>
                <p className="text-xs text-student-muted">
                  Understanding the foundation of reading and instant word comprehension
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-student-primary/25 bg-student-soft/50 p-4 space-y-2">
                <div className="flex items-center gap-2 text-student-primary font-bold text-xs uppercase tracking-wider">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>English Explanation</span>
                </div>
                <p className="text-sm font-semibold text-student-ink leading-relaxed">
                  Word recognition means identifying and understanding words when we see or hear them. It helps us read English easily and understand the meaning of words.
                </p>
              </div>

              <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-4 space-y-2">
                <div className="flex items-center gap-2 text-amber-900 font-bold text-xs uppercase tracking-wider">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>हिंदी व्याख्या (Hindi Explanation)</span>
                </div>
                <p className="text-sm font-semibold text-student-ink leading-relaxed">
                  Word Recognition का अर्थ है किसी शब्द को देखकर या सुनकर उसे पहचानना और उसका अर्थ समझना। इससे हमें अंग्रेजी पढ़ने और समझने में आसानी होती है।
                </p>
              </div>
            </div>

            {/* Example Banner: APPLE */}
            <div className="rounded-xl border border-slate-200 bg-gradient-to-r from-student-soft via-white to-amber-50/40 p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-card">
              <div className="space-y-1 text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <span className="text-lg">🍎</span>
                  <span className="text-sm font-black text-student-ink">
                    Example (उदाहरण): <span className="text-rose-600 font-mono">APPLE</span>
                  </span>
                </div>
                <p className="text-xs font-medium text-student-ink">
                  When you see the word APPLE, you recognize it as a fruit.
                </p>
                <p className="text-xs text-student-muted">
                  जब आप APPLE शब्द देखते हैं, तो आप पहचानते हैं कि इसका अर्थ सेब है।
                </p>
              </div>

              <button
                type="button"
                onClick={() => speakText('When you see the word Apple, you recognize it as a fruit.', 'concept_apple')}
                className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-student-primary text-white hover:bg-student-primary-hover text-xs font-bold transition-all shadow-card cursor-pointer"
              >
                <Volume2 className="h-4 w-4" />
                <span>Pronounce Example</span>
              </button>
            </div>
          </section>
        )}

        {/* ── 2. RECOGNIZE COMMON WORDS (आम शब्दों को पहचानें) ── */}
        {(activeTab === 'all' || activeTab === 'common_words') && (
          <section className="rounded-2xl border border-student-border bg-white p-5 shadow-card space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-student-border pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary font-black text-sm">
                  2
                </div>
                <div>
                  <h3 className="text-base font-bold text-student-ink">
                    Recognize Common Words (आम शब्दों को पहचानें)
                  </h3>
                  <p className="text-xs text-student-muted">
                    15 essential vocabulary words categorized by Fruit, Animal, Object, Nature, Colour, Feeling, and Drink
                  </p>
                </div>
              </div>

              {/* Real-time search inside common words */}
              <div className="relative w-full sm:w-56">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-student-muted" />
                <input
                  type="text"
                  placeholder="Filter words..."
                  value={wordSearchQuery}
                  onChange={(e) => setWordSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-student-border bg-slate-50 pl-8 pr-3 py-1.5 text-xs text-student-ink placeholder-student-muted focus:border-student-primary focus:outline-none focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {['All', 'Fruit', 'Animal', 'Object', 'Nature', 'Colour', 'Feeling', 'Drink'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`shrink-0 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    categoryFilter === cat
                      ? 'bg-student-primary text-white shadow-card'
                      : 'bg-slate-100 text-student-muted hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* 15 Common Words Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {filteredCommonWords.map((item) => (
                <div
                  key={item.word}
                  className="rounded-xl border border-student-border bg-white p-3.5 space-y-2 hover:border-student-primary hover:shadow-card transition-all flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-base font-black text-student-ink">{item.word}</span>
                    <button
                      type="button"
                      onClick={() => speakText(item.word, `word_${item.word}`)}
                      className="p-1 rounded-md text-student-muted hover:text-student-primary hover:bg-student-soft transition-colors cursor-pointer"
                      title="Listen word"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="text-xs font-semibold text-student-muted">
                    हिंदी: <span className="text-student-ink font-bold">{item.hindiMeaning}</span>
                  </div>

                  <div className="pt-1">
                    <span
                      className={`inline-block rounded-md border px-2 py-0.5 text-[10px] font-bold ${categoryBadgeColor(
                        item.category
                      )}`}
                    >
                      {item.category}
                    </span>
                  </div>
                </div>
              ))}
              {filteredCommonWords.length === 0 && (
                <div className="col-span-full py-8 text-center text-xs text-student-muted">
                  No common words match your current filter.
                </div>
              )}
            </div>
          </section>
        )}

        {/* ── 3. IDENTIFY THE CORRECT WORD (सही शब्द पहचानें) ── */}
        {(activeTab === 'all' || activeTab === 'identify') && (
          <section className="rounded-2xl border border-student-border bg-white p-5 shadow-card space-y-4">
            <div className="flex items-center gap-2.5 border-b border-student-border pb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 font-black text-sm">
                3
              </div>
              <div>
                <h3 className="text-base font-bold text-student-ink">
                  Identify the Correct Word (सही शब्द पहचानें)
                </h3>
                <p className="text-xs text-student-muted">
                  Look at the word and understand its meaning. (शब्द को देखें और उसका अर्थ समझें।)
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {IDENTIFY_CORRECT_WORDS.map((pair) => (
                <div
                  key={pair.correctEnglishWord}
                  className="rounded-xl border border-emerald-100 bg-emerald-50/20 p-3.5 space-y-2 hover:border-emerald-400 hover:shadow-card transition-all flex flex-col justify-between"
                >
                  <div className="text-center space-y-0.5">
                    <div className="text-xs text-student-muted font-medium">हिंदी अर्थ</div>
                    <div className="text-base font-black text-emerald-800">{pair.hindiMeaning}</div>
                  </div>

                  <div className="text-center rounded-lg bg-white border border-emerald-200 py-1.5">
                    <div className="text-[10px] text-student-muted uppercase tracking-wider font-bold">
                      English
                    </div>
                    <div className="text-sm font-black text-student-ink">
                      {pair.correctEnglishWord}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        `${pair.correctEnglishWord}, means ${pair.hindiMeaning}`,
                        `pair_${pair.correctEnglishWord}`
                      )
                    }
                    className="w-full flex items-center justify-center gap-1 rounded-lg border border-emerald-200 bg-white py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>Pronounce</span>
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── 4. SIMILAR WORD RECOGNITION (मिलते-जुलते शब्दों की पहचान) ── */}
        {(activeTab === 'all' || activeTab === 'similar') && (
          <section className="rounded-2xl border border-student-border bg-white p-5 shadow-card space-y-4">
            <div className="flex items-center gap-2.5 border-b border-student-border pb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 font-black text-sm">
                4
              </div>
              <div>
                <h3 className="text-base font-bold text-student-ink">
                  Similar Word Recognition (मिलते-जुलते शब्दों की पहचान)
                </h3>
                <p className="text-xs text-student-muted">
                  Identify the difference between similar-looking words. (मिलते-जुलते दिखने वाले शब्दों में अंतर पहचानें।)
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5">
              {SIMILAR_WORD_PAIRS.map((pair, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-amber-200/80 bg-gradient-to-br from-white to-amber-50/30 p-3.5 space-y-2.5 hover:border-amber-400 hover:shadow-card transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-md bg-amber-100 text-amber-900 px-2 py-0.5 text-[10px] font-bold">
                      Pair {idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        speakText(
                          `${pair.word1} and ${pair.word2}`,
                          `similar_pair_${pair.word1}_${pair.word2}`
                        )
                      }
                      className="p-1 rounded-md text-amber-700 hover:bg-amber-100 transition-colors cursor-pointer"
                      title="Listen pair"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Words side by side */}
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="rounded-lg bg-white border border-slate-200 p-2">
                      <div className="text-sm font-black text-student-primary">{pair.word1}</div>
                      <button
                        type="button"
                        onClick={() => speakText(pair.word1, `w1_${pair.word1}`)}
                        className="text-[10px] text-student-muted hover:text-student-primary inline-flex items-center gap-0.5 mt-0.5"
                      >
                        <Volume2 className="h-2.5 w-2.5" /> Listen
                      </button>
                    </div>

                    <div className="rounded-lg bg-white border border-slate-200 p-2">
                      <div className="text-sm font-black text-rose-600">{pair.word2}</div>
                      <button
                        type="button"
                        onClick={() => speakText(pair.word2, `w2_${pair.word2}`)}
                        className="text-[10px] text-student-muted hover:text-rose-600 inline-flex items-center gap-0.5 mt-0.5"
                      >
                        <Volume2 className="h-2.5 w-2.5" /> Listen
                      </button>
                    </div>
                  </div>

                  <div className="rounded-lg bg-amber-50/80 border border-amber-200/60 p-2 text-center text-xs font-bold text-amber-900">
                    अर्थ: {pair.hindiMeaning}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── 5. WORD RECOGNITION ACTIVITIES (शब्द पहचानने की गतिविधियाँ) ── */}
        {(activeTab === 'all' || activeTab === 'activities') && (
          <section className="rounded-2xl border border-student-border bg-white p-5 shadow-card space-y-6">
            <div className="flex items-center gap-2.5 border-b border-student-border pb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary font-black text-sm">
                5
              </div>
              <div>
                <h3 className="text-base font-bold text-student-ink">
                  Word Recognition Activities (शब्द पहचानने की गतिविधियाँ)
                </h3>
                <p className="text-xs text-student-muted">
                  Interactive practice with meaning finding, category grouping, and missing letter completion
                </p>
              </div>
            </div>

            {/* Activity 1: Find the Correct Word */}
            <div className="rounded-xl border border-student-primary/25 bg-student-soft/30 p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Tag className="h-4 w-4 text-student-primary" />
                <h4 className="text-sm font-black text-student-ink">
                  Activity 1: Find the Correct Word (सही शब्द खोजें)
                </h4>
              </div>
              <p className="text-xs text-student-muted">
                Find the English word for each Hindi meaning. (प्रत्येक हिंदी अर्थ के लिए सही अंग्रेजी शब्द पहचानें।)
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {ACTIVITY_1_ITEMS.map((item) => (
                  <div
                    key={item.english}
                    className="rounded-lg bg-white border border-student-primary/25 p-3 text-center space-y-1"
                  >
                    <div className="text-xs text-student-muted font-medium">{item.hindi}</div>
                    <div className="text-sm font-black text-student-primary">{item.english}</div>
                    <button
                      type="button"
                      onClick={() => speakText(item.english, `act1_${item.english}`)}
                      className="inline-flex items-center gap-1 text-[10px] font-bold text-student-muted hover:text-student-primary pt-1"
                    >
                      <Volume2 className="h-3 w-3" />
                      <span>Hear</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Activity 2: Identify the Category */}
            <div className="rounded-xl border border-emerald-100 bg-emerald-50/30 p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-emerald-600" />
                <h4 className="text-sm font-black text-student-ink">
                  Activity 2: Identify the Category (श्रेणी पहचानें)
                </h4>
              </div>
              <p className="text-xs text-student-muted">
                Identify whether the word is an animal, fruit, colour or object. (पहचानें कि शब्द जानवर, फल, रंग या वस्तु है।)
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {ACTIVITY_2_ITEMS.map((item) => (
                  <div
                    key={item.word}
                    className="rounded-lg bg-white border border-emerald-100 p-3 text-center space-y-1.5"
                  >
                    <div className="text-sm font-black text-student-ink">{item.word}</div>
                    <div className="inline-block rounded-md bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold">
                      {item.category} ({item.hindiCategory})
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Activity 3: Complete the Missing Letters */}
            <div className="rounded-xl border border-amber-200 bg-amber-50/30 p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-600" />
                <h4 className="text-sm font-black text-student-ink">
                  Activity 3: Complete the Missing Letters (छूटे हुए अक्षर पूरे करें)
                </h4>
              </div>
              <p className="text-xs text-student-muted">
                Fill in the blank to complete the English word. (खाली स्थान में सही अक्षर भरें।)
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                {ACTIVITY_3_ITEMS.map((item, idx) => (
                  <div
                    key={item.correctWord}
                    className="rounded-xl bg-white border border-amber-200 p-3 space-y-2 text-center"
                  >
                    <div className="text-xs font-mono font-black text-amber-900 bg-amber-50 rounded py-1">
                      {item.incompleteWord}
                    </div>
                    <div className="text-xs text-student-muted">अर्थ: {item.hindiMeaning}</div>
                    <div className="text-xs font-bold text-emerald-700 bg-emerald-50 rounded py-0.5">
                      ✓ {item.correctWord}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── 6. PRACTICE QUIZ (अभ्यास प्रश्न) ── */}
        {(activeTab === 'all' || activeTab === 'quiz') && (
          <section id="assessment-section" data-assessment-section="true" className="rounded-2xl border-2 border-student-primary/25 bg-white p-5 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-student-border pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-student-soft text-student-primary">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-student-ink">
                    Practice Quiz (अभ्यास प्रश्न)
                  </h3>
                  <p className="text-xs text-student-muted">
                    Answer all 10 questions to test word recognition, categories, and similar words.
                  </p>
                </div>
              </div>

              {quizSubmitted && quizScore !== null && (
                <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span className="text-xs font-bold text-emerald-800">
                    Score: {quizScore} / {WORD_RECOGNITION_QUIZ.length} (
                    {Math.round((quizScore / WORD_RECOGNITION_QUIZ.length) * 100)}%)
                  </span>
                </div>
              )}
            </div>

            {/* Questions Grid */}
            <div className="space-y-4">
              {WORD_RECOGNITION_QUIZ.map((q, idx) => {
                const selectedOption = quizAnswers[q.id];
                const isCorrect = selectedOption === q.correct;

                return (
                  <div
                    key={q.id}
                    className={`rounded-xl border p-4 space-y-3 transition-all ${
                      quizSubmitted
                        ? isCorrect
                          ? 'border-emerald-200 bg-emerald-50/40'
                          : 'border-rose-200 bg-rose-50/40'
                        : selectedOption
                        ? 'border-student-primary/25 bg-student-soft/30'
                        : 'border-student-border bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-student-muted">
                            Q{idx + 1} · {q.section}
                          </span>
                          {quizSubmitted && (
                            <span
                              className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                                isCorrect
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {isCorrect ? '✓ Correct (+1)' : '✗ Incorrect (0)'}
                            </span>
                          )}
                        </div>
                        <h4 className="text-xs sm:text-sm font-bold text-student-ink">
                          {q.question}
                        </h4>
                        <p className="text-[11px] text-student-muted font-medium">
                          {q.hindiQuestion}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => speakText(q.question, `wr_quiz_${q.id}`)}
                        className="shrink-0 p-1.5 rounded-lg bg-white border border-student-border text-student-primary hover:bg-student-soft transition-colors cursor-pointer"
                        title="Listen question"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Options list */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      {q.options.map((opt) => {
                        const isChosen = selectedOption === opt;
                        const isRightAnswer = q.correct === opt;

                        let btnStyle =
                          'border-student-border bg-white hover:border-student-primary text-student-ink';
                        if (quizSubmitted) {
                          if (isRightAnswer) {
                            btnStyle = 'border-emerald-500 bg-emerald-100 text-emerald-900 font-bold';
                          } else if (isChosen && !isRightAnswer) {
                            btnStyle = 'border-rose-400 bg-rose-100 text-rose-900 font-bold';
                          } else {
                            btnStyle = 'border-slate-200 bg-slate-50 text-slate-400';
                          }
                        } else if (isChosen) {
                          btnStyle = 'border-student-primary bg-student-soft text-student-primary font-bold';
                        }

                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={quizSubmitted}
                            onClick={() => handleSelectQuizOption(q.id, opt)}
                            className={`flex items-center justify-between rounded-xl border p-2.5 text-xs text-left transition-all cursor-pointer ${btnStyle}`}
                          >
                            <span>{opt}</span>
                            {quizSubmitted && isRightAnswer && (
                              <Check className="h-4 w-4 text-emerald-600" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Explanation */}
                    {quizSubmitted && (
                      <div className="text-[11px] text-student-muted bg-white/80 p-2.5 rounded-lg border border-slate-200">
                        <span className="font-bold text-student-ink">Explanation: </span>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Bottom Actions: Submit first, then Save & Exit (as requested) */}
            <div className="border-t border-student-border pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-student-muted">
                {Object.keys(quizAnswers).length} of {WORD_RECOGNITION_QUIZ.length} answered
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


type WordRecognitionLessonViewBlocks = WordRecognitionDataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function WordRecognitionLessonView(props: WordRecognitionLessonViewProps) {
  return (
    <LessonContentGate<WordRecognitionLessonViewBlocks> lessonKey="a1_u02_word_recognition">
      {(content) => <WordRecognitionLessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
