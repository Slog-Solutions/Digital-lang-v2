import { useState, useRef, useEffect } from 'react';
import { NextLessonButton } from './LessonSaveExitFooter';
import {
  ArrowLeft,
  Volume2,
  Video as VideoIcon,
  CheckCircle2,
  RotateCcw,
  Award,
  ListChecks,
  Check,
  ChevronLeft,
  ChevronRight,
  Info,
  Sparkles,
  MapPin,
  Compass,
  Layers,
  BookOpen,
} from 'lucide-react';
import { LessonContentGate } from './content/LessonContentGate';
import type { DemonstrativeQuizQuestion, DemonstrativesA1DataContent } from './content/types/demonstrativesA1Data';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/a1_u04_demonstratives).
// Original import, kept for reference:
// import {
//   DEMONSTRATIVES_VIDEO,
//   DEMONSTRATIVE_MEANINGS,
//   EASY_RULES,
//   REMEMBER_PAIRS,
//   DEMONSTRATIVE_EXAMPLES,
//   DEMONSTRATIVE_QUIZ_QUESTIONS,
//   type DemonstrativeQuizQuestion,
// } from './demonstrativesA1Data';

interface DemonstrativesA1LessonViewProps {
  onBackToDashboard: () => void;
  onLessonCompleted?: (score: number, total: number) => void;
  studentId?: string;
  studentName?: string;
  initialMode?: 'study' | 'assessment';
}

