import { useState, useRef, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  Play,
  Pause,
  Volume2,
  Sparkles,
  BookOpen,
  Video as VideoIcon,
  CheckCircle2,
  Send,
  MessageSquare,
  Copy,
  CheckCheck,
  RotateCcw,
  AlertCircle,
  Building,
  GraduationCap,
  Briefcase,
  Users,
  Heart,
  Clock,
  Lightbulb,
  Check,
  CheckSquare,
  PenTool,
  Eye,
  EyeOff,
  Bell,
  ThumbsUp,
  Smile,
  Search,
} from 'lucide-react';
import { VideoFavouriteButton } from './VideoFavouriteButton';
import { LessonSaveExitFooter } from './LessonSaveExitFooter';
import languageLabImg from '../../assets/language-lab.jpg';
import { LessonContentGate } from './content/LessonContentGate';
import { withIcons } from './content/lesson-icons';

export interface ShortMessagesA1LessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
}

// ── DATA: TYPES OF SHORT MESSAGES ──
// MESSAGE_TYPES: lesson content, now loaded from the database (block "MESSAGE_TYPES").
// The original constant is kept on this computer in content-source/ShortMessagesA1LessonView.content.ts (not in git).

// ── DATA: 4-PART FORMAT ──
// FORMAT_PARTS: lesson content, now loaded from the database (block "FORMAT_PARTS").
// The original constant is kept on this computer in content-source/ShortMessagesA1LessonView.content.ts (not in git).

// ── DATA: 5 MODEL EXAMPLES ──
// MODEL_EXAMPLES: lesson content, now loaded from the database (block "MODEL_EXAMPLES").
// The original constant is kept on this computer in content-source/ShortMessagesA1LessonView.content.ts (not in git).

// ── DATA: 8 PRACTICE EXERCISES ──
// PRACTICE_EXERCISES: lesson content, now loaded from the database (block "PRACTICE_EXERCISES").
// The original constant is kept on this computer in content-source/ShortMessagesA1LessonView.content.ts (not in git).

// ── DATA: 5 IMPORTANT TIPS ──
// IMPORTANT_TIPS: lesson content, now loaded from the database (block "IMPORTANT_TIPS").
// The original constant is kept on this computer in content-source/ShortMessagesA1LessonView.content.ts (not in git).

// ── DATA: QUICK QUIZ ──
// QUIZ_QUESTIONS: lesson content, now loaded from the database (block "QUIZ_QUESTIONS").
// The original constant is kept on this computer in content-source/ShortMessagesA1LessonView.content.ts (not in git).

