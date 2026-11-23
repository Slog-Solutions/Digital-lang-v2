import { useState, useRef, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Play,
  Pause,
  Volume2,
  Sparkles,
  BookOpen,
  Video as VideoIcon,
  CheckCircle2,
  Headphones,
  Lightbulb,
  Check,
  Award,
  Layers,
  HelpCircle,
} from 'lucide-react';
import { VideoFavouriteButton } from './VideoFavouriteButton';
import languageLabImg from '../../assets/language-lab.jpg';

interface WordPhrasalStressLessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
}

export function WordPhrasalStressLessonView({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
}: WordPhrasalStressLessonViewProps) {
  // ── Video State ──
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1);
  const [activeSpeed, setActiveSpeed] = useState<number>(1);

  // ── Audio Speech Synthesis State ──
  const [activeSpeakingWord, setActiveSpeakingWord] = useState<string | null>(null);

  // ── Interactive Stress Drill State ──
  const [selectedDrillAnswers, setSelectedDrillAnswers] = useState<Record<number, string>>({});
  const [drillFeedback, setDrillFeedback] = useState<Record<number, 'correct' | 'incorrect'>>({});

  // ── Timer State ──
  const [studyElapsedSeconds, setStudyElapsedSeconds] = useState<number>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStudyElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Format elapsed time (MM:SS)
  const formattedStudyTime = useMemo(() => {
    const mins = Math.floor(studyElapsedSeconds / 60);
    const secs = studyElapsedSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, [studyElapsedSeconds]);

  // Offline TTS Speech function
  const speakWord = (text: string, rate = 0.85) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = rate;
      utterance.lang = 'en-US';
      utterance.onstart = () => setActiveSpeakingWord(text);
      utterance.onend = () => setActiveSpeakingWord(null);
      utterance.onerror = () => setActiveSpeakingWord(null);
      window.speechSynthesis.speak(utterance);
    } catch {
      setActiveSpeakingWord(null);
    }
  };

  const handleVideoSpeedChange = (speed: number) => {
    setActiveSpeed(speed);
    setVideoPlaybackRate(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  };

  // 1. Word Stress Examples Data
  const wordStressExamples = [
    { no: 1, word: 'TA-ble', displayWord: 'TABLE', stressPart: 'पहले भाग पर', hindi: 'मेज़', raw: 'table' },
    { no: 2, word: 'DOC-tor', displayWord: 'DOCTOR', stressPart: 'पहले भाग पर', hindi: 'डॉक्टर', raw: 'doctor' },
    { no: 3, word: 'TEA-cher', displayWord: 'TEACHER', stressPart: 'पहले भाग पर', hindi: 'शिक्षक', raw: 'teacher' },
    { no: 4, word: 'a-BOUT', displayWord: 'ABOUT', stressPart: 'दूसरे भाग पर', hindi: 'के बारे में', raw: 'about' },
    { no: 5, word: 'be-GIN', displayWord: 'BEGIN', stressPart: 'दूसरे भाग पर', hindi: 'शुरू करना', raw: 'begin' },
    { no: 6, word: 'IM-por-tant', displayWord: 'IMPORTANT', stressPart: 'पहले भाग पर', hindi: 'महत्वपूर्ण', raw: 'important' },
    { no: 7, word: 'COM-pu-ter', displayWord: 'COMPUTER', stressPart: 'पहले भाग पर', hindi: 'कंप्यूटर', raw: 'computer' },
    { no: 8, word: 'ED-u-cate', displayWord: 'EDUCATE', stressPart: 'पहले भाग पर', hindi: 'शिक्षा देना', raw: 'educate' },
  ];

  // 2. Phrasal Stress Examples Data
  const phrasalStressExamples = [
    { no: 1, phrase: 'GOOD morning', stressedWord: 'GOOD', hindi: 'सुप्रभात' },
    { no: 2, phrase: 'VERY beautiful', stressedWord: 'VERY, BEAUTIFUL', hindi: 'बहुत सुंदर' },
    { no: 3, phrase: 'BLACK coffee', stressedWord: 'BLACK, COFFEE', hindi: 'बिना दूध की कॉफी' },
    { no: 4, phrase: 'BOOK store', stressedWord: 'BOOK, STORE', hindi: 'किताबों की दुकान' },
    { no: 5, phrase: 'NEW car', stressedWord: 'NEW, CAR', hindi: 'नई कार' },
    { no: 6, phrase: 'HARD work', stressedWord: 'HARD, WORK', hindi: 'कठिन काम' },
  ];

  // 3. Difference Data
  const differenceItems = [
    {
      feature: 'Definition (परिभाषा)',
      wordStress: 'Stress within a word (शब्द के अंदर ज़ोर देना)',
      phrasalStress: 'Stress within a phrase (वाक्यांश में महत्वपूर्ण शब्द पर ज़ोर देना)',
    },
    {
      feature: 'Core Unit (मुख्य केंद्र)',
      wordStress: 'Focuses on syllables (अक्षरांशों पर केंद्रित)',
      phrasalStress: 'Focuses on words (शब्दों पर केंद्रित)',
    },
    {
      feature: 'Example 1 (उदाहरण 1)',
      wordStress: 'TA-ble',
      phrasalStress: 'I WANT tea',
    },
    {
      feature: 'Example 2 (उदाहरण 2)',
      wordStress: 'DOC-tor',
      phrasalStress: 'VERY GOOD',
    },
    {
      feature: 'Example 3 (उदाहरण 3)',
      wordStress: 'a-BOUT',
      phrasalStress: 'COME HERE',
    },
  ];

  // Interactive Quick Drill Items
  const quickDrillItems = [
    { id: 1, prompt: 'In the word "ABOUT", which syllable is stressed?', options: ['First (a-)', 'Second (-BOUT)'], correct: 'Second (-BOUT)', audio: 'about' },
    { id: 2, prompt: 'In the word "DOCTOR", which syllable is stressed?', options: ['First (DOC-)', 'Second (-tor)'], correct: 'First (DOC-)', audio: 'doctor' },
    { id: 3, prompt: 'In "GOOD morning", which word carries the primary greeting stress?', options: ['GOOD', 'morning'], correct: 'GOOD', audio: 'good morning' },
    { id: 4, prompt: 'In the word "BEGIN", which syllable receives extra emphasis?', options: ['First (be-)', 'Second (-GIN)'], correct: 'Second (-GIN)', audio: 'begin' },
  ];

  const handleDrillChoice = (id: number, chosen: string, correct: string) => {
    setSelectedDrillAnswers((prev) => ({ ...prev, [id]: chosen }));
    setDrillFeedback((prev) => ({
      ...prev,
      [id]: chosen === correct ? 'correct' : 'incorrect',
    }));
  };

  return (
    <main className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6 bg-[#f8f9fb]">
      {/* ── Top Subheader Bar ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <button
          type="button"
          onClick={onBackToDashboard}
          className="flex items-center gap-2 text-xs font-semibold text-[#73798b] hover:text-[#202438] transition-colors w-fit"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to dashboard</span>
        </button>

        <div className="flex items-center gap-3 self-end sm:self-auto">
          {/* Study Timer Badge */}
          <div className="flex items-center gap-1.5 rounded-lg border border-[#e7e9ef] bg-white px-3 py-1.5 text-xs text-[#73798b]">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-semibold text-[#202438]">Study Time: {formattedStudyTime}</span>
          </div>

          {/* Top Save & Exit Button */}
          {onSaveAndExit && (
            <button
              type="button"
              onClick={onSaveAndExit}
              className="flex items-center gap-1.5 rounded-xl border border-[#e7e9ef] bg-white px-3.5 py-1.5 text-xs font-bold text-[#202438] hover:bg-slate-50 transition-all cursor-pointer shadow-2xs"
              title="Save progress and return to dashboard"
            >
              <CheckCircle2 className="h-4 w-4 text-[#5555d9]" />
              <span>Save &amp; Exit</span>
            </button>
          )}

          {/* Top Next Lesson Button */}
          {onNextLesson && (
            <button
              type="button"
              onClick={onNextLesson}
              className="flex items-center gap-1.5 rounded-xl bg-[#5555d9] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#4343c4] shadow-xs transition-all cursor-pointer"
              title="Save and advance to next lesson"
            >
              <span>Next Lesson</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* ── Lesson Title Banner ── */}
      <div className="flex items-center justify-between rounded-2xl border border-[#e7e9ef] bg-white px-6 py-4 shadow-2xs shrink-0">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-[#eeedff] px-2.5 py-0.5 text-[10px] font-bold text-[#5555d9] uppercase tracking-wide">
              MODULE 1 · PRONUNCIATION LAB
            </span>
            <span className="text-xs font-medium text-[#73798b]">
              Module 03 · Stress &amp; Prominence
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#202438]">
            Word Stress and Phrasal Stress (शब्द और वाक्यांश में तनाव)
          </h1>
          <p className="text-xs text-[#73798b]">
            Learn how giving extra emphasis to syllables and key words creates natural English rhythm and clarity.
          </p>
        </div>

        <div className="hidden sm:flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eeedff] text-[#5555d9]">
          <Headphones className="h-6 w-6" />
        </div>
      </div>

      {/* ── 1. MASTERCLASS VIDEO SECTION (PLACE FOR VIDEO) ── */}
      <section className="rounded-2xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eeedff] text-[#5555d9]">
              <VideoIcon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#202438]">
                Word &amp; Phrasal Stress Masterclass (उच्चारण मास्टरक्लास)
              </h3>
              <p className="text-xs text-[#73798b]">
                Watch the masterclass video explaining syllable stress rules and phrasal rhythm in spoken English.
              </p>
            </div>
          </div>

          {/* Video Playback Speed Toggle */}
          <div className="flex items-center gap-1.5 self-start sm:self-auto">
            <span className="text-[11px] font-semibold text-[#73798b]">Playback Speed:</span>
            {[0.75, 1, 1.25, 1.5].map((speed) => (
              <button
                key={speed}
                type="button"
                onClick={() => handleVideoSpeedChange(speed)}
                className={`rounded-md px-2 py-0.5 text-xs font-bold transition-all ${
                  activeSpeed === speed
                    ? 'bg-[#5555d9] text-white'
                    : 'bg-slate-100 text-[#5a6072] hover:bg-slate-200'
                }`}
              >
                {speed}×
              </button>
            ))}
          </div>
        </div>

        {/* Video Player Box with Fallback Poster Container */}
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-inner flex flex-col items-center justify-center text-white">
          <video
            ref={videoRef}
            className="h-full w-full object-cover"
            controls
            playsInline
            poster={languageLabImg}
            onPlay={() => setIsVideoPlaying(true)}
            onPause={() => setIsVideoPlaying(false)}
          >
            <source src="/media-assets/word-phrasal-stress-masterclass.mp4" type="video/mp4" />
            Your browser does not support the video tag.
          </video>

          {/* Masterclass Overlay Backdrop */}
          {!isVideoPlaying && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-tr from-slate-950/90 via-slate-900/80 to-indigo-950/90 p-6 text-center pointer-events-none">
              <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#5555d9]/40 text-white shadow-lg backdrop-blur-md border border-white/20">
                <VideoIcon className="h-8 w-8 text-[#a5a4ff]" />
              </div>
              <span className="rounded-full bg-[#5555d9] px-3 py-1 text-[11px] font-bold tracking-wide uppercase text-white shadow-xs">
                Module 1 · Pronunciation Lab · Masterclass
              </span>
              <h4 className="mt-3 text-xl font-black text-white sm:text-2xl">
                Word Stress &amp; Phrasal Stress (शब्द और वाक्यांश में तनाव)
              </h4>
              <p className="mt-1 max-w-xl text-xs text-slate-300 sm:text-sm">
                Understand syllable emphasis (TA-ble, a-BOUT) and sentence cadence (GOOD morning, HARD work).
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs">
                  ⏱ Duration: 14 Mins
                </span>
                <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs">
                  🎓 CEFR Level: All Levels
                </span>
                <span className="rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-1 text-[11px] font-bold backdrop-blur-xs">
                  ✓ Syllables + Noun/Verb Stress + Content Words
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Video Favourite / Bookmark Action */}
        <div className="flex items-center justify-between px-1">
          <span className="text-xs text-slate-500 font-medium">Pronunciation Lab Masterclass Video</span>
          <VideoFavouriteButton
            video={{
              id: '07_word_stress_masterclass_video',
              title: 'Word & Phrasal Stress Masterclass',
              lessonTitle: 'Word And Phrasal Stress',
              spaceId: '07_pronunciation_lab',
              unitId: '07_word_stress',
              videoUrl: '/media-assets/word-phrasal-stress-masterclass.mp4',
              levelBadge: 'Module 1 · Pronunciation Lab',
            }}
          />
        </div>
      </section>

      {/* ── CORE DEFINITION OVERVIEW CARD ── */}
      <section className="rounded-2xl border border-indigo-100 bg-gradient-to-r from-[#eeedff]/60 via-white to-[#eeedff]/60 p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2 text-[#5555d9]">
          <Sparkles className="h-5 w-5" />
          <h2 className="text-base font-extrabold text-[#202438]">
            What is Stress in English? (अंग्रेज़ी में Stress क्या है?)
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm leading-relaxed">
          <div className="rounded-xl bg-white border border-[#e7e9ef] p-4 space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#5555d9]">In English</span>
            <p className="text-[#334155] font-medium">
              In English pronunciation, <strong>stress</strong> means giving extra emphasis to a particular syllable or word while speaking.
            </p>
          </div>

          <div className="rounded-xl bg-white border border-[#e7e9ef] p-4 space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">हिंदी में</span>
            <p className="text-[#334155] font-medium">
              हिंदी में <strong>Stress</strong> का अर्थ है किसी शब्द या वाक्यांश को बोलते समय किसी विशेष अक्षरांश (Syllable) या शब्द पर अधिक ज़ोर देना।
            </p>
          </div>
        </div>

        <div className="pt-2 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-[#73798b]">There are two important types:</span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#eeedff] px-3 py-1 text-xs font-bold text-[#5555d9]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#5555d9]" />
            1. Word Stress (शब्द में तनाव)
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-700" />
            2. Phrasal Stress (वाक्यांश में तनाव)
          </span>
        </div>
      </section>

      {/* ── 1. WORD STRESS SECTION ── */}
      <section className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs space-y-6">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#eeedff] text-xs font-bold text-[#5555d9]">
            1
          </span>
          <h2 className="text-lg font-extrabold text-[#202438]">1. Word Stress (शब्द में तनाव)</h2>
        </div>

        {/* English & Hindi Explanations */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-[#e7e9ef] bg-slate-50/50 p-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#5555d9]">Explanation in English</h3>
            <p className="text-xs text-[#475569] leading-relaxed">
              <strong>Word stress</strong> means giving extra emphasis to one particular syllable in a word.
            </p>
            <p className="text-xs text-[#475569] leading-relaxed">
              A syllable is a part of a word that contains a vowel sound. In a word with two or more syllables, we usually pronounce one syllable more strongly than the others.
            </p>
            <div className="text-[11px] font-semibold text-slate-500 bg-white p-2 rounded border border-slate-200">
              * Capital letters indicate the stressed syllable.
            </div>
          </div>

          <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800">Explanation in Hindi</h3>
            <p className="text-xs text-[#475569] leading-relaxed">
              <strong>Word Stress</strong> का मतलब है किसी शब्द के एक विशेष अक्षरांश (Syllable) पर अधिक ज़ोर देकर बोलना।
            </p>
            <p className="text-xs text-[#475569] leading-relaxed">
              जब किसी शब्द में दो या दो से अधिक Syllables होते हैं, तो उनमें से एक Syllable को बाकी की तुलना में अधिक ज़ोर से और स्पष्ट बोला जाता है।
            </p>
            <div className="text-[11px] font-semibold text-emerald-900 bg-white p-2 rounded border border-emerald-200">
              * बड़े अक्षरों (CAPITAL LETTERS) में लिखा भाग stressed syllable को दर्शाता है।
            </div>
          </div>
        </div>

        {/* Word Stress Examples Table */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#202438]">
              Examples of Word Stress (शब्द तनाव के उदाहरण)
            </h4>
            <span className="text-[11px] text-[#73798b]">Tap the speaker to hear stress emphasis</span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#e7e9ef]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f8f9fb] text-[#64748b] font-semibold uppercase tracking-wider border-b border-[#e7e9ef]">
                <tr>
                  <th className="px-4 py-3 w-12 text-center">No.</th>
                  <th className="px-4 py-3 min-w-[130px]">Word (Syllables)</th>
                  <th className="px-4 py-3 min-w-[150px]">Pronunciation with Stress</th>
                  <th className="px-4 py-3 min-w-[140px]">Stress Position (हिंदी)</th>
                  <th className="px-4 py-3 min-w-[140px]">Meaning (हिंदी अर्थ)</th>
                  <th className="px-4 py-3 text-right">Listen Audio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e7e9ef] text-[#202438]">
                {wordStressExamples.map((item) => (
                  <tr key={item.no} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-center text-[#73798b] font-medium">{item.no}</td>
                    <td className="px-4 py-3">
                      <span className="font-bold text-sm text-[#202438]">{item.word}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-extrabold text-sm text-[#5555d9] bg-[#eeedff] px-2.5 py-1 rounded-md tracking-wider">
                        {item.displayWord}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-emerald-800">
                      {item.stressPart}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-slate-700">
                      {item.hindi}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => speakWord(item.raw)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#e7e9ef] bg-white px-2.5 py-1 text-xs font-semibold text-[#5555d9] hover:bg-[#eeedff] transition-colors"
                        title={`Listen to ${item.raw}`}
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>Listen</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Remember (याद रखें) Box */}
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-amber-900 font-extrabold text-xs">
            <Lightbulb className="h-4 w-4 text-amber-600" />
            <span>Remember (याद रखें):</span>
          </div>
          <p className="text-xs font-semibold text-amber-950 pl-6 leading-relaxed">
            Word Stress में हम किसी शब्द के एक Syllable पर ज़ोर देते हैं, पूरे शब्द के हर भाग पर नहीं।
          </p>
          <p className="text-[11px] text-amber-800 pl-6">
            In word stress, we stress only one syllable strongly, not every part of the word.
          </p>
        </div>
      </section>

      {/* ── 2. PHRASAL STRESS SECTION ── */}
      <section className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs space-y-6">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-xs font-bold text-emerald-800">
            2
          </span>
          <h2 className="text-lg font-extrabold text-[#202438]">2. Phrasal Stress (वाक्यांश में तनाव)</h2>
        </div>

        {/* English & Hindi Explanations */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-[#e7e9ef] bg-slate-50/50 p-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#5555d9]">Explanation in English</h3>
            <p className="text-xs text-[#475569] leading-relaxed">
              <strong>Phrasal stress</strong> means giving extra emphasis to an important word or words within a phrase.
            </p>
            <p className="text-xs text-[#475569] leading-relaxed">
              A phrase is a group of words that work together to express an idea.
            </p>
            <p className="text-xs text-[#475569] leading-relaxed">
              In English, we usually stress important words such as <strong>nouns, main verbs, adjectives and adverbs</strong>. Smaller grammatical words are often pronounced with less stress.
            </p>
          </div>

          <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800">Explanation in Hindi</h3>
            <p className="text-xs text-[#475569] leading-relaxed">
              <strong>Phrasal Stress</strong> का मतलब है किसी वाक्यांश (Phrase) में महत्वपूर्ण शब्दों पर अधिक ज़ोर देकर बोलना।
            </p>
            <p className="text-xs text-[#475569] leading-relaxed">
              Phrase शब्दों का एक समूह होता है, जो मिलकर किसी विचार या अर्थ को व्यक्त करता है।
            </p>
            <p className="text-xs text-[#475569] leading-relaxed">
              अंग्रेज़ी बोलते समय हम आमतौर पर महत्वपूर्ण शब्दों जैसे <strong>Noun, Main Verb, Adjective और Adverb</strong> पर अधिक ज़ोर देते हैं।
            </p>
          </div>
        </div>

        {/* Phrasal Stress Examples Table */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#202438]">
              Examples of Phrasal Stress (वाक्यांश तनाव के उदाहरण)
            </h4>
            <span className="text-[11px] text-[#73798b]">Tap the speaker to hear phrase rhythm</span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#e7e9ef]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f8f9fb] text-[#64748b] font-semibold uppercase tracking-wider border-b border-[#e7e9ef]">
                <tr>
                  <th className="px-4 py-3 w-12 text-center">No.</th>
                  <th className="px-4 py-3 min-w-[160px]">Phrase</th>
                  <th className="px-4 py-3 min-w-[180px]">Stressed Word(s) (ज़ोर वाले शब्द)</th>
                  <th className="px-4 py-3 min-w-[160px]">Meaning (हिंदी अर्थ)</th>
                  <th className="px-4 py-3 text-right">Listen Audio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e7e9ef] text-[#202438]">
                {phrasalStressExamples.map((item) => (
                  <tr key={item.no} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-center text-[#73798b] font-medium">{item.no}</td>
                    <td className="px-4 py-3">
                      <span className="font-bold text-sm text-[#202438]">{item.phrase}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-extrabold text-xs text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md tracking-wide">
                        {item.stressedWord}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-slate-700">
                      {item.hindi}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => speakWord(item.phrase, 0.9)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#e7e9ef] bg-white px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 transition-colors"
                        title={`Listen to ${item.phrase}`}
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>Listen</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── 3. DIFFERENCE BETWEEN WORD STRESS AND PHRASAL STRESS ── */}
      <section className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 text-xs font-bold text-amber-800">
            3
          </span>
          <h2 className="text-base font-extrabold text-[#202438]">
            3. Difference Between Word Stress and Phrasal Stress (शब्द और वाक्यांश तनाव में अंतर)
          </h2>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#e7e9ef]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f8f9fb] text-[#64748b] font-semibold uppercase tracking-wider border-b border-[#e7e9ef]">
              <tr>
                <th className="px-4 py-3 min-w-[140px]">Feature</th>
                <th className="px-6 py-3 min-w-[200px] text-sm text-[#5555d9]">
                  Word Stress (शब्द में तनाव)
                </th>
                <th className="px-6 py-3 min-w-[200px] text-sm text-emerald-800">
                  Phrasal Stress (वाक्यांश में तनाव)
                </th>
                <th className="px-4 py-3 text-right">Audio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e7e9ef] text-[#202438]">
              {differenceItems.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-bold text-[#73798b]">{item.feature}</td>
                  <td className="px-6 py-3 font-semibold text-sm text-[#202438]">
                    {item.wordStress}
                  </td>
                  <td className="px-6 py-3 font-semibold text-sm text-emerald-950">
                    {item.phrasalStress}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {idx >= 2 && (
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => speakWord(item.wordStress.replace(/-/g, ''))}
                          className="p-1 rounded text-[#5555d9] hover:bg-[#eeedff]"
                          title={`Listen ${item.wordStress}`}
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => speakWord(item.phrasalStress)}
                          className="p-1 rounded text-emerald-700 hover:bg-emerald-50"
                          title={`Listen ${item.phrasalStress}`}
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── 4. INTERACTIVE PRACTICE DRILL ── */}
      <section className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <Sparkles className="h-5 w-5 text-[#5555d9]" />
          <h2 className="text-base font-extrabold text-[#202438]">
            Quick Stress Ear-Training Drill (त्वरित तनाव अभ्यास)
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {quickDrillItems.map((drill) => {
            const chosen = selectedDrillAnswers[drill.id];
            const feedback = drillFeedback[drill.id];

            return (
              <div key={drill.id} className="rounded-xl border border-[#e7e9ef] p-4 bg-slate-50/50 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-bold text-[#202438]">{drill.prompt}</p>
                  <button
                    type="button"
                    onClick={() => speakWord(drill.audio)}
                    className="p-1 rounded text-[#5555d9] hover:bg-[#eeedff] shrink-0"
                    title={`Listen ${drill.audio}`}
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {drill.options.map((opt) => {
                    const isSelected = chosen === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleDrillChoice(drill.id, opt, drill.correct)}
                        className={`px-3 py-2 rounded-lg text-xs font-bold transition-all border ${
                          isSelected
                            ? opt === drill.correct
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-red-500 text-white border-red-500'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {feedback === 'correct' && (
                  <p className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Correct stress placement!
                  </p>
                )}
                {feedback === 'incorrect' && (
                  <p className="text-[11px] font-bold text-amber-700">
                    Try again — listen closely to the stressed vowel prominence.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ── FINAL ACTION FOOTER: SAVE & EXIT + NEXT LESSON BUTTONS ── */}
      <div className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-2">
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
              <Check className="h-3 w-3" /> Masterclass Ready
            </span>
            <span className="text-xs text-[#73798b]">Module 1 · Pronunciation Lab</span>
          </div>
          <h3 className="text-base font-bold text-[#202438]">
            Finished studying Word &amp; Phrasal Stress?
          </h3>
          <p className="text-xs text-[#73798b]">
            Save your progress to mark this lesson completed, or advance directly to the next lesson (Back Chaining).
          </p>
        </div>

        {/* Action Button Pair: Save & Exit and Next Lesson */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Small button for Save & Exit */}
          {onSaveAndExit && (
            <button
              type="button"
              onClick={onSaveAndExit}
              className="flex items-center gap-1.5 rounded-xl border border-[#e7e9ef] bg-white px-4 py-2.5 text-xs font-bold text-[#202438] hover:bg-slate-50 transition-all cursor-pointer shadow-2xs"
              title="Save progress and return to dashboard"
            >
              <CheckCircle2 className="h-4 w-4 text-[#5555d9]" />
              <span>Save &amp; Exit</span>
            </button>
          )}

          {/* Small button for Next Lesson */}
          {onNextLesson && (
            <button
              type="button"
              onClick={onNextLesson}
              className="flex items-center gap-2 rounded-xl bg-[#5555d9] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#4343c4] shadow-xs transition-all cursor-pointer"
              title="Save progress and advance to next lesson"
            >
              <span>Next Lesson</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
