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
  FileText,
  VolumeX,
} from 'lucide-react';
import { LessonContentGate } from './content/LessonContentGate';
import type { WordItem, SimpleWordReadingDataContent } from './content/types/simpleWordReadingData';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/a1_u02_simple_word_reading).
// Original import, kept for reference:
// import {
//   SIMPLE_WORD_READING_MASTERCLASS_VIDEO,
//   TWO_LETTER_WORDS,
//   THREE_LETTER_WORDS,
//   FOUR_LETTER_WORDS,
//   FIVE_LETTER_WORDS,
//   SIMPLE_ENGLISH_SENTENCES,
//   READING_PRACTICES,
//   SIMPLE_WORD_QUIZ,
//   type WordItem,
// } from './simpleWordReadingData';

interface SimpleWordReadingLessonViewProps {
  onBackToDashboard: () => void;
  onLessonCompleted?: (score: number, total: number) => void;
  studentId?: string;
  studentName?: string;
  initialMode?: 'study' | 'assessment';
}

function SimpleWordReadingLessonViewContent({
  onBackToDashboard,
  onLessonCompleted,
  studentId,
  studentName,
  initialMode = 'study',
  content,
}: SimpleWordReadingLessonViewProps & { content: SimpleWordReadingLessonViewBlocks }) {
  const { SIMPLE_WORD_READING_MASTERCLASS_VIDEO, TWO_LETTER_WORDS, THREE_LETTER_WORDS, FOUR_LETTER_WORDS, FIVE_LETTER_WORDS, SIMPLE_ENGLISH_SENTENCES, READING_PRACTICES, SIMPLE_WORD_QUIZ } = content;
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<
    | 'all'
    | 'video'
    | 'two_letter'
    | 'three_letter'
    | 'four_letter'
    | 'five_letter'
    | 'sentences'
    | 'reading'
    | 'quiz'
  >(initialMode === 'assessment' ? 'quiz' : 'all');

  // Video state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1);

  // Audio / Speech Synthesis state
  const [playingAudioKey, setPlayingAudioKey] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<'1×' | '0.75×' | '1.25×'>('1×');

  // Search filter for words
  const [wordFilter, setWordFilter] = useState('');

  // Practice Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number | null>(null);

  // Clean up audio on unmount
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

  // Quiz Handling
  const handleSelectQuizOption = (questionId: number, option: string) => {
    if (quizSubmitted) return;
    setQuizAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  const calculateScore = () => {
    let score = 0;
    SIMPLE_WORD_QUIZ.forEach((q) => {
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
    const totalPossible = SIMPLE_WORD_QUIZ.length;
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

  const filterWords = (list: WordItem[]) =>
    list.filter(
      (item) =>
        item.englishWord.toLowerCase().includes(wordFilter.toLowerCase()) ||
        item.howToRead.includes(wordFilter) ||
        item.hindiMeaning.includes(wordFilter)
    );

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
            Simple Word Reading (सरल शब्द पठन)
          </h2>
          <p className="text-xs text-student-primary font-medium">
            Learn 2, 3, 4, 5-letter vocabulary words, simple English sentences, and reading stories
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-student-soft text-student-primary">
            <BookOpen className="h-5 w-5" />
          </div>
          <div className="text-right">
            <div className="text-[11px] font-bold text-student-muted">Mastery Course</div>
            <div className="text-xs font-black text-student-ink">65+ Words &amp; 15 Sentences</div>
          </div>
        </div>
      </div>

      {/* ── NAVIGATION TABS ── */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 shrink-0 scrollbar-none">
        {[
          { id: 'all', label: 'All Sections' },
          { id: 'video', label: 'Masterclass Video' },
          { id: 'two_letter', label: '1. Two-Letter' },
          { id: 'three_letter', label: '2. Three-Letter' },
          { id: 'four_letter', label: '3. Four-Letter' },
          { id: 'five_letter', label: '4. Five-Letter' },
          { id: 'sentences', label: '5. Simple Sentences' },
          { id: 'reading', label: '6. Reading Practice' },
          { id: 'quiz', label: '7. Practice Quiz' },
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
                    {SIMPLE_WORD_READING_MASTERCLASS_VIDEO.title}
                  </h3>
                  <p className="text-xs text-student-muted">
                    {SIMPLE_WORD_READING_MASTERCLASS_VIDEO.hindiTitle}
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
                poster="/images/simple-words-poster.png"
              >
                <source src={SIMPLE_WORD_READING_MASTERCLASS_VIDEO.primarySrc} type="video/mp4" />
                <source src={SIMPLE_WORD_READING_MASTERCLASS_VIDEO.secondarySrc} type="video/mp4" />
                <source src={SIMPLE_WORD_READING_MASTERCLASS_VIDEO.fallbackSrc} type="video/mp4" />
                Your browser does not support HTML video.
              </video>

              <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-4 bg-gradient-to-t from-black/60 via-transparent to-black/20">
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-black/40 backdrop-blur-md px-2.5 py-1 text-[10px] font-bold text-white border border-white/20">
                    MASTERCLASS · {SIMPLE_WORD_READING_MASTERCLASS_VIDEO.duration}
                  </span>
                  <span className="rounded-md bg-student-primary/80 backdrop-blur-md px-2.5 py-1 text-[10px] font-bold text-white">
                    HD Interactive Video
                  </span>
                </div>
              </div>
            </div>

            <p className="text-xs text-student-muted leading-relaxed">
              {SIMPLE_WORD_READING_MASTERCLASS_VIDEO.description}
            </p>
          </section>
        )}

        {/* Global Search Bar */}
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-student-muted" />
          <input
            type="text"
            placeholder="Search any English word or Hindi meaning..."
            value={wordFilter}
            onChange={(e) => setWordFilter(e.target.value)}
            className="w-full rounded-xl border border-student-border bg-white pl-9 pr-3 py-2 text-xs text-student-ink placeholder-student-muted focus:border-student-primary focus:outline-none shadow-card transition-all"
          />
        </div>

        {/* ── 1. TWO-LETTER WORDS (दो अक्षरों वाले शब्द) ── */}
        {(activeTab === 'all' || activeTab === 'two_letter') && (
          <section className="rounded-2xl border border-student-border bg-white p-5 shadow-card space-y-4">
            <div className="flex items-center justify-between border-b border-student-border pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary font-black text-sm">
                  1
                </div>
                <div>
                  <h3 className="text-base font-bold text-student-ink">
                    Two-Letter Words (दो अक्षरों वाले शब्द)
                  </h3>
                  <p className="text-xs text-student-muted">
                    Foundational two-letter sight words with Hindi pronunciation and meaning
                  </p>
                </div>
              </div>
              <span className="rounded-md bg-student-soft px-2 py-0.5 text-[11px] font-bold text-student-primary">
                12 Words
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
              {filterWords(TWO_LETTER_WORDS).map((item) => (
                <div
                  key={item.englishWord}
                  className="rounded-xl border border-student-border bg-white p-3 space-y-1.5 hover:border-student-primary hover:shadow-card transition-all flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-base font-black text-student-primary">
                      {item.englishWord}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakText(item.englishWord, `2w_${item.englishWord}`)}
                      className="p-1 rounded-md text-student-muted hover:text-student-primary hover:bg-student-soft transition-colors"
                      title="Listen pronunciation"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="text-[11px] font-bold text-student-ink bg-slate-50 px-2 py-0.5 rounded">
                    उच्चारण: {item.howToRead}
                  </div>
                  <div className="text-[11px] text-student-muted">अर्थ: {item.hindiMeaning}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── 2. THREE-LETTER WORDS (तीन अक्षरों वाले शब्द) ── */}
        {(activeTab === 'all' || activeTab === 'three_letter') && (
          <section className="rounded-2xl border border-student-border bg-white p-5 shadow-card space-y-4">
            <div className="flex items-center justify-between border-b border-student-border pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 font-black text-sm">
                  2
                </div>
                <div>
                  <h3 className="text-base font-bold text-student-ink">
                    Three-Letter Words (तीन अक्षरों वाले शब्द)
                  </h3>
                  <p className="text-xs text-student-muted">
                    Essential CVC words with Hindi pronunciation guide and meaning
                  </p>
                </div>
              </div>
              <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                20 Words
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
              {filterWords(THREE_LETTER_WORDS).map((item) => (
                <div
                  key={item.englishWord}
                  className="rounded-xl border border-student-border bg-white p-3 space-y-1.5 hover:border-emerald-500 hover:shadow-card transition-all flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-base font-black text-emerald-700">
                      {item.englishWord}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakText(item.englishWord, `3w_${item.englishWord}`)}
                      className="p-1 rounded-md text-student-muted hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
                      title="Listen"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="text-[11px] font-bold text-student-ink bg-slate-50 px-2 py-0.5 rounded">
                    उच्चारण: {item.howToRead}
                  </div>
                  <div className="text-[11px] text-student-muted">अर्थ: {item.hindiMeaning}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── 3. FOUR-LETTER WORDS (चार अक्षरों वाले शब्द) ── */}
        {(activeTab === 'all' || activeTab === 'four_letter') && (
          <section className="rounded-2xl border border-student-border bg-white p-5 shadow-card space-y-4">
            <div className="flex items-center justify-between border-b border-student-border pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 font-black text-sm">
                  3
                </div>
                <div>
                  <h3 className="text-base font-bold text-student-ink">
                    Four-Letter Words (चार अक्षरों वाले शब्द)
                  </h3>
                  <p className="text-xs text-student-muted">
                    Everyday four-letter words, objects, and nature vocabulary
                  </p>
                </div>
              </div>
              <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700">
                18 Words
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
              {filterWords(FOUR_LETTER_WORDS).map((item) => (
                <div
                  key={item.englishWord}
                  className="rounded-xl border border-student-border bg-white p-3 space-y-1.5 hover:border-amber-500 hover:shadow-card transition-all flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-base font-black text-amber-700">
                      {item.englishWord}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakText(item.englishWord, `4w_${item.englishWord}`)}
                      className="p-1 rounded-md text-student-muted hover:text-amber-700 hover:bg-amber-50 transition-colors"
                      title="Listen"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="text-[11px] font-bold text-student-ink bg-slate-50 px-2 py-0.5 rounded">
                    उच्चारण: {item.howToRead}
                  </div>
                  <div className="text-[11px] text-student-muted">अर्थ: {item.hindiMeaning}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── 4. FIVE-LETTER WORDS (पाँच अक्षरों वाले शब्द) ── */}
        {(activeTab === 'all' || activeTab === 'five_letter') && (
          <section className="rounded-2xl border border-student-border bg-white p-5 shadow-card space-y-4">
            <div className="flex items-center justify-between border-b border-student-border pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600 font-black text-sm">
                  4
                </div>
                <div>
                  <h3 className="text-base font-bold text-student-ink">
                    Five-Letter Words (पाँच अक्षरों वाले शब्द)
                  </h3>
                  <p className="text-xs text-student-muted">
                    Common household, emotion, and food vocabulary words
                  </p>
                </div>
              </div>
              <span className="rounded-md bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-700">
                15 Words
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
              {filterWords(FIVE_LETTER_WORDS).map((item) => (
                <div
                  key={item.englishWord}
                  className="rounded-xl border border-student-border bg-white p-3 space-y-1.5 hover:border-rose-400 hover:shadow-card transition-all flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-base font-black text-rose-700">
                      {item.englishWord}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakText(item.englishWord, `5w_${item.englishWord}`)}
                      className="p-1 rounded-md text-student-muted hover:text-rose-700 hover:bg-rose-50 transition-colors"
                      title="Listen"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="text-[11px] font-bold text-student-ink bg-slate-50 px-2 py-0.5 rounded">
                    उच्चारण: {item.howToRead}
                  </div>
                  <div className="text-[11px] text-student-muted">अर्थ: {item.hindiMeaning}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── 5. READ SIMPLE ENGLISH SENTENCES (आसान अंग्रेजी वाक्य पढ़ें) ── */}
        {(activeTab === 'all' || activeTab === 'sentences') && (
          <section className="rounded-2xl border border-student-border bg-white p-5 shadow-card space-y-4">
            <div className="flex items-center gap-2.5 border-b border-student-border pb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary font-black text-sm">
                5
              </div>
              <div>
                <h3 className="text-base font-bold text-student-ink">
                  Read Simple English Sentences (आसान अंग्रेजी वाक्य पढ़ें)
                </h3>
                <p className="text-xs text-student-muted">
                  Read each sentence slowly and understand its meaning. (प्रत्येक वाक्य को धीरे-धीरे पढ़ें और अर्थ समझें।)
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {SIMPLE_ENGLISH_SENTENCES.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-student-border bg-white p-3.5 flex items-center justify-between gap-3 hover:border-student-primary hover:shadow-card transition-all"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-slate-100 text-[10px] font-bold text-student-muted">
                        {idx + 1}
                      </span>
                      <h4 className="text-sm font-bold text-student-ink">
                        {item.englishSentence}
                      </h4>
                    </div>
                    <p className="text-xs text-student-muted pl-7">
                      {item.hindiMeaning}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => speakText(item.englishSentence, `sent_${idx}`)}
                    className="shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-student-border bg-slate-50 text-student-primary hover:bg-student-soft text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Read</span>
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── 6. SMALL READING PRACTICE (छोटा पढ़ने का अभ्यास) ── */}
        {(activeTab === 'all' || activeTab === 'reading') && (
          <section className="rounded-2xl border border-student-border bg-white p-5 shadow-card space-y-4">
            <div className="flex items-center gap-2.5 border-b border-student-border pb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary font-black text-sm">
                6
              </div>
              <div>
                <h3 className="text-base font-bold text-student-ink">
                  Small Reading Practice (छोटा पढ़ने का अभ्यास)
                </h3>
                <p className="text-xs text-student-muted">
                  Practice short stories with bilingual Hindi translation and audio narration
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {READING_PRACTICES.map((story) => (
                <div
                  key={story.id}
                  className="rounded-xl border border-student-primary/25 bg-gradient-to-br from-white to-student-soft/20 p-5 space-y-3.5 shadow-card"
                >
                  <div className="flex items-center justify-between border-b border-student-primary/25 pb-2">
                    <div>
                      <h4 className="text-sm font-black text-student-ink">{story.title}</h4>
                      <p className="text-xs text-student-primary font-medium">{story.hindiTitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakText(story.englishText, `story_${story.id}`)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-student-primary text-white hover:bg-student-primary-hover text-xs font-bold transition-all shadow-card cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>Read Aloud</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    <div className="rounded-lg bg-white border border-slate-200/80 p-3 text-xs leading-relaxed font-semibold text-student-ink">
                      {story.englishText}
                    </div>
                    <div className="rounded-lg bg-amber-50/60 border border-amber-200/70 p-3 text-xs leading-relaxed text-student-muted">
                      <span className="font-bold text-amber-900 block mb-1">हिंदी अनुवाद:</span>
                      {story.hindiText}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── 7. PRACTICE QUIZ (अभ्यास और परीक्षा) ── */}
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
                    Answer all 10 questions to test vocabulary and word comprehension.
                  </p>
                </div>
              </div>

              {quizSubmitted && quizScore !== null && (
                <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span className="text-xs font-bold text-emerald-800">
                    Score: {quizScore} / {SIMPLE_WORD_QUIZ.length} (
                    {Math.round((quizScore / SIMPLE_WORD_QUIZ.length) * 100)}%)
                  </span>
                </div>
              )}
            </div>

            {/* Questions Grid */}
            <div className="space-y-4">
              {SIMPLE_WORD_QUIZ.map((q, idx) => {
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
                            Question {idx + 1}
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
                      </div>

                      <button
                        type="button"
                        onClick={() => speakText(q.question, `quiz_audio_${q.id}`)}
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
                {Object.keys(quizAnswers).length} of {SIMPLE_WORD_QUIZ.length} answered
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


type SimpleWordReadingLessonViewBlocks = SimpleWordReadingDataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function SimpleWordReadingLessonView(props: SimpleWordReadingLessonViewProps) {
  return (
    <LessonContentGate<SimpleWordReadingLessonViewBlocks> lessonKey="a1_u02_simple_word_reading">
      {(content) => <SimpleWordReadingLessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
