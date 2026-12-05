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
  Smile,
  Copy,
  Search,
  Filter,
  MessageSquare,
  Clock,
  Sparkle,
  Laugh,
  Flame,
} from 'lucide-react';
import { VideoFavouriteButton } from './VideoFavouriteButton';
import { LessonSaveExitFooter } from './LessonSaveExitFooter';
import languageLabImg from '../../assets/language-lab.jpg';
import { LessonContentGate } from './content/LessonContentGate';

interface RhythmJokesLessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
}

interface DialogueLine {
  speaker: string;
  text: string;
  isPunchline?: boolean;
}

interface HindiLine {
  speaker: string;
  text: string;
}

interface JokeItem {
  id: number; // 1 to 22
  type: 'joke' | 'conversation';
  subCategory: 'School & Study' | 'Doctor & Health' | 'Everyday Tech' | 'Money & Shopping' | 'Lifestyle & Habit' | 'Work & Interview';
  titleEn: string;
  titleHi: string;
  lines: DialogueLine[];
  hindiLines: HindiLine[];
  humorTip: string;
}

// JOKES_DATA: lesson content, now loaded from the database (block "JOKES_DATA").
// The original constant is kept on this computer in content-source/RhythmJokesLessonView.content.ts (not in git).

function RhythmJokesLessonViewContent({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
  content,
}: RhythmJokesLessonViewProps & { content: RhythmJokesLessonViewBlocks }) {
  const { JOKES_DATA } = content;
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

  // ── TTS Offline Audio State ──
  const [activeSpeakingJokeId, setActiveSpeakingJokeId] = useState<number | null>(null);
  const [copiedJokeId, setCopiedJokeId] = useState<number | null>(null);

  // ── Student Reactions State (Haha / Got it) ──
  const [laughedJokeIds, setLaughedJokeIds] = useState<Record<number, boolean>>({});

  // ── Filters & Search State ──
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<'all' | 'jokes' | 'conversations' | 'School & Study' | 'Tech & Daily'>('all');

  // ── Timing Drill Practice State ──
  const [timingDrillJokeId, setTimingDrillJokeId] = useState<number | null>(null);
  const [isTimingDrillActive, setIsTimingDrillActive] = useState<boolean>(false);
  const [timingDrillStep, setTimingDrillStep] = useState<'setup' | 'pause' | 'punchline'>('setup');

  // Cancel speech on unmount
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

  // Offline TTS Speech function
  const speakJoke = (joke: JokeItem) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      setActiveSpeakingJokeId(joke.id);

      const fullDialogueText = joke.lines
        .map((l) => `${l.speaker} says: ${l.text}`)
        .join('. ');

      const utterance = new SpeechSynthesisUtterance(fullDialogueText);
      utterance.rate = 0.88; // comfortable cadence for comprehension
      utterance.lang = 'en-US';
      utterance.onend = () => setActiveSpeakingJokeId(null);
      utterance.onerror = () => setActiveSpeakingJokeId(null);
      window.speechSynthesis.speak(utterance);
    } catch {
      setActiveSpeakingJokeId(null);
    }
  };

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setActiveSpeakingJokeId(null);
  };

  const handleCopyJoke = (joke: JokeItem) => {
    const textToCopy = `Joke ${joke.id}: ${joke.titleEn}\n\n${joke.lines.map((l) => `${l.speaker}: ${l.text}`).join('\n')}\n\nहिंदी अर्थ:\n${joke.hindiLines.map((h) => `${h.speaker}: ${h.text}`).join('\n')}`;
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(textToCopy);
      setCopiedJokeId(joke.id);
      setTimeout(() => setCopiedJokeId(null), 2000);
    }
  };

  const toggleLaugh = (jokeId: number) => {
    setLaughedJokeIds((prev) => ({
      ...prev,
      [jokeId]: !prev[jokeId],
    }));
  };

  // Run interactive timing drill (Setup -> Comedic Pause -> Punchline)
  const triggerTimingPractice = (joke: JokeItem) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    setTimingDrillJokeId(joke.id);
    setIsTimingDrillActive(true);
    setTimingDrillStep('setup');

    // 1. Speak setup lines
    const setupLines = joke.lines.filter((l) => !l.isPunchline);
    const setupText = setupLines.map((l) => `${l.speaker}: ${l.text}`).join('. ');
    const setupUtt = new SpeechSynthesisUtterance(setupText);
    setupUtt.rate = 0.9;
    setupUtt.lang = 'en-US';

    setupUtt.onend = () => {
      // 2. Comedic Pause of 1.4 seconds
      setTimingDrillStep('pause');
      setTimeout(() => {
        // 3. Deliver Punchline with emphasis
        setTimingDrillStep('punchline');
        const punchlineLine = joke.lines.find((l) => l.isPunchline) || joke.lines[joke.lines.length - 1];
        const punchUtt = new SpeechSynthesisUtterance(`${punchlineLine.speaker}: ${punchlineLine.text}`);
        punchUtt.rate = 0.82;
        punchUtt.pitch = 1.1; // punchline inflection
        punchUtt.lang = 'en-US';
        punchUtt.onend = () => {
          setTimeout(() => {
            setIsTimingDrillActive(false);
          }, 1500);
        };
        window.speechSynthesis.speak(punchUtt);
      }, 1400);
    };

    window.speechSynthesis.speak(setupUtt);
  };

  // Filtered jokes calculation
  const filteredJokes = useMemo(() => {
    return JOKES_DATA.filter((item) => {
      // Category filter
      if (activeCategoryFilter === 'jokes' && item.type !== 'joke') return false;
      if (activeCategoryFilter === 'conversations' && item.type !== 'conversation') return false;
      if (activeCategoryFilter === 'School & Study' && item.subCategory !== 'School & Study') return false;
      if (
        activeCategoryFilter === 'Tech & Daily' &&
        item.subCategory !== 'Everyday Tech' &&
        item.subCategory !== 'Lifestyle & Habit'
      )
        return false;

      // Search query
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const inTitle = item.titleEn.toLowerCase().includes(q) || item.titleHi.toLowerCase().includes(q);
      const inSubCategory = item.subCategory.toLowerCase().includes(q);
      const inDialogue = item.lines.some((l) => l.text.toLowerCase().includes(q) || l.speaker.toLowerCase().includes(q));
      const inHindi = item.hindiLines.some((h) => h.text.toLowerCase().includes(q) || h.speaker.toLowerCase().includes(q));
      return inTitle || inSubCategory || inDialogue || inHindi;
    });
  }, [activeCategoryFilter, searchQuery]);

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-student-canvas pb-16 text-student-ink">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-6 space-y-6">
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
                <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-700 flex items-center gap-1">
                  <Laugh className="h-3 w-3" /> 22 Humorous Items
                </span>
              </div>
              <h1 className="mt-1 text-xl sm:text-2xl font-black text-student-ink">
                Jokes &amp; Humor Timing (चुटकुले और हास्य समय)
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
                title="Save & go to Poems lesson"
              >
                <span>Next Lesson</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* ── 1. MASTERCLASS VIDEO SECTION (PLACE FOR VIDEO) ── */}
        <section className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-card space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-student-soft text-student-primary">
                <VideoIcon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-student-ink">
                  English Humor &amp; Comedic Timing Masterclass (हास्य संवाद एवं समय मास्टरक्लास)
                </h2>
                <p className="text-xs text-student-muted">
                  Learn natural joke delivery, punchline pauses, stress-timed rhythm, and comedic inflection.
                </p>
              </div>
            </div>

            {/* Video Playback Speed Toggle */}
            <div className="flex items-center gap-1.5 self-start sm:self-auto">
              <span className="text-[11px] font-semibold text-student-muted">Playback Speed:</span>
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
          <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-950 shadow-inner group">
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              controls
              poster={languageLabImg}
              onPlay={() => setIsVideoPlaying(true)}
              onPause={() => setIsVideoPlaying(false)}
            >
              <source src="/media-assets/rhythm-jokes-masterclass.mp4" type="video/mp4" />
              Your browser does not support HTML5 video streaming.
            </video>

            {/* Masterclass Overlay Backdrop (when paused or before initial play) */}
            {!isVideoPlaying && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-tr from-slate-950/90 via-slate-900/80 to-student-primary/90 p-6 text-center pointer-events-none">
                <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-student-primary/40 text-white shadow-lg backdrop-blur-md border border-white/20">
                  <VideoIcon className="h-8 w-8 text-student-soft" />
                </div>
                <span className="rounded-full bg-student-primary px-3 py-1 text-[11px] font-bold tracking-wide uppercase text-white shadow-xs">
                  Module 2 · Rhythm Rain Land · Masterclass
                </span>
                <h3 className="mt-3 text-xl font-black text-white sm:text-2xl">
                  Mastering Comedic Rhythm in Spoken English
                </h3>
                <p className="mt-1 max-w-xl text-xs text-slate-300 sm:text-sm">
                  Understand how pause, intonation rise, and punchline drop create wit and humor in native conversations.
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs">
                    ⏱ Duration: 15 Mins
                  </span>
                  <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs">
                    🎭 22 Clean Jokes &amp; Dialogues
                  </span>
                  <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs">
                    🇮🇳 Full Hindi Translations
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Video Favourite / Bookmark Action */}
          <div className="flex items-center justify-between px-1">
            <span className="text-xs text-slate-500 font-medium">Rhythm Rain Land Masterclass Video</span>
            <VideoFavouriteButton
              video={{
                id: '08_jokes_masterclass_video',
                title: 'English Jokes & Comedic Timing Masterclass',
                lessonTitle: 'Jokes',
                spaceId: '08_rhythm_from_rain_land',
                unitId: '08_jokes',
                videoUrl: '/media-assets/rhythm-jokes-masterclass.mp4',
                levelBadge: 'Module 2 · Rhythm Rain Land',
              }}
            />
          </div>
        </section>

        {/* ── 2. EDUCATIONAL OVERVIEW CARDS (ENGLISH & HINDI) ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-2xl border border-student-primary/25 bg-student-soft/50 p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-student-primary font-bold text-sm">
              <Sparkles className="h-4 w-4" />
              <span>Why Study English Jokes &amp; Humor?</span>
            </div>
            <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
              Humor is one of the ultimate tests of fluent English. Jokes teach us <strong>wordplay</strong>,{' '}
              <strong>stress shifts</strong>, and crucially the <strong>comedic pause</strong> before delivering the punchline. Practicing jokes builds conversational confidence and natural English cadence!
            </p>
          </div>

          <div className="rounded-2xl border border-amber-100 bg-amber-50/50 p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-amber-800 font-bold text-sm">
              <Lightbulb className="h-4 w-4 text-amber-600" />
              <span>हास्य और चुटकुलों से अंग्रेज़ी क्यों सीखें? (हिंदी में)</span>
            </div>
            <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
              अंग्रेज़ी में चुटकुले सीखने से शब्दों के दोहरे अर्थ (Double Meaning) समझ में आते हैं। इसके अलावा सही जगह पर रुकना (Comedic Pause) और स्वाभाविक प्रवाह (Rhythm) में बात करने की क्षमता तेजी से सुधरती है।
            </p>
          </div>
        </div>

        {/* ── 3. SEARCH & CATEGORY FILTER BAR ── */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-card">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search jokes by keyword (e.g. phone, student, gym, exam, wifi)..."
              className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs text-slate-700 placeholder:text-slate-400 focus:border-student-primary focus:outline-none"
            />
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <button
              type="button"
              onClick={() => setActiveCategoryFilter('all')}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeCategoryFilter === 'all'
                  ? 'bg-student-primary text-white shadow-card'
                  : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              All (22)
            </button>
            <button
              type="button"
              onClick={() => setActiveCategoryFilter('jokes')}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeCategoryFilter === 'jokes'
                  ? 'bg-student-primary text-white shadow-card'
                  : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              Short Jokes (1–15)
            </button>
            <button
              type="button"
              onClick={() => setActiveCategoryFilter('conversations')}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeCategoryFilter === 'conversations'
                  ? 'bg-student-primary text-white shadow-card'
                  : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              Conversations (16–22)
            </button>
            <button
              type="button"
              onClick={() => setActiveCategoryFilter('School & Study')}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeCategoryFilter === 'School & Study'
                  ? 'bg-student-primary text-white shadow-card'
                  : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              School &amp; Study
            </button>
            <button
              type="button"
              onClick={() => setActiveCategoryFilter('Tech & Daily')}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeCategoryFilter === 'Tech & Daily'
                  ? 'bg-student-primary text-white shadow-card'
                  : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              Tech &amp; Daily Life
            </button>
          </div>
        </div>

        {/* ── 4. COMEDIC TIMING DRILL BOX (IF ACTIVE) ── */}
        {isTimingDrillActive && timingDrillJokeId && (
          <div className="rounded-2xl border-2 border-amber-400 bg-amber-50/80 p-5 shadow-sm space-y-3 animate-fade-in">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-500 text-white font-bold text-xs">
                  ⏱
                </span>
                <span className="font-extrabold text-amber-900 text-sm">
                  Comedic Timing Practice Mode Active (हास्य समय अभ्यास)
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setIsTimingDrillActive(false);
                }}
                className="text-xs font-bold text-slate-500 hover:text-slate-800"
              >
                Close Drill
              </button>
            </div>
            <p className="text-xs text-amber-800">
              Listen carefully to the 1.4-second comedic pause before the punchline is dropped:
            </p>
            <div className="flex items-center gap-3 pt-1">
              <span
                className={`rounded-lg px-3 py-1 text-xs font-bold transition-all ${
                  timingDrillStep === 'setup'
                    ? 'bg-amber-600 text-white ring-2 ring-amber-400'
                    : 'bg-white/80 text-slate-600'
                }`}
              >
                1. The Setup (स्थिति)
              </span>
              <span
                className={`rounded-lg px-3 py-1 text-xs font-bold transition-all ${
                  timingDrillStep === 'pause'
                    ? 'bg-red-500 text-white animate-pulse ring-2 ring-red-300'
                    : 'bg-white/80 text-slate-600'
                }`}
              >
                2. Comedic Pause (1.4s) 🤫
              </span>
              <span
                className={`rounded-lg px-3 py-1 text-xs font-bold transition-all ${
                  timingDrillStep === 'punchline'
                    ? 'bg-emerald-600 text-white ring-2 ring-emerald-400 scale-105'
                    : 'bg-white/80 text-slate-600'
                }`}
              >
                3. The Punchline! 😂
              </span>
            </div>
          </div>
        )}

        {/* ── 5. ALL 22 JOKES LIST (PROPERLY SEQUENCED AND NUMBERED 1 TO 22) ── */}
        <div className="space-y-5">
          {filteredJokes.map((joke) => {
            const isSpeaking = activeSpeakingJokeId === joke.id;
            const hasLaughed = Boolean(laughedJokeIds[joke.id]);
            const isCopied = copiedJokeId === joke.id;

            return (
              <div
                key={joke.id}
                id={`joke_card_${joke.id}`}
                className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-card hover:shadow-xs transition-all space-y-4"
              >
                {/* Header with Consecutive Numbering */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-student-primary font-black text-xs text-white shadow-card">
                      #{joke.id}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-black text-student-ink">
                          {joke.type === 'conversation' ? (
                            <span>
                              Joke {joke.id} · Conversation {joke.id - 15}: {joke.titleEn}
                            </span>
                          ) : (
                            <span>
                              Joke {joke.id}: {joke.titleEn}
                            </span>
                          )}
                        </h3>
                        <span className="text-xs font-semibold text-slate-500">
                          ({joke.titleHi})
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                          {joke.subCategory}
                        </span>
                        <span className="rounded-md bg-student-soft px-2 py-0.5 text-[10px] font-bold text-student-primary">
                          {joke.type === 'joke' ? 'Short English Joke' : 'Two-Person Conversation'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions for this joke */}
                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    {/* TTS Audio Speak Button */}
                    <button
                      type="button"
                      onClick={() => (isSpeaking ? stopSpeaking() : speakJoke(joke))}
                      className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                        isSpeaking
                          ? 'bg-rose-500 text-white animate-pulse'
                          : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-student-primary hover:text-white'
                      }`}
                      title="Listen to this joke in natural spoken English"
                    >
                      {isSpeaking ? (
                        <>
                          <VolumeX className="h-3.5 w-3.5" />
                          <span>Stop</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-3.5 w-3.5" />
                          <span>Listen (सुनें)</span>
                        </>
                      )}
                    </button>

                    {/* Timing Drill Button */}
                    <button
                      type="button"
                      onClick={() => triggerTimingPractice(joke)}
                      className="hidden sm:flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100 transition-all cursor-pointer"
                      title="Practice the comedic pause before the punchline"
                    >
                      <Clock className="h-3 w-3 text-amber-600" />
                      <span>Timing Drill</span>
                    </button>

                    {/* Copy Button */}
                    <button
                      type="button"
                      onClick={() => handleCopyJoke(joke)}
                      className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-all cursor-pointer shadow-card"
                      title="Copy joke text with Hindi translation"
                    >
                      {isCopied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>

                    {/* Haha reaction button */}
                    <button
                      type="button"
                      onClick={() => toggleLaugh(joke.id)}
                      className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                        hasLaughed
                          ? 'bg-amber-100 text-amber-800 border border-amber-300'
                          : 'border border-slate-200 bg-white text-slate-600 hover:bg-amber-50'
                      }`}
                      title="Mark as understood and funny"
                    >
                      <Smile className="h-3.5 w-3.5 text-amber-600" />
                      <span>{hasLaughed ? 'Haha! 😄' : 'Funny'}</span>
                    </button>
                  </div>
                </div>

                {/* Content: English Dialogue & Hindi Translation */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* English Dialogue Box */}
                  <div className="rounded-xl border border-slate-200/90 bg-slate-50/60 p-4 space-y-2.5">
                    <div className="flex items-center justify-between pb-1 border-b border-slate-200/60">
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        English Dialogue (अंग्रेज़ी संवाद)
                      </span>
                      <span className="text-[10px] font-semibold text-slate-400">
                        {joke.lines.length} lines
                      </span>
                    </div>

                    <div className="space-y-2 pt-1">
                      {joke.lines.map((line, idx) => (
                        <div
                          key={idx}
                          className={`flex items-start gap-2.5 rounded-lg p-2 transition-all ${
                            line.isPunchline
                              ? 'bg-amber-100/70 border border-amber-300/80 text-amber-950 font-semibold'
                              : 'text-slate-800'
                          }`}
                        >
                          <span className="shrink-0 min-w-[65px] font-bold text-xs text-student-primary">
                            {line.speaker}:
                          </span>
                          <div className="flex-1 text-xs sm:text-[13px] leading-relaxed">
                            <span>{line.text}</span>
                            {line.isPunchline && (
                              <span className="ml-2 inline-flex items-center gap-0.5 rounded bg-amber-400/90 px-1.5 py-0.2 text-[9px] font-extrabold text-amber-950 uppercase tracking-wide">
                                Punchline ⭐
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Hindi Meaning Box */}
                  <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4 space-y-2.5">
                    <div className="flex items-center justify-between pb-1 border-b border-emerald-200/60">
                      <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">
                        हिंदी अर्थ (Hindi Meaning)
                      </span>
                      <span className="text-[10px] font-semibold text-emerald-600">
                        सरल व्याख्या
                      </span>
                    </div>

                    <div className="space-y-2 pt-1">
                      {joke.hindiLines.map((hLine, hIdx) => (
                        <div key={hIdx} className="flex items-start gap-2.5 rounded-lg p-2 text-slate-800">
                          <span className="shrink-0 min-w-[65px] font-bold text-xs text-emerald-800">
                            {hLine.speaker}:
                          </span>
                          <span className="text-xs sm:text-[13px] leading-relaxed text-slate-700">
                            {hLine.text}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Comedic Timing Tip */}
                <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3.5 py-2 text-xs text-slate-600 border border-slate-100">
                  <Sparkle className="h-3.5 w-3.5 text-student-primary shrink-0" />
                  <span>
                    <strong className="text-slate-800">Timing Tip:</strong> {joke.humorTip}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* ── 6. PROSODY & CADENCE SUMMARY CARD ── */}
        <section className="rounded-2xl border border-student-primary/25 bg-student-soft/60 p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2 text-student-primary font-extrabold text-base">
            <Award className="h-5 w-5 text-student-primary" />
            <span>Masterclass Recap: Rules of English Comedic Delivery</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className="rounded-xl bg-white p-3.5 border border-student-primary/25 shadow-card space-y-1">
              <span className="text-xs font-black text-student-primary">1. Setup Cadence</span>
              <p className="text-[11px] text-slate-600 leading-normal">
                Deliver the question or initial statement in a serious, everyday conversational tone without giving away the joke.
              </p>
            </div>
            <div className="rounded-xl bg-white p-3.5 border border-student-primary/25 shadow-card space-y-1">
              <span className="text-xs font-black text-student-primary">2. The 1-Second Pause</span>
              <p className="text-[11px] text-slate-600 leading-normal">
                Pause briefly (1 to 1.5 seconds) just before the punchline to let the listener build anticipation.
              </p>
            </div>
            <div className="rounded-xl bg-white p-3.5 border border-student-primary/25 shadow-card space-y-1">
              <span className="text-xs font-black text-student-primary">3. Punchline Inflection</span>
              <p className="text-[11px] text-slate-600 leading-normal">
                Slightly stress the unexpected word or double-meaning phrase, followed by an immediate falling tone.
              </p>
            </div>
          </div>
        </section>

        {/* ── 7. FOOTER SAVE & EXIT / NEXT LESSON ── */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                <Check className="h-3 w-3" /> 22/22 Jokes Reviewed
              </span>
              <span className="text-xs text-slate-500">Module 2 · Rhythm Rain Land</span>
            </div>
            <h4 className="mt-1 text-base font-bold text-student-ink">
              Finished studying Jokes &amp; Comedic Timing?
            </h4>
            <p className="text-xs text-slate-500">
              Click Save &amp; Exit below to record your study session and mark this unit completed on your dashboard.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {onSaveAndExit && (
              <button
                type="button"
                onClick={onSaveAndExit}
                className="flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-4 py-2.5 text-xs font-bold text-student-ink hover:bg-slate-50 transition-all cursor-pointer shadow-card"
                title="Mark Jokes completed and return to dashboard"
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
                title="Save progress and advance to next lesson (Poems)"
              >
                <span>Next Lesson</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <LessonSaveExitFooter
          lessonTitle="English Humor & Rhythm Jokes"
          onSaveAndExit={onSaveAndExit || onBackToDashboard}
          onNextLesson={onNextLesson}
          nextLessonTitle="Poems & Meter Recitation"
        />
      </div>
    </div>
  );
}

type RhythmJokesLessonViewBlocks = { JOKES_DATA: JokeItem[] };

/** Loads this lesson's content from the database, then shows the lesson. */
export function RhythmJokesLessonView(props: RhythmJokesLessonViewProps) {
  return (
    <LessonContentGate<RhythmJokesLessonViewBlocks> lessonKey="08_jokes">
      {(content) => <RhythmJokesLessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
