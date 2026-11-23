import { useState, useRef, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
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

interface MinimalPairsLessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
}

interface PracticePair {
  id: number;
  word1: string;
  word2: string;
  ipa1?: string;
  ipa2?: string;
}

export function MinimalPairsLessonView({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
}: MinimalPairsLessonViewProps) {
  // ── Video State ──
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1);
  const [activeSpeed, setActiveSpeed] = useState<number>(1);

  // ── Audio Speech Synthesis State ──
  const [activeSpeakingWord, setActiveSpeakingWord] = useState<string | null>(null);

  // ── Classroom Practice Quiz / Ear Training State ──
  const [challengeTargetWord, setChallengeTargetWord] = useState<Record<number, string>>({});
  const [selectedStudentChoice, setSelectedStudentChoice] = useState<Record<number, string>>({});
  const [challengeFeedback, setChallengeFeedback] = useState<Record<number, 'correct' | 'incorrect'>>({});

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

  // Offline TTS Speech function using SpeechSynthesis
  const speakWord = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.85; // slightly slower for clear phonemic distinction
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

  // Vowel differences list
  const vowelPairs = [
    { no: 1, word1: 'Ship', word2: 'Sheep', hindi: 'जहाज़ – भेड़', ipa1: '/ʃɪp/', ipa2: '/ʃiːp/' },
    { no: 2, word1: 'Bit', word2: 'Beat', hindi: 'थोड़ा – पीटना', ipa1: '/bɪt/', ipa2: '/biːt/' },
    { no: 3, word1: 'Sit', word2: 'Seat', hindi: 'बैठना – बैठने की जगह', ipa1: '/sɪt/', ipa2: '/siːt/' },
    { no: 4, word1: 'Full', word2: 'Fool', hindi: 'भरा हुआ – मूर्ख', ipa1: '/fʊl/', ipa2: '/fuːl/' },
    { no: 5, word1: 'Hat', word2: 'Hot', hindi: 'टोपी – गर्म', ipa1: '/hæt/', ipa2: '/hɒt/' },
    { no: 6, word1: 'Cat', word2: 'Cut', hindi: 'बिल्ली – काटना', ipa1: '/kæt/', ipa2: '/kʌt/' },
    { no: 7, word1: 'Pen', word2: 'Pan', hindi: 'कलम – कड़ाही', ipa1: '/pɛn/', ipa2: '/pæn/' },
    { no: 8, word1: 'Bed', word2: 'Bad', hindi: 'बिस्तर – बुरा', ipa1: '/bɛd/', ipa2: '/bæd/' },
  ];

  // Consonant differences list
  const consonantPairs = [
    { no: 1, word1: 'Bat', word2: 'Pat', hindi: 'बल्ला – थपथपाना', ipa1: '/bæt/', ipa2: '/pæt/' },
    { no: 2, word1: 'Fan', word2: 'Van', hindi: 'पंखा – गाड़ी', ipa1: '/fæn/', ipa2: '/væn/' },
    { no: 3, word1: 'Pig', word2: 'Big', hindi: 'सूअर – बड़ा', ipa1: '/pɪɡ/', ipa2: '/bɪɡ/' },
    { no: 4, word1: 'Coat', word2: 'Goat', hindi: 'कोट – बकरी', ipa1: '/koʊt/', ipa2: '/ɡoʊt/' },
    { no: 5, word1: 'Ten', word2: 'Den', hindi: 'दस – मांद', ipa1: '/tɛn/', ipa2: '/dɛn/' },
    { no: 6, word1: 'Rice', word2: 'Rise', hindi: 'चावल – उठना', ipa1: '/raɪs/', ipa2: '/raɪz/' },
    { no: 7, word1: 'Thin', word2: 'Tin', hindi: 'पतला – टिन', ipa1: '/θɪn/', ipa2: '/tɪn/' },
    { no: 8, word1: 'Light', word2: 'Right', hindi: 'रोशनी – सही', ipa1: '/laɪt/', ipa2: '/raɪt/' },
  ];

  // Importance list
  const importanceItems = [
    { en: 'Improve pronunciation', hi: 'उच्चारण सुधारना' },
    { en: 'Improve listening skills', hi: 'सुनने की क्षमता सुधारना' },
    { en: 'Identify different sounds', hi: 'अलग-अलग ध्वनियों को पहचानना' },
    { en: 'Speak English clearly', hi: 'स्पष्ट अंग्रेज़ी बोलना' },
    { en: 'Avoid pronunciation mistakes', hi: 'उच्चारण की गलतियों से बचना' },
  ];

  // Classroom practice pairs
  const classroomPracticeList: PracticePair[] = [
    { id: 1, word1: 'Ship', word2: 'Sheep' },
    { id: 2, word1: 'Bit', word2: 'Beat' },
    { id: 3, word1: 'Fan', word2: 'Van' },
    { id: 4, word1: 'Bat', word2: 'Pat' },
    { id: 5, word1: 'Full', word2: 'Fool' },
    { id: 6, word1: 'Thin', word2: 'Tin' },
    { id: 7, word1: 'Cap', word2: 'Cup' },
    { id: 8, word1: 'Pig', word2: 'Big' },
    { id: 9, word1: 'Bed', word2: 'Bad' },
    { id: 10, word1: 'Rice', word2: 'Rise' },
  ];

  // Trigger mystery challenge: speak one word at random and prompt student
  const playChallengeAudio = (pair: PracticePair) => {
    const pick = Math.random() < 0.5 ? pair.word1 : pair.word2;
    setChallengeTargetWord((prev) => ({ ...prev, [pair.id]: pick }));
    speakWord(pick);
  };

  const handleStudentSelectWord = (pair: PracticePair, chosen: string) => {
    setSelectedStudentChoice((prev) => ({ ...prev, [pair.id]: chosen }));
    const target = challengeTargetWord[pair.id];
    if (target) {
      const isCorrect = chosen.toLowerCase() === target.toLowerCase();
      setChallengeFeedback((prev) => ({
        ...prev,
        [pair.id]: isCorrect ? 'correct' : 'incorrect',
      }));
    }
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
              Module 02 · Minimal Pairs
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#202438]">
            Minimal Pairs & Phonemic Discrimination (न्यूनतम युग्म)
          </h1>
          <p className="text-xs text-[#73798b]">
            Master subtle vowel and consonant sound differences that change the meaning of English words.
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
                Minimal Pairs Masterclass (न्यूनतम युग्म - उच्चारण मास्टरक्लास)
              </h3>
              <p className="text-xs text-[#73798b]">
                Watch the masterclass video explaining how a single phoneme difference completely changes word meanings.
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
            <source src="/media-assets/minimal-pairs-masterclass.mp4" type="video/mp4" />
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
                Minimal Pairs in Spoken English (ध्वनि विभेदन मास्टरक्लास)
              </h4>
              <p className="mt-1 max-w-xl text-xs text-slate-300 sm:text-sm">
                Acoustic discrimination of near-vowels and consonants: /i:/ vs /ɪ/, /b/ vs /p/, and /f/ vs /v/.
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs">
                  ⏱ Duration: 12 Mins
                </span>
                <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs">
                  🎓 CEFR Level: All Levels
                </span>
                <span className="rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-1 text-[11px] font-bold backdrop-blur-xs">
                  ✓ Vowel &amp; Consonant Minimal Discrimination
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
              id: '07_minimal_pairs_masterclass_video',
              title: 'Minimal Pairs & Phonemic Discrimination Masterclass',
              lessonTitle: 'Minimal Pairs',
              spaceId: '07_pronunciation_lab',
              unitId: '07_minimal_pairs',
              videoUrl: '/media-assets/minimal-pairs-masterclass.mp4',
              levelBadge: 'Module 1 · Pronunciation Lab',
            }}
          />
        </div>
      </section>

      {/* ── 2. EXPLANATION IN ENGLISH & HINDI (SIDE-BY-SIDE ON LARGE SCREENS) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Section 1: Explanation in English */}
        <section className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#eeedff] text-xs font-bold text-[#5555d9]">
              1
            </span>
            <h2 className="text-base font-extrabold text-[#202438]">Explanation in English</h2>
          </div>

          <div className="space-y-3 text-sm text-[#475569] leading-relaxed">
            <p className="font-medium text-[#202438]">
              Minimal pairs are two words that have almost the same pronunciation but differ in only one sound.
              This single sound changes the meaning of the word.
            </p>
            <p className="bg-slate-50 border-l-4 border-[#5555d9] p-3 rounded-r-lg text-xs leading-relaxed text-[#5555d9] font-medium">
              In simple words, when we change just one sound in a word, we can get a completely different word with a different meaning.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#73798b]">Examples:</h4>

            {/* Example 1 */}
            <div className="rounded-xl border border-[#e7e9ef] p-3.5 bg-slate-50/60 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-[#202438]">1. Ship – Sheep</span>
                <span className="text-[11px] font-semibold text-[#5555d9] bg-[#eeedff] px-2 py-0.5 rounded">Vowel Sound</span>
              </div>
              <ul className="text-xs space-y-1 text-[#475569]">
                <li className="flex items-center justify-between">
                  <span>• <strong>Ship</strong> = A large boat.</span>
                  <button
                    type="button"
                    onClick={() => speakWord('Ship')}
                    className="p-1 rounded hover:bg-slate-200 text-[#5555d9] transition-colors"
                    title="Listen to Ship"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </li>
                <li className="flex items-center justify-between">
                  <span>• <strong>Sheep</strong> = An animal that gives us wool.</span>
                  <button
                    type="button"
                    onClick={() => speakWord('Sheep')}
                    className="p-1 rounded hover:bg-slate-200 text-[#5555d9] transition-colors"
                    title="Listen to Sheep"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              </ul>
            </div>

            {/* Example 2 */}
            <div className="rounded-xl border border-[#e7e9ef] p-3.5 bg-slate-50/60 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-[#202438]">2. Bat – Pat</span>
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">Consonant Sound</span>
              </div>
              <ul className="text-xs space-y-1 text-[#475569]">
                <li className="flex items-center justify-between">
                  <span>• <strong>Bat</strong> = Used to play cricket.</span>
                  <button
                    type="button"
                    onClick={() => speakWord('Bat')}
                    className="p-1 rounded hover:bg-slate-200 text-[#5555d9] transition-colors"
                    title="Listen to Bat"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </li>
                <li className="flex items-center justify-between">
                  <span>• <strong>Pat</strong> = To touch or tap gently.</span>
                  <button
                    type="button"
                    onClick={() => speakWord('Pat')}
                    className="p-1 rounded hover:bg-slate-200 text-[#5555d9] transition-colors"
                    title="Listen to Pat"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              </ul>
            </div>

            {/* Example 3 */}
            <div className="rounded-xl border border-[#e7e9ef] p-3.5 bg-slate-50/60 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-[#202438]">3. Fan – Van</span>
                <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">Consonant Sound</span>
              </div>
              <ul className="text-xs space-y-1 text-[#475569]">
                <li className="flex items-center justify-between">
                  <span>• <strong>Fan</strong> = A machine that gives us air.</span>
                  <button
                    type="button"
                    onClick={() => speakWord('Fan')}
                    className="p-1 rounded hover:bg-slate-200 text-[#5555d9] transition-colors"
                    title="Listen to Fan"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </li>
                <li className="flex items-center justify-between">
                  <span>• <strong>Van</strong> = A type of vehicle.</span>
                  <button
                    type="button"
                    onClick={() => speakWord('Van')}
                    className="p-1 rounded hover:bg-slate-200 text-[#5555d9] transition-colors"
                    title="Listen to Van"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Section 2: Explanation in Hindi */}
        <section className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-xs font-bold text-emerald-800">
              2
            </span>
            <h2 className="text-base font-extrabold text-[#202438]">Explanation in Hindi (हिंदी में व्याख्या)</h2>
          </div>

          <div className="space-y-3 text-sm text-[#475569] leading-relaxed">
            <p className="font-medium text-[#202438]">
              Minimal Pairs ऐसे दो अंग्रेज़ी शब्द होते हैं जिनके उच्चारण में केवल एक ध्वनि (Sound) का अंतर होता है,
              लेकिन उस एक ध्वनि के बदलने से शब्द का अर्थ पूरी तरह बदल जाता है।
            </p>
            <p className="bg-emerald-50/70 border-l-4 border-emerald-500 p-3 rounded-r-lg text-xs leading-relaxed text-emerald-900 font-medium">
              आसान भाषा में, जब हम किसी शब्द में केवल एक आवाज़ (Sound) बदलते हैं, तो एक नया शब्द बन सकता है जिसका अर्थ भी अलग होता है।
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#73798b]">उदाहरण:</h4>

            {/* Hindi Example 1 */}
            <div className="rounded-xl border border-[#e7e9ef] p-3.5 bg-slate-50/60 space-y-2">
              <span className="font-bold text-sm text-[#202438]">1. Ship – Sheep</span>
              <ul className="text-xs space-y-1 text-[#475569]">
                <li>• <strong>Ship (शिप)</strong> = जहाज़</li>
                <li>• <strong>Sheep (शीप)</strong> = भेड़</li>
              </ul>
              <div className="text-[11px] font-semibold text-[#5555d9] bg-[#eeedff] px-2.5 py-1 rounded inline-block">
                यहाँ केवल स्वर ध्वनि (Vowel Sound) में अंतर है।
              </div>
            </div>

            {/* Hindi Example 2 */}
            <div className="rounded-xl border border-[#e7e9ef] p-3.5 bg-slate-50/60 space-y-2">
              <span className="font-bold text-sm text-[#202438]">2. Bat – Pat</span>
              <ul className="text-xs space-y-1 text-[#475569]">
                <li>• <strong>Bat (बैट)</strong> = क्रिकेट का बल्ला</li>
                <li>• <strong>Pat (पैट)</strong> = हल्के से थपथपाना</li>
              </ul>
              <div className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded inline-block">
                यहाँ पहले अक्षर की ध्वनि (B/P) में अंतर है।
              </div>
            </div>

            {/* Hindi Example 3 */}
            <div className="rounded-xl border border-[#e7e9ef] p-3.5 bg-slate-50/60 space-y-2">
              <span className="font-bold text-sm text-[#202438]">3. Fan – Van</span>
              <ul className="text-xs space-y-1 text-[#475569]">
                <li>• <strong>Fan (फैन)</strong> = पंखा</li>
                <li>• <strong>Van (वैन)</strong> = एक प्रकार की गाड़ी</li>
              </ul>
              <div className="text-[11px] font-semibold text-amber-800 bg-amber-50 px-2.5 py-1 rounded inline-block">
                यहाँ पहले अक्षर की ध्वनि (F/V) में अंतर है।
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ── 3. TYPES OF MINIMAL PAIRS ── */}
      <section className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs space-y-6">
        <div className="border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#eeedff] text-xs font-bold text-[#5555d9]">
              3
            </span>
            <h2 className="text-lg font-extrabold text-[#202438]">Types of Minimal Pairs</h2>
          </div>
          <p className="mt-1 text-xs text-[#73798b]">
            Minimal pairs can be divided into two main categories:
          </p>
        </div>

        {/* Category A: Vowel Sound Differences */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 bg-[#f4f3ff] p-3 rounded-xl border border-[#e2e0fb]">
            <div>
              <h3 className="text-sm font-bold text-[#202438]">
                A. Vowel Sound Differences (स्वर ध्वनि में अंतर)
              </h3>
              <p className="text-xs text-[#5555d9]">
                जब दो शब्दों में vowel sound (स्वर ध्वनि) अलग होती है।
              </p>
            </div>
            <span className="text-[11px] font-bold text-[#5555d9] bg-white px-2.5 py-1 rounded-md shadow-2xs w-fit">
              8 Vowel Pairs
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#e7e9ef]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f8f9fb] text-[#64748b] font-semibold uppercase tracking-wider border-b border-[#e7e9ef]">
                <tr>
                  <th className="px-4 py-3 w-12 text-center">No.</th>
                  <th className="px-4 py-3 min-w-[140px]">Word 1</th>
                  <th className="px-4 py-3 min-w-[140px]">Word 2</th>
                  <th className="px-4 py-3 min-w-[180px]">Hindi Meaning</th>
                  <th className="px-4 py-3 text-right">Listen Audio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e7e9ef] text-[#202438]">
                {vowelPairs.map((pair) => (
                  <tr key={pair.no} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-center text-[#73798b] font-medium">{pair.no}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[#202438]">{pair.word1}</span>
                        <span className="text-[10px] text-[#73798b] font-mono">{pair.ipa1}</span>
                        <button
                          type="button"
                          onClick={() => speakWord(pair.word1)}
                          className="p-1 rounded text-[#5555d9] hover:bg-[#eeedff] transition-all"
                          title={`Listen ${pair.word1}`}
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[#202438]">{pair.word2}</span>
                        <span className="text-[10px] text-[#73798b] font-mono">{pair.ipa2}</span>
                        <button
                          type="button"
                          onClick={() => speakWord(pair.word2)}
                          className="p-1 rounded text-[#5555d9] hover:bg-[#eeedff] transition-all"
                          title={`Listen ${pair.word2}`}
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-slate-700">
                      {pair.hindi}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => speakWord(`${pair.word1} ... ${pair.word2}`)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#e7e9ef] bg-white px-2.5 py-1 text-xs font-semibold text-[#5555d9] hover:bg-[#eeedff] transition-colors"
                      >
                        <Volume2 className="h-3 w-3" />
                        <span>Pair Compare</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Category B: Consonant Sound Differences */}
        <div className="space-y-3 pt-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 bg-emerald-50/70 p-3 rounded-xl border border-emerald-100">
            <div>
              <h3 className="text-sm font-bold text-[#202438]">
                B. Consonant Sound Differences (व्यंजन ध्वनि में अंतर)
              </h3>
              <p className="text-xs text-emerald-800">
                जब दो शब्दों में consonant sound (व्यंजन ध्वनि) अलग होती है।
              </p>
            </div>
            <span className="text-[11px] font-bold text-emerald-800 bg-white px-2.5 py-1 rounded-md shadow-2xs w-fit">
              8 Consonant Pairs
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#e7e9ef]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f8f9fb] text-[#64748b] font-semibold uppercase tracking-wider border-b border-[#e7e9ef]">
                <tr>
                  <th className="px-4 py-3 w-12 text-center">No.</th>
                  <th className="px-4 py-3 min-w-[140px]">Word 1</th>
                  <th className="px-4 py-3 min-w-[140px]">Word 2</th>
                  <th className="px-4 py-3 min-w-[180px]">Hindi Meaning</th>
                  <th className="px-4 py-3 text-right">Listen Audio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e7e9ef] text-[#202438]">
                {consonantPairs.map((pair) => (
                  <tr key={pair.no} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-center text-[#73798b] font-medium">{pair.no}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[#202438]">{pair.word1}</span>
                        <span className="text-[10px] text-[#73798b] font-mono">{pair.ipa1}</span>
                        <button
                          type="button"
                          onClick={() => speakWord(pair.word1)}
                          className="p-1 rounded text-emerald-700 hover:bg-emerald-50 transition-all"
                          title={`Listen ${pair.word1}`}
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[#202438]">{pair.word2}</span>
                        <span className="text-[10px] text-[#73798b] font-mono">{pair.ipa2}</span>
                        <button
                          type="button"
                          onClick={() => speakWord(pair.word2)}
                          className="p-1 rounded text-emerald-700 hover:bg-emerald-50 transition-all"
                          title={`Listen ${pair.word2}`}
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-slate-700">
                      {pair.hindi}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => speakWord(`${pair.word1} ... ${pair.word2}`)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#e7e9ef] bg-white px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 transition-colors"
                      >
                        <Volume2 className="h-3 w-3" />
                        <span>Pair Compare</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── 4. WHY ARE MINIMAL PAIRS IMPORTANT? ── */}
      <section className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 text-xs font-bold text-amber-800">
            4
          </span>
          <h2 className="text-base font-extrabold text-[#202438]">
            Why Are Minimal Pairs Important? (न्यूनतम युग्म क्यों महत्वपूर्ण हैं?)
          </h2>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#e7e9ef]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f8f9fb] text-[#64748b] font-semibold uppercase tracking-wider border-b border-[#e7e9ef]">
              <tr>
                <th className="px-4 py-3 w-12 text-center">#</th>
                <th className="px-6 py-3 min-w-[200px] text-sm">English</th>
                <th className="px-6 py-3 min-w-[200px] text-sm">हिंदी</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e7e9ef] text-[#202438]">
              {importanceItems.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 text-center text-[#73798b] font-medium">{idx + 1}</td>
                  <td className="px-6 py-3 font-bold text-sm text-[#202438]">{item.en}</td>
                  <td className="px-6 py-3 font-semibold text-sm text-emerald-800">{item.hi}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── 5. CLASSROOM PRACTICE ── */}
      <section className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs space-y-6">
        <div className="border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#eeedff] text-xs font-bold text-[#5555d9]">
              5
            </span>
            <h2 className="text-lg font-extrabold text-[#202438]">Classroom Practice</h2>
          </div>
          <div className="mt-2 bg-[#f8f9fb] p-3.5 rounded-xl border border-[#e7e9ef] space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-[#5555d9]">
              <Sparkles className="h-4 w-4" />
              <span>Activity: Listen and Identify (सुनें और पहचानें)</span>
            </div>
            <p className="text-xs text-[#475569]">
              Teacher will speak one word, and students have to identify which word they hear.
              You can also click <strong>"Audio Challenge"</strong> to test your ear against spoken words!
            </p>
          </div>
        </div>

        {/* Practice Grid */}
        <div className="overflow-x-auto rounded-xl border border-[#e7e9ef]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f8f9fb] text-[#64748b] font-semibold uppercase tracking-wider border-b border-[#e7e9ef]">
              <tr>
                <th className="px-4 py-3 w-12 text-center">No.</th>
                <th className="px-4 py-3 min-w-[120px]">Word 1</th>
                <th className="px-4 py-3 min-w-[120px]">Word 2</th>
                <th className="px-4 py-3 min-w-[180px]">Audio Challenge (क्लास गतिविधि)</th>
                <th className="px-4 py-3 text-right">Student Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e7e9ef] text-[#202438]">
              {classroomPracticeList.map((item) => {
                const target = challengeTargetWord[item.id];
                const choice = selectedStudentChoice[item.id];
                const feedback = challengeFeedback[item.id];

                return (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-center text-[#73798b] font-medium">{item.id}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[#202438]">{item.word1}</span>
                        <button
                          type="button"
                          onClick={() => speakWord(item.word1)}
                          className="p-1 rounded text-[#5555d9] hover:bg-[#eeedff] transition-all"
                          title={`Listen ${item.word1}`}
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[#202438]">{item.word2}</span>
                        <button
                          type="button"
                          onClick={() => speakWord(item.word2)}
                          className="p-1 rounded text-[#5555d9] hover:bg-[#eeedff] transition-all"
                          title={`Listen ${item.word2}`}
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => playChallengeAudio(item)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 border border-indigo-200 px-2.5 py-1 text-xs font-bold text-indigo-700 hover:bg-indigo-100 transition-all cursor-pointer"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          <span>{target ? 'Replay Sound' : 'Play Mystery Word'}</span>
                        </button>

                        {/* Student selection options */}
                        {target && (
                          <div className="inline-flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg">
                            <button
                              type="button"
                              onClick={() => handleStudentSelectWord(item, item.word1)}
                              className={`px-2 py-0.5 rounded text-xs font-bold transition-all ${
                                choice === item.word1
                                  ? 'bg-[#5555d9] text-white'
                                  : 'bg-white text-slate-700 hover:bg-slate-200'
                              }`}
                            >
                              {item.word1}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStudentSelectWord(item, item.word2)}
                              className={`px-2 py-0.5 rounded text-xs font-bold transition-all ${
                                choice === item.word2
                                  ? 'bg-[#5555d9] text-white'
                                  : 'bg-white text-slate-700 hover:bg-slate-200'
                              }`}
                            >
                              {item.word2}
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {feedback === 'correct' && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Correct Ear!
                        </span>
                      )}
                      {feedback === 'incorrect' && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                          Try Again
                        </span>
                      )}
                      {!feedback && (
                        <span className="text-[11px] text-slate-400">Ready</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Remember (याद रखें) Callout Box */}
        <div className="rounded-2xl border-2 border-indigo-200 bg-gradient-to-r from-indigo-50/80 via-white to-indigo-50/80 p-5 space-y-2">
          <div className="flex items-center gap-2 text-indigo-900 font-extrabold text-sm">
            <Lightbulb className="h-5 w-5 text-indigo-600" />
            <span>Remember (याद रखें):</span>
          </div>
          <p className="text-sm font-medium text-slate-800 leading-relaxed pl-7">
            Minimal pairs help us understand that even a small change in sound can completely change the meaning of an English word.
          </p>
          <p className="text-sm font-semibold text-indigo-950 leading-relaxed pl-7">
            एक छोटी-सी आवाज़ का अंतर भी पूरे शब्द का अर्थ बदल सकता है।
          </p>
        </div>
      </section>

      {/* ── FINAL ACTION FOOTER: SAVE & EXIT BUTTON TO MARK DONE ── */}
      <div className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-2">
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
              <Check className="h-3 w-3" /> Masterclass Ready
            </span>
            <span className="text-xs text-[#73798b]">Module 1 · Pronunciation Lab</span>
          </div>
          <h3 className="text-base font-bold text-[#202438]">
            Finished studying Minimal Pairs?
          </h3>
          <p className="text-xs text-[#73798b]">
            Click Save &amp; Exit below to record your study session and mark this unit completed on your dashboard.
          </p>
        </div>

        {/* Action Button Pair: Save & Exit and Next Lesson */}
        <div className="flex items-center gap-3 shrink-0">
          {onSaveAndExit && (
            <button
              type="button"
              onClick={onSaveAndExit}
              className="flex items-center gap-1.5 rounded-xl border border-[#e7e9ef] bg-white px-4 py-2.5 text-xs font-bold text-[#202438] hover:bg-slate-50 transition-all cursor-pointer shadow-2xs"
              title="Mark Minimal Pairs completed and return to dashboard"
            >
              <CheckCircle2 className="h-4 w-4 text-[#5555d9]" />
              <span>Save &amp; Exit</span>
            </button>
          )}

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