function DemonstrativesA1LessonViewContent({
  onBackToDashboard,
  onLessonCompleted,
  studentId,
  studentName,
  initialMode = 'study',
  content,
}: DemonstrativesA1LessonViewProps & { content: DemonstrativesA1LessonViewBlocks }) {
  const { DEMONSTRATIVES_VIDEO, DEMONSTRATIVE_MEANINGS, EASY_RULES, REMEMBER_PAIRS, DEMONSTRATIVE_EXAMPLES, DEMONSTRATIVE_QUIZ_QUESTIONS } = content;
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'all' | 'video' | 'meanings' | 'rules' | 'quiz'>(
    initialMode === 'assessment' ? 'quiz' : 'all'
  );

  // Video player state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);

  // Speech synthesis audio state
  const [playingAudioKey, setPlayingAudioKey] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<'1×' | '0.75×' | '1.25×'>('1×');

  // Paginated Quiz state
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState<number>(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [showReviewMode, setShowReviewMode] = useState<boolean>(false);

  // Cleanup speech synthesis on unmount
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

  // Option selection handling for quiz
  const handleSelectOption = (questionId: number, optionId: string) => {
    if (quizSubmitted) return;
    setUserAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  // Calculate score
  const calculateScore = () => {
    let score = 0;
    DEMONSTRATIVE_QUIZ_QUESTIONS.forEach((q) => {
      if (userAnswers[q.id] === q.correctAnswer) {
        score++;
      }
    });
    return score;
  };

  const totalQuestions = DEMONSTRATIVE_QUIZ_QUESTIONS.length;
  const currentScore = calculateScore();
  const percentage = Math.round((currentScore / totalQuestions) * 100);

  const handleSubmitQuiz = () => {
    stopAudio();
    setQuizSubmitted(true);
    setShowReviewMode(true);
  };

  const handleRetakeQuiz = () => {
    stopAudio();
    setUserAnswers({});
    setQuizSubmitted(false);
    setShowReviewMode(false);
    setCurrentQuestionIdx(0);
  };

  const handleSaveAndExit = () => {
    stopAudio();
    if (onLessonCompleted) {
      onLessonCompleted(currentScore, totalQuestions);
    } else {
      onBackToDashboard();
    }
  };

  const answeredCount = Object.keys(userAnswers).length;
  const activeQuestion = DEMONSTRATIVE_QUIZ_QUESTIONS[currentQuestionIdx];

  return (
    <main className="flex-1 overflow-y-auto bg-[#f8fafc] pb-24">
      {/* ── STICKY TOP HEADER BAR ── */}
      <header className="sticky top-0 z-20 border-b border-student-sidebar-border dark-nav-bar bg-student-sidebar text-student-sidebar-ink px-4 py-3 backdrop-blur-md shadow-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                stopAudio();
                onBackToDashboard();
              }}
              className="flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-3 py-1.5 text-xs font-bold text-student-ink hover:bg-slate-50 transition-all shadow-card cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Dashboard</span>
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-student-soft px-2 py-0.5 text-[10px] font-bold tracking-wider text-student-primary uppercase">
                  A1 Foundation · Unit 4
                </span>
                <span className="text-xs text-student-muted">Building First Sentences</span>
              </div>
              <h1 className="text-base font-black tracking-tight text-student-ink sm:text-lg">
                This, That, These, Those (यह, वह, ये, वे) Masterclass
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Audio Speed Selector */}
            <div className="hidden items-center gap-1 rounded-xl border border-student-border bg-slate-50 p-1 text-[11px] font-semibold text-student-muted sm:flex">
              <span className="px-1 text-[10px] text-muted-foreground uppercase">Audio Speed:</span>
              {(['0.75×', '1×', '1.25×'] as const).map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => setAudioSpeed(speed)}
                  className={`rounded-lg px-2 py-0.5 transition-all ${
                    audioSpeed === speed
                      ? 'bg-white font-bold text-student-primary shadow-card'
                      : 'hover:text-student-ink'
                  }`}
                >
                  {speed}
                </button>
              ))}
            </div>

            {/* Save & Quit Button */}
            <button
              type="button"
              onClick={handleSaveAndExit}
              className="flex items-center gap-1.5 rounded-xl bg-student-primary px-3.5 py-1.5 text-xs font-bold text-white hover:bg-student-primary transition-all shadow-sm cursor-pointer shrink-0"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Save &amp; Quit</span>
            </button>
            <NextLessonButton onBeforeNavigate={handleSaveAndExit} />
          </div>
        </div>

        {/* ── LESSON SECTION TABS ── */}
        <div className="mx-auto mt-2.5 flex max-w-6xl items-center gap-1 overflow-x-auto border-t border-slate-100 pt-2 text-xs">
          {[
            { id: 'all', label: 'All Content (सभी पाठ)' },
            { id: 'video', label: '1. Video Masterclass (वीडियो)' },
            { id: 'meanings', label: '2. Meaning & Uses (अर्थ एवं प्रयोग)' },
            { id: 'rules', label: '3. Easy Rules & Examples (नियम व उदाहरण)' },
            { id: 'quiz', label: '4. Paginated Quiz (20 MCQs अभ्यास परीक्षा)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`rounded-lg px-3 py-1.5 font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-student-primary text-white shadow-xs'
                  : 'text-student-muted hover:bg-slate-100 hover:text-student-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* ── MAIN CONTENT CONTAINER ── */}
      <div className="mx-auto max-w-6xl space-y-8 p-4 sm:p-6">
        {/* ══════════════════════════════════════════════════════════════
            SECTION 1: VIDEO MASTERCLASS PLACE
        ══════════════════════════════════════════════════════════════ */}
        {(activeTab === 'all' || activeTab === 'video') && (
          <section className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-sm">
            <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-student-soft text-student-primary">
                  <VideoIcon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-student-ink">
                    This, That, These, Those Masterclass (संकेतवाचक सर्वनाम वीडियो क्लास)
                  </h3>
                  <p className="text-xs text-student-muted">
                    Watch the instructor explain distance (Near/Far) and quantity (Singular/Plural) rules with live demonstrations.
                  </p>
                </div>
              </div>

              {/* Playback speed selector */}
              <div className="flex items-center gap-1.5 self-start sm:self-auto">
                <span className="text-[11px] font-semibold text-student-muted">Video Speed:</span>
                {[0.75, 1, 1.25, 1.5].map((speed) => (
                  <button
                    key={speed}
                    type="button"
                    onClick={() => handleVideoSpeedChange(speed)}
                    className={`rounded-md px-2 py-0.5 text-xs font-bold transition-all ${
                      videoPlaybackRate === speed
                        ? 'bg-student-primary text-white'
                        : 'bg-slate-100 text-student-muted hover:bg-slate-200'
                    }`}
                  >
                    {speed}×
                  </button>
                ))}
              </div>
            </div>

            {/* Video Player Box */}
            <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-900 shadow-inner flex flex-col items-center justify-center text-white">
              <video
                ref={videoRef}
                className="h-full w-full object-cover"
                controls
                playsInline
                onPlay={() => setIsVideoPlaying(true)}
                onPause={() => setIsVideoPlaying(false)}
              >
                {DEMONSTRATIVES_VIDEO.videoUrl ? (
                  <source src={DEMONSTRATIVES_VIDEO.videoUrl} type="video/mp4" />
                ) : null}
                Your browser does not support the video tag.
              </video>

              {/* Masterclass visual overlay placeholder when video has no stream */}
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-tr from-slate-950 via-slate-900 to-student-primary p-6 text-center">
                <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-student-primary/30 text-white shadow-lg backdrop-blur-md border border-white/20">
                  <Compass className="h-8 w-8 text-student-soft" />
                </div>
                <span className="rounded-full bg-student-primary px-3 py-1 text-[11px] font-bold tracking-wide uppercase text-white shadow-xs">
                  English Masterclass · Demonstrative Pronouns
                </span>
                <h4 className="mt-3 text-xl font-black text-white sm:text-2xl">
                  {DEMONSTRATIVES_VIDEO.title}
                </h4>
                <p className="mt-1 max-w-xl text-xs text-slate-300 sm:text-sm">
                  {DEMONSTRATIVES_VIDEO.hindiTitle}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs">
                    ⏱ Duration: {DEMONSTRATIVES_VIDEO.duration}
                  </span>
                  <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs">
                    🎓 CEFR Level: A1 Beginner
                  </span>
                  <span className="rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-1 text-[11px] font-bold backdrop-blur-xs">
                    ✓ Near/Far + One/Many + 20 MCQs
                  </span>
                </div>
              </div>
            </div>

            <p className="mt-3 text-xs text-student-muted italic">
              💡 Tip: Click any speaker icon below to listen to the accurate spoken English pronunciation!
            </p>
          </section>
        )}

        {/* ══════════════════════════════════════════════════════════════
            SECTION 2: MEANING AND USES
        ══════════════════════════════════════════════════════════════ */}
        {(activeTab === 'all' || activeTab === 'meanings') && (
          <section className="space-y-6">
            {/* Overview / Introduction Card */}
            <div className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2.5 border-b border-slate-100 pb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-student-soft text-student-primary">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-student-ink">
                    This, That, These, Those (यह, वह, ये, वे)
                  </h3>
                  <p className="text-xs text-student-muted">
                    This, That, These और Those को Demonstrative Pronouns (संकेतवाचक सर्वनाम) कहते हैं। इनका प्रयोग किसी व्यक्ति, वस्तु या चीज़ की ओर इशारा करने के लिए किया जाता है।
                  </p>
                </div>
              </div>

              {/* 4 Core Demonstrative Cards */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {DEMONSTRATIVE_MEANINGS.map((item, idx) => (
                  <div
                    key={item.word}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-card hover:shadow-md transition-all hover:border-student-primary"
                  >
                    <div>
                      {/* Top Header */}
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                        <div className="flex items-center gap-2">
                          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-student-primary text-sm font-black text-white shadow-card">
                            #{idx + 1}
                          </span>
                          <div>
                            <span className="text-base font-black text-student-ink">
                              {item.word}
                            </span>
                            <span className="block text-xs font-bold text-student-primary">
                              ({item.hindiMeaning})
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => speakText(item.exampleEn, `mean_${item.word}`)}
                          className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-student-primary hover:bg-student-soft transition-all cursor-pointer"
                          title="Listen"
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      </div>

                      {/* Distance & Count Badges */}
                      <div className="flex items-center gap-1.5 mb-2.5">
                        <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                          item.distance === 'Near' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {item.distance} ({item.distanceHi})
                        </span>
                        <span className="rounded-md bg-student-soft text-student-primary px-2 py-0.5 text-[10px] font-bold">
                          {item.countHi}
                        </span>
                      </div>

                      {/* Hindi Description */}
                      <p className="text-xs text-slate-600 mb-3 leading-relaxed">
                        {item.descriptionHi}
                      </p>

                      {/* Example */}
                      <div className="rounded-xl border border-slate-100 bg-slate-50 p-2.5 text-xs">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">
                          Example:
                        </span>
                        <p className="font-extrabold text-student-ink">{item.exampleEn}</p>
                        <p className="text-[11px] text-slate-500">{item.exampleHi}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════════════════════════════
            SECTION 3: EASY RULES & EXAMPLES
        ══════════════════════════════════════════════════════════════ */}
        {(activeTab === 'all' || activeTab === 'rules') && (
          <section className="space-y-6">
            {/* Easy Rules Table */}
            <div className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-sm space-y-5">
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-student-soft text-student-primary">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-student-ink">
                    2. Easy Rules (आसान नियम)
                  </h3>
                  <p className="text-xs text-student-muted">
                    दूरी (Distance) और संख्या (Number) के आधार पर सही शब्द चुनें।
                  </p>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 font-bold text-student-ink uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Word (शब्द)</th>
                      <th className="px-4 py-3">Distance (दूरी)</th>
                      <th className="px-4 py-3">Number (संख्या)</th>
                      <th className="px-4 py-3">Helping Verb</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {EASY_RULES.map((rule) => (
                      <tr key={rule.word} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-4 py-3 font-extrabold text-student-primary text-sm">
                          {rule.word}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-md px-2.5 py-1 font-bold text-xs ${
                              rule.distance === 'Near'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {rule.distance} ({rule.distanceHi})
                          </span>
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-700">
                          {rule.number} ({rule.numberHi})
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-md px-2.5 py-1 font-extrabold text-xs ${
                              rule.helpingVerb === 'Is'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-student-soft text-student-primary'
                            }`}
                          >
                            {rule.helpingVerb}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Remember Pairs Card */}
              <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/70 p-4 sm:p-5">
                <div className="flex items-center gap-2 mb-2 text-amber-900 font-extrabold text-sm">
                  <Info className="h-4 w-4 text-amber-700" />
                  <span>Remember (याद रखें): Demonstrative + Verb Pairing</span>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-4">
                  {REMEMBER_PAIRS.map((pair, pIdx) => (
                    <div
                      key={pIdx}
                      className="rounded-xl border border-amber-200 bg-white p-3 shadow-card text-center"
                    >
                      <p className="font-black text-student-primary text-sm">{pair.pair}</p>
                      <p className="text-[11px] text-slate-600 mt-0.5">{pair.en}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Examples List */}
            <div className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-student-ink">
                    3. Examples (उदाहरण)
                  </h3>
                  <p className="text-xs text-student-muted">
                    दैनिक जीवन में This, That, These, Those के व्यावहारिक वाक्य सुनें और अभ्यास करें।
                  </p>
                </div>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {DEMONSTRATIVE_EXAMPLES.map((ex, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 flex items-center justify-between gap-3 text-xs shadow-card hover:bg-slate-50 transition-all"
                  >
                    <div>
                      <span className="font-extrabold text-student-ink text-sm block">
                        {ex.en}
                      </span>
                      <span className="text-slate-500 mt-0.5 block">{ex.hi}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakText(ex.en, `ex_${idx}`)}
                      className="rounded-lg bg-white border border-slate-200 p-2 text-student-primary hover:bg-student-soft cursor-pointer shrink-0"
                      title="Listen"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════════════════════════════
            SECTION 4: PAGINATED QUIZ (20 MCQS)
        ══════════════════════════════════════════════════════════════ */}
        {(activeTab === 'all' || activeTab === 'quiz') && (
          <section className="rounded-2xl border-2 border-student-border bg-white p-5 sm:p-6 shadow-sm space-y-6">
            {/* Quiz Top Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <ListChecks className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-student-ink">
                    Practice Exercise – 20 MCQs (Paginated Quiz)
                  </h3>
                  <p className="text-xs text-student-muted">
                    Choose the correct answer. (सही उत्तर चुनें।)
                  </p>
                </div>
              </div>

              {/* Progress status */}
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className="text-xs font-bold text-student-ink">
                    {answeredCount} / {totalQuestions} answered
                  </span>
                  <div className="mt-1 h-2 w-32 overflow-hidden rounded-full bg-slate-100 border border-slate-200">
                    <div
                      className="h-full bg-gradient-to-r from-student-primary to-emerald-500 transition-all duration-300"
                      style={{ width: `${(answeredCount / totalQuestions) * 100}%` }}
                    />
                  </div>
                </div>

                {!quizSubmitted ? (
                  <button
                    type="button"
                    onClick={handleSubmitQuiz}
                    disabled={answeredCount === 0}
                    className="flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover transition-all shadow-sm cursor-pointer disabled:opacity-40"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Submit Quiz</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleRetakeQuiz}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-student-ink hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Retake Quiz</span>
                  </button>
                )}
              </div>
            </div>

            {/* ── QUESTION JUMPER PILLS (1 to 20) ── */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Question Navigator (प्रश्न सूची):
                </span>
                <span className="text-[11px] text-slate-500">
                  Click any number to jump to that question
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {DEMONSTRATIVE_QUIZ_QUESTIONS.map((q, idx) => {
                  const isCurrent = idx === currentQuestionIdx;
                  const isAnswered = !!userAnswers[q.id];
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        stopAudio();
                        setCurrentQuestionIdx(idx);
                      }}
                      className={`h-8 w-8 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center ${
                        isCurrent
                          ? 'ring-2 ring-student-primary bg-student-primary text-white shadow-xs'
                          : isAnswered
                          ? 'bg-emerald-600 text-white shadow-card'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                      title={`Question ${q.id}: ${isAnswered ? 'Answered' : 'Unanswered'}`}
                    >
                      {q.id}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ── ACTIVE QUESTION CARD ── */}
            {activeQuestion && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5 sm:p-6 shadow-card">
                {/* Question Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-white border border-slate-200 px-3 py-1 text-xs font-black text-student-primary shadow-card">
                      Q{activeQuestion.id} of {totalQuestions}
                    </span>
                    <span className="rounded-lg bg-blue-100 text-blue-800 border border-blue-200 px-2.5 py-1 text-[11px] font-extrabold">
                      Single Choice (सही उत्तर चुनें)
                    </span>
                  </div>

                  {/* Audio Listen Question Button */}
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        `${activeQuestion.questionEn}. Options: ${activeQuestion.options
                          .map((o) => `${o.id}: ${o.text}`)
                          .join(', ')}`,
                        `q_${activeQuestion.id}`
                      )
                    }
                    className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-student-ink hover:bg-slate-100 transition-all shadow-card cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-student-primary" />
                    <span>Listen Question</span>
                  </button>
                </div>

                {/* Question Text */}
                <div className="mb-5 space-y-1">
                  <h4 className="text-base sm:text-lg font-extrabold text-student-ink leading-snug">
                    {activeQuestion.questionEn}
                  </h4>
                  <p className="text-sm text-slate-600 font-medium">{activeQuestion.questionHi}</p>
                </div>

                {/* Options List */}
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {activeQuestion.options.map((opt) => {
                    const isSelected = userAnswers[activeQuestion.id] === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={quizSubmitted}
                        onClick={() => handleSelectOption(activeQuestion.id, opt.id)}
                        className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'border-student-primary bg-student-soft/80 text-student-ink shadow-xs ring-1 ring-student-primary'
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/80 text-student-ink'
                        }`}
                      >
                        {/* Selector check/circle badge */}
                        <div
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-black transition-all ${
                            isSelected
                              ? 'bg-student-primary text-white'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}
                        >
                          {isSelected ? <Check className="h-4 w-4" /> : opt.id}
                        </div>

                        <div className="flex-1">
                          <span className="font-bold text-sm">{opt.text}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* ── PAGINATION CONTROLS ── */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-4">
                  <button
                    type="button"
                    disabled={currentQuestionIdx === 0}
                    onClick={() => {
                      stopAudio();
                      setCurrentQuestionIdx((prev) => Math.max(0, prev - 1));
                    }}
                    className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-student-ink hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Previous Question</span>
                  </button>

                  <div className="text-xs text-slate-500 font-medium">
                    Question {currentQuestionIdx + 1} of {totalQuestions}
                  </div>

                  {currentQuestionIdx < totalQuestions - 1 ? (
                    <button
                      type="button"
                      onClick={() => {
                        stopAudio();
                        setCurrentQuestionIdx((prev) =>
                          Math.min(totalQuestions - 1, prev + 1)
                        );
                      }}
                      className="flex items-center gap-1 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover transition-all shadow-xs cursor-pointer"
                    >
                      <span>Next Question</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  ) : !quizSubmitted ? (
                    <button
                      type="button"
                      onClick={handleSubmitQuiz}
                      className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition-all shadow-sm cursor-pointer"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Submit Quiz</span>
                    </button>
                  ) : null}
                </div>
              </div>
            )}

            {/* ══════════════════════════════════════════════════════════════
                SUBMITTED EVALUATION & RESULTS REVIEW
            ══════════════════════════════════════════════════════════════ */}
            {quizSubmitted && (
              <div className="space-y-6 pt-4 border-t border-slate-100">
                {/* Result Hero Banner */}
                <div className="rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-student-primary p-6 text-white shadow-md">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-xs text-white">
                        <Award className="h-8 w-8" />
                      </div>
                      <div>
                        <span className="text-xs font-bold tracking-wider uppercase text-emerald-200">
                          Quiz Results &amp; Evaluation
                        </span>
                        <h4 className="text-xl sm:text-2xl font-black">
                          You Scored {currentScore} of {totalQuestions} Points ({percentage}%)!
                        </h4>
                        <p className="text-xs text-emerald-100 mt-0.5">
                          {percentage >= 80
                            ? '🌟 Outstanding! You have mastered This, That, These, and Those.'
                            : percentage >= 60
                            ? '👏 Well done! Good command of Demonstrative Pronouns. Review any mistakes below.'
                            : '📚 Keep practicing! Read the Answer Key below to master distance and quantity rules.'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                      <button
                        type="button"
                        onClick={handleRetakeQuiz}
                        className="flex items-center gap-1.5 rounded-xl bg-white/20 px-4 py-2 text-xs font-bold text-white hover:bg-white/30 transition-all backdrop-blur-xs"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Try Again</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleSaveAndExit}
                        className="flex items-center gap-1.5 rounded-xl bg-white px-5 py-2 text-xs font-black text-emerald-900 hover:bg-emerald-50 transition-all shadow-md cursor-pointer"
                      >
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        <span>Save &amp; Quit (मार्क डन)</span>
                      </button>
                      <NextLessonButton onBeforeNavigate={handleSaveAndExit} />
                    </div>
                  </div>
                </div>

                {/* Comprehensive Answer Review List */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h4 className="text-sm font-extrabold text-student-ink">
                      Comprehensive Answer Key &amp; Explanations (उत्तरमाला एवं व्याख्या)
                    </h4>
                    <span className="text-xs font-bold text-slate-500">
                      {currentScore} / {totalQuestions} Correct
                    </span>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {DEMONSTRATIVE_QUIZ_QUESTIONS.map((q) => {
                      const studentAns = userAnswers[q.id];
                      const isCorrect = studentAns === q.correctAnswer;
                      const correctOpt = q.options.find((o) => o.id === q.correctAnswer);
                      const studentOpt = q.options.find((o) => o.id === studentAns);

                      return (
                        <div
                          key={q.id}
                          className={`rounded-xl border p-3.5 text-xs transition-all ${
                            isCorrect
                              ? 'border-emerald-300 bg-emerald-50/40'
                              : 'border-rose-300 bg-rose-50/40'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 mb-1.5">
                            <span className="font-bold text-student-ink">
                              Q{q.id}. {q.questionEn}
                            </span>
                            <span
                              className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-black uppercase ${
                                isCorrect
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-rose-600 text-white'
                              }`}
                            >
                              {isCorrect ? '✓ Correct' : '✗ Incorrect'}
                            </span>
                          </div>

                          <p className="text-[11px] text-slate-500 mb-2">{q.questionHi}</p>

                          <div className="space-y-1 rounded-lg bg-white p-2 border border-slate-100">
                            <div className="flex items-center justify-between">
                              <span className="text-slate-500">Your Answer:</span>
                              <span
                                className={`font-bold ${
                                  isCorrect ? 'text-emerald-700' : 'text-rose-700'
                                }`}
                              >
                                {studentAns
                                  ? `${studentAns} – ${studentOpt?.text || ''}`
                                  : '(Unanswered)'}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-slate-500">Correct Answer:</span>
                              <span className="font-extrabold text-emerald-800">
                                {q.correctAnswer} – {correctOpt?.text}
                              </span>
                            </div>
                            <div className="pt-1 border-t border-slate-100 text-[11px] text-slate-600">
                              <span className="font-semibold text-slate-700">Explanation: </span>
                              {q.explanationEn} ({q.explanationHi})
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}


type DemonstrativesA1LessonViewBlocks = DemonstrativesA1DataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function DemonstrativesA1LessonView(props: DemonstrativesA1LessonViewProps) {
  return (
    <LessonContentGate<DemonstrativesA1LessonViewBlocks> lessonKey="a1_u04_demonstratives">
      {(content) => <DemonstrativesA1LessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
