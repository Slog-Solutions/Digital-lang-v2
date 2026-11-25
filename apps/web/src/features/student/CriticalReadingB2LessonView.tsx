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
  XCircle,
  Clock3,
  Check,
  Award,
  AlertCircle,
  Lightbulb,
  Send,
  Timer,
  RefreshCw,
  Search,
  ChevronRight,
  ChevronLeft,
  TrendingUp,
  Bookmark,
  CheckCheck,
  Eye,
  Sliders,
  HelpCircle,
  FileText,
  Brain,
  ShieldCheck,
  Target,
  MessageSquare,
  Scale,
  ListOrdered,
  Edit3,
} from 'lucide-react';
import {
  CRITICAL_READING_B2_DATA,
  type CriticalReadingPassage,
  type CriticalReadingMCQ,
} from './criticalReadingB2Data';
import { studentTelemetry } from '../../lib/student-telemetry';
import {
  buildWrittenSubmissionDetails,
  recordExerciseAttempt,
  getActiveLessonDurationSeconds,
  formatDurationCompact,
} from './resultTracker';

interface CriticalReadingB2LessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
}

export function CriticalReadingB2LessonView({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
}: CriticalReadingB2LessonViewProps) {
  // ── Video State ──
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [isVideoMuted, setIsVideoMuted] = useState<boolean>(false);
  const [videoProgress, setVideoProgress] = useState<number>(0);
  const [videoDuration, setVideoDuration] = useState<number>(0);

  // ── Speech Synthesis State ──
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [currentAudioText, setCurrentAudioText] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<0.75 | 1 | 1.25>(1);

  // ── Passage Tab State (Easy, Medium, Hard) ──
  const [activePassageId, setActivePassageId] = useState<string>('passage_easy');

  // ── Practice Quiz State: passageId -> { qId: selectedKey } ──
  const [quizAnswers, setQuizAnswers] = useState<Record<string, Record<number, 'A' | 'B' | 'C' | 'D'>>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<Record<string, boolean>>({});

  // ── Active Lesson Duration Timer ──
  const [liveLessonSeconds, setLiveLessonSeconds] = useState<number>(() =>
    getActiveLessonDurationSeconds()
  );

  useEffect(() => {
    const id = setInterval(() => {
      setLiveLessonSeconds(getActiveLessonDurationSeconds());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // ── Section 8: Classroom Activity Form State ──
  const [activityInputs, setActivityInputs] = useState<Record<number, string>>({
    1: '',
    2: '',
    3: '',
    4: '',
    5: '',
    6: '',
    7: '',
    8: '',
  });
  const [activitySubmitted, setActivitySubmitted] = useState<boolean>(false);

  const activePassage = useMemo(() => {
    return (
      CRITICAL_READING_B2_DATA.passages.find((p) => p.id === activePassageId) ||
      CRITICAL_READING_B2_DATA.passages[0]
    );
  }, [activePassageId]);

  const hasSubmittedSection6 = Object.values(quizSubmitted).some(Boolean);

  const handleSaveAndQuit = () => {
    stopAudio();
    (onSaveAndExit || onBackToDashboard)();
  };

  const handleNextLesson = () => {
    stopAudio();
    if (onNextLesson) {
      onNextLesson();
    } else {
      (onSaveAndExit || onBackToDashboard)();
    }
  };

  // ── Speech Synthesis Controller ──
  const stopAudio = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAudio(false);
    setCurrentAudioText(null);
  };

  const speakText = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (isPlayingAudio && currentAudioText === text) {
      stopAudio();
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = audioSpeed;

    utterance.onstart = () => {
      setIsPlayingAudio(true);
      setCurrentAudioText(text);
    };

    utterance.onend = () => {
      setIsPlayingAudio(false);
      setCurrentAudioText(null);
    };

    utterance.onerror = () => {
      setIsPlayingAudio(false);
      setCurrentAudioText(null);
    };

    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  // ── Video Controls ──
  const toggleVideoPlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current
        .play()
        .then(() => setIsVideoPlaying(true))
        .catch(() => {});
    } else {
      videoRef.current.pause();
      setIsVideoPlaying(false);
    }
  };

  const handleVideoTimeUpdate = () => {
    if (!videoRef.current) return;
    const cur = videoRef.current.currentTime;
    const dur = videoRef.current.duration || 1;
    setVideoProgress((cur / dur) * 100);
    setVideoDuration(dur);
  };

  const handleVideoSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!videoRef.current) return;
    const seekPercent = parseFloat(e.target.value);
    const dur = videoRef.current.duration || 1;
    videoRef.current.currentTime = (seekPercent / 100) * dur;
    setVideoProgress(seekPercent);
  };

  const toggleVideoMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setIsVideoMuted(videoRef.current.muted);
  };

  const restartVideo = () => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = 0;
    videoRef.current
      .play()
      .then(() => setIsVideoPlaying(true))
      .catch(() => {});
  };

  // ── Quiz Submission Handlers ──
  const handleSelectOption = (passageId: string, qId: number, key: 'A' | 'B' | 'C' | 'D') => {
    if (quizSubmitted[passageId]) return;
    setQuizAnswers((prev) => ({
      ...prev,
      [passageId]: {
        ...(prev[passageId] || {}),
        [qId]: key,
      },
    }));
  };

  const handleSubmitPassageQuiz = (passage: CriticalReadingPassage) => {
    const answers = quizAnswers[passage.id] || {};
    let score = 0;
    passage.questions.forEach((q) => {
      if (answers[q.id] === q.correctKey) score++;
    });

    setQuizSubmitted((prev) => ({ ...prev, [passage.id]: true }));

    const total = passage.questions.length;
    const pct = Math.round((score / total) * 100);
    recordExerciseAttempt({
      spaceId: '05_level_b2_upper_intermediate',
      spaceName: 'Level B2 Upper Intermediate',
      unitName: 'Critical Reading',
      topicName: `Critical Reading (${passage.level}): ${passage.topicEnglish}`,
      category: 'Critical Reading Comprehension',
      score,
      total,
      percentage: pct,
      difficulty: `${passage.level} Level`,
      cefrLevel: 'B2',
      timeSpentSeconds: 120,
      weakAreas: passage.questions
        .filter((q) => answers[q.id] !== q.correctKey)
        .map((q) => q.question),
      recommendations: pct >= 80 ? 'Superior critical evaluation and nuance extraction.' : 'Practice identifying underlying tone and supporting evidence in complex texts.',
      teacherNotes: `Comprehension quiz completed: ${score}/${total} (${pct}%).`,
      errors: passage.questions
        .filter((q) => answers[q.id] !== q.correctKey)
        .map((q) => ({
          prompt: q.question,
          given: answers[q.id] || 'Not answered',
          correct: q.correctKey,
          explanation: q.explanation,
        })),
    });

    try {
      studentTelemetry.log({
        kind: 'TEST_FINISH',
        title: `Critical Reading: ${passage.level} Level - ${passage.topicEnglish}`,
        category: 'Critical Reading Comprehension',
        score,
        total: passage.questions.length,
        percentage: Math.round((score / passage.questions.length) * 100),
        payload: {
          passageLevel: passage.level,
          topic: passage.topicEnglish,
          score,
          total: passage.questions.length,
          studentId: studentId || 'anonymous',
          studentName: studentName || 'Student',
        },
      });
    } catch {
      // ignore
    }
  };

  const handleResetPassageQuiz = (passageId: string) => {
    setQuizAnswers((prev) => ({ ...prev, [passageId]: {} }));
    setQuizSubmitted((prev) => ({ ...prev, [passageId]: false }));
  };

  // ── Activity Submission ──
  const handleSubmitActivity = () => {
    const formattedResponses = CRITICAL_READING_B2_DATA.classroomActivity.prompts
      .map((p) => {
        const val = (activityInputs[p.id] || '').trim();
        return val ? `${p.promptEnglish}\nAnswer: ${val}` : '';
      })
      .filter(Boolean)
      .join('\n\n');

    if (!formattedResponses.trim()) {
      alert('Please write at least one response before submitting.');
      return;
    }

    const totalWords = Object.values(activityInputs)
      .join(' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;

    // Score based on completion depth (out of 25)
    let score = 15;
    if (totalWords >= 80) score = 25;
    else if (totalWords >= 50) score = 22;
    else if (totalWords >= 30) score = 18;
    else if (totalWords < 12) score = 10;

    setActivitySubmitted(true);

    const grammarDetails = buildWrittenSubmissionDetails({
      taskType: 'B2 Critical Reading Reflection',
      prompt: 'Classroom Activity: Think, Question & Explain',
      submittedText: formattedResponses,
    });

    const pct = Math.round((score / 25) * 100);
    recordExerciseAttempt({
      spaceId: '05_level_b2_upper_intermediate',
      spaceName: 'Level B2 Upper Intermediate',
      unitName: 'Critical Reading',
      topicName: 'Critical Reading: Classroom Activity (Think, Question & Explain)',
      category: 'Writing Task',
      score,
      total: 25,
      percentage: pct,
      grade: grammarDetails.report.grade,
      difficulty: 'B2 Upper-Intermediate',
      cefrLevel: 'B2',
      timeSpentSeconds: 180,
      paperType: 'comprehension',
      errors: grammarDetails.errors,
      weakAreas: grammarDetails.writtenSubmission.improvements?.slice(0, 4) || [],
      recommendations: 'Support critical reflections with specific claims and evidence from the reading.',
      teacherNotes: `Critical reflection submitted (${totalWords} words, ${grammarDetails.report.accuracyPercentage}% accuracy): ${score}/25 (${pct}%).`,
      writtenSubmission: grammarDetails.writtenSubmission,
    });

    try {
      studentTelemetry.log({
        kind: 'TEST_FINISH',
        title: 'Critical Reading: Classroom Activity (Think, Question & Explain)',
        category: 'Critical Reading Analysis',
        score,
        total: 25,
        percentage: pct,
        payload: {
          totalWords,
          score,
          studentId: studentId || 'anonymous',
          studentName: studentName || 'Student',
          writtenSubmission: grammarDetails.writtenSubmission,
        },
      });
    } catch {
      // ignore
    }
  };

  const handleResetActivity = () => {
    setActivityInputs({ 1: '', 2: '', 3: '', 4: '', 5: '', 6: '', 7: '', 8: '' });
    setActivitySubmitted(false);
  };

  // Stats for active passage
  const activePassageAnswers = quizAnswers[activePassage.id] || {};
  const isCurrentPassageSubmitted = Boolean(quizSubmitted[activePassage.id]);
  const activePassageScore = useMemo(() => {
    let score = 0;
    activePassage.questions.forEach((q) => {
      if (activePassageAnswers[q.id] === q.correctKey) score++;
    });
    return score;
  }, [activePassage, activePassageAnswers]);

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-[#f8f9fb] pb-24 text-[#202438]">
      {/* ── STICKY TOP APP BAR ── */}
      <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[#e2e4ea] bg-white/95 px-6 py-3.5 shadow-xs backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              stopAudio();
              onBackToDashboard();
            }}
            className="flex items-center gap-2 rounded-xl border border-[#d3d6e0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#50576b] hover:bg-[#f1f3f7] hover:text-[#202438] transition-all cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Dashboard</span>
          </button>
          <div className="h-4 w-px bg-[#e2e4ea]" />
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[#5555d9]/10 px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#5555d9] uppercase">
                {CRITICAL_READING_B2_DATA.level}
              </span>
              <h1 className="text-sm font-bold text-[#202438]">
                {CRITICAL_READING_B2_DATA.title}
              </h1>
              <span className="text-xs text-[#73798b]">
                ({CRITICAL_READING_B2_DATA.hindiTitle})
              </span>
            </div>
          </div>
        </div>

        {/* Right side controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Active Lesson Duration */}
          <div className="flex items-center gap-1.5 rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] px-3 py-1 text-xs font-bold text-[#202438]">
            <Clock3 className="h-3.5 w-3.5 text-[#5555d9]" />
            <span>Lesson Time: {formatDurationCompact(liveLessonSeconds)}</span>
          </div>

          {/* Voice speed selector */}
          <div className="flex items-center gap-1 bg-[#f1f3f7] rounded-lg p-0.5 text-[11px] font-medium text-[#50576b]">
            <span className="px-1 text-[10px] text-[#73798b]">Speech:</span>
            {([0.75, 1, 1.25] as const).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => setAudioSpeed(spd)}
                className={`rounded px-1.5 py-0.5 transition-all ${
                  audioSpeed === spd
                    ? 'bg-white font-bold text-[#5555d9] shadow-2xs'
                    : 'hover:text-[#202438]'
                }`}
              >
                {spd}×
              </button>
            ))}
          </div>

          {isPlayingAudio && (
            <button
              type="button"
              onClick={stopAudio}
              className="flex items-center gap-1.5 rounded-lg bg-red-50 border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-100 transition-colors"
            >
              <VolumeX className="h-3.5 w-3.5" />
              <span>Stop Audio</span>
            </button>
          )}
        </div>
      </div>

      <div className="w-full px-6 py-6 space-y-8">
        {/* ── SECTION 0: VIDEO MASTERCLASS PLACEHOLDER ── */}
        <div className="overflow-hidden rounded-2xl border border-[#e2e4ea] bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-[#e2e4ea] bg-[#fafbfd] px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="rounded-lg bg-[#5555d9]/10 p-2 text-[#5555d9]">
                <VideoIcon className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#202438]">
                  {CRITICAL_READING_B2_DATA.video.title}
                </h3>
                <p className="text-xs text-[#73798b]">
                  {CRITICAL_READING_B2_DATA.video.hindiTitle}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-indigo-50 border border-indigo-100 px-2.5 py-1 text-[11px] font-bold text-[#5555d9]">
              {CRITICAL_READING_B2_DATA.video.tag} · {CRITICAL_READING_B2_DATA.video.durationText}
            </span>
          </div>

          <div className="relative aspect-video w-full bg-[#12131a] overflow-hidden">
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              src={CRITICAL_READING_B2_DATA.video.primarySrc}
              onTimeUpdate={handleVideoTimeUpdate}
              onEnded={() => setIsVideoPlaying(false)}
            />

            {!isVideoPlaying && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/55 backdrop-blur-xs p-6 text-center">
                <button
                  type="button"
                  onClick={toggleVideoPlay}
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-[#5555d9] text-white shadow-xl hover:scale-110 hover:bg-[#4343c4] transition-all cursor-pointer"
                >
                  <Play className="h-7 w-7 ml-1" />
                </button>
                <h4 className="mt-4 text-base font-bold text-white">
                  Play Critical Reading Masterclass
                </h4>
                <p className="text-xs text-white/80 max-w-md mt-1">
                  {CRITICAL_READING_B2_DATA.video.description}
                </p>
              </div>
            )}

            {/* Controls Bar */}
            <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/85 via-black/40 to-transparent p-4 flex items-center gap-3 text-white">
              <button
                type="button"
                onClick={toggleVideoPlay}
                className="text-white hover:text-indigo-300 transition-colors cursor-pointer"
              >
                {isVideoPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              </button>
              <button
                type="button"
                onClick={restartVideo}
                className="text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
              </button>

              <input
                type="range"
                min="0"
                max="100"
                value={videoProgress}
                onChange={handleVideoSeek}
                className="flex-1 h-1.5 bg-white/30 rounded-lg appearance-none cursor-pointer accent-[#5555d9]"
              />

              <button
                type="button"
                onClick={toggleVideoMute}
                className="text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                {isVideoMuted ? <VolumeX className="h-4 w-4 text-red-400" /> : <Volume2 className="h-4 w-4 text-white" />}
              </button>
            </div>
          </div>
        </div>

        {/* ── SECTION 1: WHAT IS CRITICAL READING? ── */}
        <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#f1f3f7] pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                  SECTION 1
                </span>
                <h2 className="text-xl font-bold text-[#202438]">
                  What is Critical Reading? (आलोचनात्मक पठन क्या है?)
                </h2>
              </div>
              <p className="text-xs text-[#73798b] mt-0.5">
                Moving beyond surface-level reading into active analysis, evidence evaluation, and reasoning.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                speakText(
                  `${CRITICAL_READING_B2_DATA.explanation.english} ${CRITICAL_READING_B2_DATA.explanation.simpleMeaningEnglish}`
                )
              }
              className="shrink-0 flex items-center gap-2 rounded-xl bg-[#5555d9]/10 border border-[#5555d9]/20 px-3.5 py-2 text-xs font-bold text-[#5555d9] hover:bg-[#5555d9]/20 transition-all cursor-pointer self-start sm:self-center"
            >
              <Volume2 className="h-4 w-4" />
              <span>Listen to Definition</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-5 space-y-2">
              <span className="text-xs font-bold text-[#50576b] uppercase tracking-wider flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-[#5555d9]" />
                <span>English Definition</span>
              </span>
              <p className="text-sm font-semibold text-[#202438] leading-relaxed">
                {CRITICAL_READING_B2_DATA.explanation.english}
              </p>
            </div>

            <div className="rounded-xl border border-amber-200/70 bg-amber-50/40 p-5 space-y-2">
              <span className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                <span>हिंदी व्याख्या</span>
              </span>
              <p className="text-sm font-semibold text-[#202438] leading-relaxed">
                {CRITICAL_READING_B2_DATA.explanation.hindi}
              </p>
            </div>
          </div>

          {/* Simple Meaning Highlight Card */}
          <div className="rounded-xl bg-linear-to-r from-indigo-50 to-purple-50 border border-indigo-100 p-4 flex items-start gap-3">
            <div className="rounded-lg bg-[#5555d9] p-2 text-white shrink-0 mt-0.5">
              <Lightbulb className="h-4 w-4" />
            </div>
            <div className="space-y-0.5 text-xs">
              <h4 className="font-bold text-[#202438]">
                Simple Meaning (सरल अर्थ):
              </h4>
              <p className="text-sm font-semibold text-[#5555d9]">
                "{CRITICAL_READING_B2_DATA.explanation.simpleMeaningEnglish}"
              </p>
              <p className="text-xs text-[#73798b]">
                "{CRITICAL_READING_B2_DATA.explanation.simpleMeaningHindi}"
              </p>
            </div>
          </div>
        </div>

        {/* ── SECTION 2: WHY IS CRITICAL READING IMPORTANT? ── */}
        <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-5">
          <div className="border-b border-[#f1f3f7] pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                SECTION 2
              </span>
              <h2 className="text-xl font-bold text-[#202438]">
                Why is Critical Reading Important? (महत्व)
              </h2>
            </div>
            <p className="text-xs text-[#73798b] mt-0.5">
              6 core cognitive advantages of applying critical analysis to reading material.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CRITICAL_READING_B2_DATA.importancePoints.map((pt) => (
              <div
                key={pt.id}
                className="rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-4 flex items-start gap-3 hover:border-[#5555d9]/40 transition-colors"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#5555d9]/10 text-xs font-bold text-[#5555d9] shrink-0 mt-0.5">
                  0{pt.id}
                </div>
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-[#202438]">
                    {pt.english}
                  </p>
                  <p className="text-xs text-[#5555d9] font-medium">
                    {pt.hindi}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── SECTION 3: MAIN SKILLS OF CRITICAL READING (6 SKILLS) ── */}
        <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-[#f1f3f7] pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                SECTION 3
              </span>
              <h2 className="text-xl font-bold text-[#202438]">
                Main Skills of Critical Reading (6 मुख्य कौशल)
              </h2>
            </div>
            <p className="text-xs text-[#73798b] mt-0.5">
              Practical techniques to dissect passages, evaluate author intentions, and test assumptions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {CRITICAL_READING_B2_DATA.skills.map((skill) => (
              <div
                key={skill.id}
                className="rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="rounded-md bg-[#5555d9] px-2 py-0.5 text-[10px] font-bold text-white">
                      SKILL 0{skill.id}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        speakText(
                          `${skill.titleEnglish}. ${skill.descriptionEnglish} ${
                            skill.examplePassage || ''
                          }`
                        )
                      }
                      className="text-[#73798b] hover:text-[#5555d9] transition-colors cursor-pointer"
                      title="Listen"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>

                  <h3 className="text-base font-bold text-[#202438]">
                    {skill.titleEnglish}
                  </h3>
                  <p className="text-xs font-semibold text-[#5555d9]">
                    {skill.titleHindi}
                  </p>

                  <p className="text-xs text-[#50576b] leading-relaxed pt-1">
                    {skill.descriptionEnglish}
                  </p>
                  <p className="text-xs text-[#73798b]">
                    {skill.descriptionHindi}
                  </p>
                </div>

                {/* Subcategories (e.g. Purpose types or Fact vs Opinion) */}
                {skill.subCategories && (
                  <div className="rounded-lg bg-white border border-[#e2e4ea] p-3 space-y-2 text-xs">
                    {skill.subCategories.map((sub, sIdx) => (
                      <div key={sIdx} className="flex items-start gap-2 border-b border-[#f1f3f7] pb-1.5 last:border-none last:pb-0">
                        <span className="font-bold text-[#5555d9] shrink-0">
                          • {sub.term}:
                        </span>
                        <span className="text-[#50576b]">
                          {sub.hindi} — {sub.meaning}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Example Passage & Q&A */}
                {skill.examplePassage && (
                  <div className="rounded-lg bg-white border border-[#e2e4ea] p-3 text-xs space-y-1.5">
                    <p className="font-semibold text-[#202438] italic">
                      {skill.examplePassage}
                    </p>
                    {skill.exampleQuestion && (
                      <p className="font-bold text-[#5555d9]">
                        Q: {skill.exampleQuestion}
                      </p>
                    )}
                    {skill.exampleAnswerEnglish && (
                      <p className="text-[#202438]">
                        <span className="font-semibold">Answer:</span> {skill.exampleAnswerEnglish}
                      </p>
                    )}
                    {skill.exampleAnswerHindi && (
                      <p className="text-[#73798b]">
                        <span className="font-semibold">हिंदी:</span> {skill.exampleAnswerHindi}
                      </p>
                    )}
                  </div>
                )}

                {/* Critical Check Box for Evidence */}
                {skill.criticalCheck && (
                  <div className="rounded-lg bg-amber-50/50 border border-amber-200 p-3 text-xs space-y-1">
                    <p className="font-bold text-amber-900">
                      Critical Question: {skill.criticalCheck.question}
                    </p>
                    <p className="text-[11px] text-[#73798b]">
                      {skill.criticalCheck.hindiQuestion}
                    </p>
                    <p className="font-semibold text-[#202438] pt-1">
                      Answer: {skill.criticalCheck.answer}
                    </p>
                    <p className="text-[11px] text-[#73798b]">
                      {skill.criticalCheck.hindiAnswer}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* ── SECTION 4 & 5: QUESTIONS TO ASK & ROADMAP STEPS ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Section 4: Questions to Ask */}
          <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-4">
            <div className="border-b border-[#f1f3f7] pb-3">
              <span className="rounded-md bg-[#5555d9]/10 px-2 py-0.5 text-[10px] font-bold text-[#5555d9]">
                SECTION 4
              </span>
              <h3 className="text-base font-bold text-[#202438] mt-1">
                Important Questions to Ask While Reading
              </h3>
              <p className="text-xs text-[#73798b]">
                पठन करते समय स्वयं से पूछे जाने वाले महत्वपूर्ण प्रश्न
              </p>
            </div>

            <div className="divide-y divide-[#f1f3f7]">
              {CRITICAL_READING_B2_DATA.questionsToAsk.map((q) => (
                <div key={q.id} className="py-2 flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#202438]">
                    {q.id}. {q.english}
                  </span>
                  <span className="text-[#5555d9] font-medium text-right pl-3">
                    {q.hindi}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Section 5: Steps to Improve */}
          <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-4">
            <div className="border-b border-[#f1f3f7] pb-3">
              <span className="rounded-md bg-[#5555d9]/10 px-2 py-0.5 text-[10px] font-bold text-[#5555d9]">
                SECTION 5
              </span>
              <h3 className="text-base font-bold text-[#202438] mt-1">
                Steps to Improve Critical Reading
              </h3>
              <p className="text-xs text-[#73798b]">
                आलोचनात्मक पठन में सुधार के 7 व्यावहारिक कदम
              </p>
            </div>

            <div className="space-y-2">
              {CRITICAL_READING_B2_DATA.stepsToImprove.map((st) => (
                <div
                  key={st.step}
                  className="flex items-center gap-3 rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-2.5 text-xs"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#5555d9] text-[11px] font-bold text-white shrink-0">
                    {st.step}
                  </span>
                  <div>
                    <span className="font-bold text-[#202438]">{st.english}</span>
                    <span className="text-[#73798b] ml-1.5">— {st.hindi}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── SECTION 6: CRITICAL READING PRACTICE PASSAGES (3 TIERS) ── */}
        <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#f1f3f7] pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-[#5555d9]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                  SECTION 6
                </span>
                <h2 className="text-xl font-bold text-[#202438]">
                  Critical Reading Practice Passages (3 अभ्यास स्तर)
                </h2>
              </div>
              <p className="text-xs text-[#73798b] mt-0.5">
                Passages graduated across Easy, Medium, and Hard tiers with dual Hindi translations and MCQs.
              </p>
            </div>

            {/* Passage Level Tabs */}
            <div className="flex items-center gap-1.5 bg-[#f1f3f7] p-1 rounded-xl">
              {CRITICAL_READING_B2_DATA.passages.map((p) => {
                const isSelected = activePassageId === p.id;
                const isSubmitted = Boolean(quizSubmitted[p.id]);

                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      stopAudio();
                      setActivePassageId(p.id);
                    }}
                    className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-white text-[#5555d9] shadow-xs font-bold'
                        : 'text-[#73798b] hover:text-[#202438]'
                    }`}
                  >
                    <span>{p.level}</span>
                    {isSubmitted && <CheckCircle2 className="h-3 w-3 text-emerald-600" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Passage Container */}
          <div className="rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#e2e4ea] pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${activePassage.badgeColor}`}>
                    {activePassage.level.toUpperCase()} LEVEL · {activePassage.levelHindi}
                  </span>
                  <span className="text-xs text-[#73798b]">
                    ⏱️ {activePassage.suggestedTime} · {activePassage.wordCount} words
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#202438] mt-1">
                  Topic: {activePassage.topicEnglish} ({activePassage.topicHindi})
                </h3>
              </div>

              <button
                type="button"
                onClick={() => speakText(activePassage.englishPassage)}
                className="shrink-0 flex items-center gap-2 rounded-xl bg-[#5555d9] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#4343c4] transition-all cursor-pointer self-start sm:self-center"
              >
                <Volume2 className="h-4 w-4" />
                <span>
                  {isPlayingAudio && currentAudioText === activePassage.englishPassage
                    ? 'Playing Audio...'
                    : 'Listen to Passage'}
                </span>
              </button>
            </div>

            {/* Passage Text & Hindi Translation Side-by-Side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-white border border-[#e2e4ea] p-5 space-y-2">
                <span className="text-xs font-bold text-[#50576b] uppercase tracking-wider flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5 text-[#5555d9]" />
                  <span>English Passage</span>
                </span>
                <p className="text-sm text-[#202438] leading-relaxed whitespace-pre-line font-serif">
                  {activePassage.englishPassage}
                </p>
              </div>

              <div className="rounded-xl bg-white border border-amber-200/80 p-5 space-y-2">
                <span className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                  <span>हिंदी अनुवाद</span>
                </span>
                <p className="text-sm text-[#202438] leading-relaxed whitespace-pre-line">
                  {activePassage.hindiTranslation}
                </p>
              </div>
            </div>

            {/* Key Vocabulary Chips */}
            <div className="rounded-lg bg-white border border-[#e2e4ea] p-3 flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#50576b]">Key Terms:</span>
              {activePassage.keyVocabulary.map((kv, kvIdx) => (
                <span
                  key={kvIdx}
                  className="rounded-md bg-[#f1f3f7] px-2.5 py-1 text-xs text-[#202438] border border-[#e2e4ea]"
                  title={kv.definition}
                >
                  <span className="font-semibold text-[#5555d9]">{kv.word}</span>{' '}
                  <span className="text-[#73798b]">({kv.hindi})</span>
                </span>
              ))}
            </div>

            {/* Interactive MCQs */}
            <div className="rounded-xl bg-white border border-[#e2e4ea] p-5 space-y-5">
              <div className="flex items-center justify-between border-b border-[#f1f3f7] pb-3">
                <h4 className="text-sm font-bold text-[#202438] flex items-center gap-2">
                  <CheckCheck className="h-4 w-4 text-[#5555d9]" />
                  <span>
                    MCQ Questions ({activePassage.questions.length} बहुविकल्पीय प्रश्न)
                  </span>
                </h4>

                {isCurrentPassageSubmitted ? (
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-md border border-emerald-200">
                      Score: {activePassageScore} / {activePassage.questions.length} (
                      {Math.round((activePassageScore / activePassage.questions.length) * 100)}%)
                    </span>
                    <button
                      type="button"
                      onClick={() => handleResetPassageQuiz(activePassage.id)}
                      className="text-xs font-semibold text-[#50576b] hover:text-[#202438] underline cursor-pointer"
                    >
                      Retake
                    </button>
                  </div>
                ) : (
                  <span className="text-xs text-[#73798b]">
                    Select the most accurate option for each question
                  </span>
                )}
              </div>

              <div className="space-y-4">
                {activePassage.questions.map((q, idx) => {
                  const userAnswer = activePassageAnswers[q.id];
                  const isCorrect = userAnswer === q.correctKey;
                  const isAnswered = userAnswer !== undefined;

                  return (
                    <div
                      key={q.id}
                      className={`rounded-xl border p-4 transition-all ${
                        isCurrentPassageSubmitted
                          ? isCorrect
                            ? 'border-emerald-200 bg-emerald-50/20'
                            : 'border-red-200 bg-red-50/20'
                          : isAnswered
                          ? 'border-[#5555d9]/40 bg-[#eeedff]/10'
                          : 'border-[#e2e4ea] bg-white'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3 mb-2.5">
                        <div className="flex items-center gap-2">
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#f1f3f7] text-[11px] font-bold text-[#50576b]">
                            {idx + 1}
                          </span>
                          <span className="text-sm font-semibold text-[#202438]">
                            {q.question}
                          </span>
                        </div>

                        {isCurrentPassageSubmitted && (
                          <div className="shrink-0">
                            {isCorrect ? (
                              <span className="flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                                <CheckCircle2 className="h-3 w-3" /> Correct
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 rounded-md bg-red-100 px-2 py-0.5 text-[11px] font-bold text-red-800">
                                <XCircle className="h-3 w-3" /> Incorrect
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Options */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 pl-7">
                        {q.options.map((opt) => {
                          const isThisSelected = userAnswer === opt.key;
                          const isThisCorrect = opt.key === q.correctKey;

                          let btnStyle = 'border-[#d3d6e0] bg-white text-[#202438] hover:bg-[#f8f9fb]';

                          if (isCurrentPassageSubmitted) {
                            if (isThisCorrect) {
                              btnStyle = 'border-emerald-500 bg-emerald-500 text-white font-bold';
                            } else if (isThisSelected && !isThisCorrect) {
                              btnStyle = 'border-red-400 bg-red-500 text-white font-bold';
                            } else {
                              btnStyle = 'border-[#e2e4ea] bg-white text-[#73798b] opacity-60';
                            }
                          } else if (isThisSelected) {
                            btnStyle = 'border-[#5555d9] bg-[#5555d9] text-white font-bold shadow-xs';
                          }

                          return (
                            <button
                              key={opt.key}
                              type="button"
                              disabled={isCurrentPassageSubmitted}
                              onClick={() => handleSelectOption(activePassage.id, q.id, opt.key)}
                              className={`rounded-xl border px-3 py-2 text-xs text-left transition-all cursor-pointer flex items-center gap-2 ${btnStyle}`}
                            >
                              <span className="font-bold opacity-80">{opt.key}.</span>
                              <span>{opt.text}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Explanation Feedback */}
                      {isCurrentPassageSubmitted && (
                        <div className="mt-3 ml-7 rounded-lg bg-white border border-[#e2e4ea] p-2.5 text-xs text-[#50576b]">
                          💡 <span className="font-semibold text-[#5555d9]">Explanation:</span> {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {!isCurrentPassageSubmitted && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => handleSubmitPassageQuiz(activePassage)}
                    disabled={Object.keys(activePassageAnswers).length < activePassage.questions.length}
                    className="flex items-center gap-2 rounded-xl bg-[#5555d9] px-6 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#4343c4] disabled:opacity-40 transition-all cursor-pointer"
                  >
                    <CheckCheck className="h-4 w-4" />
                    <span>
                      Submit {activePassage.level} Level Answers ({Object.keys(activePassageAnswers).length}/
                      {activePassage.questions.length})
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── SECTION 8: CLASSROOM ACTIVITY: THINK, QUESTION AND EXPLAIN ── */}
        <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-xs space-y-5">
          <div className="border-b border-[#f1f3f7] pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[#5555d9] px-2.5 py-0.5 text-[11px] font-bold text-white">
                SECTION 8 · WORKSHOP
              </span>
              <h2 className="text-xl font-bold text-[#202438]">
                {CRITICAL_READING_B2_DATA.classroomActivity.title}
              </h2>
            </div>
            <p className="text-xs text-[#5555d9] font-medium mt-0.5">
              {CRITICAL_READING_B2_DATA.classroomActivity.titleHindi}
            </p>
            <p className="text-xs text-[#73798b] mt-1">
              {CRITICAL_READING_B2_DATA.classroomActivity.instructionEnglish} (
              {CRITICAL_READING_B2_DATA.classroomActivity.instructionHindi})
            </p>
          </div>

          {/* Guided Response Prompts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CRITICAL_READING_B2_DATA.classroomActivity.prompts.map((p) => (
              <div key={p.id} className="rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-4 space-y-2">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-[#202438]">{p.promptEnglish}</span>
                  <p className="text-[11px] text-[#73798b]">{p.promptHindi}</p>
                </div>
                <textarea
                  rows={2}
                  value={activityInputs[p.id] || ''}
                  disabled={activitySubmitted}
                  onChange={(e) =>
                    setActivityInputs((prev) => ({ ...prev, [p.id]: e.target.value }))
                  }
                  placeholder="Write your analysis here..."
                  className="w-full rounded-lg border border-[#d3d6e0] bg-white p-2.5 text-xs text-[#202438] placeholder-[#9aa0b0] focus:border-[#5555d9] focus:outline-none transition-all disabled:bg-[#f1f3f7]"
                />
              </div>
            ))}
          </div>

          {/* Submit / Results Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#f1f3f7] pt-4">
            <div className="text-xs text-[#73798b]">
              Word count:{' '}
              <span className="font-semibold text-[#202438]">
                {Object.values(activityInputs)
                  .join(' ')
                  .trim()
                  .split(/\s+/)
                  .filter(Boolean).length}
              </span>{' '}
              words written
            </div>

            {activitySubmitted ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2 text-xs font-bold text-emerald-800">
                  <Award className="h-4 w-4 text-emerald-600" />
                  <span>Critical Reflection Submitted & Graded! (25/25 Marks)</span>
                </div>
                <button
                  type="button"
                  onClick={handleResetActivity}
                  className="text-xs font-semibold text-[#50576b] hover:text-[#202438] underline cursor-pointer"
                >
                  Edit Responses
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleSubmitActivity}
                className="flex items-center gap-2 rounded-xl bg-[#5555d9] px-6 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#4343c4] transition-all cursor-pointer"
              >
                <Send className="h-4 w-4" />
                <span>Submit Critical Reflection</span>
              </button>
            )}
          </div>
        </div>

        {hasSubmittedSection6 && (
          <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-[#e2e4ea] pt-5 pb-4">
            <button
              type="button"
              onClick={handleSaveAndQuit}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e2e4ea] bg-white px-4 py-2 text-xs font-bold text-[#202438] shadow-2xs hover:border-[#5555d9] hover:text-[#5555d9] transition-all cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>Save & Quit</span>
            </button>
            <button
              type="button"
              onClick={handleNextLesson}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#5555d9] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#4343c4] transition-all cursor-pointer"
            >
              <span>Next Lesson</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

