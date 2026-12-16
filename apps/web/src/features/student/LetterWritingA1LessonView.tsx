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
  HelpCircle,
  Mail,
  Send,
  FileText,
  Copy,
  CheckCheck,
  RotateCcw,
  AlertCircle,
  Building,
  GraduationCap,
  Briefcase,
  Users,
  Heart,
  MessageSquare,
  Check,
  Search,
} from 'lucide-react';
import { VideoFavouriteButton } from './VideoFavouriteButton';
import { LessonSaveExitFooter } from './LessonSaveExitFooter';
import languageLabImg from '../../assets/language-lab.jpg';
import { LessonContentGate } from './content/LessonContentGate';
import { withIcons } from './content/lesson-icons';

export interface LetterWritingA1LessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
}

// ── DATA: FORMAL LETTER EXAMPLES ──
// FORMAL_LETTER_EXAMPLES: lesson content, now loaded from the database (block "FORMAL_LETTER_EXAMPLES").
// The original constant is kept on this computer in content-source/LetterWritingA1LessonView.content.ts (not in git).

// ── DATA: FORMAL LETTER 8-STEP FORMAT ──
// FORMAL_FORMAT_STEPS: lesson content, now loaded from the database (block "FORMAL_FORMAT_STEPS").
// The original constant is kept on this computer in content-source/LetterWritingA1LessonView.content.ts (not in git).

// ── DATA: INFORMAL LETTER EXAMPLES ──
// INFORMAL_LETTER_EXAMPLES: lesson content, now loaded from the database (block "INFORMAL_LETTER_EXAMPLES").
// The original constant is kept on this computer in content-source/LetterWritingA1LessonView.content.ts (not in git).

// ── DATA: INFORMAL LETTER 6-STEP FORMAT ──
// INFORMAL_FORMAT_STEPS: lesson content, now loaded from the database (block "INFORMAL_FORMAT_STEPS").
// The original constant is kept on this computer in content-source/LetterWritingA1LessonView.content.ts (not in git).

// ── DATA: SAMPLE LETTERS ──
// SAMPLE_FORMAL_LETTER: lesson content, now loaded from the database (block "SAMPLE_FORMAL_LETTER").
// The original constant is kept on this computer in content-source/LetterWritingA1LessonView.content.ts (not in git).

// SAMPLE_INFORMAL_LETTER: lesson content, now loaded from the database (block "SAMPLE_INFORMAL_LETTER").
// The original constant is kept on this computer in content-source/LetterWritingA1LessonView.content.ts (not in git).

// ── DATA: DIFFERENCE TABLE ──
// DIFFERENCE_ROWS: lesson content, now loaded from the database (block "DIFFERENCE_ROWS").
// The original constant is kept on this computer in content-source/LetterWritingA1LessonView.content.ts (not in git).

// ── DATA: VOCABULARY LIST ──
// VOCABULARY_ITEMS: lesson content, now loaded from the database (block "VOCABULARY_ITEMS").
// The original constant is kept on this computer in content-source/LetterWritingA1LessonView.content.ts (not in git).

// ── DATA: QUICK KNOWLEDGE CHECK ──
// QUIZ_QUESTIONS: lesson content, now loaded from the database (block "QUIZ_QUESTIONS").
// The original constant is kept on this computer in content-source/LetterWritingA1LessonView.content.ts (not in git).

