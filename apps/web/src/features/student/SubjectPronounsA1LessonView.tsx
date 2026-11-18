import { useState, useRef, useEffect } from 'react';
import { NextLessonButton } from './LessonSaveExitFooter';
import {
  ArrowLeft,
  Volume2,
  Sparkles,
  BookOpen,
  Video as VideoIcon,
  CheckCircle2,
  RotateCcw,
  Award,
  ListChecks,
  Check,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  Info,
  UserCheck,
  CheckSquare,
  Square,
  Layers,
} from 'lucide-react';
import {
  SUBJECT_PRONOUNS_VIDEO,
  WHAT_IS_SUBJECT_PRONOUN,
  SUBJECT_PRONOUN_TYPES,
  SUBJECT_PRONOUN_RULES,
  REMEMBER_POINTS,
  PAGINATED_QUIZ_QUESTIONS,
  type PaginatedQuizQuestion,
} from './subjectPronounsA1Data';

interface SubjectPronounsA1LessonViewProps {
  onBackToDashboard: () => void;
  onLessonCompleted?: (score: number, total: number) => void;
  studentId?: string;
  studentName?: string;
  initialMode?: 'study' | 'assessment';
}

export function SubjectPronounsA1LessonView({
  onBackToDashboard,
  onLessonCompleted,
  studentId,
  studentName,
  initialMode = 'study',
}: SubjectPronounsA1LessonViewProps) {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'all' | 'video' | 'concept' | 'rules' | 'quiz'>(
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
  const [userAnswers, setUserAnswers] = useState<Record<number, string[]>>({});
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
  const handleSelectOption = (question: PaginatedQuizQuestion, optionId: string) => {
    if (quizSubmitted) return;

    setUserAnswers((prev) => {
      const currentSelected = prev[question.id] || [];
      if (question.isMultiSelect) {
        // Toggle selection for multi-select
        const alreadySelected = currentSelected.includes(optionId);
        const updated = alreadySelected
          ? currentSelected.filter((id) => id !== optionId)
          : [...currentSelected, optionId];
        return { ...prev, [question.id]: updated };
      } else {
        // Single selection
        return { ...prev, [question.id]: [optionId] };
      }
    });
  };

  // Calculate score
  const calculateScore = () => {
    let score = 0;
    PAGINATED_QUIZ_QUESTIONS.forEach((q) => {
      const studentAnswers = userAnswers[q.id] || [];
      if (q.isMultiSelect) {
        // Check if student selected exact same set as correct answers
        const correctSet = new Set(q.correctAnswers);
        const studentSet = new Set(studentAnswers);
        if (
          correctSet.size === studentSet.size &&
          [...correctSet].every((ans) => studentSet.has(ans))
        ) {
          score++;
        }
      } else {
        if (studentAnswers.length === 1 && studentAnswers[0] === q.correctAnswers[0]) {
          score++;
        }
      }
    });
    return score;
  };

  const totalQuestions = PAGINATED_QUIZ_QUESTIONS.length;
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

  // Check how many questions are answered
  const answeredCount = PAGINATED_QUIZ_QUESTIONS.filter(
    (q) => (userAnswers[q.id] || []).length > 0
  ).length;

  const activeQuestion = PAGINATED_QUIZ_QUESTIONS[currentQuestionIdx];

  return (
    <main className="flex-1 overflow-y-auto bg-[#f8fafc] pb-24">
      {/* ── STICKY TOP HEADER BAR ── */}
      <header className="sticky top-0 z-20 border-b border-[#e7e9ef] bg-white/95 px-4 py-3 backdrop-blur-md shadow-2xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                stopAudio();
                onBackToDashboard();
              }}
              className="flex items-center gap-1.5 rounded-xl border border-[#e7e9ef] bg-white px-3 py-1.5 text-xs font-bold text-[#202438] hover:bg-slate-50 transition-all shadow-2xs cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Dashboard</span>
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-[#eeedff] px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#5555d9] uppercase">
                  A1 Foundation · Unit 4
                </span>
                <span className="text-xs text-[#73798b]">Building First Sentences</span>
              </div>
              <h1 className="text-base font-black tracking-tight text-[#202438] sm:text-lg">
                Subject Pronouns (कर्ता सर्वनाम) Masterclass
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Audio Speed Selector */}
            <div className="hidden items-center gap-1 rounded-xl border border-[#e7e9ef] bg-slate-50 p-1 text-[11px] font-semibold text-[#5a6072] sm:flex">
              <span className="px-1 text-[10px] text-muted-foreground uppercase">Audio Speed:</span>
              {(['0.75×', '1×', '1.25×'] as const).map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => setAudioSpeed(speed)}
                  className={`rounded-lg px-2 py-0.5 transition-all ${
                    audioSpeed === speed
                      ? 'bg-white font-bold text-[#5555d9] shadow-2xs'
                      : 'hover:text-[#202438]'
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
              className="flex items-center gap-1.5 rounded-xl bg-[#31835f] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#276e4f] transition-all shadow-sm cursor-pointer shrink-0"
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
            { id: 'concept', label: '2. Concept & 7 Pronouns (सर्वनाम प्रकार)' },
            { id: 'rules', label: '3. Helping Verbs Rules (Am/Is/Are नियम)' },
            { id: 'quiz', label: '4. Paginated Quiz (20 प्रश्न क्विज़)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`rounded-lg px-3 py-1.5 font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#5555d9] text-white shadow-xs'
                  : 'text-[#5a6072] hover:bg-slate-100 hover:text-[#202438]'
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
          <section className="rounded-2xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-sm">
            <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eeedff] text-[#5555d9]">
                  <VideoIcon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#202438]">
                    Subject Pronouns Masterclass (विषय सर्वनाम वीडियो क्लास)
                  </h3>
                  <p className="text-xs text-[#73798b]">
                    Watch the instructor explain the 7 subject pronouns, rules, and example sentences.
                  </p>
                </div>
              </div>

              {/* Playback speed selector */}
              <div className="flex items-center gap-1.5 self-start sm:self-auto">
                <span className="text-[11px] font-semibold text-[#73798b]">Video Speed:</span>
                {[0.75, 1, 1.25, 1.5].map((speed) => (
                  <button
                    key={speed}
                    type="button"
                    onClick={() => handleVideoSpeedChange(speed)}
                    className={`rounded-md px-2 py-0.5 text-xs font-bold transition-all ${
                      videoPlaybackRate === speed
                        ? 'bg-[#5555d9] text-white'
                        : 'bg-slate-100 text-[#5a6072] hover:bg-slate-200'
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
                {SUBJECT_PRONOUNS_VIDEO.videoUrl ? (
                  <source src={SUBJECT_PRONOUNS_VIDEO.videoUrl} type="video/mp4" />
                ) : null}
                Your browser does not support the video tag.
              </video>

              {/* Masterclass visual overlay placeholder when video has no stream */}
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-tr from-slate-950 via-slate-900 to-indigo-950 p-6 text-center">
                <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#5555d9]/30 text-white shadow-lg backdrop-blur-md border border-white/20">
                  <VideoIcon className="h-8 w-8 text-[#a5a4ff]" />
                </div>
                <span className="rounded-full bg-[#5555d9] px-3 py-1 text-[11px] font-bold tracking-wide uppercase text-white shadow-xs">
                  English Masterclass · Subject Pronouns
                </span>
                <h4 className="mt-3 text-xl font-black text-white sm:text-2xl">
                  {SUBJECT_PRONOUNS_VIDEO.title}
                </h4>
                <p className="mt-1 max-w-xl text-xs text-slate-300 sm:text-sm">
                  {SUBJECT_PRONOUNS_VIDEO.hindiTitle}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs">
                    ⏱ Duration: {SUBJECT_PRONOUNS_VIDEO.duration}
                  </span>
                  <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs">
                    🎓 CEFR Level: A1 Beginner
                  </span>
                  <span className="rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-1 text-[11px] font-bold backdrop-blur-xs">
                    ✓ 7 Core Pronouns + 20 Quiz Questions
                  </span>
                </div>
              </div>
            </div>

            <p className="mt-3 text-xs text-[#73798b] italic">
              💡 Tip: Click any speaker icon below to listen to the accurate American English pronunciation for words and sentences!
            </p>
          </section>
        )}

        {/* ══════════════════════════════════════════════════════════════
            SECTION 2: WHAT IS A SUBJECT PRONOUN?
        ══════════════════════════════════════════════════════════════ */}
        {(activeTab === 'all' || activeTab === 'concept') && (
          <section className="space-y-6">
            <div className="rounded-2xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2.5 border-b border-slate-100 pb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#202438]">
                    1. What is a Subject Pronoun? (Subject Pronoun क्या होता है?)
                  </h3>
                  <p className="text-xs text-[#73798b]">
                    Definition, explanation and practical transformation example
                  </p>
                </div>
              </div>

              {/* Definition Box */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-indigo-100 bg-[#f8f9ff] p-4">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-800">
                      English Explanation:
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        speakText(WHAT_IS_SUBJECT_PRONOUN.explanationEn, 'def_en')
                      }
                      className="flex items-center gap-1 rounded-md bg-white px-2 py-1 text-[11px] font-bold text-indigo-700 shadow-2xs hover:bg-indigo-50"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>Listen</span>
                    </button>
                  </div>
                  <p className="text-sm font-semibold text-[#202438] leading-relaxed">
                    {WHAT_IS_SUBJECT_PRONOUN.explanationEn}
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-100 bg-[#f4fcf7] p-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 block mb-1.5">
                    हिंदी में व्याख्या:
                  </span>
                  <p className="text-sm font-semibold text-[#202438] leading-relaxed">
                    {WHAT_IS_SUBJECT_PRONOUN.explanationHi}
                  </p>
                </div>
              </div>

              {/* Transformation Example Card */}
              <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-black uppercase tracking-wider text-[#5555d9]">
                    Example (उदाहरण) – Step-by-Step Replacement:
                  </h4>
                  <button
                    type="button"
                    onClick={() =>
                      speakText('Rahul is a boy. Rahul is happy. He is happy.', 'ex_all')
                    }
                    className="flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs font-bold text-[#202438] shadow-2xs hover:bg-slate-100"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-[#5555d9]" />
                    <span>Listen All</span>
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-2xs">
                    <span className="text-[10px] font-bold uppercase text-slate-400">Step 1</span>
                    <p className="text-sm font-bold text-[#202438] mt-0.5">Rahul is a boy.</p>
                    <p className="text-xs text-slate-500">राहुल एक लड़का है।</p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-2xs">
                    <span className="text-[10px] font-bold uppercase text-slate-400">Step 2</span>
                    <p className="text-sm font-bold text-[#202438] mt-0.5">Rahul is happy.</p>
                    <p className="text-xs text-slate-500">राहुल खुश है।</p>
                  </div>

                  <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-3 shadow-2xs">
                    <span className="text-[10px] font-bold uppercase text-indigo-700">Step 3: Replacement</span>
                    <p className="text-xs font-bold text-indigo-950 mt-0.5">Replace Rahul with He.</p>
                    <p className="text-xs text-indigo-800">राहुल की जगह He लिखें।</p>
                  </div>

                  <div className="rounded-xl border-2 border-emerald-400 bg-emerald-50/70 p-3 shadow-2xs">
                    <span className="text-[10px] font-bold uppercase text-emerald-700">Result (परिणाम)</span>
                    <p className="text-sm font-black text-emerald-950 mt-0.5">He is happy.</p>
                    <p className="text-xs text-emerald-800">वह खुश है।</p>
                  </div>
                </div>

                <div className="mt-3 rounded-xl bg-white p-3 border border-slate-200 text-xs">
                  <p className="font-bold text-[#202438]">
                    {WHAT_IS_SUBJECT_PRONOUN.example.conclusionEn}
                  </p>
                  <p className="text-[#5a6072] mt-0.5">
                    {WHAT_IS_SUBJECT_PRONOUN.example.conclusionHi}
                  </p>
                </div>
              </div>
            </div>

            {/* ══════════════════════════════════════════════════════════════
                SECTION 3: 7 TYPES OF SUBJECT PRONOUNS
            ══════════════════════════════════════════════════════════════ */}
            <div className="rounded-2xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
                    <UserCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-[#202438]">
                      2. Types of Subject Pronouns (Subject Pronouns के प्रकार)
                    </h3>
                    <p className="text-xs text-[#73798b]">
                      There are 7 main Subject Pronouns in English: I, We, You, He, She, It, They.
                    </p>
                  </div>
                </div>
              </div>

              {/* 7 Interactive Pronoun Cards Grid */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {SUBJECT_PRONOUN_TYPES.map((item, idx) => (
                  <div
                    key={item.pronoun}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs hover:shadow-md transition-all hover:border-[#5555d9]"
                  >
                    <div>
                      {/* Top Header */}
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                        <div className="flex items-center gap-2">
                          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5555d9] text-base font-black text-white shadow-2xs">
                            {item.pronoun}
                          </span>
                          <div>
                            <span className="text-sm font-extrabold text-[#202438]">
                              {item.hindiMeaning}
                            </span>
                            <span className="block text-[10px] text-[#73798b]">
                              Pronoun #{idx + 1}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => speakText(item.pronoun, `pro_${item.pronoun}`)}
                          className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-[#5555d9] hover:bg-[#eeedff] transition-all cursor-pointer"
                          title={`Listen to '${item.pronoun}'`}
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      </div>

                      {/* Explanation */}
                      <div className="space-y-1 text-xs mb-3">
                        <p className="font-semibold text-slate-800">{item.usageEn}</p>
                        <p className="text-slate-500">{item.usageHi}</p>
                      </div>

                      {/* Examples */}
                      <div className="rounded-xl bg-slate-50 p-2.5 space-y-2 border border-slate-100">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                          Examples (उदाहरण):
                        </span>
                        {item.examples.map((ex, eIdx) => (
                          <div
                            key={eIdx}
                            className="flex items-center justify-between gap-2 text-xs"
                          >
                            <div>
                              <span className="font-bold text-[#202438]">{ex.en}</span>
                              <span className="block text-[11px] text-slate-500">{ex.hi}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => speakText(ex.en, `ex_${item.pronoun}_${eIdx}`)}
                              className="text-slate-400 hover:text-[#5555d9] p-1 cursor-pointer shrink-0"
                              title="Listen"
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════════════════════════════
            SECTION 3: RULES & HELPING VERBS TABLE
        ══════════════════════════════════════════════════════════════ */}
        {(activeTab === 'all' || activeTab === 'rules') && (
          <section className="rounded-2xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-sm space-y-5">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                <Award className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#202438]">
                  3. Important Rules: Subject Pronouns &amp; Helping Verbs
                </h3>
                <p className="text-xs text-[#73798b]">
                  Subject Pronoun के साथ कौन-सा Helping Verb (Am / Is / Are) आता है, सीखें।
                </p>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 font-bold text-[#202438] uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Subject Pronoun</th>
                    <th className="px-4 py-3">Helping Verb</th>
                    <th className="px-4 py-3">Hindi Meaning (अर्थ)</th>
                    <th className="px-4 py-3">Example Sentence</th>
                    <th className="px-4 py-3 text-right">Audio</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {SUBJECT_PRONOUN_RULES.map((row) => (
                    <tr key={row.pronoun} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3 font-extrabold text-[#5555d9] text-sm">
                        {row.pronoun}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-md px-2.5 py-1 font-bold text-xs ${
                            row.helpingVerb === 'Am'
                              ? 'bg-purple-100 text-purple-800'
                              : row.helpingVerb === 'Is'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {row.helpingVerb}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-700">{row.hindiMeaning}</td>
                      <td className="px-4 py-3 font-semibold text-[#202438]">
                        <span>{row.exampleEn}</span>
                        <span className="block text-[11px] text-slate-500 font-normal">
                          {row.exampleHi}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => speakText(row.exampleEn, `rule_${row.pronoun}`)}
                          className="rounded-lg bg-slate-100 p-1.5 text-slate-600 hover:bg-[#eeedff] hover:text-[#5555d9] cursor-pointer"
                          title="Listen"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Remember Points Alert Card */}
            <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/70 p-4 sm:p-5">
              <div className="flex items-center gap-2 mb-2 text-amber-900 font-extrabold text-sm">
                <Info className="h-4 w-4 text-amber-700" />
                <span>Remember (याद रखें): Golden Rules of Helping Verbs</span>
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                {REMEMBER_POINTS.map((pt, pIdx) => (
                  <div
                    key={pIdx}
                    className="rounded-xl border border-amber-200 bg-white p-3 shadow-2xs"
                  >
                    <p className="font-bold text-[#202438] text-xs">{pt.rule}</p>
                    <p className="text-[11px] text-amber-800 mt-0.5">{pt.en}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════════════════════════════
            SECTION 4: PAGINATED QUIZ (20 QUESTIONS)
        ══════════════════════════════════════════════════════════════ */}
        {(activeTab === 'all' || activeTab === 'quiz') && (
          <section id="assessment-section" data-assessment-section="true" className="rounded-2xl border-2 border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-sm space-y-6">
            {/* Quiz Top Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <ListChecks className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#202438]">
                    Subject Pronouns Paginated Quiz (20 Questions)
                  </h3>
                  <p className="text-xs text-[#73798b]">
                    Choose the correct answer for each question. Use Next / Previous or click the question numbers to navigate.
                  </p>
                </div>
              </div>

              {/* Progress status */}
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className="text-xs font-bold text-[#202438]">
                    {answeredCount} / {totalQuestions} Answered
                  </span>
                  <div className="mt-1 h-2 w-32 overflow-hidden rounded-full bg-slate-100 border border-slate-200">
                    <div
                      className="h-full bg-gradient-to-r from-[#5555d9] to-emerald-500 transition-all duration-300"
                      style={{ width: `${(answeredCount / totalQuestions) * 100}%` }}
                    />
                  </div>
                </div>

                {!quizSubmitted ? (
                  <button
                    type="button"
                    onClick={handleSubmitQuiz}
                    disabled={answeredCount === 0}
                    className="flex items-center gap-1.5 rounded-xl bg-[#5555d9] px-4 py-2 text-xs font-bold text-white hover:bg-[#4343c4] transition-all shadow-sm cursor-pointer disabled:opacity-40"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Submit Quiz</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleRetakeQuiz}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#202438] hover:bg-slate-50 transition-colors cursor-pointer"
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
                {PAGINATED_QUIZ_QUESTIONS.map((q, idx) => {
                  const isCurrent = idx === currentQuestionIdx;
                  const isAnswered = (userAnswers[q.id] || []).length > 0;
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
                          ? 'ring-2 ring-[#5555d9] bg-[#5555d9] text-white shadow-xs'
                          : isAnswered
                          ? 'bg-emerald-600 text-white shadow-2xs'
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
              <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5 sm:p-6 shadow-2xs">
                {/* Question Header & Type Badge */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-white border border-slate-200 px-3 py-1 text-xs font-black text-[#5555d9] shadow-2xs">
                      Question {activeQuestion.id} of {totalQuestions}
                    </span>
                    {activeQuestion.isMultiSelect ? (
                      <span className="rounded-lg bg-purple-100 text-purple-800 border border-purple-200 px-2.5 py-1 text-[11px] font-extrabold flex items-center gap-1">
                        <Layers className="h-3 w-3" />
                        <span>Multi-Select (एक से अधिक सही विकल्प चुनें)</span>
                      </span>
                    ) : (
                      <span className="rounded-lg bg-blue-100 text-blue-800 border border-blue-200 px-2.5 py-1 text-[11px] font-extrabold">
                        Single Choice (एक सही विकल्प)
                      </span>
                    )}
                  </div>

                  {/* Audio Listen Question Button */}
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        `${activeQuestion.questionEn}. Options: ${activeQuestion.options
                          .map((o) => `${o.id}: ${o.textEn}`)
                          .join(', ')}`,
                        `q_${activeQuestion.id}`
                      )
                    }
                    className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-[#202438] hover:bg-slate-100 transition-all shadow-2xs cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-[#5555d9]" />
                    <span>Listen Question</span>
                  </button>
                </div>

                {/* Question Text */}
                <div className="mb-5 space-y-1">
                  <h4 className="text-base sm:text-lg font-extrabold text-[#202438] leading-snug">
                    {activeQuestion.questionEn}
                  </h4>
                  <p className="text-sm text-slate-600 font-medium">{activeQuestion.questionHi}</p>
                </div>

                {/* Options List */}
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {activeQuestion.options.map((opt) => {
                    const isSelected = (userAnswers[activeQuestion.id] || []).includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={quizSubmitted}
                        onClick={() => handleSelectOption(activeQuestion, opt.id)}
                        className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#5555d9] bg-[#eeedff]/80 text-[#202438] shadow-xs ring-1 ring-[#5555d9]'
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/80 text-[#3b4154]'
                        }`}
                      >
                        {/* Selector check/circle badge */}
                        <div
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-black transition-all ${
                            isSelected
                              ? 'bg-[#5555d9] text-white'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}
                        >
                          {activeQuestion.isMultiSelect ? (
                            isSelected ? (
                              <Check className="h-4 w-4" />
                            ) : (
                              opt.id
                            )
                          ) : (
                            opt.id
                          )}
                        </div>

                        <div className="flex-1">
                          <span className="font-bold text-sm">{opt.textEn}</span>
                          {opt.textHi && (
                            <span className="block text-xs text-slate-500">{opt.textHi}</span>
                          )}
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
                    className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#202438] hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-40"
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
                      className="flex items-center gap-1 rounded-xl bg-[#5555d9] px-4 py-2 text-xs font-bold text-white hover:bg-[#4343c4] transition-all shadow-xs cursor-pointer"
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
                <div className="rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-700 p-6 text-white shadow-md">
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
                            ? '🌟 Outstanding! You have mastered English Subject Pronouns and Helping Verbs.'
                            : percentage >= 60
                            ? '👏 Well done! You have a good understanding. Review the explanations below.'
                            : '📚 Keep practicing! Review the Answer Key below to master all rules.'}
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
                    <h4 className="text-sm font-extrabold text-[#202438]">
                      Comprehensive Answer Key &amp; Explanations (उत्तरमाला एवं व्याख्या)
                    </h4>
                    <span className="text-xs font-bold text-slate-500">
                      {currentScore} / {totalQuestions} Correct
                    </span>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {PAGINATED_QUIZ_QUESTIONS.map((q) => {
                      const studentAns = userAnswers[q.id] || [];
                      let isCorrect = false;

                      if (q.isMultiSelect) {
                        const correctSet = new Set(q.correctAnswers);
                        const studentSet = new Set(studentAns);
                        isCorrect =
                          correctSet.size === studentSet.size &&
                          [...correctSet].every((a) => studentSet.has(a));
                      } else {
                        isCorrect =
                          studentAns.length === 1 && studentAns[0] === q.correctAnswers[0];
                      }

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
                            <span className="font-bold text-[#202438]">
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
                                {studentAns.length > 0
                                  ? studentAns.join(', ')
                                  : '(Unanswered)'}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-slate-500">Correct Answer:</span>
                              <span className="font-extrabold text-emerald-800">
                                {q.correctAnswers.join(', ')}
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

