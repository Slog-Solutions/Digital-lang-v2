import { useState, useRef, useEffect } from 'react';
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
  Check,
  Award,
  AlertCircle,
  Headphones,
  Eye,
  EyeOff,
  Filter,
  GraduationCap,
  FileText,
  HelpCircle,
  Layers,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  LISTENING_READING_DATA,
  type ComprehensionQuestion,
  type ListeningPassage,
  type ReadingPassage,
} from './listeningReadingData';
import { studentTelemetry } from '../../lib/student-telemetry';
import {
  recordExerciseAttempt,
  getActiveLessonDurationSeconds,
  formatDurationCompact,
} from './resultTracker';
import { VideoFavouriteButton } from './VideoFavouriteButton';

interface ListeningReadingLessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
}

export function ListeningReadingLessonView({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
}: ListeningReadingLessonViewProps) {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<
    'all' | 'video' | 'foundation' | 'listening' | 'reading'
  >('all');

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

  // Filter for Questions view
  const [sectionFilter, setSectionFilter] = useState<'all' | 'listening' | 'reading'>('all');

  // Audio / Speech Synthesis state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [activeAudioKey, setActiveAudioKey] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<'1×' | '0.75×' | '1.25×'>('1×');

  // Video State
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoHasError, setVideoHasError] = useState(false);

  // Hidden Transcript toggles (for Listening passages)
  const [revealedTranscripts, setRevealedTranscripts] = useState<Record<string, boolean>>({});

  // Test / Quiz State
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, 'A' | 'B' | 'C' | 'D'>>({});
  const [isTestSubmitted, setIsTestSubmitted] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [testScore, setTestScore] = useState<number | null>(null);
  const [timeRemainingSeconds, setTimeRemainingSeconds] = useState(49 * 60); // 49 minutes
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerStarted, setTimerStarted] = useState(false);
  const [wasAutoSubmitted, setWasAutoSubmitted] = useState(false);

  function handleStartQuiz() {
    setTimerStarted(true);
    setIsTimerRunning(true);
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

  // Stop TTS Audio
  function stopTTSAudio() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAudio(false);
    setActiveAudioKey(null);
  }

  // Speak text with Web Speech API
  function playTTSAudio(text: string, key: string, onEndCallback?: () => void) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    if (activeAudioKey === key && isPlayingAudio) {
      stopTTSAudio();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    const rate = audioSpeed === '0.75×' ? 0.75 : audioSpeed === '1.25×' ? 1.25 : 1.0;
    utterance.rate = rate;

    utterance.onstart = () => {
      setIsPlayingAudio(true);
      setActiveAudioKey(key);
    };

    utterance.onend = () => {
      setIsPlayingAudio(false);
      setActiveAudioKey(null);
      if (onEndCallback) onEndCallback();
    };

    utterance.onerror = () => {
      setIsPlayingAudio(false);
      setActiveAudioKey(null);
      if (onEndCallback) onEndCallback();
    };

    window.speechSynthesis.speak(utterance);
  }

  // Timer countdown
  useEffect(() => {
    if (!isTimerRunning || isTestSubmitted || !timerStarted) return;
    const interval = setInterval(() => {
      setTimeRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setWasAutoSubmitted(true);
          evaluateTest();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerRunning, isTestSubmitted, timerStarted]);

  // Clean up on unmount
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

  function toggleTranscript(passageId: string) {
    setRevealedTranscripts((prev) => ({
      ...prev,
      [passageId]: !prev[passageId],
    }));
  }

  function handleSelectAnswer(questionId: number, optionKey: 'A' | 'B' | 'C' | 'D') {
    if (isTestSubmitted || !timerStarted) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionKey,
    }));
  }

  // Combine all 50 questions
  const allQuestions: { question: ComprehensionQuestion; section: 'listening' | 'reading'; passageTitle: string }[] = [];
  LISTENING_READING_DATA.part1Listening.forEach((p) => {
    p.questions.forEach((q) => {
      allQuestions.push({ question: q, section: 'listening', passageTitle: p.title });
    });
  });
  LISTENING_READING_DATA.part2Reading.forEach((p) => {
    p.questions.forEach((q) => {
      allQuestions.push({ question: q, section: 'reading', passageTitle: p.title });
    });
  });

  function evaluateTest() {
    let score = 0;
    allQuestions.forEach(({ question }) => {
      if (selectedAnswers[question.id] === question.correctAnswer) {
        score++;
      }
    });

    const total = 50;
    const percentage = Math.round((score / total) * 100);
    const grade = percentage >= 80 ? 'A (Mastery)' : percentage >= 60 ? 'B (Proficient)' : 'C (Needs Review)';

    setTestScore(score);
    setIsTestSubmitted(true);
    setShowSubmitModal(false);
    setIsTimerRunning(false);

    recordExerciseAttempt({
      spaceId: '03_level_a2_elementary',
      spaceName: 'Level A2 Elementary',
      unitName: 'Listening and Reading',
      topicName: 'Listening & Reading 50-Question Battery',
      category: 'Receptive Reading & Listening',
      score,
      total,
      percentage,
      difficulty: 'A2 Elementary',
      cefrLevel: 'A2',
      timeSpentSeconds: 49 * 60 - timeRemainingSeconds || 300,
      paperType: 'standard',
      recommendations: percentage >= 80 ? 'Mastery of A2 listening passages and reading comprehensions.' : 'Listen carefully to conversational clues and key time words.',
      teacherNotes: `50-question battery completed: ${score}/${total} (${percentage}%). Grade: ${grade}.${wasAutoSubmitted ? ' (Auto-submitted: time expired)' : ''}`,
    });

    // Telemetry log for teacher report card
    studentTelemetry.log({
      kind: 'TEST_FINISH',
      title: 'Listening & Reading 50-Question Battery',
      category: 'Listening & Reading',
      score,
      total,
      percentage,
      payload: {
        grade,
        module: '03_Level_A2_Elementary',
      },
    });
  }

  function handleResetTest() {
    setSelectedAnswers({});
    setIsTestSubmitted(false);
    setTestScore(null);
    setTimeRemainingSeconds(49 * 60);
    setIsTimerRunning(false);
    setTimerStarted(false);
    setWasAutoSubmitted(false);
  }

  const answeredCount = Object.keys(selectedAnswers).length;

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-[#f8f9fb] p-4 lg:p-6 text-[#202438]">
      {/* ── HEADER BANNER ── */}
      <div className="rounded-2xl border border-[#e7e9ef] bg-white p-5 shadow-xs mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                stopTTSAudio();
                onBackToDashboard();
              }}
              className="flex items-center gap-1.5 rounded-xl border border-[#e7e9ef] bg-white px-3 py-1.5 text-xs font-bold text-[#5555d9] hover:bg-[#eeedff] transition-all shadow-2xs cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to dashboard</span>
            </button>
            <div className="flex items-center gap-1.5 rounded-xl border border-[#e7e9ef] bg-white px-3 py-1.5 text-xs font-bold text-[#5555d9] shadow-2xs">
              <Clock3 className="h-3.5 w-3.5 text-[#5555d9]" />
              <span>Lesson Time: {formatDurationCompact(liveLessonSeconds)}</span>
            </div>
            <span className="rounded-full bg-[#eeedff] px-3 py-1 text-xs font-bold text-[#5555d9]">
              {LISTENING_READING_DATA.header.badge}
            </span>
          </div>

          {/* Audio Controls */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#73798b]">Audio speed:</span>
            {(['0.75×', '1×', '1.25×'] as const).map((speed) => (
              <button
                key={speed}
                type="button"
                onClick={() => setAudioSpeed(speed)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                  audioSpeed === speed
                    ? 'bg-[#5555d9] text-white shadow-xs'
                    : 'bg-slate-100 text-[#73798b] hover:bg-slate-200'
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
                <span>Stop Audio</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-4">
          <h1 className="text-2xl font-black tracking-tight text-[#202438]">
            {LISTENING_READING_DATA.header.displayName}
          </h1>
          <p className="mt-1 text-sm text-[#73798b]">
            {LISTENING_READING_DATA.learningObjectives}
          </p>
        </div>

        {/* Section Navigation Tabs */}
        <div className="mt-5 flex flex-wrap gap-2 border-t border-[#f0f1f6] pt-4">
          {[
            { id: 'all', label: 'All Content (50 Marks)', icon: Layers },
            { id: 'video', label: 'Video Masterclass', icon: VideoIcon },
            { id: 'foundation', label: '1. Listening Skills Foundation', icon: Sparkles },
            { id: 'listening', label: 'Part 1: Listening (Audio Only)', icon: Headphones },
            { id: 'reading', label: 'Part 2: Reading (Visible Text)', icon: BookOpen },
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
                    ? 'bg-[#5555d9] text-white shadow-xs'
                    : 'bg-slate-100 text-[#73798b] hover:bg-slate-200 hover:text-[#202438]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── VIDEO MASTERCLASS SECTION ── */}
      {(activeTab === 'all' || activeTab === 'video') && (
        <section className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-xs mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-[#5555d9]">
                <VideoIcon className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-lg font-black text-[#202438]">
                  {LISTENING_READING_DATA.video.title}
                </h2>
                <p className="text-xs text-[#73798b]">
                  {LISTENING_READING_DATA.video.description}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
              {LISTENING_READING_DATA.video.filename}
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
                <source src={LISTENING_READING_DATA.video.primarySrc} type="video/mp4" />
                <source src={LISTENING_READING_DATA.video.secondarySrc} type="video/mp4" />
                <source src={LISTENING_READING_DATA.video.fallbackSrc} type="video/mp4" />
                Your browser does not support HTML5 video.
              </video>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white">
                <div className="h-16 w-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center mb-4 border border-white/20">
                  <VideoIcon className="h-8 w-8 text-[#5555d9]" />
                </div>
                <h3 className="text-xl font-black">Listening & Reading Masterclass</h3>
                <p className="mt-2 max-w-md text-xs text-slate-300">
                  File: <code className="bg-black/30 px-2 py-0.5 rounded text-amber-300">{LISTENING_READING_DATA.video.filename}</code>
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Place video file in <code className="text-white">/public/videos/{LISTENING_READING_DATA.video.filename}</code> for offline playback.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setVideoHasError(false);
                    if (videoRef.current) videoRef.current.load();
                  }}
                  className="mt-4 flex items-center gap-2 rounded-xl bg-[#5555d9] px-4 py-2 text-xs font-bold text-white hover:bg-[#4343c4] transition-all shadow-xs"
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
                id: 'a2_u03_listening_and_reading_video',
                title: LISTENING_READING_DATA.video.title,
                lessonTitle: 'Listening and Reading',
                spaceId: '03_level_a2_elementary',
                unitId: 'a2_u03_listening_and_reading',
                videoUrl: LISTENING_READING_DATA.video.primarySrc,
                fallbackSrc: LISTENING_READING_DATA.video.secondarySrc,
                levelBadge: 'A2 Elementary',
              }}
            />
          </div>
        </section>
      )}

      {/* ── 1. LISTENING SKILLS FOUNDATION ── */}
      {(activeTab === 'all' || activeTab === 'foundation') && (
        <section className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-xs mb-6">
          <div className="flex items-center gap-2 mb-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#eeedff] text-[#5555d9]">
              <Sparkles className="h-4 w-4" />
            </div>
            <h2 className="text-lg font-black text-[#202438]">
              {LISTENING_READING_DATA.definition.title}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
            <div className="rounded-xl border border-indigo-100 bg-[#eeedff]/40 p-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#5555d9]">In English</span>
              <p className="mt-1.5 text-sm font-semibold text-[#202438] leading-relaxed">
                {LISTENING_READING_DATA.definition.meaningEn}
              </p>
              <button
                type="button"
                onClick={() => playTTSAudio(LISTENING_READING_DATA.definition.meaningEn, 'foundation_en')}
                className="mt-3 flex items-center gap-1 text-xs font-bold text-[#5555d9] hover:underline"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Listen pronunciation</span>
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">हिंदी में समझें</span>
              <p className="mt-1.5 text-sm font-medium text-slate-800 leading-relaxed">
                {LISTENING_READING_DATA.definition.meaningHi}
              </p>
            </div>
          </div>

          {/* Everyday Listening Examples */}
          <div className="rounded-xl border border-[#e7e9ef] bg-white p-4 shadow-2xs">
            <span className="text-xs font-bold uppercase tracking-wider text-[#73798b] block mb-2">
              Everyday Listening Situations (उदाहरण):
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {LISTENING_READING_DATA.definition.examples.map((ex, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-xl bg-slate-50 p-3 border border-[#e7e9ef]"
                >
                  <span className="text-xs font-medium text-[#202438]">{ex}</span>
                  <button
                    type="button"
                    onClick={() => playTTSAudio(ex, `ex_${idx}`)}
                    className="p-1 text-[#5555d9] hover:bg-[#eeedff] rounded-lg shrink-0"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── EXAM STATUS & FILTER CONTROLS ── */}
      <div className="rounded-2xl border border-[#e7e9ef] bg-white p-4 shadow-xs mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-[#5555d9]">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-[#202438]">Comprehension Battery (50 MCQs • 50 Marks)</h3>
            <p className="text-xs text-slate-500">
              Part 1: Listening (Q1–Q25) • Part 2: Reading (Q26–Q50)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Answered Counter */}
          <div className="rounded-xl border border-[#e7e9ef] bg-slate-50 px-3 py-1.5 text-xs font-bold text-[#202438]">
            <span>{answeredCount} / 50 answered</span>
          </div>

          {/* 49-minute Timer */}
          <div
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
              timeRemainingSeconds <= 60 && isTimerRunning
                ? 'border-rose-300 bg-rose-50 text-rose-700 animate-pulse'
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

          {/* Small Start Timer / Pause / Resume button */}
          {!isTestSubmitted ? (
            !timerStarted ? (
              <button
                type="button"
                onClick={handleStartQuiz}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 shadow-2xs transition-all cursor-pointer"
                title="Click to start 49-minute comprehension battery timer"
              >
                <Play className="h-3 w-3 fill-current" />
                <span>Start Timer</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsTimerRunning((r) => !r)}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-2xs transition-all cursor-pointer"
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
              onClick={handleResetTest}
              className="flex items-center gap-1.5 rounded-xl border border-[#e7e9ef] bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-2xs cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Retake Test</span>
            </button>
          )}
        </div>
      </div>

      {/* ── LOCKED NOTICE IF NOT STARTED ── */}
      {!timerStarted && !isTestSubmitted && (
        <div className="mb-6 flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50/90 p-4 text-xs text-amber-900 shadow-xs">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
            <div>
              <span className="font-bold block text-sm text-[#202438]">Comprehension Battery is Locked</span>
              <span className="text-[#64748b]">
                Questions will unlock and the 49-minute timer will begin once you click <strong>Start Timer</strong>.
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleStartQuiz}
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-xs transition-all cursor-pointer shrink-0"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Start Timer Now</span>
          </button>
        </div>
      )}

      {/* ── TEST SCORE SUMMARY (When Submitted) ── */}
      {isTestSubmitted && testScore !== null && (
        <div className="mb-6 rounded-2xl border border-indigo-100 bg-gradient-to-r from-[#eeedff]/70 to-purple-50 p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#5555d9] text-white">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-black text-[#202438]">Assessment Complete!</h3>
                <p className="text-xs text-slate-600">Review your answers and detailed explanations below.</p>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="text-center">
                <span className="text-[10px] uppercase font-bold text-slate-500">Score</span>
                <p className="text-xl font-black text-[#5555d9]">
                  {testScore} / 50
                </p>
              </div>
              <div className="text-center">
                <span className="text-[10px] uppercase font-bold text-slate-500">Percentage</span>
                <p className="text-xl font-black text-[#202438]">
                  {Math.round((testScore / 50) * 100)}%
                </p>
              </div>
              <div className="text-center">
                <span className="text-[10px] uppercase font-bold text-slate-500">Status</span>
                <p className={`text-sm font-black ${testScore >= 30 ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {testScore >= 30 ? 'Passed' : 'Needs Review'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── PART 1: LISTENING COMPREHENSION (5 Passages, TEXT HIDDEN) ── */}
      {(activeTab === 'all' || activeTab === 'listening') && (
        <section className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-xs mb-6">
          <div className="flex items-center gap-2 mb-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-100 text-sky-800">
              <Headphones className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-black text-[#202438]">
                Part 1: Listening Comprehension (सुनने का अभ्यास)
              </h2>
              <p className="text-xs text-[#73798b]">
                {LISTENING_READING_DATA.instructions.listening}
              </p>
            </div>
          </div>

          <div className="my-4 rounded-xl border border-sky-200 bg-sky-50/50 p-3.5 text-xs text-sky-950 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-sky-700 shrink-0" />
            <span>
              <strong>Pure Listening Mode:</strong> The passage transcript is hidden to accurately benchmark your auditory comprehension. Listen to the audio and answer the questions.
            </span>
          </div>

          <div className="space-y-6 mt-6">
            {LISTENING_READING_DATA.part1Listening.map((passage) => {
              const isPlayingThisPassage = activeAudioKey === passage.audioKey && isPlayingAudio;
              const isTranscriptRevealed = Boolean(revealedTranscripts[passage.id]);

              return (
                <div
                  key={passage.id}
                  className="rounded-2xl border border-[#e7e9ef] bg-white p-5 shadow-2xs hover:border-[#5555d9]/40 transition-all"
                >
                  {/* Passage Audio Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0f1f6] pb-4 mb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-sky-100 text-sky-800 text-[10px] font-bold px-2 py-0.5">
                          {passage.difficulty}
                        </span>
                        <h3 className="text-sm font-black text-[#202438]">{passage.title}</h3>
                      </div>
                      <span className="text-[11px] text-slate-500 mt-0.5 block">
                        Suggested time: {passage.suggestedTime} • 5 Questions
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Audio Player Button */}
                      <button
                        type="button"
                        onClick={() => playTTSAudio(passage.transcript, passage.audioKey)}
                        className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all shadow-xs ${
                          isPlayingThisPassage
                            ? 'bg-amber-600 text-white hover:bg-amber-700 animate-pulse'
                            : 'bg-[#5555d9] text-white hover:bg-[#4343c4]'
                        }`}
                      >
                        {isPlayingThisPassage ? (
                          <>
                            <Pause className="h-4 w-4" />
                            <span>Playing Audio...</span>
                          </>
                        ) : (
                          <>
                            <Play className="h-4 w-4" />
                            <span>Play Audio Passage</span>
                          </>
                        )}
                      </button>

                      {/* Optional Transcript Reveal Toggle for Teacher / Review */}
                      <button
                        type="button"
                        onClick={() => toggleTranscript(passage.id)}
                        className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-bold text-slate-600 hover:bg-slate-100 transition-all"
                        title="Toggle transcript for review"
                      >
                        {isTranscriptRevealed ? (
                          <>
                            <EyeOff className="h-3.5 w-3.5" />
                            <span>Hide Transcript</span>
                          </>
                        ) : (
                          <>
                            <Eye className="h-3.5 w-3.5" />
                            <span>Review Transcript</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Audio Transcript (Hidden by default as requested: "for reading show the text but not for listening") */}
                  {isTranscriptRevealed && (
                    <div className="mb-5 rounded-xl border border-sky-200 bg-sky-50/40 p-4 text-xs font-medium text-slate-800 leading-relaxed">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-sky-800 block mb-1">
                        Audio Transcript (Teacher / Review Mode):
                      </span>
                      {passage.transcript}
                    </div>
                  )}

                  {/* 5 Questions for this passage */}
                  <div className="space-y-4">
                    {passage.questions.map((q) => {
                      const selected = selectedAnswers[q.id];
                      const isCorrect = selected === q.correctAnswer;

                      return (
                        <div
                          key={q.id}
                          className={`rounded-xl border p-4 transition-all ${
                            isTestSubmitted
                              ? isCorrect
                                ? 'border-emerald-200 bg-emerald-50/20'
                                : 'border-red-200 bg-red-50/20'
                              : selected
                                ? 'border-[#5555d9]/40 bg-white shadow-2xs'
                                : 'border-[#e7e9ef] bg-white'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 mb-2.5">
                            <h4 className="text-xs font-bold text-[#202438]">
                              <span className="text-[#5555d9] mr-1.5">Q{q.id}.</span>
                              {q.question}
                            </h4>

                            {isTestSubmitted && (
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                                }`}
                              >
                                {isCorrect ? 'Correct' : 'Incorrect'}
                              </span>
                            )}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {(['A', 'B', 'C', 'D'] as const).map((optKey) => {
                              const optionText = q.options[optKey];
                              const isSelected = selected === optKey;
                              const isOptionCorrect = q.correctAnswer === optKey;

                              let btnStyle = 'border-[#e7e9ef] bg-white hover:bg-slate-50 text-[#202438]';
                              if (isTestSubmitted) {
                                if (isOptionCorrect) {
                                  btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                                } else if (isSelected && !isOptionCorrect) {
                                  btnStyle = 'border-red-400 bg-red-50 text-red-900 line-through';
                                } else {
                                  btnStyle = 'border-slate-200 bg-slate-50 text-slate-400';
                                }
                              } else if (isSelected) {
                                btnStyle = 'border-[#5555d9] bg-[#eeedff] text-[#5555d9] font-bold';
                              }

                              return (
                                <button
                                  key={optKey}
                                  type="button"
                                  disabled={isTestSubmitted || !timerStarted}
                                  onClick={() => handleSelectAnswer(q.id, optKey)}
                                  className={`flex items-center gap-2 rounded-lg border p-2 text-left text-xs transition-all ${btnStyle} ${
                                    !timerStarted && !isTestSubmitted ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
                                  }`}
                                >
                                  <span
                                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded text-[10px] font-bold ${
                                      isSelected ? 'bg-[#5555d9] text-white' : 'bg-slate-100 text-slate-600'
                                    }`}
                                  >
                                    {optKey}
                                  </span>
                                  <span className="flex-1 font-medium">{optionText}</span>
                                </button>
                              );
                            })}
                          </div>

                          {isTestSubmitted && (
                            <div className="mt-2.5 rounded-lg border border-indigo-100 bg-[#eeedff]/30 p-2 text-[11px] text-[#202438]">
                              <span className="font-bold text-[#5555d9]">Explanation: </span>
                              <span>{q.explanation}</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── PART 2: READING COMPREHENSION (5 Passages, TEXT VISIBLE) ── */}
      {(activeTab === 'all' || activeTab === 'reading') && (
        <section className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-xs mb-6">
          <div className="flex items-center gap-2 mb-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-100 text-purple-800">
              <BookOpen className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-black text-[#202438]">
                Part 2: Reading Comprehension (पढ़ने का अभ्यास)
              </h2>
              <p className="text-xs text-[#73798b]">
                {LISTENING_READING_DATA.instructions.reading}
              </p>
            </div>
          </div>

          <div className="space-y-6 mt-6">
            {LISTENING_READING_DATA.part2Reading.map((passage) => {
              const isPlayingThisPassage = activeAudioKey === passage.id && isPlayingAudio;

              return (
                <div
                  key={passage.id}
                  className="rounded-2xl border border-[#e7e9ef] bg-white p-5 shadow-2xs hover:border-[#5555d9]/40 transition-all"
                >
                  {/* Reading Passage Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0f1f6] pb-3 mb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-purple-100 text-purple-800 text-[10px] font-bold px-2 py-0.5">
                          {passage.difficulty}
                        </span>
                        <h3 className="text-sm font-black text-[#202438]">{passage.title}</h3>
                      </div>
                      <span className="text-[11px] text-slate-500 mt-0.5 block">
                        Suggested time: {passage.suggestedTime} • 5 Questions
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => playTTSAudio(passage.text, passage.id)}
                      className="flex items-center gap-1.5 rounded-xl border border-purple-200 bg-purple-50 px-3 py-1.5 text-xs font-bold text-purple-800 hover:bg-purple-100 transition-all"
                      title="Listen audio narration"
                    >
                      {isPlayingThisPassage ? (
                        <>
                          <Pause className="h-3.5 w-3.5" />
                          <span>Pause Audio</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-3.5 w-3.5" />
                          <span>Listen Narration</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Visible Reading Passage Text Container (PROMINENTLY DISPLAYED) */}
                  <div className="mb-5 rounded-2xl border border-purple-100 bg-gradient-to-br from-purple-50/40 via-white to-slate-50 p-5 shadow-2xs">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 block mb-2">
                      Reading Passage:
                    </span>
                    <p className="text-sm font-medium text-[#202438] leading-relaxed whitespace-pre-line">
                      {passage.text}
                    </p>
                  </div>

                  {/* 5 Questions for this passage */}
                  <div className="space-y-4">
                    {passage.questions.map((q) => {
                      const selected = selectedAnswers[q.id];
                      const isCorrect = selected === q.correctAnswer;

                      return (
                        <div
                          key={q.id}
                          className={`rounded-xl border p-4 transition-all ${
                            isTestSubmitted
                              ? isCorrect
                                ? 'border-emerald-200 bg-emerald-50/20'
                                : 'border-red-200 bg-red-50/20'
                              : selected
                                ? 'border-[#5555d9]/40 bg-white shadow-2xs'
                                : 'border-[#e7e9ef] bg-white'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 mb-2.5">
                            <h4 className="text-xs font-bold text-[#202438]">
                              <span className="text-[#5555d9] mr-1.5">Q{q.id}.</span>
                              {q.question}
                            </h4>

                            {isTestSubmitted && (
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                                }`}
                              >
                                {isCorrect ? 'Correct' : 'Incorrect'}
                              </span>
                            )}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {(['A', 'B', 'C', 'D'] as const).map((optKey) => {
                              const optionText = q.options[optKey];
                              const isSelected = selected === optKey;
                              const isOptionCorrect = q.correctAnswer === optKey;

                              let btnStyle = 'border-[#e7e9ef] bg-white hover:bg-slate-50 text-[#202438]';
                              if (isTestSubmitted) {
                                if (isOptionCorrect) {
                                  btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                                } else if (isSelected && !isOptionCorrect) {
                                  btnStyle = 'border-red-400 bg-red-50 text-red-900 line-through';
                                } else {
                                  btnStyle = 'border-slate-200 bg-slate-50 text-slate-400';
                                }
                              } else if (isSelected) {
                                btnStyle = 'border-[#5555d9] bg-[#eeedff] text-[#5555d9] font-bold';
                              }

                              return (
                                <button
                                  key={optKey}
                                  type="button"
                                  disabled={isTestSubmitted || !timerStarted}
                                  onClick={() => handleSelectAnswer(q.id, optKey)}
                                  className={`flex items-center gap-2 rounded-lg border p-2 text-left text-xs transition-all ${btnStyle} ${
                                    !timerStarted && !isTestSubmitted ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
                                  }`}
                                >
                                  <span
                                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded text-[10px] font-bold ${
                                      isSelected ? 'bg-[#5555d9] text-white' : 'bg-slate-100 text-slate-600'
                                    }`}
                                  >
                                    {optKey}
                                  </span>
                                  <span className="flex-1 font-medium">{optionText}</span>
                                </button>
                              );
                            })}
                          </div>

                          {isTestSubmitted && (
                            <div className="mt-2.5 rounded-lg border border-indigo-100 bg-[#eeedff]/30 p-2 text-[11px] text-[#202438]">
                              <span className="font-bold text-[#5555d9]">Explanation: </span>
                              <span>{q.explanation}</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── BOTTOM ACTIONS (End of Quiz - shown once timer is started or test submitted) ── */}
      {(timerStarted || isTestSubmitted) && (
        <div className="mt-6 mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e7e9ef] bg-white p-4 shadow-xs">
          <span className="text-xs text-slate-500">
            {!isTestSubmitted
              ? `${answeredCount} of 50 answered · Ensure questions are answered before submitting.`
              : `${answeredCount} of 50 answered · Score: ${testScore ?? 0}/50 (${Math.round(((testScore ?? 0) / 50) * 100)}%)`}
          </span>

          {!isTestSubmitted ? (
            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              disabled={answeredCount === 0}
              className="flex items-center gap-2 rounded-xl bg-[#5555d9] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#4343c4] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xs cursor-pointer"
            >
              <Check className="h-4 w-4" />
              <span>Submit Test</span>
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleResetTest}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-2xs transition-all cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Retake Test</span>
              </button>

              <button
                type="button"
                onClick={handleSaveAndQuit}
                className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shadow-2xs"
                title="Save progress and return to dashboard"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                <span>Save &amp; Quit</span>
              </button>

              <button
                type="button"
                onClick={handleNextLesson}
                className="flex items-center gap-1.5 rounded-xl bg-[#5555d9] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#4343c4] shadow-xs transition-all cursor-pointer"
                title="Mark lesson done and proceed to next lesson"
              >
                <span>Next Lesson</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── SUBMIT CONFIRMATION MODAL ── */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-[#e7e9ef]">
            <div className="flex items-center gap-3 text-amber-600 mb-2">
              <AlertCircle className="h-6 w-6" />
              <h3 className="text-base font-black text-[#202438]">Submit Comprehension Battery?</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              You have answered <strong>{answeredCount} of 50</strong> questions.
              {answeredCount < 50 && (
                <span className="text-amber-700 block mt-1">
                  You have {50 - answeredCount} unanswered questions.
                </span>
              )}
            </p>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="rounded-xl border border-[#e7e9ef] px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Keep working
              </button>
              <button
                type="button"
                onClick={evaluateTest}
                className="rounded-xl bg-[#5555d9] px-4 py-2 text-xs font-bold text-white hover:bg-[#4343c4] shadow-xs"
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

