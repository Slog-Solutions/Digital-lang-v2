import { useState, useRef, useEffect, useId } from 'react';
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
  XCircle,
  Clock3,
  Send,
  Check,
  Lightbulb,
  Award,
  PenTool,
  AlertCircle,
  HelpCircle,
  GraduationCap,
  Target,
  UserCheck,
  Building2,
  Trees,
  Home,
  MessageSquare,
  ChevronRight,
  Filter,
  History,
} from 'lucide-react';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/a2_u03_describing_people).
// Original import, kept for reference:
// import {
//   DESCRIBING_PEOPLE_PLACES_DATA,
//   type DescribingVisualCard,
//   type VocabWord,
//   type DescribingParagraph,
//   type SentenceStructureRule,
//   type DescribingMCQQuestion,
// } from './describingPeoplePlacesData';
import { studentTelemetry } from '../../lib/student-telemetry';
import {
  buildWrittenSubmissionDetails,
  openGrammarAttemptHistory,
  recordExerciseAttempt,
  getActiveLessonDurationSeconds,
  formatDurationCompact,
} from './resultTracker';
import { VideoFavouriteButton } from './VideoFavouriteButton';
import { LessonContentGate } from './content/LessonContentGate';
import type { DescribingVisualCard, VocabWord, DescribingParagraph, SentenceStructureRule, DescribingMCQQuestion, DescribingPeoplePlacesDataContent } from './content/types/describingPeoplePlacesData';

interface DescribingPeoplePlacesLessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
}

