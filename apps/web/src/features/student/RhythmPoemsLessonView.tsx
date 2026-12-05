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
  ChevronDown,
  Clock,
  Flame,
  Snowflake,
  Sparkle,
  FileText,
  Bookmark,
  Feather,
  Copy,
} from 'lucide-react';
import { VideoFavouriteButton } from './VideoFavouriteButton';
import { LessonSaveExitFooter } from './LessonSaveExitFooter';
import languageLabImg from '../../assets/language-lab.jpg';
import { LessonContentGate } from './content/LessonContentGate';

interface RhythmPoemsLessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
}

interface StanzaExplanation {
  stanzaNumber: number;
  lines: string[];
  enExplanation: string;
  hiExplanation: string;
}

interface VocabWord {
  word: string;
  hindiMeaning: string;
}

interface SymbolismGroup {
  symbolName: string;
  hindiName: string;
  iconType: 'fire' | 'ice';
  items: { en: string; hi: string }[];
}

interface PoeticDeviceItem {
  device: string;
  example: string;
  explanation: string;
}

interface PoemData {
  id: 'dust_of_snow' | 'fire_and_ice' | 'tiger_in_zoo';
  title: string;
  titleHi: string;
  poet: string;
  poetHi: string;
  book: string;
  badge: string;
  videoDuration: string;
  aboutPoet: {
    en: string;
    hi: string;
  };
  centralIdea: {
    en: string;
    hi: string;
  };
  stanzas: string[][];
  stanzaExplanations: StanzaExplanation[];
  vocab: VocabWord[];
  symbolism?: SymbolismGroup[];
  poeticDevices: PoeticDeviceItem[];
}

// POEMS_COLLECTION: lesson content, now loaded from the database (block "POEMS_COLLECTION").
// The original constant is kept on this computer in content-source/RhythmPoemsLessonView.content.ts (not in git).

