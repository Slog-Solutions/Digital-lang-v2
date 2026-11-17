import { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Volume2,
  Sparkles,
  BookOpen,
  Video as VideoIcon,
  CheckCircle2,
  Search,
  GraduationCap,
  Music,
  Check,
  RotateCcw,
  VolumeX,
} from 'lucide-react';
import {
  LETTER_SOUNDS_MASTERCLASS_VIDEO,
  LETTER_NAMES_AND_SOUNDS_DATA,
  MULTI_SOUND_DATA,
  PRACTICE_SOUND_ITEMS,
  type LetterSoundRow,
} from './letterNamesSoundsData';
import { studentTelemetry } from '../../lib/student-telemetry';
import { LessonSaveExitFooter } from './LessonSaveExitFooter';

interface LetterNamesSoundsLessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  studentId?: string;
  studentName?: string;
  initialMode?: 'study' | 'assessment';
}

export function LetterNamesSoundsLessonView({
  onBackToDashboard,
  onSaveAndExit,
  studentId,
  studentName,
  initialMode = 'study',
}: LetterNamesSoundsLessonViewProps) {
  // Navigation / section tab
  const [activeTab, setActiveTab] = useState<
    'all' | 'video' | 'concept' | 'table' | 'examples' | 'multisound' | 'practice' | 'summary'
  >(initialMode === 'assessment' ? 'practice' : 'all');

  // Video state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1);

  // Audio / Speech Synthesis state
  const [playingAudioKey, setPlayingAudioKey] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<'1×' | '0.75×' | '1.25×'>('1×');

  // Search in 26-letter table
  const [searchQuery, setSearchQuery] = useState('');

  // Practice checklist state
  const [practicedLetters, setPracticedLetters] = useState<Record<string, boolean>>({});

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
      title: 'A1 Foundation — Letter Names & Letter Sounds Masterclass',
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

  const togglePracticed = (letter: string) => {
    setPracticedLetters((prev) => ({
      ...prev,
      [letter]: !prev[letter],
    }));
  };

  // Filtered letters for search
  const filteredRows = LETTER_NAMES_AND_SOUNDS_DATA.filter((item) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      item.letter.toLowerCase().includes(q) ||
      item.name.toLowerCase().includes(q) ||
      item.sound.toLowerCase().includes(q) ||
      item.word.toLowerCase().includes(q) ||
      item.hindiMeaning.toLowerCase().includes(q)
    );
  });

  return (
    <main className="flex-1 overflow-hidden p-4 sm:p-6 flex flex-col justify-between gap-4 h-full bg-[#fdf6e7]">
      {/* ── TOP SUBHEADER ── */}
      <div className="flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={() => {
            stopAudio();
            onBackToDashboard();
          }}
          className="flex items-center gap-2 text-xs font-semibold text-[#73798b] hover:text-[#202438] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to dashboard</span>
        </button>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1.5 rounded-lg border border-[#e7e9ef] bg-white px-2.5 py-1 text-xs">
            <span className="text-[#73798b] font-medium">Audio Speed:</span>
            {(['0.75×', '1×', '1.25×'] as const).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => setAudioSpeed(spd)}
                className={`px-1.5 py-0.5 rounded text-[11px] font-bold transition-all ${
                  audioSpeed === spd
                    ? 'bg-[#5555d9] text-white'
                    : 'text-[#73798b] hover:bg-slate-100'
                }`}
              >
                {spd}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              stopAudio();
              onBackToDashboard();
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
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#202438]">
            Letter Names and Letter Sounds (अक्षरों के नाम और उनकी आवाज़)
          </h1>
        </div>

        <div className="hidden md:flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl bg-purple-50 border border-purple-200/80 px-3 py-1.5 text-xs font-bold text-purple-800">
            <Music className="h-4 w-4 text-purple-600" />
            <span>Phonics & Sound Rules</span>
          </div>
        </div>
      </div>

      {/* ── SECTION NAVIGATION TABS ── */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 shrink-0 border-b border-[#e7e9ef]">
        {[
          { id: 'all', label: 'All Sections' },
          { id: 'video', label: '1. Masterclass Video', icon: VideoIcon },
          { id: 'concept', label: '2. Name vs Sound Concept', icon: BookOpen },
          { id: 'table', label: '3. A–Z Sound Table', icon: GraduationCap },
          { id: 'examples', label: '4. In-Depth Examples (B, M, S)', icon: Sparkles },
          { id: 'multisound', label: '5. Different Sounds Rules', icon: Music },
          { id: 'practice', label: '6. Practice Aloud', icon: CheckCircle2 },
          { id: 'summary', label: '7. Remember Formula', icon: BookOpen },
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
                  ? 'bg-[#5555d9] text-white shadow-2xs'
                  : 'bg-white text-[#73798b] border border-[#e7e9ef] hover:border-[#5555d9]/40 hover:text-[#202438]'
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
          <div className="rounded-2xl border border-[#e7e9ef] bg-white p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#e7e9ef] pb-3 flex-wrap gap-2">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-rose-50 border border-rose-200 px-2 py-0.5 text-[10px] font-bold text-rose-700 uppercase tracking-wide">
                    VIDEO MASTERCLASS
                  </span>
                  <span className="text-xs text-[#73798b] font-medium">
                    {LETTER_SOUNDS_MASTERCLASS_VIDEO.duration} • 1080p HD
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-bold text-[#202438]">
                  {LETTER_SOUNDS_MASTERCLASS_VIDEO.title}
                </h2>
                <p className="text-xs text-[#73798b]">
                  {LETTER_SOUNDS_MASTERCLASS_VIDEO.description}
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
                        ? 'bg-white text-[#5555d9] shadow-xs'
                        : 'text-[#73798b] hover:text-[#202438]'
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
                >
                  <source src={LETTER_SOUNDS_MASTERCLASS_VIDEO.primarySrc} type="video/mp4" />
                  <source src={LETTER_SOUNDS_MASTERCLASS_VIDEO.secondarySrc} type="video/mp4" />
                  <source src={LETTER_SOUNDS_MASTERCLASS_VIDEO.fallbackSrc} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>

                {/* Stylish Video Tag Overlay */}
                <div className="absolute top-3 left-3 pointer-events-none flex items-center gap-1.5 rounded-lg bg-black/60 backdrop-blur-md px-2.5 py-1 text-[10px] font-bold text-white border border-white/10">
                  <VideoIcon className="h-3 w-3 text-red-400" />
                  <span>A1 FOUNDATION · LETTER NAMES & SOUNDS</span>
                </div>
              </div>

              {/* Video Takeaways */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
                <div className="rounded-xl border border-[#e7e9ef] bg-slate-50 p-3 text-xs">
                  <span className="font-bold text-[#5555d9] block mb-0.5">1. What is Name?</span>
                  <p className="text-[#73798b] text-[11px]">
                    What we call the letter in the alphabet (e.g., A = ए, B = बी, C = सी).
                  </p>
                </div>
                <div className="rounded-xl border border-[#e7e9ef] bg-slate-50 p-3 text-xs">
                  <span className="font-bold text-[#5555d9] block mb-0.5">2. What is Sound?</span>
                  <p className="text-[#73798b] text-[11px]">
                    The voice we hear inside a real word (e.g., Ball में B की आवाज़ /ब्/ है).
                  </p>
                </div>
                <div className="rounded-xl border border-[#e7e9ef] bg-slate-50 p-3 text-xs">
                  <span className="font-bold text-[#5555d9] block mb-0.5">3. Reading Fluency</span>
                  <p className="text-[#73798b] text-[11px]">
                    We combine letter sounds to read words effortlessly.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════
            SECTION 1 & 2: WHAT IS A LETTER NAME? & WHAT IS A LETTER SOUND?
        ══════════════════════════════════════════════════════════════ */}
        {(activeTab === 'all' || activeTab === 'concept') && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 1. What is a Letter Name? */}
            <div className="rounded-2xl border-2 border-[#5555d9]/30 bg-gradient-to-br from-[#eeedff]/30 via-white to-white p-5 space-y-4 shadow-2xs">
              <div className="flex items-center gap-2 border-b border-[#e7e9ef] pb-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#5555d9] text-xs font-black text-white">
                  1
                </span>
                <div>
                  <h3 className="text-base font-bold text-[#202438]">
                    What is a Letter Name?
                  </h3>
                  <p className="text-xs text-[#73798b] font-medium">अक्षर का नाम क्या है?</p>
                </div>
              </div>

              <div className="space-y-2 text-xs text-[#202438]">
                <p className="font-bold text-[#5555d9]">
                  Every letter has a name. (हर अक्षर का एक नाम होता है।)
                </p>
                <p className="text-[#73798b]">
                  जब हम A, B, C, D, E बोलते हैं, तो हम अक्षरों के नाम बोलते हैं:
                </p>

                <div className="grid grid-cols-5 gap-2 pt-1">
                  {[
                    { l: 'A', n: 'ए' },
                    { l: 'B', n: 'बी' },
                    { l: 'C', n: 'सी' },
                    { l: 'D', n: 'डी' },
                    { l: 'E', n: 'ई' },
                  ].map((item) => (
                    <button
                      key={item.l}
                      type="button"
                      onClick={() => playSpeech(item.l, `name_${item.l}`)}
                      className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                        playingAudioKey === `name_${item.l}`
                          ? 'bg-[#5555d9] text-white shadow-xs'
                          : 'bg-white border-[#e7e9ef] hover:border-[#5555d9]'
                      }`}
                    >
                      <span className="text-lg font-black block">{item.l}</span>
                      <span className="text-[11px] font-bold opacity-80">{item.n}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-[#eeedff]/40 p-3 text-xs text-[#5555d9] font-medium border border-[#5555d9]/20">
                When we say A, B, C, D, E, we are saying the names of letters.
                <br />
                <span className="text-[#73798b] text-[11px]">
                  (जब हम A, B, C, D, E बोलते हैं, तो हम अक्षरों के नाम बोलते हैं।)
                </span>
              </div>
            </div>

            {/* 2. What is a Letter Sound? */}
            <div className="rounded-2xl border-2 border-emerald-500/30 bg-gradient-to-br from-emerald-50/30 via-white to-white p-5 space-y-4 shadow-2xs">
              <div className="flex items-center gap-2 border-b border-[#e7e9ef] pb-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-600 text-xs font-black text-white">
                  2
                </span>
                <div>
                  <h3 className="text-base font-bold text-[#202438]">
                    What is a Letter Sound?
                  </h3>
                  <p className="text-xs text-[#73798b] font-medium">अक्षर की आवाज़ क्या है?</p>
                </div>
              </div>

              <div className="space-y-2 text-xs text-[#202438]">
                <p className="font-bold text-emerald-800">
                  Every letter can make a sound. (हर अक्षर की अपनी एक आवाज़ हो सकती है।)
                </p>
                <p className="text-[#73798b]">
                  We hear this sound when we say a word. (जब हम कोई शब्द बोलते हैं, तो हमें अक्षर की आवाज़ सुनाई देती है।)
                </p>

                <div className="space-y-2 pt-1">
                  {[
                    { l: 'B', sound: '/b/ (/ब्/)', word: 'Ball', hi: 'Ball शब्द में B की आवाज़ /ब्/ है।' },
                    { l: 'C', sound: '/k/ (/क्/)', word: 'Cat', hi: 'Cat शब्द में C की आवाज़ /क्/ है।' },
                    { l: 'D', sound: '/d/ (/ड्/)', word: 'Dog', hi: 'Dog शब्द में D की आवाज़ /ड्/ है।' },
                    { l: 'M', sound: '/m/ (/म्/)', word: 'Mango', hi: 'Mango शब्द में M की आवाज़ /म्/ है।' },
                  ].map((item) => (
                    <div
                      key={item.l}
                      className="rounded-xl border border-[#e7e9ef] bg-white p-2.5 flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-xs font-black text-white">
                          {item.l}
                        </span>
                        <div>
                          <span className="font-bold text-[#202438]">{item.l} makes {item.sound} in <strong>{item.word}</strong></span>
                          <p className="text-[11px] text-[#73798b]">{item.hi}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => playSpeech(item.word, `snd_${item.l}`)}
                        className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white transition-all cursor-pointer"
                        title={`Listen to ${item.word}`}
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════
            SECTION 3: DIFFERENCE BETWEEN LETTER NAME AND LETTER SOUND (A–Z)
        ══════════════════════════════════════════════════════════════ */}
        {(activeTab === 'all' || activeTab === 'table') && (
          <div className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-[#e7e9ef] pb-3 gap-3">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#5555d9] text-xs font-black text-white">
                  3
                </span>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[#202438]">
                    Difference Between Letter Name and Letter Sound
                  </h3>
                  <p className="text-xs text-[#73798b]">
                    अक्षर के नाम और आवाज़ में अंतर (Letter • Name • Sound • Word)
                  </p>
                </div>
              </div>

              {/* Search in A-Z */}
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#73798b]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search letter / sound / word..."
                  className="w-full rounded-xl border border-[#e7e9ef] pl-8 pr-3 py-1.5 text-xs text-[#202438] placeholder:text-[#73798b] focus:border-[#5555d9] focus:outline-none"
                />
              </div>
            </div>

            {/* Complete 26-Letter Comparison Table */}
            <div className="overflow-x-auto rounded-xl border border-[#e7e9ef]">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-[#e7e9ef] text-[#73798b] font-bold uppercase text-[11px]">
                    <th className="py-2.5 px-4 w-16 text-center">Letter</th>
                    <th className="py-2.5 px-4 w-32">Name (नाम)</th>
                    <th className="py-2.5 px-4 w-32">Sound (आवाज़)</th>
                    <th className="py-2.5 px-6">Word (शब्द)</th>
                    <th className="py-2.5 px-4 text-center w-28">Listen Name</th>
                    <th className="py-2.5 px-4 text-center w-28">Listen Word</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e7e9ef]">
                  {filteredRows.map((row) => (
                    <tr key={row.letter} className="hover:bg-[#eeedff]/20 transition-colors">
                      <td className="py-2.5 px-4 text-center">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#eeedff] text-base font-black text-[#5555d9]">
                          {row.letter}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 font-bold text-sm text-[#202438]">
                        {row.name}
                      </td>
                      <td className="py-2.5 px-4 font-bold text-sm text-emerald-700 bg-emerald-50/40">
                        {row.sound}
                      </td>
                      <td className="py-2.5 px-6 font-semibold text-[#202438]">
                        <span>{row.word}</span>{' '}
                        <span className="text-amber-800 font-bold">({row.hindiMeaning})</span>
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => playSpeech(row.letter, `name_tbl_${row.letter}`)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                            playingAudioKey === `name_tbl_${row.letter}`
                              ? 'bg-[#5555d9] text-white shadow-xs'
                              : 'bg-slate-100 text-[#5555d9] hover:bg-[#5555d9] hover:text-white'
                          }`}
                        >
                          <Volume2 className="h-3 w-3" />
                          <span>{row.name}</span>
                        </button>
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => playSpeech(row.word, `word_tbl_${row.letter}`)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                            playingAudioKey === `word_tbl_${row.letter}`
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-600 hover:text-white'
                          }`}
                        >
                          <Volume2 className="h-3 w-3" />
                          <span>{row.word}</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Note box from prompt */}
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900 space-y-1">
              <span className="font-bold flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                Note:
              </span>
              <p>
                Hindi sounds are simple pronunciation guides. English sounds may be slightly different.
                <br />
                (हिंदी उच्चारण केवल सहायता के लिए सरल मार्गदर्शक हैं, अंग्रेज़ी का वास्तविक ध्वनि-प्रवाह थोड़ा भिन्न हो सकता है।)
              </p>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════
            SECTION 4: UNDERSTAND WITH SIMPLE EXAMPLES (B, M, S)
        ══════════════════════════════════════════════════════════════ */}
        {(activeTab === 'all' || activeTab === 'examples') && (
          <div className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 border-b border-[#e7e9ef] pb-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#5555d9] text-xs font-black text-white">
                4
              </span>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#202438]">
                  Understand with Simple Examples (आसान उदाहरणों से समझें)
                </h3>
                <p className="text-xs text-[#73798b]">
                  Deep dive into Letters B, M, and S
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Example 1: Letter B */}
              <div className="rounded-2xl border border-[#e7e9ef] bg-slate-50/60 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5555d9] text-lg font-black text-white">
                    B
                  </span>
                  <span className="text-xs font-bold text-[#5555d9] bg-white px-2 py-0.5 rounded-md border border-[#e7e9ef]">
                    Example 1
                  </span>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex justify-between border-b border-slate-200/60 pb-1">
                    <span className="text-[#73798b]">Name (नाम):</span>
                    <strong className="text-[#202438]">B (बी)</strong>
                  </div>
                  <div className="flex justify-between border-b border-slate-200/60 py-1">
                    <span className="text-[#73798b]">Sound (आवाज़):</span>
                    <strong className="text-emerald-700">/ब्/</strong>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-[#73798b]">Word (शब्द):</span>
                    <strong className="text-[#5555d9]">Ball (गेंद)</strong>
                  </div>
                </div>

                <p className="text-[11px] text-[#73798b] bg-white p-2.5 rounded-xl border border-[#e7e9ef] leading-relaxed">
                  जब हम B का नाम बोलते हैं, तो <strong>बी</strong> कहते हैं। लेकिन Ball बोलते समय B की आवाज़ <strong>/ब्/</strong> होती है।
                </p>

                <button
                  type="button"
                  onClick={() => playSpeech('B is called Bee, but in Ball it sounds like buh', 'ex_b')}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#5555d9] py-2 text-xs font-bold text-white hover:bg-[#4343c4] transition-all cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Listen Explanation</span>
                </button>
              </div>

              {/* Example 2: Letter M */}
              <div className="rounded-2xl border border-[#e7e9ef] bg-slate-50/60 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-lg font-black text-white">
                    M
                  </span>
                  <span className="text-xs font-bold text-emerald-700 bg-white px-2 py-0.5 rounded-md border border-[#e7e9ef]">
                    Example 2
                  </span>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex justify-between border-b border-slate-200/60 pb-1">
                    <span className="text-[#73798b]">Name (नाम):</span>
                    <strong className="text-[#202438]">M (एम)</strong>
                  </div>
                  <div className="flex justify-between border-b border-slate-200/60 py-1">
                    <span className="text-[#73798b]">Sound (आवाज़):</span>
                    <strong className="text-emerald-700">/म्/</strong>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-[#73798b]">Word (शब्द):</span>
                    <strong className="text-[#5555d9]">Mango (आम)</strong>
                  </div>
                </div>

                <p className="text-[11px] text-[#73798b] bg-white p-2.5 rounded-xl border border-[#e7e9ef] leading-relaxed">
                  M का नाम <strong>एम</strong> है, लेकिन Mango में इसकी आवाज़ <strong>/म्/</strong> है।
                </p>

                <button
                  type="button"
                  onClick={() => playSpeech('M is called Em, but in Mango it sounds like muh', 'ex_m')}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition-all cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Listen Explanation</span>
                </button>
              </div>

              {/* Example 3: Letter S */}
              <div className="rounded-2xl border border-[#e7e9ef] bg-slate-50/60 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-600 text-lg font-black text-white">
                    S
                  </span>
                  <span className="text-xs font-bold text-purple-700 bg-white px-2 py-0.5 rounded-md border border-[#e7e9ef]">
                    Example 3
                  </span>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex justify-between border-b border-slate-200/60 pb-1">
                    <span className="text-[#73798b]">Name (नाम):</span>
                    <strong className="text-[#202438]">S (एस)</strong>
                  </div>
                  <div className="flex justify-between border-b border-slate-200/60 py-1">
                    <span className="text-[#73798b]">Sound (आवाज़):</span>
                    <strong className="text-emerald-700">/स्/</strong>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-[#73798b]">Word (शब्द):</span>
                    <strong className="text-[#5555d9]">Sun (सूरज)</strong>
                  </div>
                </div>

                <p className="text-[11px] text-[#73798b] bg-white p-2.5 rounded-xl border border-[#e7e9ef] leading-relaxed">
                  S का नाम <strong>एस</strong> है, लेकिन Sun में इसकी आवाज़ <strong>/स्/</strong> है।
                </p>

                <button
                  type="button"
                  onClick={() => playSpeech('S is called Ess, but in Sun it sounds like sss', 'ex_s')}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-purple-600 py-2 text-xs font-bold text-white hover:bg-purple-700 transition-all cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Listen Explanation</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════
            SECTION 5: ONE LETTER CAN MAKE DIFFERENT SOUNDS
        ══════════════════════════════════════════════════════════════ */}
        {(activeTab === 'all' || activeTab === 'multisound') && (
          <div className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 border-b border-[#e7e9ef] pb-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#5555d9] text-xs font-black text-white">
                5
              </span>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#202438]">
                  One Letter Can Make Different Sounds
                </h3>
                <p className="text-xs text-[#73798b]">
                  एक अक्षर की अलग-अलग आवाज़ें भी हो सकती हैं (Some letters make different sounds in different words)
                </p>
              </div>
            </div>

            <p className="text-xs text-[#73798b]">
              कुछ अक्षरों की आवाज़ अलग-अलग शब्दों में बदल जाती है। नीचे दिए गए उदाहरणों को ध्यान से पढ़ें और सुनें:
            </p>

            <div className="overflow-x-auto rounded-xl border border-[#e7e9ef]">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-[#e7e9ef] text-[#73798b] font-bold uppercase text-[11px]">
                    <th className="py-2.5 px-4 w-20 text-center">Letter</th>
                    <th className="py-2.5 px-4 w-32">Word</th>
                    <th className="py-2.5 px-4 w-36">Hindi Meaning</th>
                    <th className="py-2.5 px-32">Sound (आवाज़)</th>
                    <th className="py-2.5 px-4 text-center w-28">Audio</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e7e9ef]">
                  {MULTI_SOUND_DATA.map((item, idx) => (
                    <tr key={idx} className="hover:bg-[#eeedff]/20 transition-colors">
                      <td className="py-2.5 px-4 text-center font-black text-base text-[#5555d9]">
                        {item.letter}
                      </td>
                      <td className="py-2.5 px-4 font-bold text-sm text-[#202438]">
                        {item.word}
                      </td>
                      <td className="py-2.5 px-4 font-bold text-sm text-amber-800">
                        {item.hindiMeaning}
                      </td>
                      <td className="py-2.5 px-4">
                        <span className="font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200 mr-2">
                          {item.sound}
                        </span>
                        <span className="text-[11px] text-[#73798b]">{item.soundExplanation}</span>
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => playSpeech(item.word, `multi_${idx}`)}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 hover:bg-[#5555d9] hover:text-white px-2.5 py-1 text-xs font-bold text-[#5555d9] transition-all cursor-pointer"
                        >
                          <Volume2 className="h-3 w-3" />
                          <span>Speak</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════
            SECTION 6: PRACTICE (READ ALOUD)
        ══════════════════════════════════════════════════════════════ */}
        {(activeTab === 'all' || activeTab === 'practice') && (
          <div id="assessment-section" data-assessment-section="true" className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#e7e9ef] pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#5555d9] text-xs font-black text-white">
                  6
                </span>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[#202438]">
                    Practice (अभ्यास करें)
                  </h3>
                  <p className="text-xs text-[#73798b]">
                    Read the letter name, sound and word aloud (अक्षर का नाम, आवाज़ और शब्द ज़ोर से बोलें।)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#73798b]">
                  {Object.values(practicedLetters).filter(Boolean).length} of {PRACTICE_SOUND_ITEMS.length} completed
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {PRACTICE_SOUND_ITEMS.map((item) => {
                const isPracticed = practicedLetters[item.letter];
                return (
                  <div
                    key={item.letter}
                    className={`rounded-2xl border-2 p-4 transition-all flex flex-col justify-between space-y-3 ${
                      isPracticed
                        ? 'border-[#31835f] bg-[#eaf5ed]/50'
                        : 'border-[#e7e9ef] bg-white hover:border-[#5555d9]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-3xl font-black text-[#5555d9]">{item.letter}</span>
                      <button
                        type="button"
                        onClick={() => togglePracticed(item.letter)}
                        className={`flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-bold transition-all cursor-pointer ${
                          isPracticed
                            ? 'bg-[#31835f] text-white'
                            : 'bg-slate-100 text-[#73798b] hover:bg-slate-200'
                        }`}
                      >
                        <Check className="h-3 w-3" />
                        <span>{isPracticed ? 'Done' : 'Mark'}</span>
                      </button>
                    </div>

                    <div className="rounded-xl bg-white border border-[#e7e9ef] p-2.5 space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-[#73798b]">Name:</span>
                        <strong className="text-[#202438]">{item.name}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#73798b]">Sound:</span>
                        <strong className="text-emerald-700">{item.sound}</strong>
                      </div>
                      <div className="flex justify-between border-t border-slate-100 pt-1">
                        <span className="text-[#73798b]">Word:</span>
                        <strong className="text-[#5555d9]">{item.word} ({item.hindiMeaning})</strong>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        playSpeech(`${item.letter}. ${item.word}`, `prac_${item.letter}`)
                      }
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 hover:bg-[#5555d9] hover:text-white py-1.5 text-xs font-bold text-[#5555d9] transition-all cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>Read Aloud</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════
            SECTION 7: REMEMBER (याद रखें)
        ══════════════════════════════════════════════════════════════ */}
        {(activeTab === 'all' || activeTab === 'summary') && (
          <div className="rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-amber-50/70 via-white to-amber-50/40 p-6 shadow-2xs space-y-5">
            <div className="flex items-center gap-2 border-b border-amber-200 pb-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-600 text-xs font-black text-white">
                7
              </span>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#202438]">
                  Remember (याद रखें)
                </h3>
                <p className="text-xs text-amber-900 font-medium">
                  चार मुख्य नियम जो आपको हमेशा याद रखने चाहिए:
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  no: 1,
                  en: 'Every letter has a name.',
                  hi: 'हर अक्षर का एक नाम होता है।',
                },
                {
                  no: 2,
                  en: 'Letters make sounds in words.',
                  hi: 'अक्षर शब्दों में आवाज़ पैदा करते हैं।',
                },
                {
                  no: 3,
                  en: 'Letter names and letter sounds are different.',
                  hi: 'अक्षरों के नाम और उनकी आवाज़ अलग-अलग होती हैं।',
                },
                {
                  no: 4,
                  en: 'We use letter sounds to read words.',
                  hi: 'हम शब्दों को पढ़ने के लिए अक्षरों की आवाज़ का उपयोग करते हैं।',
                },
              ].map((rule) => (
                <div
                  key={rule.no}
                  className="rounded-xl border border-amber-200/80 bg-white p-3.5 space-y-1 shadow-2xs flex items-start gap-3"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-600 text-xs font-black text-white mt-0.5">
                    {rule.no}
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-[#202438]">{rule.en}</h4>
                    <p className="text-[11px] text-[#73798b] font-medium">{rule.hi}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Formula Card */}
            <div className="rounded-2xl border-2 border-[#5555d9]/30 bg-white p-4 shadow-xs space-y-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#5555d9]">
                CORE FORMULA (मूल सूत्र)
              </span>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-[#eeedff] p-3 border border-[#5555d9]/20">
                  <span className="text-xl font-black text-[#5555d9] block">B = बी</span>
                  <span className="text-xs font-bold text-[#73798b]">Name / नाम</span>
                </div>
                <div className="rounded-xl bg-emerald-50 p-3 border border-emerald-200">
                  <span className="text-xl font-black text-emerald-700 block">B = /ब्/</span>
                  <span className="text-xs font-bold text-[#73798b]">Sound / आवाज़</span>
                </div>
                <div className="rounded-xl bg-amber-50 p-3 border border-amber-200">
                  <span className="text-xl font-black text-amber-800 block">Ball = गेंद</span>
                  <span className="text-xs font-bold text-[#73798b]">Word / शब्द</span>
                </div>
              </div>
            </div>
          </div>
        )}

        <LessonSaveExitFooter
          lessonTitle="Letter Names and Letter Sounds"
          onSaveAndExit={() => {
            stopAudio();
            (onSaveAndExit || onBackToDashboard)();
          }}
        />
      </div>
    </main>
  );
}