function ShortMessagesA1LessonViewContent({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
  content,
}: ShortMessagesA1LessonViewProps & { content: ShortMessagesA1LessonViewBlocks }) {
  const { FORMAT_PARTS, PRACTICE_EXERCISES, IMPORTANT_TIPS, QUIZ_QUESTIONS } = content;
  // Icons are stored by name in the database; turn them back into icon components.
  const MESSAGE_TYPES = useMemo(() => withIcons(content.MESSAGE_TYPES), [content.MESSAGE_TYPES]);
  const MODEL_EXAMPLES = useMemo(() => withIcons(content.MODEL_EXAMPLES), [content.MODEL_EXAMPLES]);
  // ── Video State ──
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1);
  const [activeSpeed, setActiveSpeed] = useState<number>(1);

  // ── Audio Speech Synthesis State ──
  const [activeSpeakingText, setActiveSpeakingText] = useState<string | null>(null);

  // ── Copy to Clipboard State ──
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // ── Examples Language Filter ──
  const [exampleLangFilter, setExampleLangFilter] = useState<'both' | 'en' | 'hi'>('both');

  // ── Practice Interactive State ──
  const [activePracticeIndex, setActivePracticeIndex] = useState<number>(0);
  const [studentPracticeDrafts, setStudentPracticeDrafts] = useState<Record<number, string>>({});
  const [revealedModels, setRevealedModels] = useState<Record<number, boolean>>({});

  // ── Quiz State ──
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showQuizResults, setShowQuizResults] = useState<boolean>(false);

  // ── Timer State ──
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

  // Offline TTS Speech function
  const speakText = (text: string, rate = 0.88) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = rate;
      utterance.lang = 'en-US';
      utterance.onstart = () => setActiveSpeakingText(text);
      utterance.onend = () => setActiveSpeakingText(null);
      utterance.onerror = () => setActiveSpeakingText(null);
      window.speechSynthesis.speak(utterance);
    } catch {
      setActiveSpeakingText(null);
    }
  };

  const handleCopy = (text: string, key: string) => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2500);
    }
  };

  const handleVideoSpeedChange = (speed: number) => {
    setActiveSpeed(speed);
    setVideoPlaybackRate(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  };

  const toggleVideoPlay = () => {
    if (!videoRef.current) return;
    if (isVideoPlaying) {
      videoRef.current.pause();
      setIsVideoPlaying(false);
    } else {
      videoRef.current.play().then(() => setIsVideoPlaying(true)).catch(() => {});
    }
  };

  const currentExercise = PRACTICE_EXERCISES[activePracticeIndex];

  const quizScore = useMemo(() => {
    let correct = 0;
    QUIZ_QUESTIONS.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctIndex) {
        correct++;
      }
    });
    return correct;
  }, [selectedAnswers]);

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-student-canvas pb-16 text-student-ink">
      {/* ── STICKY TOP NAVIGATION BAR ── */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-student-sidebar-border dark-nav-bar bg-student-sidebar text-student-sidebar-ink px-4 py-3 backdrop-blur-md sm:px-8 shadow-xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-student-border bg-white text-student-muted transition-all hover:border-student-primary hover:text-student-primary active:scale-95 cursor-pointer shadow-xs"
            title="Back to Dashboard"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-student-soft px-2 py-0.5 text-[11px] font-extrabold text-student-primary">
                <BookOpen className="h-3 w-3" />
                Level A1 Foundation
              </span>
              <span className="text-xs text-student-muted font-medium hidden sm:inline">
                • Basic Writing
              </span>
            </div>
            <h1 className="text-sm sm:text-base font-extrabold text-student-ink leading-tight">
              Short Message Writing (संक्षिप्त संदेश लेखन)
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Study Timer Badge */}
          <div className="flex items-center gap-1.5 rounded-lg border border-student-border bg-student-canvas px-3 py-1.5 text-xs font-semibold text-student-muted">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Study Time:</span>
            <span className="font-mono font-bold text-student-ink">{formattedStudyTime}</span>
          </div>

          <button
            type="button"
            onClick={onSaveAndExit}
            className="rounded-xl border border-student-border bg-white px-3.5 py-1.5 text-xs font-bold text-student-muted hover:border-emerald-500 hover:text-emerald-700 active:scale-95 transition-all shadow-xs cursor-pointer"
          >
            Save & Exit
          </button>
        </div>
      </header>

      {/* ── MAIN CONTENT CONTAINER ── */}
      <main className="mx-auto max-w-5xl px-4 pt-6 sm:px-6 space-y-8">
        {/* ── 1. MASTERCLASS VIDEO SESSION ── */}
        <section className="overflow-hidden rounded-3xl border border-student-border bg-white shadow-sm transition-all hover:shadow-md">
          <div className="flex flex-col lg:flex-row items-stretch">
            {/* Left: Video Area */}
            <div className="relative flex-1 bg-black min-h-[300px] sm:min-h-[360px] flex items-center justify-center overflow-hidden group">
              <video
                ref={videoRef}
                src="/assets/videos/short_messages_masterclass.mp4"
                poster={languageLabImg}
                className="h-full w-full object-cover max-h-[420px]"
                onPlay={() => setIsVideoPlaying(true)}
                onPause={() => setIsVideoPlaying(false)}
                controls={false}
              />

              {/* Video Overlay Gradient & Controls */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 opacity-90 transition-opacity">
                {/* Top Overlay Bar */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-black/60 backdrop-blur-md px-3 py-1 text-xs font-bold text-white border border-white/20">
                    <VideoIcon className="h-3.5 w-3.5 text-red-400" />
                    Masterclass Video
                  </span>

                  <VideoFavouriteButton
                    video={{
                      id: 'a1_short_messages_video',
                      title: 'Short Message Writing Masterclass',
                      lessonTitle: 'Short Message Writing',
                      spaceId: '02_level_a1_foundation',
                      unitId: 'a1_u10_short_messages',
                      videoUrl: '/assets/videos/short_messages_masterclass.mp4',
                      levelBadge: 'Level A1 Foundation',
                    }}
                  />
                </div>

                {/* Big Center Play/Pause Button */}
                <button
                  type="button"
                  onClick={toggleVideoPlay}
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-student-primary shadow-2xl backdrop-blur-md transition-all hover:scale-110 active:scale-95 hover:bg-white cursor-pointer"
                  title={isVideoPlaying ? 'Pause Masterclass' : 'Play Masterclass'}
                >
                  {isVideoPlaying ? (
                    <Pause className="h-7 w-7 fill-current" />
                  ) : (
                    <Play className="h-7 w-7 fill-current ml-1" />
                  )}
                </button>

                {/* Bottom Overlay Controls */}
                <div className="absolute bottom-3 left-4 right-4 flex flex-wrap items-center justify-between gap-2 text-white">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold drop-shadow-md">
                      Speed:
                    </span>
                    {[0.75, 1.0, 1.25, 1.5].map((speed) => (
                      <button
                        key={speed}
                        type="button"
                        onClick={() => handleVideoSpeedChange(speed)}
                        className={`rounded-md px-2 py-0.5 text-xs font-bold transition-all ${
                          activeSpeed === speed
                            ? 'bg-student-primary text-white shadow-xs'
                            : 'bg-white/20 text-white/80 hover:bg-white/30'
                        }`}
                      >
                        {speed}x
                      </button>
                    ))}
                  </div>

                  <span className="text-xs text-white/70">
                    Interactive Video Lecture
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Masterclass Overview & Key Highlights */}
            <div className="w-full lg:w-84 border-t lg:border-t-0 lg:border-l border-student-border p-6 flex flex-col justify-between bg-gradient-to-b from-white to-student-canvas">
              <div>
                <span className="inline-block rounded-full bg-student-soft px-3 py-1 text-xs font-extrabold text-student-primary mb-2">
                  Lesson Overview • पाठ विवरण
                </span>
                <h2 className="text-lg font-black text-student-ink mb-2">
                  Short Message Writing
                </h2>
                <p className="text-xs text-student-muted leading-relaxed mb-4">
                  Master the art of crafting short, polite, and effective written messages for everyday digital chat, notices, leaves, invitations, reminders, and apologies in English & Hindi.
                </p>

                <div className="space-y-2.5">
                  <div className="flex items-start gap-2.5 rounded-xl bg-white p-3 border border-student-border shadow-xs">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                      <MessageSquare className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-student-ink">6 Core Message Categories</h4>
                      <p className="text-[11px] text-student-muted">
                        Personal, Professional, Invitation, Reminder, Apology, and Thank You notes.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 rounded-xl bg-white p-3 border border-student-border shadow-xs">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                      <Clock className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-student-ink">4-Part Standard Format</h4>
                      <p className="text-[11px] text-student-muted">
                        Date/Time, Receiver, Main Message, and Sender Signature.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-student-border flex items-center justify-between text-xs text-student-muted">
                <span>CEFR Level: <strong className="text-student-ink">A1 Foundation</strong></span>
                <span>Category: <strong className="text-student-ink">Basic Writing</strong></span>
              </div>
            </div>
          </div>
        </section>

        {/* ── 2. INTRODUCTION SECTION ── */}
        <section className="rounded-3xl border border-student-border bg-white p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-student-primary to-student-primary text-white shadow-md">
              <Send className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-student-primary">
                Introduction • परिचय
              </span>
              <h2 className="text-lg sm:text-xl font-black text-student-ink">
                What is a Short Message? (संक्षिप्त संदेश क्या है?)
              </h2>
            </div>
          </div>

          {/* Bilingual Definition Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-student-primary/25 bg-student-canvas p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-extrabold text-student-primary uppercase tracking-wide">
                  English Definition
                </span>
                <button
                  type="button"
                  onClick={() =>
                    speakText(
                      'A short message is a brief written communication used to share important information with someone.'
                    )
                  }
                  className="flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-student-primary border border-student-primary/25 hover:bg-student-soft transition-colors cursor-pointer"
                  title="Listen definition"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Listen</span>
                </button>
              </div>
              <p className="text-sm font-medium text-student-ink leading-relaxed">
                “A short message is a brief written communication used to share important information with someone.”
              </p>
            </div>

            <div className="rounded-2xl border border-amber-100 bg-[#fffdfa] p-5">
              <span className="text-xs font-extrabold text-amber-700 uppercase tracking-wide block mb-2">
                हिंदी में व्याख्या
              </span>
              <p className="text-sm font-medium text-student-ink leading-relaxed">
                “संक्षिप्त संदेश एक छोटा लिखित संदेश होता है, जिसका उपयोग किसी व्यक्ति तक महत्वपूर्ण जानकारी पहुँचाने के लिए किया जाता है।”
              </p>
            </div>
          </div>
        </section>

        {/* ── 3. SECTION 1: TYPES OF SHORT MESSAGES ── */}
        <section className="rounded-3xl border border-student-border bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center gap-3 border-b border-student-border pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 text-white font-black text-lg shadow-md">
              1
            </div>
            <div>
              <span className="text-xs font-extrabold text-blue-600 uppercase tracking-wide">
                Classification • वर्गीकरण
              </span>
              <h2 className="text-lg sm:text-xl font-black text-student-ink">
                Types of Short Messages (संक्षिप्त संदेश के प्रकार)
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {MESSAGE_TYPES.map((type, idx) => {
              const IconComp = type.icon;
              return (
                <div
                  key={idx}
                  className="group rounded-2xl border border-student-border bg-student-canvas p-4.5 hover:border-blue-300 hover:bg-white hover:shadow-xs transition-all space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr ${type.color} text-white shadow-xs`}
                    >
                      <IconComp className="h-4.5 w-4.5" />
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold border ${type.badgeBg}`}
                    >
                      Type {idx + 1}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-extrabold text-student-ink">{type.titleEn}</h3>
                    <p className="text-xs font-bold text-student-primary mt-0.5">{type.titleHi}</p>
                  </div>

                  <p className="text-xs text-student-muted leading-relaxed">
                    {type.descEn} • {type.descHi}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── 4. SECTION 2: FORMAT OF A SHORT MESSAGE ── */}
        <section className="rounded-3xl border border-student-border bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-student-border pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-600 text-white font-black text-lg shadow-md">
                2
              </div>
              <div>
                <span className="text-xs font-extrabold text-emerald-600 uppercase tracking-wide">
                  Structure • प्रारूप
                </span>
                <h2 className="text-lg sm:text-xl font-black text-student-ink">
                  Format of a Short Message (संक्षिप्त संदेश का प्रारूप)
                </h2>
              </div>
            </div>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200">
              4 Structural Components
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FORMAT_PARTS.map((part) => (
              <div
                key={part.step}
                className="rounded-2xl border border-student-border bg-student-canvas p-4.5 space-y-2 hover:border-emerald-300 transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white text-xs font-black">
                    {part.step}
                  </span>
                  <span className="text-xs font-bold text-emerald-700">{part.titleHi}</span>
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-extrabold text-student-ink">
                    {part.titleEn}
                  </h3>
                  <p className="text-xs text-student-muted mt-0.5">
                    {part.descEn} • {part.descHi}
                  </p>
                </div>
                <div className="rounded-xl bg-white p-2.5 border border-student-border text-xs font-mono text-student-ink">
                  <span className="text-student-muted font-sans text-[11px] block">Example:</span>
                  {part.sample}
                </div>
              </div>
            ))}
          </div>

          {/* Visual Message Card Anatomy */}
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase text-emerald-800 tracking-wider">
                Visual Message Anatomy • संदेश संरचना
              </span>
              <span className="text-[11px] text-emerald-700 font-semibold">Standard layout</span>
            </div>

            <div className="rounded-xl bg-white p-4 border border-emerald-300 shadow-xs font-mono text-xs text-student-ink space-y-2.5">
              <div className="flex justify-between items-center text-[11px] text-student-muted border-b border-student-border pb-1.5">
                <span>[1. Date & Time] 23 Nov, 10:00 AM</span>
                <span className="text-emerald-600 font-sans font-bold">SMS / Note</span>
              </div>
              <div className="text-blue-700 font-bold">[2. Receiver] Hi Rahul,</div>
              <div className="text-student-ink pl-2 border-l-2 border-emerald-400">
                [3. Main Message] Don't forget our meeting at 10 AM tomorrow. Please arrive on time.
              </div>
              <div className="text-student-primary font-bold text-right">[4. Sender] Amit</div>
            </div>
          </div>
        </section>

        {/* ── 5. SECTION 3: MODEL EXAMPLES (ENGLISH + HINDI) ── */}
        <section className="rounded-3xl border border-student-border bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-student-border pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-student-primary to-student-primary text-white font-black text-lg shadow-md">
                3
              </div>
              <div>
                <span className="text-xs font-extrabold text-student-primary uppercase tracking-wide">
                  Model Examples • आदर्श उदाहरण
                </span>
                <h2 className="text-lg sm:text-xl font-black text-student-ink">
                  Examples with English & Hindi (आदर्श संदेश)
                </h2>
              </div>
            </div>

            {/* Language view toggle */}
            <div className="flex rounded-xl bg-[#f0f2fa] p-1 border border-student-border">
              <button
                type="button"
                onClick={() => setExampleLangFilter('both')}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                  exampleLangFilter === 'both'
                    ? 'bg-student-primary text-white shadow-xs'
                    : 'text-student-muted hover:text-student-ink'
                }`}
              >
                Both (दोनों)
              </button>
              <button
                type="button"
                onClick={() => setExampleLangFilter('en')}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                  exampleLangFilter === 'en'
                    ? 'bg-student-primary text-white shadow-xs'
                    : 'text-student-muted hover:text-student-ink'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setExampleLangFilter('hi')}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                  exampleLangFilter === 'hi'
                    ? 'bg-student-primary text-white shadow-xs'
                    : 'text-student-muted hover:text-student-ink'
                }`}
              >
                हिंदी
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {MODEL_EXAMPLES.map((ex, idx) => {
              const IconComponent = ex.icon;
              return (
                <div
                  key={ex.id}
                  className="rounded-2xl border border-student-border bg-student-canvas p-5 hover:border-student-primary/25 transition-all space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-student-border pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-student-soft text-student-primary">
                        <IconComponent className="h-4 w-4" />
                      </div>
                      <div>
                        <span className="text-xs font-extrabold text-student-ink">
                          Example {idx + 1}: {ex.categoryEn}
                        </span>
                        <span className="text-xs text-student-muted font-medium ml-1.5">
                          ({ex.categoryHi})
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      <button
                        type="button"
                        onClick={() => speakText(ex.en, 0.9)}
                        className="flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-student-primary border border-student-primary/25 hover:bg-student-soft transition-colors cursor-pointer"
                        title="Listen message"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>Listen</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopy(`${ex.en}\n\n${ex.hi}`, ex.id)}
                        className="flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-student-muted border border-student-border hover:border-student-primary hover:text-student-primary transition-colors cursor-pointer"
                        title="Copy text"
                      >
                        {copiedKey === ex.id ? (
                          <>
                            <CheckCheck className="h-3.5 w-3.5 text-emerald-600" />
                            <span className="text-emerald-700">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {(exampleLangFilter === 'both' || exampleLangFilter === 'en') && (
                      <div className="rounded-xl border border-blue-200 bg-white p-4 shadow-xs">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase tracking-wide block mb-1.5">
                          English Text
                        </span>
                        <pre className="text-xs font-mono text-student-ink whitespace-pre-wrap leading-relaxed">
                          {ex.en}
                        </pre>
                      </div>
                    )}

                    {(exampleLangFilter === 'both' || exampleLangFilter === 'hi') && (
                      <div className="rounded-xl border border-amber-200 bg-white p-4 shadow-xs">
                        <span className="text-[11px] font-extrabold text-amber-700 uppercase tracking-wide block mb-1.5">
                          हिंदी अनुवाद (Hindi Translation)
                        </span>
                        <pre className="text-xs font-sans text-student-ink whitespace-pre-wrap leading-relaxed font-medium">
                          {ex.hi}
                        </pre>
                      </div>
                    )}
                  </div>

                  <div className="text-[11px] text-student-muted italic">
                    Context: {ex.context}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── 6. SECTION 4: PRACTICE EXERCISES ── */}
        <section className="rounded-3xl border border-student-border bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-student-border pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500 text-white font-black text-lg shadow-md">
                4
              </div>
              <div>
                <span className="text-xs font-extrabold text-amber-700 uppercase tracking-wide">
                  Interactive Practice • अभ्यास कार्य
                </span>
                <h2 className="text-lg sm:text-xl font-black text-student-ink">
                  Practice Exercises (8 Topics)
                </h2>
              </div>
            </div>
            <span className="text-xs text-student-muted">
              Exercise {activePracticeIndex + 1} of {PRACTICE_EXERCISES.length}
            </span>
          </div>

          {/* Exercise Topic Selector Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {PRACTICE_EXERCISES.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActivePracticeIndex(idx)}
                className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  activePracticeIndex === idx
                    ? 'bg-student-primary text-white shadow-sm'
                    : 'bg-[#f0f2fa] text-student-muted hover:bg-student-border'
                }`}
              >
                <span>Task {item.id}</span>
                {studentPracticeDrafts[item.id]?.trim() && (
                  <CheckCircle2 className="h-3 w-3 text-emerald-300" />
                )}
              </button>
            ))}
          </div>

          {/* Active Exercise Card */}
          <div className="rounded-2xl border border-student-primary/25 bg-gradient-to-b from-student-soft/40 to-white p-5 sm:p-6 space-y-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-student-primary px-2 py-0.5 text-[11px] font-black text-white">
                  Topic #{currentExercise.id}
                </span>
                <h3 className="text-sm sm:text-base font-extrabold text-student-ink">
                  {currentExercise.topicEn}
                </h3>
              </div>
              <p className="text-xs font-bold text-student-primary">{currentExercise.topicHi}</p>
              <p className="text-xs text-student-muted italic">💡 Tip: {currentExercise.hintEn}</p>
            </div>

            {/* Student Typing Area */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-student-muted">
                <label htmlFor="student-msg-draft" className="font-bold text-student-ink">
                  Write your message here (English or Hindi):
                </label>
                <span>
                  {(studentPracticeDrafts[currentExercise.id] || '').length} characters
                </span>
              </div>
              <textarea
                id="student-msg-draft"
                rows={3}
                value={studentPracticeDrafts[currentExercise.id] || ''}
                onChange={(e) =>
                  setStudentPracticeDrafts((prev) => ({
                    ...prev,
                    [currentExercise.id]: e.target.value,
                  }))
                }
                placeholder="Type your short message (e.g., Hi Rohan, I will be late by 20 minutes...)"
                className="w-full rounded-xl border border-student-border bg-white p-3 text-xs sm:text-sm font-mono text-student-ink placeholder:text-student-muted focus:border-student-primary focus:outline-none"
              />
            </div>

            {/* Model Answer Toggle */}
            <div className="flex items-center justify-between pt-2 border-t border-student-border">
              <button
                type="button"
                onClick={() =>
                  setRevealedModels((prev) => ({
                    ...prev,
                    [currentExercise.id]: !prev[currentExercise.id],
                  }))
                }
                className="flex items-center gap-1.5 rounded-xl border border-student-primary/25 bg-white px-3 py-1.5 text-xs font-bold text-student-primary hover:bg-student-soft transition-all cursor-pointer"
              >
                {revealedModels[currentExercise.id] ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    <span>Hide Model Answer</span>
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    <span>Show Model Answer (आदर्श उत्तर देखें)</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={activePracticeIndex === 0}
                  onClick={() => setActivePracticeIndex((prev) => Math.max(0, prev - 1))}
                  className="rounded-xl border border-student-border bg-white px-3 py-1.5 text-xs font-bold text-student-muted hover:bg-student-canvas disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={activePracticeIndex === PRACTICE_EXERCISES.length - 1}
                  onClick={() =>
                    setActivePracticeIndex((prev) =>
                      Math.min(PRACTICE_EXERCISES.length - 1, prev + 1)
                    )
                  }
                  className="rounded-xl bg-student-primary px-3.5 py-1.5 text-xs font-bold text-white hover:bg-student-primary-hover disabled:opacity-40 cursor-pointer shadow-xs"
                >
                  Next Topic
                </button>
              </div>
            </div>

            {/* Revealed Model Box */}
            {revealedModels[currentExercise.id] && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-2.5 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-emerald-800 uppercase tracking-wide">
                    Expert Model Answer
                  </span>
                  <button
                    type="button"
                    onClick={() => speakText(currentExercise.modelEn)}
                    className="flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-xs font-bold text-emerald-700 border border-emerald-200 hover:bg-emerald-50 cursor-pointer"
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>Listen</span>
                  </button>
                </div>

                <div className="space-y-1.5">
                  <div className="rounded-lg bg-white p-2.5 border border-emerald-200 font-mono text-xs text-student-ink">
                    <span className="text-[11px] text-emerald-700 font-bold block mb-0.5">
                      English:
                    </span>
                    {currentExercise.modelEn}
                  </div>
                  <div className="rounded-lg bg-white p-2.5 border border-emerald-200 font-sans text-xs text-student-ink">
                    <span className="text-[11px] text-amber-700 font-bold block mb-0.5">
                      हिंदी:
                    </span>
                    {currentExercise.modelHi}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ── 7. SECTION 5: 5 IMPORTANT TIPS ── */}
        <section className="rounded-3xl border border-student-border bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center gap-3 border-b border-student-border pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-student-primary text-white font-black text-lg shadow-md">
              5
            </div>
            <div>
              <span className="text-xs font-extrabold text-student-primary uppercase tracking-wide">
                Best Practices • महत्वपूर्ण सुझाव
              </span>
              <h2 className="text-lg sm:text-xl font-black text-student-ink">
                5 Essential Tips for Short Message Writing
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {IMPORTANT_TIPS.map((tip, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 rounded-2xl border border-student-border bg-student-canvas p-4 hover:border-student-primary hover:bg-white transition-all"
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-student-soft text-student-primary font-black text-xs mt-0.5">
                  {idx + 1}
                </div>
                <div>
                  <h4 className="text-xs font-extrabold text-student-ink">{tip.en}</h4>
                  <p className="text-xs font-bold text-student-primary mt-0.5">{tip.hi}</p>
                  <p className="text-[11px] text-student-muted mt-1 leading-relaxed">{tip.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── 8. SECTION 6: QUICK KNOWLEDGE CHECK (QUIZ) ── */}
        <section className="rounded-3xl border border-student-border bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-student-border pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-600 text-white font-black text-lg shadow-md">
                6
              </div>
              <div>
                <span className="text-xs font-extrabold text-teal-700 uppercase tracking-wide">
                  Quick Check • स्व-मूल्यांकन
                </span>
                <h2 className="text-lg sm:text-xl font-black text-student-ink">
                  Short Messages Knowledge Quiz
                </h2>
              </div>
            </div>

            {showQuizResults ? (
              <div className="flex items-center gap-2">
                <span className="rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-black text-emerald-700 border border-emerald-200">
                  Score: {quizScore} / {QUIZ_QUESTIONS.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAnswers({});
                    setShowQuizResults(false);
                  }}
                  className="flex items-center gap-1 rounded-xl border border-student-border bg-white px-2.5 py-1.5 text-xs font-bold text-student-muted hover:bg-student-canvas cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Retry</span>
                </button>
              </div>
            ) : (
              <span className="text-xs text-student-muted font-medium">
                Answer all 3 questions to check your message-writing basics.
              </span>
            )}
          </div>

          <div className="space-y-4">
            {QUIZ_QUESTIONS.map((q, qIndex) => {
              const selectedOpt = selectedAnswers[q.id];
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-student-border bg-student-canvas p-4 sm:p-5 space-y-3"
                >
                  <div>
                    <span className="text-xs font-bold text-teal-700">Question {qIndex + 1} of 3</span>
                    <h3 className="text-sm font-extrabold text-student-ink">{q.questionEn}</h3>
                    <p className="text-xs text-student-muted mt-0.5">{q.questionHi}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = selectedOpt === optIdx;
                      const isCorrect = optIdx === q.correctIndex;

                      let btnStyle =
                        'border-student-border bg-white text-student-ink hover:border-teal-300';
                      if (showQuizResults) {
                        if (isCorrect) {
                          btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                        } else if (isSelected && !isCorrect) {
                          btnStyle = 'border-rose-400 bg-rose-50 text-rose-900 line-through';
                        }
                      } else if (isSelected) {
                        btnStyle = 'border-teal-600 bg-teal-50 text-teal-900 font-bold';
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={showQuizResults}
                          onClick={() =>
                            setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }
                          className={`flex items-center gap-2.5 rounded-xl border p-3 text-xs text-left transition-all cursor-pointer ${btnStyle}`}
                        >
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-black/5 text-[11px] font-black">
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {showQuizResults && (
                    <div className="rounded-xl bg-white p-3 border border-student-border text-xs text-student-muted leading-relaxed">
                      <strong className="text-student-ink">Explanation: </strong>
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!showQuizResults && (
            <div className="flex justify-end">
              <button
                type="button"
                disabled={Object.keys(selectedAnswers).length < QUIZ_QUESTIONS.length}
                onClick={() => setShowQuizResults(true)}
                className={`rounded-xl px-5 py-2.5 text-xs font-black transition-all ${
                  Object.keys(selectedAnswers).length === QUIZ_QUESTIONS.length
                    ? 'bg-teal-600 text-white shadow-md hover:bg-teal-700 cursor-pointer'
                    : 'bg-student-border text-student-muted cursor-not-allowed'
                }`}
              >
                Check Answers
              </button>
            </div>
          )}
        </section>

        {/* ── 9. LESSON SAVE & EXIT FOOTER WITH NEXT LESSON BUTTON ── */}
        <LessonSaveExitFooter
          lessonTitle="Short Message Writing"
          nextLessonTitle="Daily Routines & Hobbies"
          onSaveAndExit={() => {
            if (onSaveAndExit) {
              onSaveAndExit();
            }
          }}
          onNextLesson={() => {
            if (onNextLesson) {
              onNextLesson();
            }
          }}
          buttonLabel="Save & Exit"
        />
      </main>
    </div>
  );
}

type ShortMessagesA1LessonViewBlocks = { MESSAGE_TYPES: { titleEn: string; titleHi: string; descEn: string; descHi: string; icon: string; color: string; badgeBg: string; }[] } & { FORMAT_PARTS: { step: number; titleEn: string; titleHi: string; descEn: string; descHi: string; sample: string; }[] } & { MODEL_EXAMPLES: { id: string; categoryEn: string; categoryHi: string; icon: string; badgeColor: string; en: string; hi: string; context: string; }[] } & { PRACTICE_EXERCISES: { id: number; topicEn: string; topicHi: string; hintEn: string; modelEn: string; modelHi: string; }[] } & { IMPORTANT_TIPS: { en: string; hi: string; detail: string; }[] } & { QUIZ_QUESTIONS: { id: number; questionEn: string; questionHi: string; options: string[]; correctIndex: number; explanation: string; }[] };

/** Loads this lesson's content from the database, then shows the lesson. */
export function ShortMessagesA1LessonView(props: ShortMessagesA1LessonViewProps) {
  return (
    <LessonContentGate<ShortMessagesA1LessonViewBlocks> lessonKey="a1_u10_short_messages">
      {(content) => <ShortMessagesA1LessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