function DescribingPeoplePlacesLessonViewContent({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
  content,
}: DescribingPeoplePlacesLessonViewProps & { content: DescribingPeoplePlacesLessonViewBlocks }) {
  const { DESCRIBING_PEOPLE_PLACES_DATA } = content;
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'all' | 'video' | 'people' | 'places' | 'structures' | 'writing' | 'quiz'>('all');

  // Active lesson duration tracking
  const lessonOpenedAtRef = useRef<number>(Date.now());
  const [liveLessonSeconds, setLiveLessonSeconds] = useState<number>(() => {
    const active = getActiveLessonDurationSeconds();
    return active > 0 ? active : 1;
  });
  useEffect(() => {
    const iv = setInterval(() => {
      const active = getActiveLessonDurationSeconds();
      if (active > 0) {
        setLiveLessonSeconds(active);
      } else {
        setLiveLessonSeconds(Math.max(1, Math.round((Date.now() - lessonOpenedAtRef.current) / 1000)));
      }
    }, 1000);
    return () => clearInterval(iv);
  }, []);

  // Audio / Speech Synthesis state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [activeAudioText, setActiveAudioText] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<'1×' | '0.75×' | '1.25×'>('1×');

  // Video State
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoHasError, setVideoHasError] = useState(false);

  // Self Description State
  const storageKey = `lab_desc_self_${studentId || 'default'}`;
  const [selfDescriptionText, setSelfDescriptionText] = useState<string>(() => {
    try {
      return localStorage.getItem(storageKey) || '';
    } catch {
      return '';
    }
  });
  const [isSelfDescriptionSubmitted, setIsSelfDescriptionSubmitted] = useState<boolean>(() => {
    try {
      return localStorage.getItem(`${storageKey}_submitted`) === 'true';
    } catch {
      return false;
    }
  });
  const [selfDescFeedback, setSelfDescFeedback] = useState<string | null>(null);

  // Quiz State
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, 'A' | 'B' | 'C' | 'D'>>({});
  const [isQuizSubmitted, setIsQuizSubmitted] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [quizScore, setQuizScore] = useState<number | null>(null);
  const [timeRemainingSeconds, setTimeRemainingSeconds] = useState(10 * 60); // 10 minutes
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerStarted, setTimerStarted] = useState(false);
  const [wasAutoSubmitted, setWasAutoSubmitted] = useState(false);

  function handleStartQuiz() {
    setTimerStarted(true);
    setIsTimerRunning(true);
  }

  // Filter for Vocab lists
  const [vocabSearch, setVocabSearch] = useState('');

  // Stop TTS Audio
  function stopTTSAudio() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAudio(false);
    setActiveAudioText(null);
  }

  // Speak text with Web Speech API
  function playTTSAudio(text: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    if (activeAudioText === text && isPlayingAudio) {
      stopTTSAudio();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    const rate = audioSpeed === '0.75×' ? 0.75 : audioSpeed === '1.25×' ? 1.25 : 1.0;
    utterance.rate = rate;

    utterance.onstart = () => {
      setIsPlayingAudio(true);
      setActiveAudioText(text);
    };

    utterance.onend = () => {
      setIsPlayingAudio(false);
      setActiveAudioText(null);
    };

    utterance.onerror = () => {
      setIsPlayingAudio(false);
      setActiveAudioText(null);
    };

    window.speechSynthesis.speak(utterance);
  }

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function formatTimer(secs: number) {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins}:${s < 10 ? '0' : ''}${s}`;
  }

  function handleSelectAnswer(questionId: number, optionKey: 'A' | 'B' | 'C' | 'D') {
    if (isQuizSubmitted || !timerStarted) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionKey,
    }));
  }

  function handleQuizSubmitAuto() {
    evaluateQuiz();
  }

  function evaluateQuiz() {
    let score = 0;
    DESCRIBING_PEOPLE_PLACES_DATA.quiz.questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctAnswer) {
        score++;
      }
    });

    const total = DESCRIBING_PEOPLE_PLACES_DATA.quiz.totalQuestions;
    const percentage = Math.round((score / total) * 100);
    const grade = percentage >= 80 ? 'A (Mastery)' : percentage >= 60 ? 'B (Proficient)' : 'C (Needs Review)';

    setQuizScore(score);
    setIsQuizSubmitted(true);
    setShowSubmitModal(false);
    setIsTimerRunning(false);

    recordExerciseAttempt({
      spaceId: '03_level_a2_elementary',
      spaceName: 'Level A2 Elementary',
      unitName: 'Describing People and Places',
      topicName: 'Describing People & Places 10-Question Assessment',
      category: 'Descriptive Vocabulary & Adjectives',
      score,
      total,
      percentage,
      difficulty: 'A2 Elementary',
      cefrLevel: 'A2',
      timeSpentSeconds: 10 * 60 - timeRemainingSeconds || 90,
      weakAreas: DESCRIBING_PEOPLE_PLACES_DATA.quiz.questions
        .filter((q) => selectedAnswers[q.id] !== q.correctAnswer)
        .map((q) => q.question),
      recommendations: percentage >= 80 ? 'Mastery of appearance, personality, and location descriptors.' : 'Review adjective orders and place prepositions.',
      teacherNotes: `Describing people & places quiz completed: ${score}/${total} (${percentage}%). Grade: ${grade}.${wasAutoSubmitted ? ' (Auto-submitted: time expired)' : ''}`,
      errors: DESCRIBING_PEOPLE_PLACES_DATA.quiz.questions
        .filter((q) => selectedAnswers[q.id] !== q.correctAnswer)
        .map((q) => ({
          prompt: q.question,
          given: q.options[selectedAnswers[q.id]] || 'Not answered',
          correct: q.options[q.correctAnswer],
          explanation: q.explanation,
        })),
    });

    // Telemetry log for teacher report card
    studentTelemetry.log({
      kind: 'TEST_FINISH',
      title: 'Describing People & Places 10-Question Assessment',
      category: 'Describing People & Places',
      score,
      total,
      percentage,
      payload: {
        grade,
        module: '03_Level_A2_Elementary',
        autoSubmitted: wasAutoSubmitted,
      },
    });
  }

  // Timer countdown and auto-submit
  useEffect(() => {
    if (!isTimerRunning || isQuizSubmitted) return;

    if (timeRemainingSeconds <= 0) {
      setWasAutoSubmitted(true);
      evaluateQuiz();
      return;
    }

    const interval = setInterval(() => {
      setTimeRemainingSeconds((prev) => {
        if (prev <= 1) {
          setWasAutoSubmitted(true);
          evaluateQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerRunning, isQuizSubmitted, timeRemainingSeconds]);

  function handleResetQuiz() {
    setSelectedAnswers({});
    setIsQuizSubmitted(false);
    setQuizScore(null);
    setTimeRemainingSeconds(10 * 60);
    setIsTimerRunning(false);
    setTimerStarted(false);
    setWasAutoSubmitted(false);
  }

  function handleSaveAndQuit() {
    stopTTSAudio();
    if (onSaveAndExit) {
      onSaveAndExit();
    } else {
      onBackToDashboard();
    }
  }

  function handleNextLesson() {
    stopTTSAudio();
    if (onNextLesson) {
      onNextLesson();
    } else if (onSaveAndExit) {
      onSaveAndExit();
    } else {
      onBackToDashboard();
    }
  }

  function handleSaveSelfDescription() {
    if (!selfDescriptionText.trim()) return;
    try {
      localStorage.setItem(storageKey, selfDescriptionText);
      localStorage.setItem(`${storageKey}_submitted`, 'true');
    } catch {
      // storage unavailable
    }

    const words = selfDescriptionText.trim().split(/\s+/).length;
    const grammarDetails = buildWrittenSubmissionDetails({
      taskType: 'Self-Description Writing Practice',
      prompt: DESCRIBING_PEOPLE_PLACES_DATA.practiceWriting.prompts.join(' • '),
      submittedText: selfDescriptionText,
      extraImprovements:
        words < 25 ? ['Try expanding your self-description to at least 25–40 words with appearance and personality adjectives.'] : undefined,
    });

    const lengthPct = Math.min(100, Math.round((words / 30) * 100));
    const combinedPct = Math.min(
      100,
      Math.round(grammarDetails.report.overallScore * 0.65 + lengthPct * 0.35)
    );
    const score = Math.max(1, Math.min(20, Math.round((combinedPct / 100) * 20)));
    const pct = Math.round((score / 20) * 100);
    const grade =
      pct >= 85
        ? 'A (Mastery)'
        : pct >= 70
          ? 'B (Proficient)'
          : pct >= 50
            ? 'C (Developing)'
            : 'Needs Practice';

    setIsSelfDescriptionSubmitted(true);
    setSelfDescFeedback(
      `Submitted! Score: ${score}/20 (${pct}% · Accuracy: ${grammarDetails.report.accuracyPercentage}%) — Saved in Grammar & Test Bank → Attempt History.`
    );

    recordExerciseAttempt({
      spaceId: '03_level_a2_elementary',
      spaceName: 'A2 Elementary',
      unitName: 'Describing People And Places',
      topicName: 'Describing People & Places — Self-Description Writing',
      category: 'Writing Task',
      score,
      total: 20,
      percentage: pct,
      grade,
      difficulty: 'A2 Elementary',
      cefrLevel: 'A2',
      timeSpentSeconds: 120,
      paperType: 'comprehension',
      errors: grammarDetails.errors,
      weakAreas: grammarDetails.writtenSubmission.improvements?.slice(0, 4) || [],
      recommendations:
        grammarDetails.writtenSubmission.strengths?.join(' ') ||
        'Use rich adjectives for physical traits, personality, and hobbies.',
      teacherNotes: `Self-description writing submitted (${words} words, ${grammarDetails.report.accuracyPercentage}% grammar accuracy, ${score}/20 marks).`,
      writtenSubmission: grammarDetails.writtenSubmission,
    });

    studentTelemetry.log({
      kind: 'ACTIVITY_FINISH',
      title: 'Describe Yourself Writing Practice',
      category: 'Writing Task',
      score: pct,
      total: 100,
      percentage: pct,
      payload: {
        wordCount: words,
        module: '03_Level_A2_Elementary',
        writtenSubmission: grammarDetails.writtenSubmission,
      },
    });
  }

  const answeredCount = Object.keys(selectedAnswers).length;
  const wordCount = selfDescriptionText.trim() ? selfDescriptionText.trim().split(/\s+/).length : 0;

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-student-canvas p-4 lg:p-6 text-student-ink">
      {/* ── HEADER BANNER ── */}
      <div className="rounded-2xl border border-student-border bg-white p-5 shadow-xs mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                stopTTSAudio();
                onBackToDashboard();
              }}
              className="flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-3 py-1.5 text-xs font-bold text-student-primary hover:bg-student-soft transition-all shadow-card cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to dashboard</span>
            </button>
            <div className="flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-3 py-1.5 text-xs font-bold text-student-primary shadow-card">
              <Clock3 className="h-3.5 w-3.5 text-student-primary" />
              <span>Lesson Time: {formatDurationCompact(liveLessonSeconds)}</span>
            </div>
            <span className="rounded-full bg-student-soft px-3 py-1 text-xs font-bold text-student-primary">
              {DESCRIBING_PEOPLE_PLACES_DATA.header.badge}
            </span>
          </div>

          {/* Audio Controls */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-student-muted">Audio speed:</span>
            {(['0.75×', '1×', '1.25×'] as const).map((speed) => (
              <button
                key={speed}
                type="button"
                onClick={() => setAudioSpeed(speed)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                  audioSpeed === speed
                    ? 'bg-student-primary text-white shadow-xs'
                    : 'bg-slate-100 text-student-muted hover:bg-slate-200'
                }`}
              >
                {speed}
              </button>
            ))}
            {isPlayingAudio && (
              <button
                type="button"
                onClick={stopTTSAudio}
                className="flex items-center gap-1 rounded-lg bg-red-100 px-2.5 py-1 text-xs font-bold text-red-600 hover:bg-red-200 transition-all ml-1"
              >
                <VolumeX className="h-3.5 w-3.5" />
                <span>Stop</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-4">
          <h1 className="text-2xl font-black tracking-tight text-student-ink">
            {DESCRIBING_PEOPLE_PLACES_DATA.header.displayName}
          </h1>
          <p className="mt-1 text-sm text-student-muted">
            {DESCRIBING_PEOPLE_PLACES_DATA.learningObjectives}
          </p>
        </div>

        {/* Section Navigation Tabs */}
        <div className="mt-5 flex flex-wrap gap-2 border-t border-student-border pt-4">
          {[
            { id: 'all', label: 'All Content', icon: BookOpen },
            { id: 'video', label: 'Video Masterclass', icon: VideoIcon },
            { id: 'people', label: 'Describing People', icon: UserCheck },
            { id: 'places', label: 'Describing Places', icon: Building2 },
            { id: 'structures', label: 'Sentence Structures', icon: Sparkles },
            { id: 'writing', label: 'Describe Yourself', icon: PenTool },
            { id: 'quiz', label: 'MCQ Test (10 Questions)', icon: Award },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-student-primary text-white shadow-xs'
                    : 'bg-slate-100 text-student-muted hover:bg-slate-200 hover:text-student-ink'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── 1. WHAT IS DESCRIBING? (DEFINITION & ADJECTIVES) ── */}
      {(activeTab === 'all' || activeTab === 'people') && (
        <section className="rounded-2xl border border-student-border bg-white p-6 shadow-xs mb-6">
          <div className="flex items-center gap-2 mb-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-student-soft text-student-primary">
              <Sparkles className="h-4 w-4" />
            </div>
            <h2 className="text-lg font-black text-student-ink">
              {DESCRIBING_PEOPLE_PLACES_DATA.definition.title}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
            <div className="rounded-xl border border-student-primary/25 bg-student-soft/40 p-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-student-primary">In English</span>
              <p className="mt-1.5 text-sm font-semibold text-student-ink leading-relaxed">
                {DESCRIBING_PEOPLE_PLACES_DATA.definition.english}
              </p>
              <button
                type="button"
                onClick={() => playTTSAudio(DESCRIBING_PEOPLE_PLACES_DATA.definition.english)}
                className="mt-3 flex items-center gap-1 text-xs font-bold text-student-primary hover:underline"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Listen in English</span>
              </button>
            </div>

            <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">हिंदी में समझें</span>
              <p className="mt-1.5 text-sm font-medium text-amber-950 leading-relaxed">
                {DESCRIBING_PEOPLE_PLACES_DATA.definition.hindi}
              </p>
            </div>
          </div>

          {/* Quick Examples */}
          <div className="mt-4 rounded-xl border border-student-border bg-slate-50 p-4">
            <div className="text-xs font-bold uppercase tracking-wider text-student-muted mb-2">Examples (उदाहरण):</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DESCRIBING_PEOPLE_PLACES_DATA.definition.examples.map((ex, idx) => (
                <div key={idx} className="flex items-center justify-between rounded-lg bg-white p-3 border border-student-border">
                  <div>
                    <p className="text-sm font-bold text-student-ink">{ex.en}</p>
                    <p className="text-xs font-medium text-slate-500">{ex.hi}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => playTTSAudio(ex.en)}
                    className="p-1.5 rounded-lg text-student-primary hover:bg-student-soft transition-all"
                    title="Pronounce"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Adjectives Concept Callout */}
          <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
            <div className="flex items-start gap-3">
              <Lightbulb className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                  We use Adjectives (विशेषण) to describe people and places
                </h3>
                <p className="mt-1 text-xs text-emerald-800 leading-relaxed">
                  {DESCRIBING_PEOPLE_PLACES_DATA.definition.adjectiveNoteEn}
                </p>
                <p className="mt-1 text-xs text-emerald-800 font-medium">
                  {DESCRIBING_PEOPLE_PLACES_DATA.definition.adjectiveNoteHi}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {DESCRIBING_PEOPLE_PLACES_DATA.definition.adjectiveExamples.map((adj) => (
                    <button
                      key={adj}
                      type="button"
                      onClick={() => playTTSAudio(adj)}
                      className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-emerald-800 border border-emerald-200 hover:border-emerald-400 hover:shadow-card transition-all"
                    >
                      <span>{adj}</span>
                      <Volume2 className="h-3 w-3 text-emerald-600" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── VIDEO MASTERCLASS SECTION ── */}
      {(activeTab === 'all' || activeTab === 'video') && (
        <section className="rounded-2xl border border-student-border bg-white p-6 shadow-xs mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-student-soft text-student-primary">
                <VideoIcon className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-lg font-black text-student-ink">
                  {DESCRIBING_PEOPLE_PLACES_DATA.video.title}
                </h2>
                <p className="text-xs text-student-muted">
                  {DESCRIBING_PEOPLE_PLACES_DATA.video.description}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
              {DESCRIBING_PEOPLE_PLACES_DATA.video.filename}
            </span>
          </div>

          <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-900 shadow-md">
            {!videoHasError ? (
              <video
                ref={videoRef}
                controls
                className="w-full h-full object-cover"
                onError={() => setVideoHasError(true)}
                onPlay={() => setIsVideoPlaying(true)}
                onPause={() => setIsVideoPlaying(false)}
              >
                <source src={DESCRIBING_PEOPLE_PLACES_DATA.video.primarySrc} type="video/mp4" />
                <source src={DESCRIBING_PEOPLE_PLACES_DATA.video.secondarySrc} type="video/mp4" />
                <source src={DESCRIBING_PEOPLE_PLACES_DATA.video.fallbackSrc} type="video/mp4" />
                Your browser does not support HTML5 video.
              </video>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-900 via-student-primary to-slate-900 text-white">
                <div className="h-16 w-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center mb-4 border border-white/20">
                  <VideoIcon className="h-8 w-8 text-student-primary" />
                </div>
                <h3 className="text-xl font-black">Describing People & Places Video Masterclass</h3>
                <p className="mt-2 max-w-md text-xs text-slate-300">
                  File: <code className="bg-black/30 px-2 py-0.5 rounded text-amber-300">{DESCRIBING_PEOPLE_PLACES_DATA.video.filename}</code>
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Place video file in <code className="text-white">/public/videos/{DESCRIBING_PEOPLE_PLACES_DATA.video.filename}</code> for offline playback.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setVideoHasError(false);
                    if (videoRef.current) videoRef.current.load();
                  }}
                  className="mt-4 flex items-center gap-2 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover transition-all shadow-xs"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Retry loading video</span>
                </button>
              </div>
            )}
          </div>

          {/* Video Action Bar with Favourite Button */}
          <div className="mt-3 flex items-center justify-between px-1">
            <span className="text-xs text-slate-500 font-medium">Masterclass Video</span>
            <VideoFavouriteButton
              video={{
                id: 'a2_u02_describing_people_places_video',
                title: DESCRIBING_PEOPLE_PLACES_DATA.video.title,
                lessonTitle: 'Describing People and Places',
                spaceId: '03_level_a2_elementary',
                unitId: 'a2_u02_describing_people_places',
                videoUrl: DESCRIBING_PEOPLE_PLACES_DATA.video.primarySrc,
                fallbackSrc: DESCRIBING_PEOPLE_PLACES_DATA.video.secondarySrc,
                levelBadge: 'A2 Elementary',
              }}
            />
          </div>
        </section>
      )}

      {/* ── 2. DESCRIBING PEOPLE (APPEARANCE, PERSONALITY, BEHAVIOUR) ── */}
      {(activeTab === 'all' || activeTab === 'people') && (
        <section className="rounded-2xl border border-student-border bg-white p-6 shadow-xs mb-6">
          <div className="flex items-center gap-2 mb-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-student-soft text-student-primary">
              <UserCheck className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-black text-student-ink">
                {DESCRIBING_PEOPLE_PLACES_DATA.people.title}
              </h2>
              <p className="text-xs text-student-muted">
                {DESCRIBING_PEOPLE_PLACES_DATA.people.subtitle}
              </p>
            </div>
          </div>

          {/* 4 Dimensions Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 my-5">
            {DESCRIBING_PEOPLE_PLACES_DATA.people.dimensions.map((dim, idx) => (
              <div key={dim.id} className="rounded-xl border border-student-primary/25 bg-student-soft/30 p-3.5">
                <span className="text-[10px] font-bold text-student-primary uppercase tracking-wider">Dimension {idx + 1}</span>
                <h3 className="mt-1 text-sm font-bold text-student-ink">{dim.nameEn}</h3>
                <p className="text-xs text-slate-500 font-medium">{dim.nameHi}</p>
                <p className="mt-1.5 text-[11px] text-student-muted">{dim.desc}</p>
              </div>
            ))}
          </div>

          {/* A. Physical Appearance Visual Cards */}
          <div className="mt-6">
            <div className="flex items-center justify-between border-b border-student-border pb-2 mb-4">
              <h3 className="text-base font-black text-student-ink flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-student-soft text-student-primary text-xs font-bold">A</span>
                Physical Appearance (शारीरिक बनावट)
              </h3>
              <span className="text-xs text-slate-500">Visual Cards with Native Pronunciation</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {DESCRIBING_PEOPLE_PLACES_DATA.people.appearanceCards.map((card) => (
                <div
                  key={card.id}
                  className="rounded-2xl border border-student-border bg-white overflow-hidden shadow-card hover:shadow-sm hover:border-student-primary/60 transition-all group flex flex-col"
                >
                  <div className="relative aspect-4/3 w-full bg-slate-100 overflow-hidden">
                    <img
                      src={card.imageUrl}
                      alt={card.alt}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        // Fallback placeholder gradient if image cannot be fetched
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                    <div className="absolute top-2.5 left-2.5 rounded-lg bg-black/60 backdrop-blur-xs px-2.5 py-1 text-xs font-bold text-white">
                      {card.word}
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <h4 className="text-base font-black text-student-ink">{card.word}</h4>
                        <span className="text-xs font-bold text-student-primary bg-student-soft px-2 py-0.5 rounded-md">
                          {card.hindiMeaning}
                        </span>
                      </div>
                      <p className="mt-2 text-xs font-bold text-student-ink">{card.sentence}</p>
                      <p className="text-[11px] font-medium text-slate-500">{card.sentenceHindi}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => playTTSAudio(`${card.word}. ${card.sentence}`)}
                      className="mt-3.5 w-full flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 py-2 text-xs font-bold text-student-primary hover:bg-student-soft transition-all"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>Listen & Repeat</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* More Appearance Words Table */}
            <div className="mt-6 rounded-xl border border-student-border bg-slate-50/50 p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-student-muted mb-3">
                More Useful Words for Physical Appearance (अन्य उपयोगी शब्द):
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                {DESCRIBING_PEOPLE_PLACES_DATA.people.appearanceVocab.map((w) => (
                  <button
                    key={w.english}
                    type="button"
                    onClick={() => playTTSAudio(w.english)}
                    className="flex flex-col items-start rounded-xl border border-student-border bg-white p-2.5 text-left hover:border-student-primary hover:bg-student-soft/20 transition-all shadow-card group"
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="text-xs font-black text-student-ink group-hover:text-student-primary">{w.english}</span>
                      <Volume2 className="h-3 w-3 text-slate-400 group-hover:text-student-primary" />
                    </div>
                    <span className="text-[11px] font-medium text-slate-500 mt-0.5">{w.hindi}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* B. Personality Words Table & Examples */}
          <div className="mt-8">
            <div className="flex items-center justify-between border-b border-student-border pb-2 mb-4">
              <h3 className="text-base font-black text-student-ink flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 text-xs font-bold">B</span>
                Personality (व्यक्तित्व / स्वभाव)
              </h3>
              <span className="text-xs text-slate-500">14 Core Personality Adjectives</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2">
              {DESCRIBING_PEOPLE_PLACES_DATA.people.personalityVocab.map((w) => (
                <button
                  key={w.english}
                  type="button"
                  onClick={() => playTTSAudio(w.english)}
                  className="flex flex-col items-start rounded-xl border border-emerald-100 bg-emerald-50/30 p-2.5 text-left hover:border-emerald-500 hover:bg-emerald-50 transition-all shadow-card group"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-black text-emerald-950 group-hover:text-emerald-700">{w.english}</span>
                    <Volume2 className="h-3 w-3 text-emerald-400 group-hover:text-emerald-700" />
                  </div>
                  <span className="text-[11px] font-medium text-emerald-800 mt-0.5">{w.hindi}</span>
                </button>
              ))}
            </div>

            {/* Personality Sentence Examples */}
            <div className="mt-4 rounded-xl border border-student-border bg-white p-4 shadow-card">
              <span className="text-xs font-bold uppercase tracking-wider text-student-muted">Personality Examples (उदाहरण):</span>
              <div className="mt-2.5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {DESCRIBING_PEOPLE_PLACES_DATA.people.personalityExamples.map((ex, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-xl bg-slate-50 p-3 border border-student-border"
                  >
                    <div>
                      <p className="text-xs font-bold text-student-ink">{ex.en}</p>
                      <p className="text-[11px] text-slate-500 font-medium">{ex.hi}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => playTTSAudio(ex.en)}
                      className="p-1 rounded-lg text-student-primary hover:bg-student-soft transition-all"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* C. Behaviour Words Table & Examples */}
          <div className="mt-8">
            <div className="flex items-center justify-between border-b border-student-border pb-2 mb-4">
              <h3 className="text-base font-black text-student-ink flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-100 text-amber-800 text-xs font-bold">C</span>
                Behaviour (व्यवहार)
              </h3>
              <span className="text-xs text-slate-500">How a person acts and treats others</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
              {DESCRIBING_PEOPLE_PLACES_DATA.people.behaviourVocab.map((w) => (
                <button
                  key={w.english}
                  type="button"
                  onClick={() => playTTSAudio(w.english)}
                  className="flex flex-col items-start rounded-xl border border-amber-200 bg-amber-50/40 p-2.5 text-left hover:border-amber-400 hover:bg-amber-50 transition-all shadow-card group"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-black text-amber-950 group-hover:text-amber-800">{w.english}</span>
                    <Volume2 className="h-3 w-3 text-amber-500 group-hover:text-amber-800" />
                  </div>
                  <span className="text-[11px] font-medium text-amber-900 mt-0.5">{w.hindi}</span>
                </button>
              ))}
            </div>

            {/* Behaviour Sentence Examples */}
            <div className="mt-4 rounded-xl border border-student-border bg-white p-4 shadow-card">
              <span className="text-xs font-bold uppercase tracking-wider text-student-muted">Behaviour Examples (उदाहरण):</span>
              <div className="mt-2.5 grid grid-cols-1 md:grid-cols-3 gap-2.5">
                {DESCRIBING_PEOPLE_PLACES_DATA.people.behaviourExamples.map((ex, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-xl bg-slate-50 p-3 border border-student-border"
                  >
                    <div>
                      <p className="text-xs font-bold text-student-ink">{ex.en}</p>
                      <p className="text-[11px] text-slate-500 font-medium">{ex.hi}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => playTTSAudio(ex.en)}
                      className="p-1 rounded-lg text-student-primary hover:bg-student-soft transition-all"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── 3. DESCRIBING PLACES (VISUAL CARDS, VOCABULARY, SAMPLE PARAGRAPHS) ── */}
      {(activeTab === 'all' || activeTab === 'places') && (
        <section className="rounded-2xl border border-student-border bg-white p-6 shadow-xs mb-6">
          <div className="flex items-center gap-2 mb-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-student-soft text-student-primary">
              <Building2 className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-black text-student-ink">
                {DESCRIBING_PEOPLE_PLACES_DATA.places.title}
              </h2>
              <p className="text-xs text-student-muted">
                {DESCRIBING_PEOPLE_PLACES_DATA.places.subtitle}
              </p>
            </div>
          </div>

          {/* 5 Place Dimensions Pills */}
          <div className="flex flex-wrap gap-2 my-4">
            {DESCRIBING_PEOPLE_PLACES_DATA.places.dimensions.map((dim) => (
              <span
                key={dim.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-student-primary/25 bg-student-soft/60 px-3 py-1 text-xs font-bold text-student-primary"
              >
                <span>{dim.nameEn}</span>
                <span className="text-[11px] text-slate-500 font-medium">({dim.nameHi})</span>
              </span>
            ))}
          </div>

          {/* A. Words Used to Describe Places (Visual Cards) */}
          <div className="mt-5">
            <div className="flex items-center justify-between border-b border-student-border pb-2 mb-4">
              <h3 className="text-base font-black text-student-ink flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-student-soft text-student-primary text-xs font-bold">A</span>
                Words Used to Describe Places (जगहों का वर्णन करने वाले शब्द)
              </h3>
              <span className="text-xs text-slate-500">Visual Cards with Native Pronunciation</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {DESCRIBING_PEOPLE_PLACES_DATA.places.placeCards.map((card) => (
                <div
                  key={card.id}
                  className="rounded-2xl border border-student-border bg-white overflow-hidden shadow-card hover:shadow-sm hover:border-student-primary/60 transition-all group flex flex-col"
                >
                  <div className="relative aspect-4/3 w-full bg-slate-100 overflow-hidden">
                    <img
                      src={card.imageUrl}
                      alt={card.alt}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                    <div className="absolute top-2.5 left-2.5 rounded-lg bg-black/60 backdrop-blur-xs px-2.5 py-1 text-xs font-bold text-white">
                      {card.word}
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <h4 className="text-base font-black text-student-ink">{card.word}</h4>
                        <span className="text-xs font-bold text-student-primary bg-student-soft px-2 py-0.5 rounded-md">
                          {card.hindiMeaning}
                        </span>
                      </div>
                      <p className="mt-2 text-xs font-bold text-student-ink">{card.sentence}</p>
                      <p className="text-[11px] font-medium text-slate-500">{card.sentenceHindi}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => playTTSAudio(`${card.word}. ${card.sentence}`)}
                      className="mt-3.5 w-full flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 py-2 text-xs font-bold text-student-primary hover:bg-student-soft transition-all"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>Listen & Repeat</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* B. More Useful Words for Places */}
            <div className="mt-6 rounded-xl border border-student-border bg-slate-50/50 p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-student-muted mb-3">
                More Useful Words for Describing Places (अन्य उपयोगी शब्द):
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-2">
                {DESCRIBING_PEOPLE_PLACES_DATA.places.placeVocab.map((w) => (
                  <button
                    key={w.english}
                    type="button"
                    onClick={() => playTTSAudio(w.english)}
                    className="flex flex-col items-start rounded-xl border border-student-border bg-white p-2.5 text-left hover:border-student-primary hover:bg-student-soft/20 transition-all shadow-card group"
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="text-xs font-black text-student-ink group-hover:text-student-primary">{w.english}</span>
                      <Volume2 className="h-3 w-3 text-slate-400 group-hover:text-student-primary" />
                    </div>
                    <span className="text-[11px] font-medium text-slate-500 mt-0.5">{w.hindi}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* C. Examples of Describing Places (Paragraphs with Audio) */}
          <div className="mt-8">
            <div className="flex items-center justify-between border-b border-student-border pb-2 mb-4">
              <h3 className="text-base font-black text-student-ink flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-student-soft text-student-primary text-xs font-bold">C</span>
                Examples of Describing Places (स्थानों के वर्णन के उदाहरण)
              </h3>
              <span className="text-xs text-slate-500">Read & Listen Practice</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {DESCRIBING_PEOPLE_PLACES_DATA.places.paragraphs.map((p) => (
                <div
                  key={p.id}
                  className="rounded-2xl border border-student-border bg-white p-5 shadow-card flex flex-col justify-between hover:border-student-primary/60 transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{p.icon}</span>
                        <div>
                          <h4 className="text-sm font-black text-student-ink">{p.title}</h4>
                          <span className="text-[11px] font-medium text-slate-500">{p.hindiTitle}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => playTTSAudio(p.textEn)}
                        className="p-2 rounded-xl bg-student-soft text-student-primary hover:bg-student-soft transition-all"
                        title="Listen to full passage"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="rounded-xl border border-student-primary/25 bg-student-soft/30 p-3.5 mb-3">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-student-primary">English</span>
                      <p className="mt-1 text-xs text-student-ink font-medium leading-relaxed">
                        {p.textEn}
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">हिंदी अनुवाद</span>
                      <p className="mt-1 text-xs text-slate-700 leading-relaxed font-medium">
                        {p.textHi}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => playTTSAudio(p.textEn)}
                    className="mt-4 flex items-center justify-center gap-1.5 rounded-xl border border-student-primary/25 bg-student-soft py-2 text-xs font-bold text-student-primary hover:bg-student-soft transition-all"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Listen narration</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── 4. HOW TO MAKE DESCRIPTIVE SENTENCES ── */}
      {(activeTab === 'all' || activeTab === 'structures') && (
        <section className="rounded-2xl border border-student-border bg-white p-6 shadow-xs mb-6">
          <div className="flex items-center gap-2 mb-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-student-soft text-student-primary">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-black text-student-ink">
                {DESCRIBING_PEOPLE_PLACES_DATA.sentenceStructures.title}
              </h2>
              <p className="text-xs text-student-muted">
                {DESCRIBING_PEOPLE_PLACES_DATA.sentenceStructures.subtitle}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 my-4">
            {DESCRIBING_PEOPLE_PLACES_DATA.sentenceStructures.rules.map((rule, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-student-border bg-white p-4 shadow-card hover:border-student-primary transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="rounded-md bg-student-soft px-2 py-0.5 text-[10px] font-bold text-student-primary">
                      Rule #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => playTTSAudio(rule.example)}
                      className="p-1 rounded-md text-student-primary hover:bg-student-soft"
                      title="Pronounce"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <code className="text-xs font-bold text-student-primary bg-student-soft/80 px-2 py-1 rounded block">
                    {rule.structure}
                  </code>
                  <div className="mt-3">
                    <p className="text-sm font-bold text-student-ink">{rule.example}</p>
                    <p className="text-xs text-slate-500 font-medium">{rule.hindi}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Remember Box */}
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
            <div className="flex items-start gap-3">
              <Lightbulb className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900">
                  Quick Memory Anchors (याद रखने योग्य बातें):
                </h4>
                <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {DESCRIBING_PEOPLE_PLACES_DATA.sentenceStructures.rememberBox.map((box) => (
                    <div key={box.word} className="rounded-lg bg-white p-2.5 border border-amber-200 text-center shadow-card">
                      <span className="text-xs font-black text-student-ink">{box.word}</span>
                      <span className="text-[11px] text-amber-900 block font-medium mt-0.5">= {box.hindi}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── 5. PRACTICE – DESCRIBE YOURSELF ── */}
      {(activeTab === 'all' || activeTab === 'writing') && (
        <section
          id="section-describe-yourself"
          data-task-submitted={isSelfDescriptionSubmitted ? 'true' : undefined}
          className="rounded-2xl border border-student-border bg-white p-6 shadow-xs mb-6"
        >
          <div className="flex items-center gap-2 mb-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-student-soft text-student-primary">
              <PenTool className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-black text-student-ink">
                {DESCRIBING_PEOPLE_PLACES_DATA.practiceWriting.title}
              </h2>
              <p className="text-xs text-student-muted">
                {DESCRIBING_PEOPLE_PLACES_DATA.practiceWriting.subtitle}
              </p>
            </div>
          </div>

          {/* Guided prompt hints */}
          <div className="my-4 rounded-xl border border-student-soft bg-student-soft/40 p-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-student-primary mb-1.5 block">
              Guiding Questions to Help You Write:
            </span>
            <ul className="space-y-1 text-xs text-student-ink">
              {DESCRIBING_PEOPLE_PLACES_DATA.practiceWriting.prompts.map((prompt, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-student-primary text-[9px] font-bold text-white">
                    {idx + 1}
                  </span>
                  <span>{prompt}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Text Area */}
          <div className="relative">
            <textarea
              rows={6}
              value={selfDescriptionText}
              onChange={(e) => {
                setSelfDescriptionText(e.target.value);
                setIsSelfDescriptionSubmitted(false);
              }}
              placeholder={DESCRIBING_PEOPLE_PLACES_DATA.practiceWriting.placeholder}
              className="w-full rounded-xl border border-student-border p-4 text-sm font-medium text-student-ink placeholder:text-slate-400 focus:border-student-primary focus:outline-hidden focus:ring-2 focus:ring-student-primary/20 transition-all leading-relaxed"
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
              <div className="flex items-center gap-3">
                <span>Words: <strong className="text-student-ink">{wordCount}</strong></span>
                <span>Characters: <strong className="text-student-ink">{selfDescriptionText.length}</strong></span>
              </div>
              <div className="flex items-center gap-2">
                {isSelfDescriptionSubmitted && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Saved & Submitted
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleSaveSelfDescription}
                  disabled={!selfDescriptionText.trim()}
                  data-task-submitted={isSelfDescriptionSubmitted ? 'true' : undefined}
                  className="flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xs"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{isSelfDescriptionSubmitted ? 'Update Description' : 'Submit Description'}</span>
                </button>
              </div>
            </div>
          </div>

          {selfDescFeedback && (
            <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>{selfDescFeedback}</span>
              </div>
              <button
                type="button"
                onClick={() => openGrammarAttemptHistory()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-student-primary px-3 py-1.5 text-[11px] font-bold text-white hover:bg-student-primary-hover transition-all cursor-pointer"
              >
                <History className="h-3.5 w-3.5" />
                <span>View in Attempt History</span>
              </button>
            </div>
          )}
        </section>
      )}

      {/* ── 6. MCQ PRACTICE TEST (10 QUESTIONS) ── */}
      {(activeTab === 'all' || activeTab === 'quiz') && (
        <section
          id="section-describing-test"
          data-task-submitted={isQuizSubmitted ? 'true' : undefined}
          className="rounded-2xl border border-student-border bg-white p-6 shadow-xs mb-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-student-border pb-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                <Award className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-black text-student-ink">
                  {DESCRIBING_PEOPLE_PLACES_DATA.quiz.title}
                </h2>
                <p className="text-xs text-student-muted">
                  {DESCRIBING_PEOPLE_PLACES_DATA.quiz.subtitle}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Progress Count */}
              <div className="rounded-xl border border-student-border bg-slate-50 px-3.5 py-1.5 text-xs font-bold text-student-ink">
                <span>{answeredCount} / {DESCRIBING_PEOPLE_PLACES_DATA.quiz.totalQuestions} answered</span>
              </div>

              {/* Timer */}
              <div
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold shadow-card ${
                  timeRemainingSeconds <= 60 && isTimerRunning
                    ? 'border-rose-300 bg-rose-50 text-rose-900 animate-pulse'
                    : 'border-amber-200 bg-amber-50 text-amber-800'
                }`}
              >
                <Clock3
                  className={`h-4 w-4 ${
                    timeRemainingSeconds <= 60 && isTimerRunning ? 'text-rose-600' : 'text-amber-600'
                  }`}
                />
                <span>Timer: {formatTimer(timeRemainingSeconds)}</span>
              </div>

              {/* Small Start Test / Pause / Resume button */}
              {!isQuizSubmitted ? (
                !timerStarted ? (
                  <button
                    type="button"
                    onClick={handleStartQuiz}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 shadow-card transition-all cursor-pointer"
                    title="Click to start 10-minute MCQ test"
                  >
                    <Play className="h-3 w-3 fill-current" />
                    <span>Start Test</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsTimerRunning((r) => !r)}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-card transition-all cursor-pointer"
                    title={isTimerRunning ? 'Pause timer' : 'Resume timer'}
                  >
                    {isTimerRunning ? (
                      <>
                        <Pause className="h-3 w-3 text-amber-600" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3 text-emerald-600 fill-current" />
                        <span>Resume</span>
                      </>
                    )}
                  </button>
                )
              ) : (
                <button
                  type="button"
                  onClick={handleResetQuiz}
                  className="flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shadow-card"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Retake</span>
                </button>
              )}
            </div>
          </div>

          {/* Quiz Score Summary (When Submitted) */}
          {isQuizSubmitted && quizScore !== null && (
            <div className="mb-6 rounded-2xl border border-student-primary/25 bg-gradient-to-r from-student-soft/60 to-student-soft p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-student-primary text-white">
                    <GraduationCap className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-student-ink">Assessment Complete!</h3>
                    <p className="text-xs text-slate-600">Review your answers and detailed explanations below.</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                  <div className="text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-500">Score</span>
                    <p className="text-xl font-black text-student-primary">
                      {quizScore} / {DESCRIBING_PEOPLE_PLACES_DATA.quiz.totalQuestions}
                    </p>
                  </div>
                  <div className="text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-500">Percentage</span>
                    <p className="text-xl font-black text-student-ink">
                      {Math.round((quizScore / DESCRIBING_PEOPLE_PLACES_DATA.quiz.totalQuestions) * 100)}%
                    </p>
                  </div>
                  <div className="text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-500">Status</span>
                    <p className={`text-sm font-black ${quizScore >= 6 ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {quizScore >= 6 ? 'Passed' : 'Needs Review'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSaveAndQuit}
                      className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shadow-card"
                      title="Save progress and return to dashboard"
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      <span>Save &amp; Quit</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleNextLesson}
                      className="flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs transition-all cursor-pointer"
                      title="Mark lesson done and proceed to next lesson"
                    >
                      <span>Next Lesson</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Locked Notice if not started */}
          {!timerStarted && !isQuizSubmitted && (
            <div className="mb-6 flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50/90 p-4 text-xs text-amber-900 shadow-xs">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
                <div>
                  <span className="font-bold block text-sm text-student-ink">Test is Locked</span>
                  <span className="text-student-muted">
                    Questions will unlock and the 10-minute timer will begin once you click <strong>Start Test</strong>.
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleStartQuiz}
                className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-xs transition-all cursor-pointer shrink-0"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Start Test Now</span>
              </button>
            </div>
          )}

          {/* 10 Questions List */}
          <div className="space-y-4">
            {DESCRIBING_PEOPLE_PLACES_DATA.quiz.questions.map((q, idx) => {
              const selected = selectedAnswers[q.id];
              const isCorrect = selected === q.correctAnswer;

              return (
                <div
                  key={q.id}
                  className={`rounded-2xl border p-5 transition-all ${
                    isQuizSubmitted
                      ? isCorrect
                        ? 'border-emerald-200 bg-emerald-50/20'
                        : 'border-red-200 bg-red-50/20'
                      : selected
                        ? 'border-student-primary/40 bg-white shadow-card'
                        : 'border-student-border bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-100 text-xs font-black text-slate-700">
                        {idx + 1}
                      </span>
                      <h4 className="text-sm font-bold text-student-ink">{q.question}</h4>
                    </div>

                    {isQuizSubmitted && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {isCorrect ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Correct
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3.5 w-3.5" />
                            Incorrect
                          </>
                        )}
                      </span>
                    )}
                  </div>

                  {/* Options */}
                  <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {(['A', 'B', 'C', 'D'] as const).map((optKey) => {
                      const optionText = q.options[optKey];
                      const isOptionSelected = selected === optKey;
                      const isOptionCorrect = q.correctAnswer === optKey;

                      let btnStyle = 'border-student-border bg-white hover:bg-slate-50 text-student-ink';
                      if (!timerStarted && !isQuizSubmitted) {
                        btnStyle = 'border-slate-200 bg-slate-50/70 text-slate-400 cursor-not-allowed opacity-75';
                      } else if (isQuizSubmitted) {
                        if (isOptionCorrect) {
                          btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                        } else if (isOptionSelected && !isOptionCorrect) {
                          btnStyle = 'border-red-400 bg-red-50 text-red-900 line-through';
                        } else {
                          btnStyle = 'border-slate-200 bg-slate-50 text-slate-400';
                        }
                      } else if (isOptionSelected) {
                        btnStyle = 'border-student-primary bg-student-soft text-student-primary font-bold shadow-card';
                      }

                      return (
                        <button
                          key={optKey}
                          type="button"
                          disabled={!timerStarted || isQuizSubmitted}
                          onClick={() => handleSelectAnswer(q.id, optKey)}
                          className={`flex items-center gap-3 rounded-xl border p-3 text-left text-xs transition-all ${btnStyle}`}
                        >
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                              isOptionSelected
                                ? 'bg-student-primary text-white'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {optKey}
                          </span>
                          <span className="flex-1 font-medium">{optionText}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation (Shown when submitted) */}
                  {isQuizSubmitted && (
                    <div className="mt-3 rounded-xl border border-student-primary/25 bg-student-soft/30 p-3 text-xs text-student-ink">
                      <span className="font-bold text-student-primary">Explanation: </span>
                      <span>{q.explanation}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom Actions */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-student-border pt-4">
            <span className="text-xs text-slate-500">
              {!isQuizSubmitted ? (
                !timerStarted ? (
                  'Test not started · Click "Start Test" above to begin the 10-minute assessment.'
                ) : (
                  `${answeredCount} of ${DESCRIBING_PEOPLE_PLACES_DATA.quiz.totalQuestions} answered · Ensure all questions are answered before submitting.`
                )
              ) : (
                `${answeredCount} of ${DESCRIBING_PEOPLE_PLACES_DATA.quiz.totalQuestions} answered · Score: ${quizScore ?? 0}/${DESCRIBING_PEOPLE_PLACES_DATA.quiz.totalQuestions} (${Math.round(((quizScore ?? 0) / DESCRIBING_PEOPLE_PLACES_DATA.quiz.totalQuestions) * 100)}%)`
              )}
            </span>

            {!isQuizSubmitted ? (
              <button
                type="button"
                onClick={() => {
                  if (!timerStarted) {
                    handleStartQuiz();
                  } else {
                    setShowSubmitModal(true);
                  }
                }}
                disabled={timerStarted && answeredCount === 0}
                className="flex items-center gap-2 rounded-xl bg-student-primary px-6 py-2.5 text-xs font-bold text-white hover:bg-student-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xs cursor-pointer"
              >
                {!timerStarted ? (
                  <>
                    <Play className="h-4 w-4 fill-current" />
                    <span>Start Test</span>
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Submit Test</span>
                  </>
                )}
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleResetQuiz}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-card transition-all cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Retake test</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveAndQuit}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shadow-card"
                  title="Save progress and return to dashboard"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Save &amp; Quit</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextLesson}
                  className="flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-1.5 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs transition-all cursor-pointer"
                  title="Mark lesson done and proceed to next lesson"
                >
                  <span>Next Lesson</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── SUBMIT CONFIRMATION MODAL ── */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-student-border">
            <div className="flex items-center gap-3 text-amber-600 mb-2">
              <AlertCircle className="h-6 w-6" />
              <h3 className="text-base font-black text-student-ink">Submit Practice Test?</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              You have answered <strong>{answeredCount} of {DESCRIBING_PEOPLE_PLACES_DATA.quiz.totalQuestions}</strong> questions.
              {answeredCount < DESCRIBING_PEOPLE_PLACES_DATA.quiz.totalQuestions && (
                <span className="text-amber-700 block mt-1">
                  You have {DESCRIBING_PEOPLE_PLACES_DATA.quiz.totalQuestions - answeredCount} unanswered questions.
                </span>
              )}
            </p>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="rounded-xl border border-student-border px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Keep working
              </button>
              <button
                type="button"
                onClick={evaluateQuiz}
                className="rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs"
              >
                Confirm & Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


type DescribingPeoplePlacesLessonViewBlocks = DescribingPeoplePlacesDataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function DescribingPeoplePlacesLessonView(props: DescribingPeoplePlacesLessonViewProps) {
  return (
    <LessonContentGate<DescribingPeoplePlacesLessonViewBlocks> lessonKey="a2_u03_describing_people">
      {(content) => <DescribingPeoplePlacesLessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