function RhythmPoemsLessonViewContent({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
  content,
}: RhythmPoemsLessonViewProps & { content: RhythmPoemsLessonViewBlocks }) {
  const { POEMS_COLLECTION } = content;
  // ── Selected Poem State ──
  const [selectedPoemId, setSelectedPoemId] = useState<'dust_of_snow' | 'fire_and_ice' | 'tiger_in_zoo'>('dust_of_snow');

  const currentPoem = useMemo(() => {
    return POEMS_COLLECTION.find((p) => p.id === selectedPoemId) || POEMS_COLLECTION[0];
  }, [selectedPoemId]);

  // ── Video State ──
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1);
  const [activeSpeed, setActiveSpeed] = useState<number>(1);

  // ── Study Timer State ──
  const [studyElapsedSeconds, setStudyElapsedSeconds] = useState<number>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStudyElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedStudyTime = useMemo(() => {
    const mins = Math.floor(studyElapsedSeconds / 60);
    const secs = studyElapsedSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, [studyElapsedSeconds]);

  // ── Audio Speech Synthesis State ──
  const [isRecitingAll, setIsRecitingAll] = useState<boolean>(false);
  const [activeRecitingStanzaIdx, setActiveRecitingStanzaIdx] = useState<number | null>(null);
  const [copiedSuccess, setCopiedSuccess] = useState<boolean>(false);

  // Stop speech synthesis on change or unmount
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsRecitingAll(false);
    setActiveRecitingStanzaIdx(null);
  }, [selectedPoemId]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleVideoSpeedChange = (speed: number) => {
    setActiveSpeed(speed);
    setVideoPlaybackRate(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  };

  // Recite a single stanza with rhythm and cadence
  const reciteStanza = (stanzaIdx: number) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      setActiveRecitingStanzaIdx(stanzaIdx);
      setIsRecitingAll(false);

      const stanzaLines = currentPoem.stanzas[stanzaIdx];
      const textToSpeak = stanzaLines.join('. ');

      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.rate = 0.82; // poetic cadence
      utterance.lang = 'en-US';
      utterance.onend = () => setActiveRecitingStanzaIdx(null);
      utterance.onerror = () => setActiveRecitingStanzaIdx(null);
      window.speechSynthesis.speak(utterance);
    } catch {
      setActiveRecitingStanzaIdx(null);
    }
  };

  // Recite the complete poem sequentially
  const reciteCompletePoem = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      setIsRecitingAll(true);
      setActiveRecitingStanzaIdx(0);

      const allText = currentPoem.stanzas.map((lines) => lines.join('. ')).join(' ... ');
      const utterance = new SpeechSynthesisUtterance(allText);
      utterance.rate = 0.82;
      utterance.lang = 'en-US';
      utterance.onend = () => {
        setIsRecitingAll(false);
        setActiveRecitingStanzaIdx(null);
      };
      utterance.onerror = () => {
        setIsRecitingAll(false);
        setActiveRecitingStanzaIdx(null);
      };
      window.speechSynthesis.speak(utterance);
    } catch {
      setIsRecitingAll(false);
      setActiveRecitingStanzaIdx(null);
    }
  };

  const stopReciting = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsRecitingAll(false);
    setActiveRecitingStanzaIdx(null);
  };

  const handleCopyPoem = () => {
    const poemContent = `${currentPoem.title}\nPoet: ${currentPoem.poet}\nBook: ${currentPoem.book}\n\n${currentPoem.stanzas
      .map((s) => s.join('\n'))
      .join('\n\n')}`;
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(poemContent);
      setCopiedSuccess(true);
      setTimeout(() => setCopiedSuccess(false), 2000);
    }
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-student-canvas pb-16 text-student-ink">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* ── TOP NAVIGATION & HEADER ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToDashboard}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shadow-card"
              title="Return to Space Dashboard"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-student-soft px-2 py-0.5 text-[11px] font-bold text-student-primary">
                  Module 2 · Rhythm Rain Land
                </span>
                <span className="rounded-md bg-student-soft px-2 py-0.5 text-[11px] font-bold text-student-primary flex items-center gap-1">
                  <Feather className="h-3 w-3" /> Classic English Poetry
                </span>
              </div>
              <h1 className="mt-1 text-xl sm:text-2xl font-black text-student-ink">
                Poems &amp; Poetic Meter (कविता एवं काव्यात्मक लय)
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 shadow-card text-xs font-semibold text-slate-600">
              <Clock className="h-3.5 w-3.5 text-student-primary" />
              <span>Study Time: {formattedStudyTime}</span>
            </div>
            {onSaveAndExit && (
              <button
                type="button"
                onClick={onSaveAndExit}
                className="flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-3.5 py-1.5 text-xs font-bold text-student-ink hover:bg-slate-50 transition-all cursor-pointer shadow-card"
                title="Save study progress and return to dashboard"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-student-primary" />
                <span className="hidden sm:inline">Save &amp; Exit</span>
              </button>
            )}
            {onNextLesson && (
              <button
                type="button"
                onClick={onNextLesson}
                className="flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-1.5 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs transition-all cursor-pointer"
                title="Save & go to Rhymes lesson"
              >
                <span>Next Lesson</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* ── SIMPLE & COMPACT POEM TOPIC SELECTOR ── */}
        <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-1.5 shadow-card">
          <div className="flex items-center gap-2">
            <label htmlFor="poem-topic-select" className="text-xs font-medium text-slate-500 whitespace-nowrap">
              Select Poem:
            </label>
            <div className="relative inline-block">
              <select
                id="poem-topic-select"
                value={selectedPoemId}
                onChange={(e) => setSelectedPoemId(e.target.value as any)}
                aria-label="Select Poem Topic"
                className="appearance-none rounded-md border border-slate-200 bg-white py-1 pl-2.5 pr-7 text-xs font-semibold text-slate-800 hover:border-slate-300 focus:border-student-primary focus:outline-none cursor-pointer shadow-card"
              >
                <option value="dust_of_snow">Dust of Snow (Robert Frost)</option>
                <option value="fire_and_ice">Fire and Ice (Robert Frost)</option>
                <option value="tiger_in_zoo">A Tiger in the Zoo (Leslie Norris)</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2 text-slate-400">
                <ChevronDown className="h-3 w-3" />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span>Book:</span>
            <span className="font-semibold text-slate-700">{currentPoem.book}</span>
          </div>
        </div>

        {/* ── MASTERCLASS VIDEO SECTION (TOP OF CONTENT) ── */}
        <section className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-card space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-student-soft text-student-primary">
                <VideoIcon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-student-ink">
                  Poem Masterclass: {currentPoem.title} (मास्टरक्लास वीडियो व्याख्या)
                </h2>
                <p className="text-xs text-student-muted">
                  Watch the masterclass analyzing meter, stanza rhythms, and poetic devices.
                </p>
              </div>
            </div>

            {/* Playback Speed Toggles */}
            <div className="flex items-center gap-1.5 self-start sm:self-auto">
              <span className="text-[11px] font-semibold text-student-muted">Speed:</span>
              {[0.75, 1, 1.25, 1.5].map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => handleVideoSpeedChange(speed)}
                  className={`rounded-lg px-2 py-0.5 text-xs font-bold transition-all cursor-pointer ${
                    activeSpeed === speed
                      ? 'bg-student-primary text-white shadow-card'
                      : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>

          {/* Video Player Box with Fallback Poster Container */}
          <div className="relative aspect-video w-full max-h-[580px] overflow-hidden rounded-xl bg-slate-950 shadow-inner group">
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              controls
              poster={languageLabImg}
              onPlay={() => setIsVideoPlaying(true)}
              onPause={() => setIsVideoPlaying(false)}
            >
              <source src={`/media-assets/poems-${currentPoem.id}-masterclass.mp4`} type="video/mp4" />
              Your browser does not support HTML5 video streaming.
            </video>

            {/* Video Overlay Backdrop */}
            {!isVideoPlaying && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-tr from-slate-950/90 via-slate-900/80 to-student-primary/90 p-6 text-center pointer-events-none">
                <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-student-primary/40 text-white shadow-lg backdrop-blur-md border border-white/20">
                  <VideoIcon className="h-8 w-8 text-student-soft" />
                </div>
                <span className="rounded-full bg-student-primary px-3 py-1 text-[11px] font-bold tracking-wide uppercase text-white shadow-xs">
                  Module 2 · Rhythm Rain Land · {currentPoem.book}
                </span>
                <h3 className="mt-3 text-xl font-black text-white sm:text-2xl">
                  {currentPoem.title} by {currentPoem.poet}
                </h3>
                <p className="mt-1 max-w-xl text-xs text-slate-300 sm:text-sm">
                  Full stanza-by-stanza audio-visual recitation, cadence analysis, and poetic devices.
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs">
                    ⏱ Duration: {currentPoem.videoDuration}
                  </span>
                  <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs">
                    📖 Book: {currentPoem.book}
                  </span>
                  <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs">
                    🎯 Bilingual: English + हिंदी
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Video Favourite / Bookmark Action */}
          <div className="flex items-center justify-between px-1">
            <span className="text-xs text-slate-500 font-medium">Rhythm Rain Land Poem Masterclass Video</span>
            <VideoFavouriteButton
              video={{
                id: `08_poems_${currentPoem.id}_video`,
                title: `${currentPoem.title} Masterclass`,
                lessonTitle: 'Poems',
                spaceId: '08_rhythm_from_rain_land',
                unitId: '08_poems',
                videoUrl: `/media-assets/poems-${currentPoem.id}-masterclass.mp4`,
                levelBadge: 'Module 2 · Rhythm Rain Land',
              }}
            />
          </div>
        </section>

        {/* ── SELECTED POEM HEADER CARD ── */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-student-soft px-2.5 py-0.5 text-xs font-bold text-student-primary">
                  Book: {currentPoem.book}
                </span>
                <span className="rounded-md bg-student-soft px-2.5 py-0.5 text-xs font-bold text-student-primary">
                  {currentPoem.badge}
                </span>
              </div>
              <h2 className="mt-2 text-2xl font-black text-student-ink">
                Poem: {currentPoem.title}
              </h2>
              <p className="text-sm font-semibold text-slate-600">
                Poet: <strong className="text-slate-900">{currentPoem.poet}</strong> ({currentPoem.poetHi})
              </p>
            </div>

            {/* Recite & Copy Controls */}
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => (isRecitingAll ? stopReciting() : reciteCompletePoem())}
                className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer shadow-card ${
                  isRecitingAll
                    ? 'bg-rose-500 text-white animate-pulse'
                    : 'bg-student-primary text-white hover:bg-student-primary-hover'
                }`}
                title="Recite the full poem in natural rhythmic English"
              >
                {isRecitingAll ? (
                  <>
                    <VolumeX className="h-4 w-4" />
                    <span>Stop Reciting</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4" />
                    <span>Recite Full Poem (कविता सुनें)</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleCopyPoem}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shadow-card"
                title="Copy poem text"
              >
                {copiedSuccess ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                <span className="hidden sm:inline">{copiedSuccess ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* ── 1. ABOUT THE POET (कवि के बारे में) ── */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-2 text-student-ink font-black text-base">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-student-soft text-student-primary text-xs font-black">
                1
              </span>
              <h3>1. About the Poet (कवि के बारे में)</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-student-primary/25 bg-student-soft/40 p-4 space-y-1.5">
                <span className="text-[11px] font-bold text-student-primary uppercase tracking-wider">
                  English Explanation:
                </span>
                <p className="text-xs sm:text-[13px] text-slate-800 leading-relaxed">
                  {currentPoem.aboutPoet.en}
                </p>
              </div>

              <div className="rounded-xl border border-student-primary/25 bg-student-soft/40 p-4 space-y-1.5">
                <span className="text-[11px] font-bold text-student-primary uppercase tracking-wider">
                  हिंदी व्याख्या:
                </span>
                <p className="text-xs sm:text-[13px] text-slate-800 leading-relaxed">
                  {currentPoem.aboutPoet.hi}
                </p>
              </div>
            </div>
          </div>

          {/* ── 2. CENTRAL IDEA OF THE POEM (कविता का मुख्य विचार) ── */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-2 text-student-ink font-black text-base">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-100 text-amber-800 text-xs font-black">
                2
              </span>
              <h3>2. Central Idea of the Poem (कविता का मुख्य विचार)</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-amber-200/70 bg-amber-50/40 p-4 space-y-1.5">
                <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wider">
                  English Explanation:
                </span>
                <p className="text-xs sm:text-[13px] text-slate-800 leading-relaxed">
                  {currentPoem.centralIdea.en}
                </p>
              </div>

              <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4 space-y-1.5">
                <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">
                  हिंदी व्याख्या:
                </span>
                <p className="text-xs sm:text-[13px] text-slate-800 leading-relaxed">
                  {currentPoem.centralIdea.hi}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── 3. POEM TEXT (AUTHENTIC STANZAS DISPLAY) ── */}
        <section className="rounded-2xl border-2 border-student-primary/25 bg-white p-5 sm:p-6 shadow-card space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2 text-student-ink font-black text-base">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-student-primary text-white text-xs font-black">
                3
              </span>
              <h3>3. Poem – {currentPoem.title}</h3>
              <span className="text-xs font-semibold text-slate-500">by {currentPoem.poet}</span>
            </div>

            <span className="text-xs font-semibold text-student-primary bg-student-soft px-2.5 py-1 rounded-lg">
              {currentPoem.stanzas.length} Stanzas · Full Text
            </span>
          </div>

          <div
            className={`grid gap-4 pt-1 ${
              currentPoem.stanzas.length === 2
                ? 'grid-cols-1 md:grid-cols-2'
                : currentPoem.stanzas.length === 3
                ? 'grid-cols-1 md:grid-cols-3'
                : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5'
            }`}
          >
            {currentPoem.stanzas.map((stanzaLines, sIdx) => {
              const isSpeakingStanza = activeRecitingStanzaIdx === sIdx;
              return (
                <div
                  key={sIdx}
                  className={`rounded-xl border p-4 transition-all space-y-3 ${
                    isSpeakingStanza
                      ? 'border-student-primary bg-student-soft/60 ring-2 ring-student-primary'
                      : 'border-slate-200 bg-slate-50/50 hover:bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-1.5">
                    <span className="text-xs font-black text-student-primary">
                      Stanza {sIdx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => (isSpeakingStanza ? stopReciting() : reciteStanza(sIdx))}
                      className="flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-bold text-slate-600 hover:text-student-primary hover:bg-white transition-all cursor-pointer"
                      title="Listen to this stanza"
                    >
                      <Volume2 className="h-3 w-3" />
                      <span>{isSpeakingStanza ? 'Stop' : 'Listen'}</span>
                    </button>
                  </div>

                  <div className="space-y-1.5 font-sans text-slate-800 text-sm sm:text-base leading-relaxed pl-2 border-l-2 border-student-primary">
                    {stanzaLines.map((line, lIdx) => (
                      <p key={lIdx} className="italic tracking-wide">
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── 4. STANZA-WISE EXPLANATION (पंक्ति-दर-पंक्ति व्याख्या) ── */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card space-y-5">
          <div className="flex items-center gap-2 text-student-ink font-black text-base border-b border-slate-100 pb-3">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-student-soft text-student-primary text-xs font-black">
              4
            </span>
            <h3>4. Stanza-wise Explanation (पंक्ति-दर-पंक्ति व्याख्या)</h3>
          </div>

          <div className="space-y-6">
            {currentPoem.stanzaExplanations.map((item) => (
              <div
                key={item.stanzaNumber}
                className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/70 pb-2">
                  <span className="text-sm font-black text-student-primary">
                    Stanza {item.stanzaNumber}
                  </span>
                  <div className="text-xs font-sans italic text-slate-600">
                    {item.lines.join(' / ')}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                  {/* English Explanation */}
                  <div className="rounded-lg bg-white p-3.5 border border-slate-200 shadow-card space-y-1.5">
                    <span className="text-[11px] font-bold text-student-primary uppercase tracking-wider">
                      English Explanation:
                    </span>
                    <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                      {item.enExplanation}
                    </p>
                  </div>

                  {/* Hindi Explanation */}
                  <div className="rounded-lg bg-white p-3.5 border border-slate-200 shadow-card space-y-1.5">
                    <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">
                      हिंदी व्याख्या:
                    </span>
                    <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                      {item.hiExplanation}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── 5. DIFFICULT WORDS AND HINDI MEANINGS ── */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2 text-student-ink font-black text-base">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-student-soft text-student-primary text-xs font-black">
                5
              </span>
              <h3>5. Difficult Words &amp; Hindi Meanings (कठिन शब्द एवं अर्थ)</h3>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              {currentPoem.vocab.length} Words
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3 pt-1">
            {currentPoem.vocab.map((v, vIdx) => (
              <div
                key={vIdx}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 hover:bg-white hover:shadow-card transition-all space-y-1"
              >
                <div className="text-xs sm:text-sm font-black text-student-primary">
                  {v.word}
                </div>
                <div className="text-xs text-slate-700 font-medium">
                  {v.hindiMeaning}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── 6. SYMBOLISM (WHERE APPLICABLE - E.G. FIRE AND ICE) ── */}
        {currentPoem.symbolism && (
          <section className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50/60 via-sky-50/60 to-white p-5 sm:p-6 shadow-card space-y-4">
            <div className="flex items-center gap-2 text-student-ink font-black text-base border-b border-amber-200/60 pb-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-500 text-white text-xs font-black">
                6
              </span>
              <h3>6. Symbolism (प्रतीकात्मक अर्थ)</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-1">
              {currentPoem.symbolism.map((sym, sIdx) => (
                <div
                  key={sIdx}
                  className={`rounded-xl border p-4 bg-white shadow-card space-y-3 ${
                    sym.iconType === 'fire' ? 'border-amber-300' : 'border-sky-300'
                  }`}
                >
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                    {sym.iconType === 'fire' ? (
                      <Flame className="h-5 w-5 text-amber-500" />
                    ) : (
                      <Snowflake className="h-5 w-5 text-sky-500" />
                    )}
                    <div>
                      <h4 className="font-extrabold text-sm text-student-ink">
                        {sym.symbolName}
                      </h4>
                      <p className="text-[11px] text-slate-500">{sym.hindiName}</p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    {sym.items.map((it, itIdx) => (
                      <div
                        key={itIdx}
                        className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-1.5 text-xs text-slate-800"
                      >
                        <span className="font-bold text-slate-900">{it.en}</span>
                        <span className="font-medium text-slate-600">{it.hi}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── 7. POETIC DEVICES (काव्यात्मक विशेषताएँ) ── */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2 text-student-ink font-black text-base">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800 text-xs font-black">
                {currentPoem.symbolism ? 7 : 6}
              </span>
              <h3>
                {currentPoem.symbolism ? '7' : '6'}. Poetic Devices (काव्यात्मक विशेषताएँ)
              </h3>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              Exam &amp; Appreciation Notes
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-[13px] border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-600">
                  <th className="py-2.5 px-3 font-black text-student-primary w-36">
                    Poetic Device
                  </th>
                  <th className="py-2.5 px-3 font-black text-slate-800 w-56">
                    Example from Poem
                  </th>
                  <th className="py-2.5 px-3 font-black text-slate-600">
                    Explanation
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {currentPoem.poeticDevices.map((d, dIdx) => (
                  <tr key={dIdx} className="hover:bg-slate-50/60 transition-all">
                    <td className="py-2.5 px-3 font-bold text-student-primary align-top">
                      {d.device}
                    </td>
                    <td className="py-2.5 px-3 font-sans italic text-slate-800 align-top">
                      {d.example}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 leading-relaxed align-top">
                      {d.explanation}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ── FOOTER NAVIGATION & COMPLETION ── */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                <Check className="h-3 w-3" /> Topic Studied: {currentPoem.title}
              </span>
              <span className="text-xs text-slate-500">Module 2 · Rhythm Rain Land</span>
            </div>
            <h4 className="mt-1 text-base font-bold text-student-ink">
              Finished studying {currentPoem.title}?
            </h4>
            <p className="text-xs text-slate-500">
              You can switch to another poem via the top dropdown or click Save &amp; Exit to record your study progress.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {onSaveAndExit && (
              <button
                type="button"
                onClick={onSaveAndExit}
                className="flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-4 py-2.5 text-xs font-bold text-student-ink hover:bg-slate-50 transition-all cursor-pointer shadow-card"
                title="Mark Poems completed and return to dashboard"
              >
                <CheckCircle2 className="h-4 w-4 text-student-primary" />
                <span>Save &amp; Exit</span>
              </button>
            )}

            {onNextLesson && (
              <button
                type="button"
                onClick={onNextLesson}
                className="flex items-center gap-2 rounded-xl bg-student-primary px-5 py-2.5 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs transition-all cursor-pointer"
                title="Save progress and advance to next lesson (Rhymes)"
              >
                <span>Next Lesson (Rhymes)</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <LessonSaveExitFooter
          lessonTitle={`Poems: ${currentPoem.title}`}
          onSaveAndExit={onSaveAndExit || onBackToDashboard}
          onNextLesson={onNextLesson}
          nextLessonTitle="Rhymes & Muscle Agility"
        />
      </div>
    </div>
  );
}

type RhythmPoemsLessonViewBlocks = { POEMS_COLLECTION: PoemData[] };

/** Loads this lesson's content from the database, then shows the lesson. */
export function RhythmPoemsLessonView(props: RhythmPoemsLessonViewProps) {
  return (
    <LessonContentGate<RhythmPoemsLessonViewBlocks> lessonKey="08_poems">
      {(content) => <RhythmPoemsLessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
