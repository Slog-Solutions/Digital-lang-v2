import { useState, useRef, useEffect } from 'react';
import { NextLessonButton } from './LessonSaveExitFooter';
import {
  ArrowLeft,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Sparkles,
  BookOpen,
  Video as VideoIcon,
  CheckCircle2,
  Clock3,
  HelpCircle,
  Search,
  Grid,
  List,
  GraduationCap,
  ChevronRight,
  Maximize2,
  Sliders,
} from 'lucide-react';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/a1_u01_uppercase_lowercase).
// Original import, kept for reference:
// import {
//   ALPHABET_DATA,
//   UPPERCASE_LOWERCASE_MASTERCLASS_VIDEO,
//   type AlphabetLetterItem,
// } from './uppercaseLowercaseData';
import { studentTelemetry } from '../../lib/student-telemetry';
import { LessonContentGate } from './content/LessonContentGate';
import type { AlphabetLetterItem, UppercaseLowercaseDataContent } from './content/types/uppercaseLowercaseData';

interface UppercaseLowercaseLessonViewProps {
  onBackToDashboard: () => void;
  onLessonCompleted?: (score: number, total: number) => void;
  studentId?: string;
  studentName?: string;
  initialMode?: 'study' | 'assessment';
}

function UppercaseLowercaseLessonViewContent({
  onBackToDashboard,
  onLessonCompleted,
  studentId,
  studentName,
  initialMode = 'study',
  content,
}: UppercaseLowercaseLessonViewProps & { content: UppercaseLowercaseLessonViewBlocks }) {
  const { ALPHABET_DATA, UPPERCASE_LOWERCASE_MASTERCLASS_VIDEO } = content;
  // Navigation / section tab
  const [activeTab, setActiveTab] = useState<'all' | 'video' | 'intro' | 'alphabet' | 'examples' | 'quiz'>(
    initialMode === 'assessment' ? 'quiz' : 'all'
  );

  // Video state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1);
  const [videoTime, setVideoTime] = useState<number>(0);
  const [videoDuration, setVideoDuration] = useState<number>(0);

  // Audio / Speech Synthesis state
  const [playingAudioKey, setPlayingAudioKey] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<'1×' | '0.75×' | '1.25×'>('1×');

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [examplesViewMode, setExamplesViewMode] = useState<'grid' | 'table'>('grid');

  // Quick interactive quiz state
  const [quizScore, setQuizScore] = useState<number | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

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
      title: 'A1 Foundation — Uppercase and Lowercase Masterclass',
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

  // Video play/pause toggle
  const toggleVideoPlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsVideoPlaying(true);
    } else {
      videoRef.current.pause();
      setIsVideoPlaying(false);
    }
  };

  const handleSpeedChange = (speed: number) => {
    setVideoPlaybackRate(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  };

  // Filtered letters for search
  const filteredAlphabet = ALPHABET_DATA.filter((item) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      item.capital.toLowerCase().includes(q) ||
      item.small.toLowerCase().includes(q) ||
      item.pronunciation.toLowerCase().includes(q) ||
      item.word.toLowerCase().includes(q) ||
      item.hindiMeaning.toLowerCase().includes(q)
    );
  });

  // 5 Quick Practice Questions
  const QUICK_QUESTIONS = content.QUICK_QUESTIONS /* lesson content from the database; original in content-source/UppercaseLowercaseLessonView.content.ts */;

  const handleQuizSubmit = () => {
    stopAudio();
    let score = 0;
    QUICK_QUESTIONS.forEach((q) => {
      if (quizAnswers[q.id] === q.correct) score++;
    });
    setQuizScore(score);
    setQuizSubmitted(true);
  };

  const handleSaveAndExit = () => {
    stopAudio();
    let score = quizScore;
    if (score === null) {
      score = 0;
      QUICK_QUESTIONS.forEach((q) => {
        if (quizAnswers[q.id] === q.correct) score!++;
      });
    }
    const totalPossible = QUICK_QUESTIONS.length;
    if (onLessonCompleted) {
      onLessonCompleted(score, totalPossible);
    } else {
      onBackToDashboard();
    }
  };

  const handleQuizReset = () => {
    setQuizAnswers({});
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
            <span className="text-xs font-medium text-student-muted">
              Unit 01 · Alphabet & Basic Sounds
            </span>
          </div>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-student-ink">
            English Alphabet (A–Z) — Uppercase and Lowercase (बड़े और छोटे अक्षर)
          </h1>
        </div>

        <div className="hidden md:flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl bg-amber-50 border border-amber-200/80 px-3 py-1.5 text-xs font-bold text-amber-800">
            <Sparkles className="h-4 w-4 text-amber-600" />
            <span>26 Letters Masterclass</span>
          </div>
        </div>
      </div>

      {/* ── SECTION NAVIGATION TABS ── */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 shrink-0 border-b border-student-border">
        {[
          { id: 'all', label: 'All Sections' },
          { id: 'video', label: '1. Masterclass Video', icon: VideoIcon },
          { id: 'intro', label: '2. Introduction (बड़े व छोटे अक्षर)', icon: BookOpen },
          { id: 'alphabet', label: '3. Complete Alphabet (A–Z)', icon: GraduationCap },
          { id: 'examples', label: '4. Alphabet with Examples (Apple to Zebra)', icon: Sparkles },
          { id: 'quiz', label: '5. Quick Quiz', icon: HelpCircle },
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
                    {UPPERCASE_LOWERCASE_MASTERCLASS_VIDEO.duration} • 1080p HD
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-bold text-student-ink">
                  {UPPERCASE_LOWERCASE_MASTERCLASS_VIDEO.title}
                </h2>
                <p className="text-xs text-student-muted">
                  {UPPERCASE_LOWERCASE_MASTERCLASS_VIDEO.description}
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
                  onPlay={() => setIsVideoPlaying(true)}
                  onPause={() => setIsVideoPlaying(false)}
                  onTimeUpdate={() => {
                    if (videoRef.current) {
                      setVideoTime(videoRef.current.currentTime);
                      setVideoDuration(videoRef.current.duration || 0);
                    }
                  }}
                >
                  <source src={UPPERCASE_LOWERCASE_MASTERCLASS_VIDEO.primarySrc} type="video/mp4" />
                  <source src={UPPERCASE_LOWERCASE_MASTERCLASS_VIDEO.secondarySrc} type="video/mp4" />
                  <source src={UPPERCASE_LOWERCASE_MASTERCLASS_VIDEO.fallbackSrc} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>

                {/* Stylish Video Watermark / Masterclass Tag Overlay */}
                <div className="absolute top-3 left-3 pointer-events-none flex items-center gap-1.5 rounded-lg bg-black/60 backdrop-blur-md px-2.5 py-1 text-[10px] font-bold text-white border border-white/10">
                  <VideoIcon className="h-3 w-3 text-red-400" />
                  <span>A1 FOUNDATION · ALPHABET MASTERCLASS</span>
                </div>
              </div>

              {/* Video Takeaway Highlights */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
                <div className="rounded-xl border border-student-border bg-slate-50 p-3 text-xs">
                  <span className="font-bold text-student-primary block mb-0.5">1. Letter Shapes</span>
                  <p className="text-student-muted text-[11px]">
                    Learn stroke orders for tall capital letters (A–Z) and rounded small letters (a–z).
                  </p>
                </div>
                <div className="rounded-xl border border-student-border bg-slate-50 p-3 text-xs">
                  <span className="font-bold text-student-primary block mb-0.5">2. Hindi Pronunciation</span>
                  <p className="text-student-muted text-[11px]">
                    Master exact phonetic sounds with Hindi equivalents (जैसे B = बी, C = सी, W = डब्ल्यू).
                  </p>
                </div>
                <div className="rounded-xl border border-student-border bg-slate-50 p-3 text-xs">
                  <span className="font-bold text-student-primary block mb-0.5">3. Vocabulary Examples</span>
                  <p className="text-student-muted text-[11px]">
                    Memorize everyday words with pictures and bilingual meanings from Apple to Zebra.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════
            SECTION 1: INTRODUCTION TO THE ENGLISH ALPHABET
        ══════════════════════════════════════════════════════════════ */}
        {(activeTab === 'all' || activeTab === 'intro') && (
          <div className="rounded-2xl border border-student-border bg-white p-6 shadow-card space-y-5">
            <div className="flex items-center justify-between border-b border-student-border pb-3">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-student-primary text-xs font-black text-white">
                  1
                </span>
                <h3 className="text-base sm:text-lg font-bold text-student-ink">
                  Introduction to the English Alphabet (अंग्रेज़ी वर्णमाला का परिचय)
                </h3>
              </div>
              <span className="text-xs font-semibold text-student-primary bg-student-soft px-2.5 py-1 rounded-md">
                26 Letters (26 अक्षर)
              </span>
            </div>

            <p className="text-sm text-student-ink leading-relaxed">
              The English alphabet has <strong className="text-student-primary">26 letters</strong>. Each letter has two forms:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Capital Letters Card */}
              <div className="rounded-2xl border-2 border-student-primary/30 bg-gradient-to-br from-student-soft/40 via-white to-white p-5 space-y-3 shadow-card">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-student-primary text-sm font-black text-white">
                      A
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-student-ink">Capital Letters (बड़े अक्षर)</h4>
                      <p className="text-[11px] text-student-muted">Also known as Uppercase Letters</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-student-primary bg-white px-2 py-0.5 rounded-md border border-student-primary/20">
                    A, B, C, D...
                  </span>
                </div>

                <div className="rounded-xl bg-white border border-student-border p-3 space-y-2">
                  <p className="text-xs text-student-ink leading-relaxed">
                    <strong>उपयोग (Usage):</strong> वाक्य के पहले अक्षर (Beginning of a sentence) और विशेष नामों (Names of people, places, days, months) में हमेशा <strong>Capital Letters</strong> का प्रयोग होता है।
                  </p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'].map((char) => (
                      <button
                        key={char}
                        type="button"
                        onClick={() => playSpeech(char, `cap_${char}`)}
                        className={`h-7 w-7 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center justify-center ${
                          playingAudioKey === `cap_${char}`
                            ? 'bg-student-primary text-white scale-110 shadow-xs ring-2 ring-student-primary/30'
                            : 'bg-slate-50 text-student-primary border border-student-border hover:bg-student-soft'
                        }`}
                        title={`Listen to letter ${char}`}
                      >
                        {char}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Small Letters Card */}
              <div className="rounded-2xl border-2 border-emerald-500/30 bg-gradient-to-br from-emerald-50/40 via-white to-white p-5 space-y-3 shadow-card">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-600 text-sm font-black text-white">
                      a
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-student-ink">Small Letters (छोटे अक्षर)</h4>
                      <p className="text-[11px] text-student-muted">Also known as Lowercase Letters</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-700 bg-white px-2 py-0.5 rounded-md border border-emerald-500/20">
                    a, b, c, d...
                  </span>
                </div>

                <div className="rounded-xl bg-white border border-student-border p-3 space-y-2">
                  <p className="text-xs text-student-ink leading-relaxed">
                    <strong>उपयोग (Usage):</strong> अंग्रेज़ी में अधिकांश शब्द और वाक्य <strong>Small Letters</strong> में लिखे जाते हैं, केवल विशेष स्थानों पर ही बड़े अक्षर आते हैं।
                  </p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z'].map((char) => (
                      <button
                        key={char}
                        type="button"
                        onClick={() => playSpeech(char, `sml_${char}`)}
                        className={`h-7 w-7 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center justify-center ${
                          playingAudioKey === `sml_${char}`
                            ? 'bg-emerald-600 text-white scale-110 shadow-xs ring-2 ring-emerald-600/30'
                            : 'bg-slate-50 text-emerald-700 border border-student-border hover:bg-emerald-50'
                        }`}
                        title={`Listen to letter ${char}`}
                      >
                        {char}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Vowels and Consonants Key Insight */}
            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-amber-900">
                  Did you know? (स्वर और व्यंजन का विभाजन)
                </span>
                <p className="text-xs text-amber-800">
                  कुल 26 अक्षरों में से <strong>5 Vowels (स्वर)</strong> हैं: <span className="font-bold text-student-primary">A, E, I, O, U</span> तथा शेष <strong>21 Consonants (व्यंजन)</strong> हैं।
                </p>
              </div>
              <button
                type="button"
                onClick={() => playSpeech('A, E, I, O, U are vowels. The other twenty-one letters are consonants.', 'vowels_info')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-700 transition-all shrink-0 cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Listen Rule</span>
              </button>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════
            SECTION 2: COMPLETE ENGLISH ALPHABET TABLE (A–Z)
        ══════════════════════════════════════════════════════════════ */}
        {(activeTab === 'all' || activeTab === 'alphabet') && (
          <div className="rounded-2xl border border-student-border bg-white p-6 shadow-card space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-student-border pb-3 gap-3">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-student-primary text-xs font-black text-white">
                  2
                </span>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-student-ink">
                    Complete English Alphabet (सम्पूर्ण अंग्रेज़ी वर्णमाला)
                  </h3>
                  <p className="text-xs text-student-muted">
                    No. • Capital • Small • Pronunciation (उच्चारण)
                  </p>
                </div>
              </div>

              {/* Search Bar */}
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-student-muted" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search letter / उच्चारण..."
                  className="w-full rounded-xl border border-student-border pl-8 pr-3 py-1.5 text-xs text-student-ink placeholder:text-student-muted focus:border-student-primary focus:outline-none"
                />
              </div>
            </div>

            {/* 26-Letter Table */}
            <div className="overflow-x-auto rounded-xl border border-student-border">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-student-border text-student-muted font-bold uppercase text-[11px]">
                    <th className="py-2.5 px-4 w-14 text-center">No.</th>
                    <th className="py-2.5 px-4 w-24">Capital</th>
                    <th className="py-2.5 px-4 w-24">Small</th>
                    <th className="py-2.5 px-6">Pronunciation (उच्चारण)</th>
                    <th className="py-2.5 px-4 text-center w-28">Audio</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-student-border">
                  {filteredAlphabet.map((row) => {
                    const isAudioActive = playingAudioKey === `row_${row.num}`;
                    return (
                      <tr
                        key={row.num}
                        className="hover:bg-student-soft/20 transition-colors group"
                      >
                        <td className="py-2.5 px-4 text-center font-bold text-student-muted">
                          {row.num}
                        </td>
                        <td className="py-2.5 px-4">
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-base font-black text-student-primary shadow-card">
                            {row.capital}
                          </span>
                        </td>
                        <td className="py-2.5 px-4">
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-base font-black text-emerald-700 shadow-card border border-emerald-200/60">
                            {row.small}
                          </span>
                        </td>
                        <td className="py-2.5 px-6 font-bold text-sm text-student-ink">
                          {row.pronunciation}
                        </td>
                        <td className="py-2.5 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => playSpeech(`${row.capital}`, `row_${row.num}`)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition-all cursor-pointer ${
                              isAudioActive
                                ? 'bg-student-primary text-white shadow-xs'
                                : 'bg-slate-100 text-student-primary hover:bg-student-primary hover:text-white'
                            }`}
                            title={`Listen pronunciation of ${row.capital}`}
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                            <span>Listen</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════
            SECTION 3: ALPHABET WITH EXAMPLES (APPLE TO ZEBRA)
        ══════════════════════════════════════════════════════════════ */}
        {(activeTab === 'all' || activeTab === 'examples') && (
          <div className="rounded-2xl border border-student-border bg-white p-6 shadow-card space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-student-border pb-3 gap-3">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-student-primary text-xs font-black text-white">
                  3
                </span>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-student-ink">
                    Alphabet with Examples (उदाहरण सहित वर्णमाला)
                  </h3>
                  <p className="text-xs text-student-muted">
                    Letter • Word • Hindi Meaning (Apple to Zebra)
                  </p>
                </div>
              </div>

              {/* View Toggle (Grid vs Table) */}
              <div className="flex items-center gap-2">
                <div className="flex items-center rounded-xl bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setExamplesViewMode('grid')}
                    className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition-all cursor-pointer ${
                      examplesViewMode === 'grid'
                        ? 'bg-white text-student-primary shadow-xs'
                        : 'text-student-muted hover:text-student-ink'
                    }`}
                  >
                    <Grid className="h-3.5 w-3.5" />
                    <span>Cards</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setExamplesViewMode('table')}
                    className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition-all cursor-pointer ${
                      examplesViewMode === 'table'
                        ? 'bg-white text-student-primary shadow-xs'
                        : 'text-student-muted hover:text-student-ink'
                    }`}
                  >
                    <List className="h-3.5 w-3.5" />
                    <span>Table</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Grid View of Example Cards */}
            {examplesViewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {filteredAlphabet.map((item) => {
                  const isWordPlaying = playingAudioKey === `word_${item.num}`;
                  return (
                    <div
                      key={item.num}
                      className="rounded-2xl border border-student-border bg-white p-4 hover:border-student-primary/60 hover:shadow-xs transition-all flex flex-col justify-between group space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-2xl font-black text-student-primary">
                            {item.capital}
                          </span>
                          <span className="text-xl font-bold text-emerald-600">
                            {item.small}
                          </span>
                        </div>
                        <span className="text-[11px] font-bold text-student-muted bg-slate-100 px-2 py-0.5 rounded-md">
                          #{item.num}
                        </span>
                      </div>

                      <div className="rounded-xl bg-slate-50 border border-student-border p-3 space-y-1">
                        <div className="flex items-center justify-between">
                          <h4 className="text-base font-bold text-student-ink">
                            {item.word}
                          </h4>
                          <button
                            type="button"
                            onClick={() => playSpeech(item.word, `word_${item.num}`)}
                            className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                              isWordPlaying
                                ? 'bg-student-primary text-white'
                                : 'text-student-primary bg-student-soft hover:bg-student-primary hover:text-white'
                            }`}
                            title={`Listen to word ${item.word}`}
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="text-xs font-bold text-amber-800">
                          {item.hindiMeaning}
                        </p>
                      </div>

                      {item.exampleSentence && (
                        <div className="text-[11px] text-student-muted space-y-0.5 pt-1 border-t border-slate-100">
                          <p className="italic text-student-ink">{item.exampleSentence}</p>
                          <p className="text-slate-500">{item.exampleSentenceHindi}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Table View of Examples */
              <div className="overflow-x-auto rounded-xl border border-student-border">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-student-border text-student-muted font-bold uppercase text-[11px]">
                      <th className="py-2.5 px-4 w-28">Letter</th>
                      <th className="py-2.5 px-4 w-40">Word</th>
                      <th className="py-2.5 px-4 w-40">Hindi Meaning</th>
                      <th className="py-2.5 px-6">Example Sentence</th>
                      <th className="py-2.5 px-4 text-center w-28">Audio</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-student-border">
                    {filteredAlphabet.map((item) => {
                      const isWordPlaying = playingAudioKey === `tbl_word_${item.num}`;
                      return (
                        <tr
                          key={item.num}
                          className="hover:bg-student-soft/20 transition-colors"
                        >
                          <td className="py-2.5 px-4">
                            <span className="font-black text-sm text-student-primary mr-1">
                              {item.capital}
                            </span>
                            <span className="font-bold text-sm text-emerald-600">
                              {item.small}
                            </span>
                          </td>
                          <td className="py-2.5 px-4 font-bold text-sm text-student-ink">
                            {item.word}
                          </td>
                          <td className="py-2.5 px-4 font-bold text-sm text-amber-800">
                            {item.hindiMeaning}
                          </td>
                          <td className="py-2.5 px-6 text-student-muted">
                            <span className="text-student-ink font-medium">{item.exampleSentence}</span>
                            <span className="block text-[11px] text-student-muted">{item.exampleSentenceHindi}</span>
                          </td>
                          <td className="py-2.5 px-4 text-center">
                            <button
                              type="button"
                              onClick={() => playSpeech(item.word, `tbl_word_${item.num}`)}
                              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition-all cursor-pointer ${
                                isWordPlaying
                                  ? 'bg-student-primary text-white shadow-xs'
                                  : 'bg-slate-100 text-student-primary hover:bg-student-primary hover:text-white'
                              }`}
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                              <span>Speak</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════
            SECTION 4: QUICK INTERACTIVE PRACTICE QUIZ
        ══════════════════════════════════════════════════════════════ */}
        {(activeTab === 'all' || activeTab === 'quiz') && (
          <div id="assessment-section" data-assessment-section="true" className="rounded-2xl border border-student-border bg-white p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between border-b border-student-border pb-3">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-student-primary text-xs font-black text-white">
                  4
                </span>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-student-ink">
                    Quick Mastery Quiz (अभ्यास प्रश्न)
                  </h3>
                  <p className="text-xs text-student-muted">
                    Test your knowledge of capital & small letters and alphabet vocabulary
                  </p>
                </div>
              </div>

              {quizSubmitted && (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-student-primary bg-student-soft border border-student-border px-3 py-1 rounded-lg">
                    Score: {quizScore} / {QUICK_QUESTIONS.length}
                  </span>
                  <button
                    type="button"
                    onClick={handleQuizReset}
                    className="flex items-center gap-1 text-xs font-bold text-student-primary hover:underline cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset</span>
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-4">
              {QUICK_QUESTIONS.map((qItem, idx) => {
                const selected = quizAnswers[qItem.id];
                return (
                  <div
                    key={qItem.id}
                    className="rounded-xl border border-student-border bg-slate-50/60 p-4 space-y-3"
                  >
                    <h4 className="text-xs font-bold text-student-ink">
                      Q{idx + 1}. {qItem.q}
                    </h4>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {qItem.options.map((opt) => {
                        const isSelected = selected === opt;
                        let btnStyle = 'border-student-border bg-white text-student-ink hover:border-slate-300';

                        if (quizSubmitted) {
                          if (opt === qItem.correct) {
                            btnStyle = 'border-student-primary bg-student-soft text-student-primary font-bold';
                          } else if (isSelected) {
                            btnStyle = 'border-red-500 bg-red-50 text-red-600';
                          }
                        } else if (isSelected) {
                          btnStyle = 'border-student-primary bg-student-soft text-student-primary font-bold shadow-card';
                        }

                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={quizSubmitted}
                            onClick={() =>
                              setQuizAnswers((prev) => ({
                                ...prev,
                                [qItem.id]: opt,
                              }))
                            }
                            className={`rounded-xl border-2 p-2.5 text-xs text-center transition-all cursor-pointer ${btnStyle}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {!quizSubmitted ? (
                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    disabled={Object.keys(quizAnswers).length < QUICK_QUESTIONS.length}
                    onClick={handleQuizSubmit}
                    className="inline-flex items-center gap-2 rounded-xl bg-student-primary px-6 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>
                      Submit {Object.keys(quizAnswers).length < QUICK_QUESTIONS.length ? `(${Object.keys(quizAnswers).length} / ${QUICK_QUESTIONS.length})` : ''}
                    </span>
                  </button>
                </div>
              ) : (
                <div className="pt-4 border-t border-student-border flex flex-col sm:flex-row items-center justify-between gap-3 bg-gradient-to-r from-student-soft via-white to-student-soft p-4 rounded-xl border border-emerald-200">
                  <div className="space-y-0.5 text-center sm:text-left">
                    <h4 className="text-sm font-bold text-student-ink flex items-center justify-center sm:justify-start gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-student-primary" />
                      <span>Quiz Evaluated: Score {quizScore} / {QUICK_QUESTIONS.length} ({Math.round(((quizScore || 0) / QUICK_QUESTIONS.length) * 100)}%)</span>
                    </h4>
                    <p className="text-xs text-student-muted">
                      Click Save &amp; Exit to record your score and mark this lesson as done in your dashboard.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleQuizReset}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-3.5 py-2 text-xs font-bold text-student-ink hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Try Again</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSaveAndExit}
                      className="inline-flex items-center gap-2 rounded-xl bg-student-primary hover:bg-student-primary px-6 py-2.5 text-xs font-bold text-white shadow-xs active:scale-98 transition-all shrink-0 cursor-pointer"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Save &amp; Exit</span>
                    </button>
                    <NextLessonButton onBeforeNavigate={handleSaveAndExit} />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}


type UppercaseLowercaseLessonViewBlocks = UppercaseLowercaseDataContent & { QUICK_QUESTIONS: { id: number; q: string; options: string[]; correct: string; }[] };

/** Loads this lesson's content from the database, then shows the lesson. */
export function UppercaseLowercaseLessonView(props: UppercaseLowercaseLessonViewProps) {
  return (
    <LessonContentGate<UppercaseLowercaseLessonViewBlocks> lessonKey="a1_u01_uppercase_lowercase">
      {(content) => <UppercaseLowercaseLessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