function LetterWritingA1LessonViewContent({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
  content,
}: LetterWritingA1LessonViewProps & { content: LetterWritingA1LessonViewBlocks }) {
  const { FORMAL_FORMAT_STEPS, INFORMAL_FORMAT_STEPS, SAMPLE_FORMAL_LETTER, SAMPLE_INFORMAL_LETTER, DIFFERENCE_ROWS, VOCABULARY_ITEMS, QUIZ_QUESTIONS } = content;
  // Icons are stored by name in the database; turn them back into icon components.
  const FORMAL_LETTER_EXAMPLES = useMemo(() => withIcons(content.FORMAL_LETTER_EXAMPLES), [content.FORMAL_LETTER_EXAMPLES]);
  const INFORMAL_LETTER_EXAMPLES = useMemo(() => withIcons(content.INFORMAL_LETTER_EXAMPLES), [content.INFORMAL_LETTER_EXAMPLES]);
  // ── Video State ──
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1);
  const [activeSpeed, setActiveSpeed] = useState<number>(1);

  // ── Speech Synthesis State ──
  const [activeSpeakingText, setActiveSpeakingText] = useState<string | null>(null);

  // ── Copy to Clipboard State ──
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // ── Letter View Mode (Dual Language Tabs) ──
  const [formalLetterLang, setFormalLetterLang] = useState<'both' | 'en' | 'hi'>('both');
  const [informalLetterLang, setInformalLetterLang] = useState<'both' | 'en' | 'hi'>('both');

  // ── Vocabulary Search ──
  const [vocabSearch, setVocabSearch] = useState<string>('');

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

  const filteredVocab = useMemo(() => {
    if (!vocabSearch.trim()) return VOCABULARY_ITEMS;
    const q = vocabSearch.toLowerCase();
    return VOCABULARY_ITEMS.filter(
      (item) => item.en.toLowerCase().includes(q) || item.hi.toLowerCase().includes(q)
    );
  }, [vocabSearch]);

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
              Formal and Informal Letter Writing (औपचारिक एवं अनौपचारिक पत्र लेखन)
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
                src="/assets/videos/letter_writing_masterclass.mp4"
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
                      id: 'a1_letter_writing_video',
                      title: 'Formal & Informal Letter Writing Masterclass',
                      lessonTitle: 'Formal and Informal Letter Writing',
                      spaceId: '02_level_a1_foundation',
                      unitId: 'a1_u10_letter_writing',
                      videoUrl: '/assets/videos/letter_writing_masterclass.mp4',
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
                  Formal & Informal Letter Writing
                </h2>
                <p className="text-xs text-student-muted leading-relaxed mb-4">
                  Learn how to write professional formal letters (sick leave, principal applications) and warm informal letters to friends and relatives in both English and Hindi.
                </p>

                <div className="space-y-2.5">
                  <div className="flex items-start gap-2.5 rounded-xl bg-white p-3 border border-student-border shadow-xs">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-student-ink">8-Step Formal Structure</h4>
                      <p className="text-[11px] text-student-muted">
                        Sender, Date, Receiver, Subject, Salutation, Body, Closing, Signature.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 rounded-xl bg-white p-3 border border-student-border shadow-xs">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-student-soft text-student-primary">
                      <Heart className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-student-ink">6-Step Informal Structure</h4>
                      <p className="text-[11px] text-student-muted">
                        Personal greetings, body, affectionate closings for friends & family.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-student-border flex items-center justify-between text-xs text-student-muted">
                <span>CEFR Level: <strong className="text-student-ink">A1 Foundation</strong></span>
                <span>Category: <strong className="text-student-ink">Writing Skill</strong></span>
              </div>
            </div>
          </div>
        </section>

        {/* ── 2. INTRODUCTION SECTION ── */}
        <section className="rounded-3xl border border-student-border bg-white p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-student-primary to-student-primary text-white shadow-md">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-student-primary">
                Introduction • परिचय
              </span>
              <h2 className="text-lg sm:text-xl font-black text-student-ink">
                What is Letter Writing? (पत्र लेखन क्या है?)
              </h2>
            </div>
          </div>

          {/* Bilingual Definition Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="rounded-2xl border border-student-primary/25 bg-student-canvas p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-extrabold text-student-primary uppercase tracking-wide">
                  English Definition
                </span>
                <button
                  type="button"
                  onClick={() =>
                    speakText(
                      'Letter writing is a way of communicating our thoughts, information, requests, or feelings to another person through written words.'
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
                “Letter writing is a way of communicating our thoughts, information, requests, or feelings to another person through written words.”
              </p>
            </div>

            <div className="rounded-2xl border border-amber-100 bg-[#fffdfa] p-5">
              <span className="text-xs font-extrabold text-amber-700 uppercase tracking-wide block mb-2">
                हिंदी में व्याख्या
              </span>
              <p className="text-sm font-medium text-student-ink leading-relaxed">
                “पत्र लेखन एक ऐसा माध्यम है जिसके द्वारा हम अपने विचार, जानकारी, अनुरोध और भावनाओं को लिखित रूप में दूसरे व्यक्ति तक पहुँचाते हैं।”
              </p>
            </div>
          </div>

          {/* Two Main Types Banner */}
          <div className="rounded-2xl border border-student-border bg-student-canvas p-5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-student-muted mb-3">
              There are two main types of letters (पत्र मुख्यतः दो प्रकार के होते हैं):
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center gap-3.5 rounded-xl bg-white p-4 border border-blue-200 shadow-xs">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 font-black text-base">
                  1
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-student-ink">Formal Letter</h4>
                  <p className="text-xs text-student-muted">औपचारिक पत्र (Official & Professional)</p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 rounded-xl bg-white p-4 border border-emerald-200 shadow-xs">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 font-black text-base">
                  2
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-student-ink">Informal Letter</h4>
                  <p className="text-xs text-student-muted">अनौपचारिक पत्र (Friends & Family)</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── 3. SECTION 1: FORMAL LETTER ── */}
        <section className="rounded-3xl border border-student-border bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-student-border pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 text-white font-black text-lg shadow-md">
                1
              </div>
              <div>
                <span className="text-xs font-extrabold text-blue-600 uppercase tracking-wide">
                  Section 1 • भाग 1
                </span>
                <h2 className="text-lg sm:text-xl font-black text-student-ink">
                  Formal Letter (औपचारिक पत्र)
                </h2>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 border border-blue-200 self-start sm:self-auto">
              <Briefcase className="h-3.5 w-3.5" />
              Official & Professional Communication
            </span>
          </div>

          {/* English & Hindi Explanations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-blue-100 bg-blue-50/40 p-5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-extrabold text-blue-700 uppercase tracking-wide">
                  English Explanation
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    speakText(
                      'A formal letter is written for official or professional purposes. It is generally written to people with whom we have a professional or official relationship.'
                    )
                  }
                  className="rounded-lg bg-white px-2 py-0.5 text-xs font-bold text-blue-600 border border-blue-200 hover:bg-blue-50 transition-colors flex items-center gap-1 cursor-pointer"
                  title="Listen"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Listen</span>
                </button>
              </div>
              <p className="text-sm text-student-ink leading-relaxed">
                A formal letter is written for official or professional purposes. It is generally written to people with whom we have a professional or official relationship.
              </p>
            </div>

            <div className="rounded-2xl border border-student-border bg-student-canvas p-5">
              <h3 className="text-xs font-extrabold text-student-muted uppercase tracking-wide mb-2">
                Hindi Explanation (हिंदी में व्याख्या)
              </h3>
              <p className="text-sm text-student-ink leading-relaxed">
                औपचारिक पत्र किसी सरकारी अधिकारी, प्रधानाचार्य, प्रबंधक, शिक्षक या किसी संस्था को आधिकारिक कार्य के लिए लिखा जाता है। इसकी भाषा विनम्र, स्पष्ट और सम्मानजनक होती है।
              </p>
            </div>
          </div>

          {/* Examples of Formal Letters */}
          <div>
            <h3 className="text-sm font-extrabold text-student-ink mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-blue-600" />
              Examples of Formal Letters (औपचारिक पत्र के उदाहरण):
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {FORMAL_LETTER_EXAMPLES.map((item, idx) => {
                const IconComponent = item.icon;
                return (
                  <div
                    key={idx}
                    className="flex items-start gap-3 rounded-2xl border border-student-border bg-white p-4 hover:border-blue-300 hover:shadow-xs transition-all"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 mt-0.5">
                      <IconComponent className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-extrabold text-student-ink">{item.en}</h4>
                      <p className="text-xs text-student-muted mt-0.5">{item.hi}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Format of a Formal Letter (8 Steps) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-student-ink">
                  Format of a Formal Letter (औपचारिक पत्र का प्रारूप)
                </h3>
                <p className="text-xs text-student-muted">
                  Standard 8-step structure followed in academic and professional correspondence.
                </p>
              </div>
              <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-extrabold text-blue-700 border border-blue-200">
                8 Essential Steps
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {FORMAL_FORMAT_STEPS.map((step) => (
                <div
                  key={step.step}
                  className="rounded-2xl border border-student-border bg-student-canvas p-4 hover:border-blue-300 transition-all space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-blue-600 text-white text-xs font-black">
                      {step.step}
                    </span>
                    <span className="text-xs font-bold text-blue-600">{step.titleHi}</span>
                  </div>
                  <div>
                    <h4 className="text-xs font-extrabold text-student-ink">{step.titleEn}</h4>
                    <p className="text-[11px] text-student-muted mt-0.5 whitespace-pre-line">
                      {step.descEn} • {step.descHi}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white p-2.5 border border-student-border text-[11px] font-mono text-student-ink whitespace-pre-line">
                    {step.example}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Example 1: Application for Sick Leave */}
          <div className="rounded-3xl border border-blue-200 bg-gradient-to-b from-blue-50/50 to-white p-5 sm:p-7 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-extrabold text-blue-700 uppercase tracking-wide">
                  Model Application • आदर्श पत्र
                </span>
                <h3 className="text-base sm:text-lg font-black text-student-ink">
                  {SAMPLE_FORMAL_LETTER.titleEn}
                </h3>
                <p className="text-xs text-student-muted">{SAMPLE_FORMAL_LETTER.titleHi}</p>
              </div>

              {/* Language Switch Tabs & Copy */}
              <div className="flex items-center gap-2">
                <div className="flex rounded-xl bg-white p-1 border border-student-border shadow-xs">
                  <button
                    type="button"
                    onClick={() => setFormalLetterLang('both')}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                      formalLetterLang === 'both'
                        ? 'bg-blue-600 text-white'
                        : 'text-student-muted hover:text-student-ink'
                    }`}
                  >
                    Both (दोनों)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormalLetterLang('en')}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                      formalLetterLang === 'en'
                        ? 'bg-blue-600 text-white'
                        : 'text-student-muted hover:text-student-ink'
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormalLetterLang('hi')}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                      formalLetterLang === 'hi'
                        ? 'bg-blue-600 text-white'
                        : 'text-student-muted hover:text-student-ink'
                    }`}
                  >
                    हिंदी
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      `${SAMPLE_FORMAL_LETTER.en}\n\n---\n\n${SAMPLE_FORMAL_LETTER.hi}`,
                      'formal_letter'
                    )
                  }
                  className="flex items-center gap-1 rounded-xl border border-student-border bg-white px-3 py-1.5 text-xs font-bold text-student-muted hover:border-blue-500 hover:text-blue-700 active:scale-95 transition-all shadow-xs cursor-pointer"
                  title="Copy Sick Leave Letter"
                >
                  {copiedKey === 'formal_letter' ? (
                    <>
                      <CheckCheck className="h-3.5 w-3.5 text-emerald-600" />
                      <span className="text-emerald-700">Copied!</span>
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

            {/* Letter Cards Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {(formalLetterLang === 'both' || formalLetterLang === 'en') && (
                <div className="rounded-2xl border border-blue-200 bg-white p-6 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between border-b border-student-border pb-3 mb-4">
                      <span className="text-xs font-extrabold text-blue-700 uppercase tracking-wide">
                        English Letter (Sick Leave Application)
                      </span>
                      <button
                        type="button"
                        onClick={() => speakText(SAMPLE_FORMAL_LETTER.en, 0.9)}
                        className="flex items-center gap-1 rounded-lg bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-700 hover:bg-blue-100 transition-colors cursor-pointer"
                        title="Listen to full letter"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>Listen Aloud</span>
                      </button>
                    </div>
                    <pre className="text-xs font-mono text-student-ink whitespace-pre-wrap leading-relaxed">
                      {SAMPLE_FORMAL_LETTER.en}
                    </pre>
                  </div>
                </div>
              )}

              {(formalLetterLang === 'both' || formalLetterLang === 'hi') && (
                <div className="rounded-2xl border border-amber-200 bg-white p-6 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between border-b border-student-border pb-3 mb-4">
                      <span className="text-xs font-extrabold text-amber-700 uppercase tracking-wide">
                        हिंदी पत्र (बीमारी के कारण अवकाश हेतु आवेदन)
                      </span>
                      <span className="text-xs text-student-muted">मानक प्रारूप</span>
                    </div>
                    <pre className="text-xs font-sans text-student-ink whitespace-pre-wrap leading-relaxed font-medium">
                      {SAMPLE_FORMAL_LETTER.hi}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ── 4. SECTION 2: INFORMAL LETTER ── */}
        <section className="rounded-3xl border border-student-border bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-student-border pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-600 text-white font-black text-lg shadow-md">
                2
              </div>
              <div>
                <span className="text-xs font-extrabold text-emerald-600 uppercase tracking-wide">
                  Section 2 • भाग 2
                </span>
                <h2 className="text-lg sm:text-xl font-black text-student-ink">
                  Informal Letter (अनौपचारिक पत्र)
                </h2>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200 self-start sm:self-auto">
              <Heart className="h-3.5 w-3.5" />
              Friends, Family & Relatives
            </span>
          </div>

          {/* English & Hindi Explanations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-extrabold text-emerald-700 uppercase tracking-wide">
                  English Explanation
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    speakText(
                      'An informal letter is written to family members, friends, relatives, or people we know personally. It is written in a friendly and personal style.'
                    )
                  }
                  className="rounded-lg bg-white px-2 py-0.5 text-xs font-bold text-emerald-600 border border-emerald-200 hover:bg-emerald-50 transition-colors flex items-center gap-1 cursor-pointer"
                  title="Listen"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Listen</span>
                </button>
              </div>
              <p className="text-sm text-student-ink leading-relaxed">
                An informal letter is written to family members, friends, relatives, or people we know personally. It is written in a friendly and personal style.
              </p>
            </div>

            <div className="rounded-2xl border border-student-border bg-student-canvas p-5">
              <h3 className="text-xs font-extrabold text-student-muted uppercase tracking-wide mb-2">
                Hindi Explanation (हिंदी में व्याख्या)
              </h3>
              <p className="text-sm text-student-ink leading-relaxed">
                अनौपचारिक पत्र अपने मित्रों, माता-पिता, भाई-बहन, रिश्तेदारों या परिचितों को लिखा जाता है। इसकी भाषा सरल, आत्मीय और बातचीत जैसी होती है।
              </p>
            </div>
          </div>

          {/* Examples of Informal Letters */}
          <div>
            <h3 className="text-sm font-extrabold text-student-ink mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-600" />
              Examples of Informal Letters (अनौपचारिक पत्र के उदाहरण):
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {INFORMAL_LETTER_EXAMPLES.map((item, idx) => {
                const IconComponent = item.icon;
                return (
                  <div
                    key={idx}
                    className="flex items-start gap-3 rounded-2xl border border-student-border bg-white p-4 hover:border-emerald-300 hover:shadow-xs transition-all"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 mt-0.5">
                      <IconComponent className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-extrabold text-student-ink">{item.en}</h4>
                      <p className="text-xs text-student-muted mt-0.5">{item.hi}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Format of an Informal Letter (6 Steps) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-student-ink">
                  Format of an Informal Letter (अनौपचारिक पत्र का प्रारूप)
                </h3>
                <p className="text-xs text-student-muted">
                  Clean 6-step layout designed for personal warmth and natural communication.
                </p>
              </div>
              <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-extrabold text-emerald-700 border border-emerald-200">
                6 Simple Steps
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {INFORMAL_FORMAT_STEPS.map((step) => (
                <div
                  key={step.step}
                  className="rounded-2xl border border-student-border bg-student-canvas p-4 hover:border-emerald-300 transition-all space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-emerald-600 text-white text-xs font-black">
                      {step.step}
                    </span>
                    <span className="text-xs font-bold text-emerald-600">{step.titleHi}</span>
                  </div>
                  <div>
                    <h4 className="text-xs font-extrabold text-student-ink">{step.titleEn}</h4>
                    <p className="text-[11px] text-student-muted mt-0.5 whitespace-pre-line">
                      {step.descEn} • {step.descHi}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white p-2.5 border border-student-border text-[11px] font-mono text-student-ink whitespace-pre-line">
                    {step.example}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Example 2: Letter to a Friend About Your College */}
          <div className="rounded-3xl border border-emerald-200 bg-gradient-to-b from-emerald-50/50 to-white p-5 sm:p-7 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-extrabold text-emerald-700 uppercase tracking-wide">
                  Model Informal Letter • आदर्श अनौपचारिक पत्र
                </span>
                <h3 className="text-base sm:text-lg font-black text-student-ink">
                  {SAMPLE_INFORMAL_LETTER.titleEn}
                </h3>
                <p className="text-xs text-student-muted">{SAMPLE_INFORMAL_LETTER.titleHi}</p>
              </div>

              {/* Language Switch Tabs & Copy */}
              <div className="flex items-center gap-2">
                <div className="flex rounded-xl bg-white p-1 border border-student-border shadow-xs">
                  <button
                    type="button"
                    onClick={() => setInformalLetterLang('both')}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                      informalLetterLang === 'both'
                        ? 'bg-emerald-600 text-white'
                        : 'text-student-muted hover:text-student-ink'
                    }`}
                  >
                    Both (दोनों)
                  </button>
                  <button
                    type="button"
                    onClick={() => setInformalLetterLang('en')}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                      informalLetterLang === 'en'
                        ? 'bg-emerald-600 text-white'
                        : 'text-student-muted hover:text-student-ink'
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => setInformalLetterLang('hi')}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                      informalLetterLang === 'hi'
                        ? 'bg-emerald-600 text-white'
                        : 'text-student-muted hover:text-student-ink'
                    }`}
                  >
                    हिंदी
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      `${SAMPLE_INFORMAL_LETTER.en}\n\n---\n\n${SAMPLE_INFORMAL_LETTER.hi}`,
                      'informal_letter'
                    )
                  }
                  className="flex items-center gap-1 rounded-xl border border-student-border bg-white px-3 py-1.5 text-xs font-bold text-student-muted hover:border-emerald-500 hover:text-emerald-700 active:scale-95 transition-all shadow-xs cursor-pointer"
                  title="Copy Informal Letter"
                >
                  {copiedKey === 'informal_letter' ? (
                    <>
                      <CheckCheck className="h-3.5 w-3.5 text-emerald-600" />
                      <span className="text-emerald-700">Copied!</span>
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

            {/* Letter Cards Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {(informalLetterLang === 'both' || informalLetterLang === 'en') && (
                <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between border-b border-student-border pb-3 mb-4">
                      <span className="text-xs font-extrabold text-emerald-700 uppercase tracking-wide">
                        English Letter (Friend / College Experience)
                      </span>
                      <button
                        type="button"
                        onClick={() => speakText(SAMPLE_INFORMAL_LETTER.en, 0.9)}
                        className="flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 transition-colors cursor-pointer"
                        title="Listen to full letter"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>Listen Aloud</span>
                      </button>
                    </div>
                    <pre className="text-xs font-mono text-student-ink whitespace-pre-wrap leading-relaxed">
                      {SAMPLE_INFORMAL_LETTER.en}
                    </pre>
                  </div>
                </div>
              )}

              {(informalLetterLang === 'both' || informalLetterLang === 'hi') && (
                <div className="rounded-2xl border border-amber-200 bg-white p-6 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between border-b border-student-border pb-3 mb-4">
                      <span className="text-xs font-extrabold text-amber-700 uppercase tracking-wide">
                        हिंदी पत्र (मित्र को कॉलेज के बारे में पत्र)
                      </span>
                      <span className="text-xs text-student-muted">आत्मीय प्रारूप</span>
                    </div>
                    <pre className="text-xs font-sans text-student-ink whitespace-pre-wrap leading-relaxed font-medium">
                      {SAMPLE_INFORMAL_LETTER.hi}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ── 5. SECTION 3: DIFFERENCE BETWEEN FORMAL & INFORMAL ── */}
        <section className="rounded-3xl border border-student-border bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center gap-3 border-b border-student-border pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-student-primary to-student-primary text-white font-black text-lg shadow-md">
              3
            </div>
            <div>
              <span className="text-xs font-extrabold text-student-primary uppercase tracking-wide">
                Comparison • तुलनात्मक अध्ययन
              </span>
              <h2 className="text-lg sm:text-xl font-black text-student-ink">
                Difference Between Formal and Informal Letters (औपचारिक और अनौपचारिक पत्र में अंतर)
              </h2>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-student-border">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#f0f2fa] border-b border-student-border text-student-ink">
                <tr>
                  <th className="py-3 px-4 font-black">
                    Basis (आधार)
                  </th>
                  <th className="py-3 px-4 font-black text-blue-700 bg-blue-50/50">
                    Formal Letter (औपचारिक पत्र)
                  </th>
                  <th className="py-3 px-4 font-black text-emerald-700 bg-emerald-50/50">
                    Informal Letter (अनौपचारिक पत्र)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-student-border bg-white">
                {DIFFERENCE_ROWS.map((row, idx) => (
                  <tr key={idx} className="hover:bg-student-canvas transition-colors">
                    <td className="py-3 px-4 font-extrabold text-student-ink">
                      <div>{row.basisEn}</div>
                      <div className="text-xs text-student-muted font-normal">{row.basisHi}</div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-blue-900 bg-blue-50/20">
                      <div>{row.formalEn}</div>
                      <div className="text-xs text-blue-600 font-normal">{row.formalHi}</div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-emerald-900 bg-emerald-50/20">
                      <div>{row.informalEn}</div>
                      <div className="text-xs text-emerald-600 font-normal">{row.informalHi}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ── 6. SECTION 4: IMPORTANT VOCABULARY ── */}
        <section className="rounded-3xl border border-student-border bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-student-border pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500 text-white font-black text-lg shadow-md">
                4
              </div>
              <div>
                <span className="text-xs font-extrabold text-amber-700 uppercase tracking-wide">
                  Key Vocabulary • महत्वपूर्ण शब्दावली
                </span>
                <h2 className="text-lg sm:text-xl font-black text-student-ink">
                  Important Words & Phrases (पत्र लेखन के महत्वपूर्ण शब्द)
                </h2>
              </div>
            </div>

            {/* Quick search filter */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-student-muted" />
              <input
                type="text"
                value={vocabSearch}
                onChange={(e) => setVocabSearch(e.target.value)}
                placeholder="Search vocabulary..."
                className="w-full rounded-xl border border-student-border bg-student-canvas pl-9 pr-3 py-1.5 text-xs font-medium text-student-ink focus:border-student-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredVocab.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 rounded-2xl border border-student-border bg-student-canvas p-3.5 hover:border-student-primary hover:bg-white hover:shadow-xs transition-all"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-mono font-bold text-student-muted">#{idx + 1}</span>
                    <h4 className="text-sm font-extrabold text-student-ink">{item.en}</h4>
                  </div>
                  <p className="text-xs font-bold text-student-primary mt-0.5">{item.hi}</p>
                  <p className="text-[11px] text-student-muted mt-0.5">{item.note}</p>
                </div>

                <button
                  type="button"
                  onClick={() => speakText(item.en)}
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition-all cursor-pointer ${
                    activeSpeakingText === item.en
                      ? 'border-student-primary bg-student-primary text-white scale-105'
                      : 'border-student-border bg-white text-student-muted hover:border-student-primary hover:text-student-primary'
                  }`}
                  title={`Listen pronunciation of "${item.en}"`}
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* ── 7. SECTION 5: QUICK KNOWLEDGE CHECK (INTERACTIVE QUIZ) ── */}
        <section className="rounded-3xl border border-student-border bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-student-border pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-student-primary text-white font-black text-lg shadow-md">
                5
              </div>
              <div>
                <span className="text-xs font-extrabold text-student-primary uppercase tracking-wide">
                  Quick Check • अभ्यास एवं स्व-मूल्यांकन
                </span>
                <h2 className="text-lg sm:text-xl font-black text-student-ink">
                  Format & Rules Quiz (प्रश्नोत्तरी)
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
                Answer all 3 questions to verify your understanding.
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
                    <span className="text-xs font-bold text-student-primary">Question {qIndex + 1} of 3</span>
                    <h3 className="text-sm font-extrabold text-student-ink">{q.questionEn}</h3>
                    <p className="text-xs text-student-muted mt-0.5">{q.questionHi}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = selectedOpt === optIdx;
                      const isCorrect = optIdx === q.correctIndex;

                      let btnStyle =
                        'border-student-border bg-white text-student-ink hover:border-student-primary';
                      if (showQuizResults) {
                        if (isCorrect) {
                          btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                        } else if (isSelected && !isCorrect) {
                          btnStyle = 'border-rose-400 bg-rose-50 text-rose-900 line-through';
                        }
                      } else if (isSelected) {
                        btnStyle = 'border-student-primary bg-student-soft text-student-primary font-bold';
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
                    ? 'bg-student-primary text-white shadow-md hover:bg-student-primary-hover cursor-pointer'
                    : 'bg-student-border text-student-muted cursor-not-allowed'
                }`}
              >
                Check Answers
              </button>
            </div>
          )}
        </section>

        {/* ── 8. LESSON SAVE & EXIT FOOTER WITH NEXT LESSON BUTTON ── */}
        <LessonSaveExitFooter
          lessonTitle="Formal and Informal Letter Writing"
          nextLessonTitle="Sentence Writing Practice"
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

type LetterWritingA1LessonViewBlocks = { FORMAL_LETTER_EXAMPLES: { en: string; hi: string; icon: string; }[] } & { FORMAL_FORMAT_STEPS: { step: number; titleEn: string; titleHi: string; descEn: string; descHi: string; example: string; }[] } & { INFORMAL_LETTER_EXAMPLES: { en: string; hi: string; icon: string; }[] } & { INFORMAL_FORMAT_STEPS: { step: number; titleEn: string; titleHi: string; descEn: string; descHi: string; example: string; }[] } & { SAMPLE_FORMAL_LETTER: { titleEn: string; titleHi: string; en: string; hi: string; } } & { SAMPLE_INFORMAL_LETTER: { titleEn: string; titleHi: string; en: string; hi: string; } } & { DIFFERENCE_ROWS: { basisEn: string; basisHi: string; formalEn: string; formalHi: string; informalEn: string; informalHi: string; }[] } & { VOCABULARY_ITEMS: { en: string; hi: string; note: string; }[] } & { QUIZ_QUESTIONS: { id: number; questionEn: string; questionHi: string; options: string[]; correctIndex: number; explanation: string; }[] };

/** Loads this lesson's content from the database, then shows the lesson. */
export function LetterWritingA1LessonView(props: LetterWritingA1LessonViewProps) {
  return (
    <LessonContentGate<LetterWritingA1LessonViewBlocks> lessonKey="a1_u10_letter_writing">
      {(content) => <LetterWritingA1LessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
