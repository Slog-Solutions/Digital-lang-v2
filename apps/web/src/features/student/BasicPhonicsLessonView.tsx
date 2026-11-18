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
  Search,
  VolumeX,
} from 'lucide-react';
import {
  BASIC_PHONICS_MASTERCLASS_VIDEO,
  BASIC_LETTER_SOUNDS,
  BLENDING_EXAMPLES,
  THREE_LETTER_WORDS,
  SHORT_VOWEL_SOUNDS,
  BEGINNING_SOUNDS_DATA,
  ENDING_SOUNDS_DATA,
  PHONICS_PRACTICE_QUESTIONS,
} from './basicPhonicsData';

interface BasicPhonicsLessonViewProps {
  onBackToDashboard: () => void;
  onLessonCompleted?: (score: number, total: number) => void;
  studentId?: string;
  studentName?: string;
  initialMode?: 'study' | 'assessment';
}

export function BasicPhonicsLessonView({
  onBackToDashboard,
  onLessonCompleted,
  studentId,
  studentName,
  initialMode = 'study',
}: BasicPhonicsLessonViewProps) {
  // Navigation tab
  const [activeTab, setActiveTab] = useState<
    | 'all'
    | 'video'
    | 'concept'
    | 'sounds'
    | 'blending'
    | 'three_letter'
    | 'short_vowels'
    | 'beginning'
    | 'ending'
    | 'practice'
  >(initialMode === 'assessment' ? 'practice' : 'all');

  // Video state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1);

  // Audio / Speech Synthesis state
  const [playingAudioKey, setPlayingAudioKey] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<'1×' | '0.75×' | '1.25×'>('1×');

  // Filter search for 26 letter sounds
  const [letterFilter, setLetterFilter] = useState('');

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

  // Practice Quiz handling
  const handleSelectQuizOption = (questionId: number, option: string) => {
    if (quizSubmitted) return;
    setQuizAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  const calculateScore = () => {
    let score = 0;
    PHONICS_PRACTICE_QUESTIONS.forEach((q) => {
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
    const totalPossible = PHONICS_PRACTICE_QUESTIONS.length;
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

  const filteredSounds = BASIC_LETTER_SOUNDS.filter(
    (item) =>
      item.letter.toLowerCase().includes(letterFilter.toLowerCase()) ||
      item.example.toLowerCase().includes(letterFilter.toLowerCase()) ||
      item.hindiMeaning.includes(letterFilter) ||
      item.sound.toLowerCase().includes(letterFilter.toLowerCase())
  );

  return (
    <main className="flex-1 overflow-hidden p-4 sm:p-6 flex flex-col justify-between gap-4 h-full bg-[#fdf6e7]">
      {/* ── TOP SUBHEADER ── */}
      <div className="flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              stopAudio();
              onBackToDashboard();
            }}
            className="flex items-center gap-1.5 rounded-xl border border-[#e7e9ef] bg-white px-3 py-1.5 text-xs font-bold text-[#202438] hover:bg-slate-50 transition-colors cursor-pointer shadow-2xs"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Dashboard</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* Audio Speed Selector */}
          <div className="flex items-center gap-1 bg-white border border-[#e7e9ef] rounded-xl px-2 py-1 shadow-2xs">
            <Volume2 className="h-3.5 w-3.5 text-[#5555d9]" />
            <span className="text-[11px] font-semibold text-[#73798b] mr-1">Voice:</span>
            {(['0.75×', '1×', '1.25×'] as const).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => setAudioSpeed(spd)}
                className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition-all cursor-pointer ${
                  audioSpeed === spd
                    ? 'bg-[#5555d9] text-white'
                    : 'text-[#73798b] hover:text-[#202438] hover:bg-slate-100'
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
            className="flex items-center gap-1.5 rounded-xl border border-[#e7e9ef] bg-white px-3.5 py-1.5 text-xs font-bold text-[#202438] hover:bg-slate-50 transition-colors cursor-pointer shadow-2xs"
          >
            <span>Save & exit</span>
          </button>
        </div>
      </div>

      {/* ── LESSON BANNER ── */}
      <div className="flex items-center justify-between rounded-2xl border border-[#e7e9ef] bg-white px-5 py-3.5 shadow-2xs shrink-0">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="rounded-md bg-[#eeedff] px-2.5 py-0.5 text-[10px] font-bold text-[#5555d9]">
              A1 · FOUNDATION
            </span>
            <span className="rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200/80 px-2 py-0.5 text-[10px] font-bold">
              Level: Beginner (शुरुआती स्तर)
            </span>
            <span className="text-xs font-medium text-[#73798b]">
              Unit 01 · Alphabet & Basic Sounds
            </span>
          </div>
          <h2 className="text-lg font-black tracking-tight text-[#202438]">
            What is Phonics? (फोनिक्स क्या है?) — Basic Phonics
          </h2>
          <p className="text-xs text-[#5555d9] font-medium">
            Learn letter sounds, three-letter CVC blending, short vowels, and beginning/ending sounds
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eeedff] text-[#5555d9]">
            <BookOpen className="h-5 w-5" />
          </div>
          <div className="text-right">
            <div className="text-[11px] font-bold text-[#73798b]">Mastery Course</div>
            <div className="text-xs font-black text-[#202438]">7 Core Phonics Sections</div>
          </div>
        </div>
      </div>

      {/* ── NAVIGATION TABS ── */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 shrink-0 scrollbar-none">
        {[
          { id: 'all', label: 'All Sections' },
          { id: 'video', label: 'Masterclass Video' },
          { id: 'concept', label: '1. What is Phonics?' },
          { id: 'sounds', label: '2. 26 Letter Sounds' },
          { id: 'blending', label: '3. What is Blending?' },
          { id: 'three_letter', label: '4. Three-Letter Words' },
          { id: 'short_vowels', label: '5. Short Vowels' },
          { id: 'beginning', label: '6. Beginning Sounds' },
          { id: 'ending', label: '7. Ending Sounds' },
          { id: 'practice', label: '8. Practice Quiz' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#5555d9] text-white shadow-2xs'
                : 'bg-white border border-[#e7e9ef] text-[#73798b] hover:bg-slate-50 hover:text-[#202438]'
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
          <section className="rounded-2xl border border-[#e7e9ef] bg-white p-5 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#f1f3f7] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#eeedff] text-[#5555d9]">
                  <VideoIcon className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#202438]">
                    {BASIC_PHONICS_MASTERCLASS_VIDEO.title}
                  </h3>
                  <p className="text-xs text-[#73798b]">
                    {BASIC_PHONICS_MASTERCLASS_VIDEO.hindiTitle}
                  </p>
                </div>
              </div>

              {/* Video Speed Controls */}
              <div className="flex items-center gap-1.5 self-start sm:self-auto">
                <span className="text-[11px] font-semibold text-[#73798b]">Speed:</span>
                {[0.75, 1, 1.25, 1.5].map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => handleVideoSpeedChange(spd)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer transition-all ${
                      videoPlaybackRate === spd
                        ? 'bg-[#5555d9] text-white'
                        : 'bg-[#f4f5f8] text-[#73798b] hover:bg-slate-200'
                    }`}
                  >
                    {spd}×
                  </button>
                ))}
              </div>
            </div>

            {/* Video Player Box / Placeholder */}
            <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-900 border border-slate-800 shadow-inner flex items-center justify-center">
              <video
                ref={videoRef}
                controls
                className="h-full w-full object-cover"
                poster="/images/phonics-poster.png"
              >
                <source src={BASIC_PHONICS_MASTERCLASS_VIDEO.primarySrc} type="video/mp4" />
                <source src={BASIC_PHONICS_MASTERCLASS_VIDEO.secondarySrc} type="video/mp4" />
                <source src={BASIC_PHONICS_MASTERCLASS_VIDEO.fallbackSrc} type="video/mp4" />
                Your browser does not support HTML video.
              </video>

              {/* Decorative Overlay for Masterclass */}
              <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-4 bg-gradient-to-t from-black/60 via-transparent to-black/20">
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-black/40 backdrop-blur-md px-2.5 py-1 text-[10px] font-bold text-white border border-white/20">
                    MASTERCLASS · {BASIC_PHONICS_MASTERCLASS_VIDEO.duration}
                  </span>
                  <span className="rounded-md bg-[#5555d9]/80 backdrop-blur-md px-2.5 py-1 text-[10px] font-bold text-white">
                    HD Interactive Video
                  </span>
                </div>
              </div>
            </div>

            <p className="text-xs text-[#73798b] leading-relaxed">
              {BASIC_PHONICS_MASTERCLASS_VIDEO.description}
            </p>
          </section>
        )}

        {/* ── 1. WHAT IS PHONICS? (फोनिक्स क्या है?) ── */}
        {(activeTab === 'all' || activeTab === 'concept') && (
          <section className="rounded-2xl border border-[#e7e9ef] bg-white p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2.5 border-b border-[#f1f3f7] pb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 font-black text-sm">
                1
              </div>
              <div>
                <h3 className="text-base font-bold text-[#202438]">
                  What is Phonics? (फोनिक्स क्या है?)
                </h3>
                <p className="text-xs text-[#73798b]">
                  Understanding the connection between letter symbols and human speech sounds
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 space-y-2">
                <div className="flex items-center gap-2 text-indigo-900 font-bold text-xs uppercase tracking-wider">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>English Definition</span>
                </div>
                <p className="text-sm font-semibold text-[#202438] leading-relaxed">
                  Phonics is a way to learn how letters sound and how to read words. Every letter has a
                  sound. We join these sounds to read words.
                </p>
              </div>

              <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-4 space-y-2">
                <div className="flex items-center gap-2 text-amber-900 font-bold text-xs uppercase tracking-wider">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>हिंदी व्याख्या (Hindi Explanation)</span>
                </div>
                <p className="text-sm font-semibold text-[#202438] leading-relaxed">
                  फोनिक्स अक्षरों की आवाज़ सीखने और शब्दों को पढ़ने का एक तरीका है। हर अक्षर की एक आवाज़
                  होती है। हम इन आवाज़ों को जोड़कर शब्द पढ़ते हैं।
                </p>
              </div>
            </div>

            {/* Introductory Example: C + A + T = CAT */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#73798b]">
                  Detailed Introductory Example (विस्तृत उदाहरण)
                </h4>
                <button
                  type="button"
                  onClick={() => speakText('C makes k sound. A makes a sound. T makes t sound. Cat!', 'cat_intro')}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-100 text-indigo-700 hover:bg-indigo-200 text-xs font-bold transition-colors cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Listen Example</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="rounded-lg bg-white p-3 border border-slate-200 flex items-center justify-between">
                  <div>
                    <div className="text-base font-black text-indigo-600">Letter C</div>
                    <div className="text-xs font-bold text-[#202438]">Makes /k/ sound</div>
                    <div className="text-[11px] text-[#73798b]">C की आवाज़ /क्/ है</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakText('k', 'sound_c')}
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-indigo-100 text-indigo-600 transition-colors"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="rounded-lg bg-white p-3 border border-slate-200 flex items-center justify-between">
                  <div>
                    <div className="text-base font-black text-emerald-600">Letter A</div>
                    <div className="text-xs font-bold text-[#202438]">Makes /æ/ sound</div>
                    <div className="text-[11px] text-[#73798b]">A की आवाज़ /ऐ/ जैसी है</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakText('a', 'sound_a')}
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-emerald-100 text-emerald-600 transition-colors"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="rounded-lg bg-white p-3 border border-slate-200 flex items-center justify-between">
                  <div>
                    <div className="text-base font-black text-rose-600">Letter T</div>
                    <div className="text-xs font-bold text-[#202438]">Makes /t/ sound</div>
                    <div className="text-[11px] text-[#73798b]">T की आवाज़ /ट्/ है</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakText('t', 'sound_t')}
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-100 text-rose-600 transition-colors"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Join formula banner */}
              <div className="rounded-xl bg-gradient-to-r from-[#eeedff] to-emerald-50 border border-[#d6d5f7] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-black text-[#202438]">
                    C + A + T = <span className="text-[#5555d9]">CAT</span> (बिल्ली)
                  </div>
                  <p className="text-xs text-[#73798b]">
                    When we join these sounds, we can read the word CAT. (जब हम इन आवाज़ों को जोड़ते हैं, तो हम CAT शब्द पढ़ सकते हैं।)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => speakText('C A T, Cat', 'cat_blend_button')}
                  className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#5555d9] text-white hover:bg-[#4343c4] text-xs font-bold transition-all shadow-2xs cursor-pointer"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Pronounce CAT</span>
                </button>
              </div>
            </div>
          </section>
        )}

        {/* ── 2. BASIC LETTER SOUNDS (अक्षरों की सामान्य आवाज़ें) ── */}
        {(activeTab === 'all' || activeTab === 'sounds') && (
          <section className="rounded-2xl border border-[#e7e9ef] bg-white p-5 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#f1f3f7] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 font-black text-sm">
                  2
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#202438]">
                    Basic Letter Sounds (अक्षरों की सामान्य आवाज़ें)
                  </h3>
                  <p className="text-xs text-[#73798b]">
                    Learn these basic sounds. (इन अक्षरों की सामान्य आवाज़ें सीखें।)
                  </p>
                </div>
              </div>

              {/* Search input for letters */}
              <div className="relative w-full sm:w-60">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#73798b]" />
                <input
                  type="text"
                  placeholder="Search letter or word..."
                  value={letterFilter}
                  onChange={(e) => setLetterFilter(e.target.value)}
                  className="w-full rounded-xl border border-[#e7e9ef] bg-slate-50 pl-8 pr-3 py-1.5 text-xs text-[#202438] placeholder-[#73798b] focus:border-[#5555d9] focus:outline-none focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* Note alert banner */}
            <div className="rounded-xl bg-amber-50 border border-amber-200/80 p-3 text-xs text-amber-900 flex items-start gap-2">
              <Sparkles className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Note (विशेष ध्यान):</span> The sounds are shown using IPA symbols. Hindi meanings are approximate pronunciation guides, not exact English sounds.
              </div>
            </div>

            {/* Table of 26 letters */}
            <div className="overflow-x-auto rounded-xl border border-[#e7e9ef]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#f7f8fb] text-[#73798b] font-bold border-b border-[#e7e9ef]">
                  <tr>
                    <th className="py-2.5 px-3">Letter</th>
                    <th className="py-2.5 px-3">Sound (IPA)</th>
                    <th className="py-2.5 px-3">Example Word</th>
                    <th className="py-2.5 px-3">Hindi Meaning (हिंदी अर्थ)</th>
                    <th className="py-2.5 px-3 text-right">Listen Audio</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f1f3f7]">
                  {filteredSounds.map((item) => (
                    <tr
                      key={item.letter}
                      className="hover:bg-[#fcfcff] transition-colors"
                    >
                      <td className="py-2.5 px-3 font-black text-sm text-[#5555d9]">
                        {item.letter}
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-800">
                        {item.sound}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-[#202438]">
                        {item.example}
                      </td>
                      <td className="py-2.5 px-3 text-[#73798b] font-medium">
                        {item.hindiMeaning}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            speakText(
                              `${item.letter}. ${item.example}`,
                              `sound_row_${item.letter}`
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-[#e7e9ef] bg-white px-2 py-1 text-[11px] font-bold text-[#5555d9] hover:bg-[#eeedff] transition-colors cursor-pointer"
                        >
                          <Volume2 className="h-3 w-3" />
                          <span>Hear</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredSounds.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-xs text-[#73798b]">
                        No matching letter or word found for &quot;{letterFilter}&quot;.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* ── 3. WHAT IS BLENDING? (ब्लेंडिंग क्या है?) ── */}
        {(activeTab === 'all' || activeTab === 'blending') && (
          <section className="rounded-2xl border border-[#e7e9ef] bg-white p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2.5 border-b border-[#f1f3f7] pb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 font-black text-sm">
                3
              </div>
              <div>
                <h3 className="text-base font-bold text-[#202438]">
                  What is Blending? (ब्लेंडिंग क्या है?)
                </h3>
                <p className="text-xs text-[#73798b]">
                  Blending means joining individual letter sounds to make a complete word. (ब्लेंडिंग का मतलब अलग-अलग अक्षरों की आवाज़ों को जोड़कर पूरा शब्द बनाना है।)
                </p>
              </div>
            </div>

            <p className="text-xs text-[#73798b]">
              Let&apos;s understand with examples. (आइए उदाहरणों से समझते हैं।)
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {BLENDING_EXAMPLES.map((b, idx) => (
                <div
                  key={b.word}
                  className="rounded-xl border border-[#e7e9ef] bg-gradient-to-br from-white to-[#fbfbfe] p-4 space-y-3 hover:border-[#5555d9]/60 hover:shadow-2xs transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-[#eeedff] text-[#5555d9] px-2 py-0.5 text-[11px] font-bold">
                        Example {idx + 1}
                      </span>
                      <h4 className="text-sm font-black text-[#202438]">
                        {b.word} ({b.hindiMeaning})
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        speakText(
                          `${b.parts.map((p) => p.letter).join(' ')}, ${b.word}`,
                          `blend_${b.word}`
                        )
                      }
                      className="p-1.5 rounded-lg bg-[#eeedff] text-[#5555d9] hover:bg-[#5555d9] hover:text-white transition-colors cursor-pointer"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Individual letter breakdown */}
                  <div className="grid grid-cols-3 gap-2">
                    {b.parts.map((p, pIdx) => (
                      <div
                        key={pIdx}
                        className="rounded-lg bg-white border border-slate-200 p-2 text-center"
                      >
                        <div className="text-base font-black text-[#5555d9]">{p.letter}</div>
                        <div className="text-[11px] font-mono text-[#73798b]">{p.sound}</div>
                      </div>
                    ))}
                  </div>

                  {/* Formula banner */}
                  <div className="rounded-lg bg-slate-50 border border-slate-200/80 px-3 py-2 text-xs font-semibold text-[#202438] flex items-center justify-between">
                    <div>
                      <span>Join the sounds: </span>
                      <span className="font-bold text-[#5555d9]">{b.blendingFormula}</span>
                    </div>
                    <span className="text-[11px] text-[#73798b]">
                      ({b.hindiMeaning})
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── 4. THREE-LETTER WORDS (तीन अक्षरों वाले शब्द) ── */}
        {(activeTab === 'all' || activeTab === 'three_letter') && (
          <section className="rounded-2xl border border-[#e7e9ef] bg-white p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2.5 border-b border-[#f1f3f7] pb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 font-black text-sm">
                4
              </div>
              <div>
                <h3 className="text-base font-bold text-[#202438]">
                  Three-Letter Words (तीन अक्षरों वाले शब्द)
                </h3>
                <p className="text-xs text-[#73798b]">
                  These words are easy to read using phonics. (फोनिक्स की मदद से इन शब्दों को आसानी से पढ़ा जा सकता है।)
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
              {THREE_LETTER_WORDS.map((item) => (
                <div
                  key={item.word}
                  className="rounded-xl border border-[#e7e9ef] bg-white p-3 text-center space-y-1 hover:border-[#5555d9] hover:shadow-2xs transition-all flex flex-col justify-between"
                >
                  <div className="text-base font-black text-[#5555d9] tracking-wider">
                    {item.word}
                  </div>
                  <div className="text-[10px] font-mono font-bold text-slate-500 bg-slate-50 rounded py-0.5">
                    {item.soundCombination}
                  </div>
                  <div className="text-[11px] text-[#73798b] font-medium">
                    {item.hindiMeaning}
                  </div>
                  <button
                    type="button"
                    onClick={() => speakText(item.word, `word_${item.word}`)}
                    className="mt-1 w-full flex items-center justify-center gap-1 rounded-lg border border-[#e7e9ef] bg-slate-50 py-1 text-[10px] font-bold text-[#5555d9] hover:bg-[#eeedff] transition-colors cursor-pointer"
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>Play</span>
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── 5. SHORT VOWEL SOUNDS (छोटे स्वरों की आवाज़ें) ── */}
        {(activeTab === 'all' || activeTab === 'short_vowels') && (
          <section className="rounded-2xl border border-[#e7e9ef] bg-white p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2.5 border-b border-[#f1f3f7] pb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 font-black text-sm">
                5
              </div>
              <div>
                <h3 className="text-base font-bold text-[#202438]">
                  Short Vowel Sounds (छोटे स्वरों की आवाज़ें)
                </h3>
                <p className="text-xs text-[#73798b]">
                  Vowels can make short sounds in words. There are five short vowel sounds commonly taught to beginners. (स्वर शब्दों में छोटी आवाज़ें भी बनाते हैं।)
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
              {SHORT_VOWEL_SOUNDS.map((item) => (
                <div
                  key={item.vowel}
                  className="rounded-xl border border-amber-200 bg-amber-50/40 p-3.5 space-y-2 flex flex-col justify-between text-center"
                >
                  <div>
                    <div className="text-2xl font-black text-amber-700">{item.vowel}</div>
                    <div className="text-xs font-mono font-bold text-amber-900 bg-amber-100/60 rounded px-1.5 py-0.5 inline-block mt-1">
                      {item.sound}
                    </div>
                  </div>

                  <div className="space-y-0.5">
                    <div className="text-sm font-bold text-[#202438]">{item.example}</div>
                    <div className="text-xs text-[#73798b]">{item.hindiMeaning}</div>
                  </div>

                  <div className="text-[10px] text-amber-900 font-medium bg-white/80 rounded p-1 border border-amber-100">
                    {item.rememberPhrase}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        `${item.vowel}. Sound: ${item.sound}. As in: ${item.example}`,
                        `vowel_${item.vowel}`
                      )
                    }
                    className="w-full flex items-center justify-center gap-1 rounded-lg bg-amber-600 text-white hover:bg-amber-700 py-1 text-[11px] font-bold transition-colors cursor-pointer"
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>Pronounce</span>
                  </button>
                </div>
              ))}
            </div>

            {/* Remember box */}
            <div className="rounded-xl border border-indigo-100 bg-[#eeedff]/50 p-4 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#5555d9]">
                Remember (याद रखें)
              </h4>
              <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-xs font-medium text-[#202438]">
                {SHORT_VOWEL_SOUNDS.map((item) => (
                  <li key={item.vowel} className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span>{item.rememberPhrase}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* ── 6. BEGINNING SOUNDS (शुरुआती आवाज़ पहचानना) ── */}
        {(activeTab === 'all' || activeTab === 'beginning') && (
          <section className="rounded-2xl border border-[#e7e9ef] bg-white p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2.5 border-b border-[#f1f3f7] pb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 font-black text-sm">
                6
              </div>
              <div>
                <h3 className="text-base font-bold text-[#202438]">
                  Beginning Sounds (शुरुआती आवाज़ पहचानना)
                </h3>
                <p className="text-xs text-[#73798b]">
                  The first sound of a word is called its beginning sound. (किसी शब्द की पहली आवाज़ को शुरुआती आवाज़ कहते हैं।)
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {BEGINNING_SOUNDS_DATA.map((item) => (
                <div
                  key={item.word}
                  className="rounded-xl border border-[#e7e9ef] bg-white p-3.5 space-y-2 text-center hover:border-indigo-400 hover:shadow-2xs transition-all"
                >
                  <div className="text-lg font-black text-[#202438]">
                    <span className="text-indigo-600 underline decoration-indigo-300 decoration-2">
                      {item.letter}
                    </span>
                    {item.word.slice(1)}
                  </div>
                  <div className="text-xs text-[#73798b] font-medium">{item.hindiMeaning}</div>
                  <div className="rounded-lg bg-indigo-50 border border-indigo-100 py-1 text-xs">
                    <span className="text-[#73798b] font-medium">First sound: </span>
                    <span className="font-mono font-bold text-indigo-700">{item.sound}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(`${item.word}. Beginning sound: ${item.letter}`, `beg_${item.word}`)
                    }
                    className="w-full flex items-center justify-center gap-1 rounded-lg border border-[#e7e9ef] bg-slate-50 py-1 text-[11px] font-bold text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>Listen</span>
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── 7. ENDING SOUNDS (अंतिम आवाज़ पहचानना) ── */}
        {(activeTab === 'all' || activeTab === 'ending') && (
          <section className="rounded-2xl border border-[#e7e9ef] bg-white p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2.5 border-b border-[#f1f3f7] pb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 font-black text-sm">
                7
              </div>
              <div>
                <h3 className="text-base font-bold text-[#202438]">
                  Ending Sounds (अंतिम आवाज़ पहचानना)
                </h3>
                <p className="text-xs text-[#73798b]">
                  The last sound of a word is called its ending sound. (किसी शब्द की आखिरी आवाज़ को अंतिम आवाज़ कहते हैं।)
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {ENDING_SOUNDS_DATA.map((item) => (
                <div
                  key={item.word}
                  className="rounded-xl border border-[#e7e9ef] bg-white p-3.5 space-y-2 text-center hover:border-emerald-400 hover:shadow-2xs transition-all"
                >
                  <div className="text-lg font-black text-[#202438]">
                    {item.word.slice(0, -1)}
                    <span className="text-emerald-600 underline decoration-emerald-300 decoration-2">
                      {item.letter}
                    </span>
                  </div>
                  <div className="text-xs text-[#73798b] font-medium">{item.hindiMeaning}</div>
                  <div className="rounded-lg bg-emerald-50 border border-emerald-100 py-1 text-xs">
                    <span className="text-[#73798b] font-medium">Last sound: </span>
                    <span className="font-mono font-bold text-emerald-700">{item.sound}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(`${item.word}. Ending sound: ${item.letter}`, `end_${item.word}`)
                    }
                    className="w-full flex items-center justify-center gap-1 rounded-lg border border-[#e7e9ef] bg-slate-50 py-1 text-[11px] font-bold text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>Listen</span>
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── 8. PRACTICE EXERCISE & TEST EVALUATION ── */}
        {(activeTab === 'all' || activeTab === 'practice') && (
          <section id="assessment-section" data-assessment-section="true" className="rounded-2xl border-2 border-indigo-200 bg-white p-5 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#f1f3f7] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eeedff] text-[#5555d9]">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-[#202438]">
                    Practice Exercise & Mastery Test (अभ्यास और परीक्षा)
                  </h3>
                  <p className="text-xs text-[#73798b]">
                    Answer all 10 questions to verify phonics, blending, short vowels, and sound recognition.
                  </p>
                </div>
              </div>

              {quizSubmitted && quizScore !== null && (
                <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-1.5">
                  <Award className="h-4 w-4 text-emerald-600" />
                  <span className="text-xs font-bold text-emerald-800">
                    Score: {quizScore} / {PHONICS_PRACTICE_QUESTIONS.length} (
                    {Math.round((quizScore / PHONICS_PRACTICE_QUESTIONS.length) * 100)}%)
                  </span>
                </div>
              )}
            </div>

            {/* Questions Grid */}
            <div className="space-y-4">
              {PHONICS_PRACTICE_QUESTIONS.map((q, idx) => {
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
                        ? 'border-indigo-200 bg-indigo-50/30'
                        : 'border-[#e7e9ef] bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-[#73798b]">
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
                        <h4 className="text-xs sm:text-sm font-bold text-[#202438]">
                          {q.question}
                        </h4>
                        <p className="text-[11px] text-[#73798b] font-medium">
                          {q.hindiQuestion}
                        </p>
                      </div>

                      {q.word && (
                        <button
                          type="button"
                          onClick={() => speakText(q.word || '', `quiz_q_${q.id}`)}
                          className="shrink-0 p-1.5 rounded-lg bg-white border border-[#e7e9ef] text-[#5555d9] hover:bg-[#eeedff] transition-colors cursor-pointer"
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    {/* Options list */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      {q.options.map((opt) => {
                        const isChosen = selectedOption === opt;
                        const isRightAnswer = q.correct === opt;

                        let btnStyle =
                          'border-[#e7e9ef] bg-white hover:border-[#5555d9] text-[#202438]';
                        if (quizSubmitted) {
                          if (isRightAnswer) {
                            btnStyle = 'border-emerald-500 bg-emerald-100 text-emerald-900 font-bold';
                          } else if (isChosen && !isRightAnswer) {
                            btnStyle = 'border-rose-400 bg-rose-100 text-rose-900 font-bold';
                          } else {
                            btnStyle = 'border-slate-200 bg-slate-50 text-slate-400';
                          }
                        } else if (isChosen) {
                          btnStyle = 'border-[#5555d9] bg-[#eeedff] text-[#5555d9] font-bold';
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
                      <div className="text-[11px] text-[#73798b] bg-white/80 p-2.5 rounded-lg border border-slate-200">
                        <span className="font-bold text-[#202438]">Explanation: </span>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Bottom Actions: Submit and Save & Exit */}
            <div className="border-t border-[#f1f3f7] pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-[#73798b]">
                {Object.keys(quizAnswers).length} of {PHONICS_PRACTICE_QUESTIONS.length} answered
              </div>

              <div className="flex items-center gap-2">
                {quizSubmitted && (
                  <button
                    type="button"
                    onClick={handleResetQuiz}
                    className="flex items-center gap-1.5 rounded-xl border border-[#e7e9ef] bg-white px-3.5 py-2 text-xs font-bold text-[#202438] hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Try Again</span>
                  </button>
                )}

                {!quizSubmitted ? (
                  <button
                    type="button"
                    onClick={handleSubmitQuiz}
                    className="flex items-center gap-2 rounded-xl bg-[#5555d9] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#4343c4] transition-all shadow-md cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Submit</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSaveAndExit}
                      className="flex items-center gap-2 rounded-xl bg-[#31835f] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#276e4f] transition-all shadow-md cursor-pointer"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Save & Exit</span>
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

