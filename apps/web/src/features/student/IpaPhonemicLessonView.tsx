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
  Info,
} from 'lucide-react';
import { VideoFavouriteButton } from './VideoFavouriteButton';
import languageLabImg from '../../assets/language-lab.jpg';

interface IpaPhonemicLessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
}

export function IpaPhonemicLessonView({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
}: IpaPhonemicLessonViewProps) {
  // ── Video State ──
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1);
  const [activeSpeed, setActiveSpeed] = useState<number>(1);

  // ── Audio Speech Synthesis State ──
  const [activeSpeakingWord, setActiveSpeakingWord] = useState<string | null>(null);

  // ── Sound Category Filter ──
  const [activeCategoryTab, setActiveCategoryTab] = useState<'all' | 'vowels' | 'consonants' | 'diphthongs'>('all');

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

  // Section 2: Examples of IPA
  const ipaExamples = [
    { word: 'Cat', ipa: '/kæt/', hindi: 'कैट', meaning: 'बिल्ली' },
    { word: 'Bat', ipa: '/bæt/', hindi: 'बैट', meaning: 'बल्ला' },
    { word: 'Dog', ipa: '/dɒɡ/', hindi: 'डॉग', meaning: 'कुत्ता' },
    { word: 'Pen', ipa: '/pen/', hindi: 'पेन', meaning: 'कलम' },
    { word: 'Fish', ipa: '/fɪʃ/', hindi: 'फिश', meaning: 'मछली' },
    { word: 'Ship', ipa: '/ʃɪp/', hindi: 'शिप', meaning: 'जहाज़' },
    { word: 'Chair', ipa: '/tʃeə(r)/', hindi: 'चेयर', meaning: 'कुर्सी' },
    { word: 'Think', ipa: '/θɪŋk/', hindi: 'थिंक', meaning: 'सोचना' },
    { word: 'This', ipa: '/ðɪs/', hindi: 'दिस', meaning: 'यह' },
    { word: 'Book', ipa: '/bʊk/', hindi: 'बुक', meaning: 'किताब' },
  ];

  // Section 3A: Vowel Sounds (11 Monophthongs)
  const vowelSounds = [
    { ipa: '/iː/', example: 'See', hindiGuide: 'ई', type: 'Long Vowel' },
    { ipa: '/ɪ/', example: 'Sit', hindiGuide: 'इ', type: 'Short Vowel' },
    { ipa: '/e/', example: 'Bed', hindiGuide: 'ए', type: 'Short Vowel' },
    { ipa: '/æ/', example: 'Cat', hindiGuide: 'ऐ', type: 'Short Vowel' },
    { ipa: '/ɑː/', example: 'Car', hindiGuide: 'आ', type: 'Long Vowel' },
    { ipa: '/ɒ/', example: 'Hot', hindiGuide: 'ऑ', type: 'Short Vowel' },
    { ipa: '/ɔː/', example: 'Saw', hindiGuide: 'ऑ', type: 'Long Vowel' },
    { ipa: '/ʊ/', example: 'Book', hindiGuide: 'उ', type: 'Short Vowel' },
    { ipa: '/uː/', example: 'Food', hindiGuide: 'ऊ', type: 'Long Vowel' },
    { ipa: '/ʌ/', example: 'Cup', hindiGuide: 'अ', type: 'Short Vowel' },
    { ipa: '/ə/', example: 'About', hindiGuide: 'हल्की अ (Schwa)', type: 'Neutral Vowel' },
  ];

  // Section 3B: Consonant Sounds (24 Consonants)
  const consonantSounds = [
    { ipa: '/p/', example: 'Pen', hindiGuide: 'प्', articulatory: 'Plosive (Both lips)' },
    { ipa: '/b/', example: 'Bat', hindiGuide: 'ब्', articulatory: 'Plosive (Voiced lips)' },
    { ipa: '/t/', example: 'Top', hindiGuide: 'ट्', articulatory: 'Alveolar plosive' },
    { ipa: '/d/', example: 'Dog', hindiGuide: 'ड्', articulatory: 'Alveolar plosive' },
    { ipa: '/k/', example: 'Cat', hindiGuide: 'क्', articulatory: 'Velar plosive' },
    { ipa: '/ɡ/', example: 'Go', hindiGuide: 'ग्', articulatory: 'Velar plosive' },
    { ipa: '/f/', example: 'Fish', hindiGuide: 'फ्', articulatory: 'Labiodental fricative' },
    { ipa: '/v/', example: 'Van', hindiGuide: 'व्', articulatory: 'Labiodental fricative' },
    { ipa: '/θ/', example: 'Think', hindiGuide: 'थ् (जीभ दाँतों के बीच)', articulatory: 'Dental fricative (unvoiced)' },
    { ipa: '/ð/', example: 'This', hindiGuide: 'द् (जीभ दाँतों के बीच)', articulatory: 'Dental fricative (voiced)' },
    { ipa: '/s/', example: 'Sun', hindiGuide: 'स्', articulatory: 'Alveolar fricative' },
    { ipa: '/z/', example: 'Zoo', hindiGuide: 'ज़्', articulatory: 'Alveolar fricative' },
    { ipa: '/ʃ/', example: 'Ship', hindiGuide: 'श्', articulatory: 'Postalveolar fricative' },
    { ipa: '/ʒ/', example: 'Vision', hindiGuide: 'ज़् (मुलायम)', articulatory: 'Postalveolar fricative' },
    { ipa: '/tʃ/', example: 'Chair', hindiGuide: 'च्', articulatory: 'Affricate' },
    { ipa: '/dʒ/', example: 'Jam', hindiGuide: 'ज्', articulatory: 'Affricate' },
    { ipa: '/m/', example: 'Man', hindiGuide: 'म्', articulatory: 'Bilabial nasal' },
    { ipa: '/n/', example: 'Net', hindiGuide: 'न्', articulatory: 'Alveolar nasal' },
    { ipa: '/ŋ/', example: 'Sing', hindiGuide: 'ङ्', articulatory: 'Velar nasal' },
    { ipa: '/h/', example: 'Hat', hindiGuide: 'ह्', articulatory: 'Glottal fricative' },
    { ipa: '/l/', example: 'Leg', hindiGuide: 'ल्', articulatory: 'Alveolar lateral' },
    { ipa: '/r/', example: 'Red', hindiGuide: 'र्', articulatory: 'Post-alveolar approximant' },
    { ipa: '/j/', example: 'Yes', hindiGuide: 'य्', articulatory: 'Palatal approximant' },
    { ipa: '/w/', example: 'Water', hindiGuide: 'व्', articulatory: 'Labio-velar approximant' },
  ];

  // Section 3C: Diphthongs (8 Diphthongs)
  const diphthongSounds = [
    { ipa: '/eɪ/', example: 'Day', hindiGuide: 'एइ', glide: 'e → ɪ' },
    { ipa: '/aɪ/', example: 'My', hindiGuide: 'आइ', glide: 'a → ɪ' },
    { ipa: '/ɔɪ/', example: 'Boy', hindiGuide: 'ऑइ', glide: 'ɔ → ɪ' },
    { ipa: '/əʊ/', example: 'Go', hindiGuide: 'ओउ', glide: 'ə → ʊ' },
    { ipa: '/aʊ/', example: 'Now', hindiGuide: 'आउ', glide: 'a → ʊ' },
    { ipa: '/ɪə/', example: 'Near', hindiGuide: 'इअ', glide: 'ɪ → ə' },
    { ipa: '/eə/', example: 'Hair', hindiGuide: 'एअ', glide: 'e → ə' },
    { ipa: '/ʊə/', example: 'Pure', hindiGuide: 'उअ', glide: 'ʊ → ə' },
  ];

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
              title="Save and advance to next lesson (Minimal Pairs)"
            >
              <span>Next Lesson</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* ── HERO BANNER ── */}
      <div className="rounded-2xl bg-gradient-to-r from-[#202438] via-[#2c3258] to-[#5555d9] p-6 sm:p-8 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold tracking-wide uppercase text-indigo-200 backdrop-blur-xs">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            Module 1 · Pronunciation Lab · Unit 1
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            IPA (International Phonetic Alphabet)
          </h1>
          <p className="text-sm text-indigo-100 leading-relaxed">
            अंतर्राष्ट्रीय ध्वन्यात्मक वर्णमाला — Master the official 44 phonemic sounds of English with exact articulatory symbols and bilingual guidance.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3 backdrop-blur-xs w-full sm:w-auto justify-center">
            <Headphones className="h-5 w-5 text-indigo-200 shrink-0" />
            <div className="text-left">
              <p className="text-[11px] font-bold text-indigo-200 uppercase tracking-wider">Sounds</p>
              <p className="text-sm font-extrabold text-white">44 Phonemes (11 Vowels · 24 Consonants · 8 Diphthongs)</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── 1. MASTERCLASS VIDEO SESSION ── */}
      <section className="rounded-2xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eeedff] text-[#5555d9]">
              <VideoIcon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#202438]">Masterclass Video Session</h2>
              <p className="text-xs text-[#73798b]">
                Watch the complete guide to English IPA phonemic chart &amp; sound production.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <VideoFavouriteButton
              video={{
                id: '07_ipa_masterclass_video',
                title: 'IPA Phonemic Alphabet Masterclass',
                lessonTitle: 'IPA (International Phonetic Alphabet)',
                spaceId: '07_pronunciation_lab',
                unitId: '07_ipa_alphabet',
                videoUrl: '/assets/videos/ipa_masterclass.mp4',
                levelBadge: 'Module 1 · Pronunciation Lab',
              }}
            />
            {/* Speed Selector */}
            <div className="flex items-center rounded-lg border border-[#e7e9ef] bg-slate-50 p-0.5 text-xs">
              {[0.75, 1, 1.25, 1.5].map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => handleVideoSpeedChange(speed)}
                  className={`rounded-md px-2 py-1 font-semibold transition-colors cursor-pointer ${
                    activeSpeed === speed
                      ? 'bg-[#5555d9] text-white shadow-2xs'
                      : 'text-[#73798b] hover:text-[#202438]'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Video Player */}
        <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-900 shadow-inner group">
          <video
            ref={videoRef}
            className="h-full w-full object-cover"
            poster={languageLabImg}
            src="/assets/videos/ipa_masterclass.mp4"
            onPlay={() => setIsVideoPlaying(true)}
            onPause={() => setIsVideoPlaying(false)}
            onEnded={() => setIsVideoPlaying(false)}
          />

          {/* Overlay Play/Pause Button */}
          <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/40 transition-colors">
            <button
              type="button"
              onClick={() => {
                if (videoRef.current) {
                  if (isVideoPlaying) {
                    videoRef.current.pause();
                  } else {
                    videoRef.current.play().catch(() => {});
                  }
                }
              }}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-[#5555d9] shadow-lg transition-transform hover:scale-110 active:scale-95 cursor-pointer backdrop-blur-xs"
              aria-label={isVideoPlaying ? 'Pause video' : 'Play video'}
            >
              {isVideoPlaying ? (
                <Pause className="h-7 w-7 fill-current" />
              ) : (
                <Play className="h-7 w-7 fill-current ml-1" />
              )}
            </button>
          </div>

          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white/90 bg-black/60 px-3 py-1.5 rounded-lg backdrop-blur-xs">
            <span className="font-semibold">IPA Phonemic Chart &amp; Sound Production</span>
            <span className="text-[11px] text-slate-300">ACTC Language Laboratory System</span>
          </div>
        </div>
      </section>

      {/* ── 1. WHAT IS IPA? (ENGLISH & HINDI EXPLANATIONS) ── */}
      <section className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2.5 pb-2 border-b border-[#e7e9ef]">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-[#5555d9]">
            <BookOpen className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#202438]">1. What is IPA?</h2>
            <p className="text-xs text-[#73798b]">IPA क्या है और यह उच्चारण के लिए क्यों आवश्यक है?</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* English Definition */}
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#5555d9] uppercase tracking-wider">
              <span className="h-1.5 w-1.5 rounded-full bg-[#5555d9]" />
              Explanation in English
            </div>
            <p className="text-sm font-semibold text-[#202438] leading-relaxed">
              IPA stands for <strong className="text-[#5555d9]">International Phonetic Alphabet</strong>. It is a system of symbols used to represent the exact sounds of spoken languages. It helps us understand how to pronounce words correctly.
            </p>
          </div>

          {/* Hindi Definition */}
          <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 uppercase tracking-wider">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-700" />
              हिंदी में व्याख्या
            </div>
            <p className="text-sm font-semibold text-emerald-950 leading-relaxed">
              IPA का पूरा नाम <strong className="text-emerald-900 font-bold">International Phonetic Alphabet</strong> है। यह एक ऐसी प्रणाली है जिसमें अलग-अलग प्रतीकों (Symbols) की मदद से भाषा की वास्तविक ध्वनियों को दर्शाया जाता है। इसकी सहायता से हम शब्दों का सही उच्चारण सीख सकते हैं।
            </p>
          </div>
        </div>
      </section>

      {/* ── 2. EXAMPLES OF IPA (10 COMMON WORDS TABLE) ── */}
      <section className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#e7e9ef]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#202438]">2. Examples of IPA</h2>
              <p className="text-xs text-[#73798b]">Listen to common English words with their exact phonetic transcriptions.</p>
            </div>
          </div>
          <span className="text-xs text-[#73798b] font-medium self-end sm:self-auto">
            Click <Volume2 className="inline h-3.5 w-3.5 text-[#5555d9]" /> to listen
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#e7e9ef]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#e7e9ef] bg-slate-50 text-xs font-bold text-[#73798b] uppercase tracking-wider">
                <th className="px-5 py-3">Word</th>
                <th className="px-5 py-3">IPA Symbol</th>
                <th className="px-5 py-3">Hindi Pronunciation</th>
                <th className="px-5 py-3">Hindi Meaning</th>
                <th className="px-5 py-3 text-right">Listen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e7e9ef] text-[#202438]">
              {ipaExamples.map((ex, idx) => {
                const isSpeaking = activeSpeakingWord === ex.word;
                return (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3 font-bold text-[#202438] text-sm">
                      {ex.word}
                    </td>
                    <td className="px-5 py-3 font-mono font-bold text-[#5555d9] text-base tracking-wide bg-[#fafaff]/50">
                      {ex.ipa}
                    </td>
                    <td className="px-5 py-3 text-sm font-semibold text-emerald-800">
                      {ex.hindi}
                    </td>
                    <td className="px-5 py-3 text-sm text-[#73798b]">
                      {ex.meaning}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => speakWord(ex.word)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                          isSpeaking
                            ? 'bg-[#5555d9] text-white shadow-xs animate-pulse'
                            : 'border border-[#e7e9ef] bg-white text-[#5555d9] hover:bg-[#eeedff]'
                        }`}
                        title={`Listen to ${ex.word}`}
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
      </section>

      {/* ── 3. TYPES OF IPA SOUNDS (VOWELS, CONSONANTS, DIPHTHONGS) ── */}
      <section className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#e7e9ef]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-[#5555d9]">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#202438]">3. Types of IPA Sounds</h2>
              <p className="text-xs text-[#73798b]">
                IPA sounds are mainly divided into three categories: Vowels, Consonants, and Diphthongs.
              </p>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 rounded-xl border border-[#e7e9ef] bg-slate-50 p-1 text-xs">
            {[
              { id: 'all', label: 'All 44 Sounds' },
              { id: 'vowels', label: 'A. Vowels (11)' },
              { id: 'consonants', label: 'B. Consonants (24)' },
              { id: 'diphthongs', label: 'C. Diphthongs (8)' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategoryTab(tab.id as any)}
                className={`rounded-lg px-2.5 py-1 font-bold transition-all cursor-pointer ${
                  activeCategoryTab === tab.id
                    ? 'bg-[#5555d9] text-white shadow-xs'
                    : 'text-[#73798b] hover:text-[#202438]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── SUBSECTION 3A: VOWEL SOUNDS ── */}
        {(activeCategoryTab === 'all' || activeCategoryTab === 'vowels') && (
          <div className="space-y-4">
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-[#5555d9] flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#5555d9] text-white text-[11px]">A</span>
                  Vowel Sounds (स्वर ध्वनियाँ)
                </h3>
                <span className="text-[11px] font-bold text-indigo-700 bg-white border border-indigo-200 px-2.5 py-0.5 rounded-full">
                  11 Sounds
                </span>
              </div>
              <p className="text-xs font-semibold text-[#202438]">
                <strong>English:</strong> Vowel sounds are produced without blocking the airflow in the mouth.
              </p>
              <p className="text-xs text-indigo-950 font-medium">
                <strong>हिंदी:</strong> स्वर ध्वनियाँ वे होती हैं जिनका उच्चारण करते समय मुँह से निकलने वाली हवा को पूरी तरह नहीं रोका जाता।
              </p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[#e7e9ef]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#e7e9ef] bg-slate-50 text-xs font-bold text-[#73798b] uppercase tracking-wider">
                    <th className="px-5 py-3">IPA</th>
                    <th className="px-5 py-3">Example Word</th>
                    <th className="px-5 py-3">Hindi Sound Guide</th>
                    <th className="px-5 py-3">Type</th>
                    <th className="px-5 py-3 text-right">Hear Word</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e7e9ef] text-[#202438]">
                  {vowelSounds.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3 font-mono font-bold text-[#5555d9] text-base bg-[#fafaff]">
                        {item.ipa}
                      </td>
                      <td className="px-5 py-3 font-bold text-[#202438] text-sm">
                        {item.example}
                      </td>
                      <td className="px-5 py-3 text-sm font-bold text-emerald-800">
                        {item.hindiGuide}
                      </td>
                      <td className="px-5 py-3 text-xs text-[#73798b]">
                        <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 font-medium">
                          {item.type}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => speakWord(item.example)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#e7e9ef] bg-white px-2.5 py-1 text-xs font-bold text-[#5555d9] hover:bg-[#eeedff] transition-all cursor-pointer"
                          title={`Hear ${item.example}`}
                        >
                          <Volume2 className="h-3 w-3" />
                          <span>{item.example}</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── SUBSECTION 3B: CONSONANT SOUNDS ── */}
        {(activeCategoryTab === 'all' || activeCategoryTab === 'consonants') && (
          <div className="space-y-4 pt-2">
            <div className="rounded-xl border border-sky-100 bg-sky-50/40 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-sky-900 flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sky-600 text-white text-[11px]">B</span>
                  Consonant Sounds (व्यंजन ध्वनियाँ)
                </h3>
                <span className="text-[11px] font-bold text-sky-800 bg-white border border-sky-200 px-2.5 py-0.5 rounded-full">
                  24 Sounds
                </span>
              </div>
              <p className="text-xs font-semibold text-[#202438]">
                <strong>English:</strong> Consonant sounds are produced by blocking or restricting the airflow using the lips, tongue or teeth.
              </p>
              <p className="text-xs text-sky-950 font-medium">
                <strong>हिंदी:</strong> व्यंजन ध्वनियाँ वे होती हैं जिनका उच्चारण करते समय होंठ, जीभ या दाँतों की सहायता से हवा के प्रवाह को रोका या सीमित किया जाता है।
              </p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[#e7e9ef]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#e7e9ef] bg-slate-50 text-xs font-bold text-[#73798b] uppercase tracking-wider">
                    <th className="px-5 py-3">IPA</th>
                    <th className="px-5 py-3">Example</th>
                    <th className="px-5 py-3">Hindi Sound Guide</th>
                    <th className="px-5 py-3">Articulatory Description</th>
                    <th className="px-5 py-3 text-right">Hear Word</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e7e9ef] text-[#202438]">
                  {consonantSounds.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3 font-mono font-bold text-sky-800 text-base bg-sky-50/30">
                        {item.ipa}
                      </td>
                      <td className="px-5 py-3 font-bold text-[#202438] text-sm">
                        {item.example}
                      </td>
                      <td className="px-5 py-3 text-sm font-bold text-emerald-800">
                        {item.hindiGuide}
                      </td>
                      <td className="px-5 py-3 text-xs text-[#73798b]">
                        {item.articulatory}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => speakWord(item.example)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#e7e9ef] bg-white px-2.5 py-1 text-xs font-bold text-sky-800 hover:bg-sky-50 transition-all cursor-pointer"
                          title={`Hear ${item.example}`}
                        >
                          <Volume2 className="h-3 w-3" />
                          <span>{item.example}</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── SUBSECTION 3C: DIPHTHONGS ── */}
        {(activeCategoryTab === 'all' || activeCategoryTab === 'diphthongs') && (
          <div className="space-y-4 pt-2">
            <div className="rounded-xl border border-amber-100 bg-amber-50/40 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-amber-900 flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-600 text-white text-[11px]">C</span>
                  Diphthongs (संयुक्त स्वर ध्वनियाँ)
                </h3>
                <span className="text-[11px] font-bold text-amber-800 bg-white border border-amber-200 px-2.5 py-0.5 rounded-full">
                  8 Sounds
                </span>
              </div>
              <p className="text-xs font-semibold text-[#202438]">
                <strong>English:</strong> A diphthong is a vowel sound in which the tongue moves from one vowel position to another within the same syllable.
              </p>
              <p className="text-xs text-amber-950 font-medium">
                <strong>हिंदी:</strong> Diphthong ऐसी संयुक्त स्वर ध्वनि है जिसमें एक ही syllable में उच्चारण करते समय जीभ एक स्वर की स्थिति से दूसरे स्वर की स्थिति में जाती है।
              </p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[#e7e9ef]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#e7e9ef] bg-slate-50 text-xs font-bold text-[#73798b] uppercase tracking-wider">
                    <th className="px-5 py-3">IPA</th>
                    <th className="px-5 py-3">Example Word</th>
                    <th className="px-5 py-3">Hindi Sound Guide</th>
                    <th className="px-5 py-3">Tongue Glide</th>
                    <th className="px-5 py-3 text-right">Hear Word</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e7e9ef] text-[#202438]">
                  {diphthongSounds.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3 font-mono font-bold text-amber-800 text-base bg-amber-50/30">
                        {item.ipa}
                      </td>
                      <td className="px-5 py-3 font-bold text-[#202438] text-sm">
                        {item.example}
                      </td>
                      <td className="px-5 py-3 text-sm font-bold text-emerald-800">
                        {item.hindiGuide}
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-[#73798b]">
                        {item.glide}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => speakWord(item.example)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#e7e9ef] bg-white px-2.5 py-1 text-xs font-bold text-amber-800 hover:bg-amber-50 transition-all cursor-pointer"
                          title={`Hear ${item.example}`}
                        >
                          <Volume2 className="h-3 w-3" />
                          <span>{item.example}</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Note Callout */}
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs font-semibold text-slate-700">
          <Info className="h-4 w-4 text-[#5555d9] shrink-0" />
          <span>
            <strong>Note:</strong> IPA pronunciation can vary between British and American English (जैसे: car /kɑː/ vs /kɑːr/).
          </span>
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
            Finished studying IPA Phonemic Alphabet?
          </h3>
          <p className="text-xs text-[#73798b]">
            Save your progress to mark this lesson completed, or advance directly to the next lesson (Minimal Pairs).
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
              title="Save progress and advance to Minimal Pairs"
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
