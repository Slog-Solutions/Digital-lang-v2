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
  Mail,
  FileCheck,
  AlertTriangle,
  Megaphone,
  Edit3,
  Copy,
  Lock,
} from 'lucide-react';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/b2_u05_formal_writing).
// Original import, kept for reference:
// import {
//   FORMAL_WRITING_B2_DATA,
//   type FormalWritingTypeSample,
//   type WritingPracticeTask,
// } from './formalWritingB2Data';
import { studentTelemetry } from '../../lib/student-telemetry';
import {
  buildWrittenSubmissionDetails,
  recordExerciseAttempt,
  getActiveLessonDurationSeconds,
  formatDurationCompact,
} from './resultTracker';
import { LessonContentGate } from './content/LessonContentGate';
import type { FormalWritingTypeSample, WritingPracticeTask, FormalWritingB2DataContent } from './content/types/formalWritingB2Data';

interface FormalWritingB2LessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
}

function FormalWritingB2LessonViewContent({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
  content,
}: FormalWritingB2LessonViewProps & { content: FormalWritingB2LessonViewBlocks }) {
  const { FORMAL_WRITING_B2_DATA } = content;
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

  // ── Section 4: Writing Types Tab State ──
  const [selectedTypeId, setSelectedTypeId] = useState<string>('email');

  // ── Section 6: Practice Tasks State ──
  const [selectedTaskId, setSelectedTaskId] = useState<number>(1);
  const [taskInputs, setTaskInputs] = useState<Record<number, string>>({
    1: '',
    2: '',
    3: '',
    4: '',
    5: '',
  });
  const [taskSubmitted, setTaskSubmitted] = useState<Record<number, boolean>>({});
  const [showModelAnswer, setShowModelAnswer] = useState<Record<number, boolean>>({});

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

  const isTaskUnlocked = (idx: number) =>
    idx === 0 ||
    FORMAL_WRITING_B2_DATA.practiceTasks
      .slice(0, idx)
      .every((t) => Boolean(taskSubmitted[t.id]));

  const allFiveTasksSubmitted = FORMAL_WRITING_B2_DATA.practiceTasks.every((t) =>
    Boolean(taskSubmitted[t.id])
  );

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

  const activeWritingType = useMemo(() => {
    return (
      FORMAL_WRITING_B2_DATA.writingTypes.find((t) => t.id === selectedTypeId) ||
      FORMAL_WRITING_B2_DATA.writingTypes[0]
    );
  }, [selectedTypeId]);

  const activePracticeTask = useMemo(() => {
    return (
      FORMAL_WRITING_B2_DATA.practiceTasks.find((t) => t.id === selectedTaskId) ||
      FORMAL_WRITING_B2_DATA.practiceTasks[0]
    );
  }, [selectedTaskId]);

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

  // ── Practice Task Submission ──
  const handleSubmitTask = (task: WritingPracticeTask) => {
    const text = taskInputs[task.id] || '';
    if (!text.trim()) {
      alert('Please write your response before submitting this task.');
      return;
    }
    const wordCount = text.trim().split(/\s+/).filter(Boolean).length;

    // Automated rubric scoring out of 20
    let score = 12;
    if (wordCount >= 60) score = 20;
    else if (wordCount >= 40) score = 17;
    else if (wordCount >= 20) score = 14;
    else if (wordCount < 10) score = 6;

    setTaskSubmitted((prev) => ({ ...prev, [task.id]: true }));

    const grammarDetails = buildWrittenSubmissionDetails({
      taskType: 'B2 Formal Writing Task',
      prompt: `${task.titleEnglish}: ${task.taskPromptEnglish}`,
      submittedText: text,
      extraImprovements:
        wordCount < 40 ? ['Expand on supporting reasons and formal sign-offs (target 60+ words).'] : undefined,
    });

    const pct = Math.round((score / 20) * 100);
    recordExerciseAttempt({
      spaceId: '05_level_b2_upper_intermediate',
      spaceName: 'Level B2 Upper Intermediate',
      unitName: 'Formal Writing',
      topicName: `Formal Writing Task: ${task.titleEnglish}`,
      category: 'Writing Task',
      score,
      total: 20,
      percentage: pct,
      grade: grammarDetails.report.grade,
      difficulty: 'B2 Upper-Intermediate',
      cefrLevel: 'B2',
      timeSpentSeconds: 150,
      paperType: 'comprehension',
      errors: grammarDetails.errors,
      weakAreas: grammarDetails.writtenSubmission.improvements?.slice(0, 4) || (wordCount < 40 ? ['Word length below recommended 60 words'] : []),
      recommendations: pct >= 80 ? 'Mastery of formal register and formatting.' : 'Expand on supporting reasons and formal sign-offs.',
      teacherNotes: `Formal composition submitted (${wordCount} words, ${grammarDetails.report.accuracyPercentage}% accuracy): ${score}/20 marks (${pct}%).`,
      writtenSubmission: grammarDetails.writtenSubmission,
    });

    try {
      studentTelemetry.log({
        kind: 'TEST_FINISH',
        title: `Formal Writing: ${task.titleEnglish}`,
        category: 'Formal Writing Task',
        score,
        total: 20,
        percentage: Math.round((score / 20) * 100),
        payload: {
          taskId: task.id,
          taskTitle: task.titleEnglish,
          wordCount,
          score,
          studentId: studentId || 'anonymous',
          studentName: studentName || 'Student',
        },
      });
    } catch {
      // ignore
    }
  };

  const handleResetTask = (taskId: number) => {
    setTaskSubmitted((prev) => ({ ...prev, [taskId]: false }));
  };

  const currentTaskWords = useMemo(() => {
    const text = taskInputs[activePracticeTask.id] || '';
    return text.trim().split(/\s+/).filter(Boolean).length;
  }, [taskInputs, activePracticeTask]);

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-student-canvas pb-24 text-student-ink">
      {/* ── STICKY TOP APP BAR ── */}
      <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-student-sidebar-border dark-nav-bar bg-student-sidebar text-student-sidebar-ink px-6 py-3.5 shadow-xs backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              stopAudio();
              onBackToDashboard();
            }}
            className="flex items-center gap-2 rounded-xl border border-student-border bg-white px-3.5 py-1.5 text-xs font-semibold text-student-muted hover:bg-student-canvas hover:text-student-ink transition-all cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Dashboard</span>
          </button>
          <div className="h-4 w-px bg-student-border" />
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-student-primary/10 px-2 py-0.5 text-[10px] font-bold tracking-wider text-student-primary uppercase">
                {FORMAL_WRITING_B2_DATA.level}
              </span>
              <h1 className="text-sm font-bold text-student-ink">
                {FORMAL_WRITING_B2_DATA.title}
              </h1>
              <span className="text-xs text-student-muted">
                ({FORMAL_WRITING_B2_DATA.hindiTitle})
              </span>
            </div>
          </div>
        </div>

        {/* Right side controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Active Lesson Duration */}
          <div className="flex items-center gap-1.5 rounded-xl border border-student-border bg-student-canvas px-3 py-1 text-xs font-bold text-student-ink">
            <Clock3 className="h-3.5 w-3.5 text-student-primary" />
            <span>Lesson Time: {formatDurationCompact(liveLessonSeconds)}</span>
          </div>

          {/* Voice speed selector */}
          <div className="flex items-center gap-1 bg-student-canvas rounded-lg p-0.5 text-[11px] font-medium text-student-muted">
            <span className="px-1 text-[10px] text-student-muted">Audio Speed:</span>
            {([0.75, 1, 1.25] as const).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => setAudioSpeed(spd)}
                className={`rounded px-1.5 py-0.5 transition-all ${
                  audioSpeed === spd
                    ? 'bg-white font-bold text-student-primary shadow-card'
                    : 'hover:text-student-ink'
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

      <div className="mx-auto max-w-6xl px-6 py-6 space-y-8">
        {/* ── SECTION 0: VIDEO MASTERCLASS PLACEHOLDER ── */}
        <div className="overflow-hidden rounded-2xl border border-student-border bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-student-border bg-student-canvas px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="rounded-lg bg-student-primary/10 p-2 text-student-primary">
                <VideoIcon className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-student-ink">
                  {FORMAL_WRITING_B2_DATA.video.title}
                </h3>
                <p className="text-xs text-student-muted">
                  {FORMAL_WRITING_B2_DATA.video.hindiTitle}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-student-soft border border-student-primary/25 px-2.5 py-1 text-[11px] font-bold text-student-primary">
              {FORMAL_WRITING_B2_DATA.video.tag} · {FORMAL_WRITING_B2_DATA.video.durationText}
            </span>
          </div>

          <div className="relative aspect-video w-full bg-[#12131a] overflow-hidden">
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              src={FORMAL_WRITING_B2_DATA.video.primarySrc}
              onTimeUpdate={handleVideoTimeUpdate}
              onEnded={() => setIsVideoPlaying(false)}
            />

            {!isVideoPlaying && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/55 backdrop-blur-xs p-6 text-center">
                <button
                  type="button"
                  onClick={toggleVideoPlay}
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-student-primary text-white shadow-xl hover:scale-110 hover:bg-student-primary-hover transition-all cursor-pointer"
                >
                  <Play className="h-7 w-7 ml-1" />
                </button>
                <h4 className="mt-4 text-base font-bold text-white">
                  Play Formal Writing Masterclass
                </h4>
                <p className="text-xs text-white/80 max-w-md mt-1">
                  {FORMAL_WRITING_B2_DATA.video.description}
                </p>
              </div>
            )}

            {/* Video Controls Bar */}
            <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/85 via-black/40 to-transparent p-4 flex items-center gap-3 text-white">
              <button
                type="button"
                onClick={toggleVideoPlay}
                className="text-white hover:text-student-soft transition-colors cursor-pointer"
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
                className="flex-1 h-1.5 bg-white/30 rounded-lg appearance-none cursor-pointer accent-student-primary"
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

        {/* ── SECTION 1: WHAT IS FORMAL WRITING? ── */}
        <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-student-border pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                  SECTION 1
                </span>
                <h2 className="text-xl font-bold text-student-ink">
                  What is Formal Writing? (औपचारिक लेखन क्या है?)
                </h2>
              </div>
              <p className="text-xs text-student-muted mt-0.5">
                Official, professional, and educational writing conventions.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                speakText(FORMAL_WRITING_B2_DATA.explanation.english)
              }
              className="shrink-0 flex items-center gap-2 rounded-xl bg-student-primary/10 border border-student-primary/20 px-3.5 py-2 text-xs font-bold text-student-primary hover:bg-student-primary/20 transition-all cursor-pointer self-start sm:self-center"
            >
              <Volume2 className="h-4 w-4" />
              <span>Listen to Definition</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-student-border bg-student-canvas p-5 space-y-2">
              <span className="text-xs font-bold text-student-muted uppercase tracking-wider flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-student-primary" />
                <span>English Definition</span>
              </span>
              <p className="text-sm font-semibold text-student-ink leading-relaxed">
                {FORMAL_WRITING_B2_DATA.explanation.english}
              </p>
            </div>

            <div className="rounded-xl border border-amber-200/70 bg-amber-50/40 p-5 space-y-2">
              <span className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                <span>हिंदी व्याख्या</span>
              </span>
              <p className="text-sm font-semibold text-student-ink leading-relaxed">
                {FORMAL_WRITING_B2_DATA.explanation.hindi}
              </p>
            </div>
          </div>

          {/* 7 Real-world examples */}
          <div className="space-y-2 pt-2">
            <h4 className="text-xs font-bold text-student-muted uppercase tracking-wider">
              Examples of Formal Writing (औपचारिक लेखन के उदाहरण):
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {FORMAL_WRITING_B2_DATA.explanation.examples.map((eg) => (
                <div
                  key={eg.id}
                  className="rounded-xl border border-student-border bg-student-canvas p-3 flex items-start gap-2.5"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-student-primary/10 text-[10px] font-bold text-student-primary shrink-0 mt-0.5">
                    {eg.id}
                  </span>
                  <div className="space-y-0.5 text-xs">
                    <p className="font-bold text-student-ink">{eg.english}</p>
                    <p className="text-student-muted">{eg.hindi}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── SECTION 2: FORMAL WRITING VS INFORMAL WRITING ── */}
        <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-5">
          <div className="border-b border-student-border pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                SECTION 2
              </span>
              <h2 className="text-xl font-bold text-student-ink">
                Formal Writing vs Informal Writing (तुलना)
              </h2>
            </div>
            <p className="text-xs text-student-muted mt-0.5">
              Compare professional, respectful expressions against casual conversational equivalents.
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-student-border">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-student-canvas text-student-muted border-b border-student-border">
                  <th className="px-5 py-3 font-bold text-student-primary">
                    Formal Writing (औपचारिक)
                  </th>
                  <th className="px-5 py-3 font-bold text-student-muted">
                    Informal Writing (अनौपचारिक)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-student-border">
                {FORMAL_WRITING_B2_DATA.formalVsInformal.map((pair) => (
                  <tr key={pair.id} className="hover:bg-student-canvas">
                    <td className="px-5 py-3 font-semibold text-student-ink">
                      {pair.formal}
                    </td>
                    <td className="px-5 py-3 text-student-muted italic">
                      {pair.informal}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Remember callouts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            {FORMAL_WRITING_B2_DATA.rememberNotes.map((rem, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-student-primary/25 bg-student-soft/50 p-3.5 text-xs flex items-start gap-2.5"
              >
                <Lightbulb className="h-4 w-4 text-student-primary shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-student-ink">{rem.term}:</span>{' '}
                  <span className="text-student-muted">{rem.definition}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── SECTION 3: IMPORTANT RULES OF FORMAL WRITING (5 RULES) ── */}
        <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-student-border pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                SECTION 3
              </span>
              <h2 className="text-xl font-bold text-student-ink">
                Important Rules of Formal Writing (5 मुख्य नियम)
              </h2>
            </div>
            <p className="text-xs text-student-muted mt-0.5">
              Essential principles to avoid slang, contractions, and grammatical errors.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Rule 1: Polite Language */}
            <div className="rounded-xl border border-student-border bg-student-canvas p-5 space-y-3">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-student-primary px-2 py-0.5 text-[10px] font-bold text-white">
                  RULE 1
                </span>
                <h3 className="text-sm font-bold text-student-ink">
                  {FORMAL_WRITING_B2_DATA.rules.rule1.titleEnglish}
                </h3>
              </div>
              <p className="text-xs text-student-primary font-medium">
                {FORMAL_WRITING_B2_DATA.rules.rule1.titleHindi}
              </p>
              <div className="space-y-1.5 text-xs">
                <div className="rounded-lg bg-red-50 text-red-700 p-2 flex items-center gap-2 border border-red-200">
                  <XCircle className="h-4 w-4 shrink-0" />
                  <span>Incorrect: {FORMAL_WRITING_B2_DATA.rules.rule1.incorrect}</span>
                </div>
                <div className="rounded-lg bg-emerald-50 text-emerald-800 p-2 flex items-center gap-2 border border-emerald-200">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Correct: {FORMAL_WRITING_B2_DATA.rules.rule1.correct}</span>
                </div>
                <p className="text-[11px] text-student-muted pl-1">
                  हिंदी: {FORMAL_WRITING_B2_DATA.rules.rule1.hindiCorrect}
                </p>
              </div>
            </div>

            {/* Rule 4: Correct Grammar */}
            <div className="rounded-xl border border-student-border bg-student-canvas p-5 space-y-3">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-student-primary px-2 py-0.5 text-[10px] font-bold text-white">
                  RULE 4
                </span>
                <h3 className="text-sm font-bold text-student-ink">
                  {FORMAL_WRITING_B2_DATA.rules.rule4.titleEnglish}
                </h3>
              </div>
              <p className="text-xs text-student-primary font-medium">
                {FORMAL_WRITING_B2_DATA.rules.rule4.titleHindi}
              </p>
              <div className="space-y-1.5 text-xs">
                <div className="rounded-lg bg-red-50 text-red-700 p-2 flex items-center gap-2 border border-red-200">
                  <XCircle className="h-4 w-4 shrink-0" />
                  <span>Incorrect: {FORMAL_WRITING_B2_DATA.rules.rule4.incorrect}</span>
                </div>
                <div className="rounded-lg bg-emerald-50 text-emerald-800 p-2 flex items-center gap-2 border border-emerald-200">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Correct: {FORMAL_WRITING_B2_DATA.rules.rule4.correct}</span>
                </div>
                <p className="text-[11px] text-student-muted pl-1">
                  हिंदी: {FORMAL_WRITING_B2_DATA.rules.rule4.hindiCorrect}
                </p>
              </div>
            </div>

            {/* Rule 2: Avoid Short Forms (Contractions) */}
            <div className="rounded-xl border border-student-border bg-student-canvas p-5 space-y-3">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-student-primary px-2 py-0.5 text-[10px] font-bold text-white">
                  RULE 2
                </span>
                <h3 className="text-sm font-bold text-student-ink">
                  {FORMAL_WRITING_B2_DATA.rules.rule2.titleEnglish}
                </h3>
              </div>
              <p className="text-xs text-student-primary font-medium">
                {FORMAL_WRITING_B2_DATA.rules.rule2.titleHindi}
              </p>
              <div className="overflow-x-auto rounded-lg border border-student-border bg-white">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-student-canvas text-student-muted">
                      <th className="px-3 py-1.5 font-bold">Informal (Short Form)</th>
                      <th className="px-3 py-1.5 font-bold text-student-primary">Formal (Full Form)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-student-border">
                    {FORMAL_WRITING_B2_DATA.rules.rule2.contractions.map((c, idx) => (
                      <tr key={idx}>
                        <td className="px-3 py-1.5 text-red-600 line-through">{c.informal}</td>
                        <td className="px-3 py-1.5 font-bold text-emerald-800">{c.formal}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Rule 3: Avoid Slang */}
            <div className="rounded-xl border border-student-border bg-student-canvas p-5 space-y-3">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-student-primary px-2 py-0.5 text-[10px] font-bold text-white">
                  RULE 3
                </span>
                <h3 className="text-sm font-bold text-student-ink">
                  {FORMAL_WRITING_B2_DATA.rules.rule3.titleEnglish}
                </h3>
              </div>
              <p className="text-xs text-student-primary font-medium">
                {FORMAL_WRITING_B2_DATA.rules.rule3.titleHindi}
              </p>
              <div className="overflow-x-auto rounded-lg border border-student-border bg-white">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-student-canvas text-student-muted">
                      <th className="px-3 py-1.5 font-bold">Informal / Slang</th>
                      <th className="px-3 py-1.5 font-bold text-student-primary">Formal Equivalent</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-student-border">
                    {FORMAL_WRITING_B2_DATA.rules.rule3.slangList.map((s, idx) => (
                      <tr key={idx}>
                        <td className="px-3 py-1.5 text-red-600 line-through">{s.informal}</td>
                        <td className="px-3 py-1.5 font-bold text-emerald-800">{s.formal}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Rule 5: Be Clear and Direct (Full width) */}
          <div className="rounded-xl border border-student-border bg-student-canvas p-5 space-y-3">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-student-primary px-2 py-0.5 text-[10px] font-bold text-white">
                RULE 5
              </span>
              <h3 className="text-sm font-bold text-student-ink">
                {FORMAL_WRITING_B2_DATA.rules.rule5.titleEnglish}
              </h3>
            </div>
            <p className="text-xs text-student-muted">
              {FORMAL_WRITING_B2_DATA.rules.rule5.guidance}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg bg-red-50 text-red-700 p-3 border border-red-200 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <XCircle className="h-4 w-4" />
                  <span>Incorrect (Wordy & Rambling):</span>
                </div>
                <p className="italic">"{FORMAL_WRITING_B2_DATA.rules.rule5.incorrect}"</p>
              </div>
              <div className="rounded-lg bg-emerald-50 text-emerald-800 p-3 border border-emerald-200 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Correct (Concise & Clear):</span>
                </div>
                <p className="font-semibold">"{FORMAL_WRITING_B2_DATA.rules.rule5.correct}"</p>
                <p className="text-[11px] text-student-muted">
                  हिंदी: {FORMAL_WRITING_B2_DATA.rules.rule5.hindiCorrect}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── SECTION 4: 5 COMMON TYPES OF FORMAL WRITING (SAMPLES) ── */}
        <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-student-border pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                  SECTION 4
                </span>
                <h2 className="text-xl font-bold text-student-ink">
                  Common Types of Formal Writing (5 मुख्य प्रकार)
                </h2>
              </div>
              <p className="text-xs text-student-muted mt-0.5">
                Emails, applications, complaint letters, official reports, and public notices with bilingual models.
              </p>
            </div>

            {/* Type Switcher Pills */}
            <div className="flex flex-wrap items-center gap-1.5 bg-student-canvas p-1 rounded-xl">
              {FORMAL_WRITING_B2_DATA.writingTypes.map((wt) => {
                const isSelected = selectedTypeId === wt.id;
                return (
                  <button
                    key={wt.id}
                    type="button"
                    onClick={() => {
                      stopAudio();
                      setSelectedTypeId(wt.id);
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-white text-student-primary shadow-xs font-bold'
                        : 'text-student-muted hover:text-student-ink'
                    }`}
                  >
                    <span>{wt.typeNumber}. {wt.titleEnglish}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Writing Type Card */}
          <div className="rounded-xl border border-student-border bg-student-canvas p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-student-border pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-student-primary px-2 py-0.5 text-[10px] font-bold text-white">
                    TYPE {activeWritingType.typeNumber}
                  </span>
                  <h3 className="text-lg font-bold text-student-ink">
                    {activeWritingType.titleEnglish} ({activeWritingType.titleHindi})
                  </h3>
                </div>
                <p className="text-xs text-student-muted mt-1">
                  {activeWritingType.purposeEnglish} ({activeWritingType.purposeHindi})
                </p>
              </div>

              <button
                type="button"
                onClick={() => speakText(activeWritingType.sampleEnglish)}
                className="shrink-0 flex items-center gap-2 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover transition-all cursor-pointer self-start sm:self-center"
              >
                <Volume2 className="h-4 w-4" />
                <span>Listen to Model</span>
              </button>
            </div>

            {/* Structure points if available */}
            {activeWritingType.structure && (
              <div className="rounded-lg bg-white border border-student-border p-3 text-xs space-y-1">
                <span className="font-bold text-student-primary">Structure (संरचना):</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-student-muted">
                  {activeWritingType.structure.map((st, sIdx) => (
                    <div key={sIdx}>{st}</div>
                  ))}
                </div>
              </div>
            )}

            {/* Model Sample side-by-side */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-student-muted uppercase tracking-wider">
                {activeWritingType.sampleTitle}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl bg-white border border-student-border p-4 space-y-2">
                  <span className="text-xs font-bold text-student-muted uppercase tracking-wider flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5 text-student-primary" />
                    <span>English Model</span>
                  </span>
                  <p className="text-xs text-student-ink leading-relaxed whitespace-pre-line font-mono bg-student-canvas p-3 rounded-lg border border-student-border">
                    {activeWritingType.sampleEnglish}
                  </p>
                </div>

                <div className="rounded-xl bg-white border border-amber-200/80 p-4 space-y-2">
                  <span className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                    <span>हिंदी अनुवाद</span>
                  </span>
                  <p className="text-xs text-student-ink leading-relaxed whitespace-pre-line bg-amber-50/30 p-3 rounded-lg border border-amber-100">
                    {activeWritingType.sampleHindi}
                  </p>
                </div>
              </div>
            </div>

            {/* Key takeaways */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              <span className="font-bold text-student-muted">Key Takeaways:</span>
              {activeWritingType.keyTakeaways.map((take, tIdx) => (
                <span key={tIdx} className="rounded-md bg-white border border-student-border px-2.5 py-1 text-student-ink">
                  ✓ {take}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* ── SECTION 5: USEFUL FORMAL ENGLISH PHRASES ── */}
        <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-5">
          <div className="border-b border-student-border pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-student-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                SECTION 5
              </span>
              <h2 className="text-xl font-bold text-student-ink">
                Useful Formal English Phrases (उपयोगी औपचारिक वाक्य)
              </h2>
            </div>
            <p className="text-xs text-student-muted mt-0.5">
              10 high-impact phrases with Hindi meanings and native pronunciation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {FORMAL_WRITING_B2_DATA.phrases.map((phrase) => (
              <div
                key={phrase.id}
                className="rounded-xl border border-student-border bg-student-canvas p-3.5 flex items-center justify-between gap-3 hover:border-student-primary/40 transition-colors"
              >
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-student-ink">
                    {phrase.phrase}
                  </p>
                  <p className="text-xs text-student-primary font-medium">
                    {phrase.hindi}
                  </p>
                  <p className="text-[10px] text-student-muted">
                    Context: {phrase.context}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => speakText(phrase.phrase)}
                  className="shrink-0 flex h-8 w-8 items-center justify-center rounded-lg bg-white border border-student-border text-student-muted hover:bg-student-primary hover:text-white transition-colors cursor-pointer"
                  title="Listen"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* ── SECTION 6: FORMAL WRITING PRACTICE TASKS (STUDIO) ── */}
        <div className="rounded-2xl border border-student-border bg-white p-6 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-student-border pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-student-primary px-2.5 py-0.5 text-[11px] font-bold text-white">
                  SECTION 6 · PRACTICE STUDIO
                </span>
                <h2 className="text-xl font-bold text-student-ink">
                  Formal Writing Practice Tasks (5 अभ्यास कार्य)
                </h2>
              </div>
              <p className="text-xs text-student-muted mt-0.5">
                Students should attempt these writing activities independently with dedicated textareas and submission evaluation.
              </p>
            </div>

            {/* Task Switcher (Sequential 1 by 1) */}
            <div className="flex flex-wrap items-center gap-1.5 bg-student-canvas p-1 rounded-xl">
              {FORMAL_WRITING_B2_DATA.practiceTasks.map((task, idx) => {
                const isSelected = selectedTaskId === task.id;
                const isDone = Boolean(taskSubmitted[task.id]);
                const unlocked = isTaskUnlocked(idx);
                return (
                  <button
                    key={task.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => {
                      if (!unlocked) return;
                      setSelectedTaskId(task.id);
                    }}
                    className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                      !unlocked
                        ? 'text-[#9aa0b0] opacity-60 cursor-not-allowed'
                        : isSelected
                        ? 'bg-white text-student-primary shadow-xs font-bold cursor-pointer'
                        : 'text-student-muted hover:text-student-ink cursor-pointer'
                    }`}
                  >
                    {!unlocked && <Lock className="h-3 w-3" />}
                    <span>Task {task.id}</span>
                    {isDone && <CheckCircle2 className="h-3 w-3 text-emerald-600" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Task Studio */}
          <div className="rounded-xl border border-student-border bg-student-canvas p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-student-border pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-student-primary px-2 py-0.5 text-[10px] font-bold text-white">
                    TASK 0{activePracticeTask.id}
                  </span>
                  <h3 className="text-base font-bold text-student-ink">
                    {activePracticeTask.titleEnglish} ({activePracticeTask.titleHindi})
                  </h3>
                </div>
                <p className="text-xs font-semibold text-student-ink mt-1.5">
                  Prompt: {activePracticeTask.taskPromptEnglish}
                </p>
                <p className="text-xs text-student-muted">
                  हिंदी: {activePracticeTask.taskPromptHindi}
                </p>
              </div>

              <span className="shrink-0 rounded-full bg-white border border-student-border px-3 py-1 text-xs font-bold text-student-primary self-start sm:self-center">
                Target: {activePracticeTask.suggestedWordCount}
              </span>
            </div>

            {/* Structural Checklist */}
            <div className="rounded-lg bg-white border border-student-border p-3 text-xs space-y-1">
              <span className="font-bold text-student-primary">Self-Check Elements to Include:</span>
              <div className="flex flex-wrap items-center gap-2 text-student-muted pt-1">
                {activePracticeTask.checklist.map((chk, cIdx) => (
                  <span key={cIdx} className="rounded-md bg-student-canvas px-2 py-0.5 text-[11px]">
                    ☐ {chk}
                  </span>
                ))}
              </div>
            </div>

            {/* Textarea Studio */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-student-muted flex items-center gap-1.5">
                  <Edit3 className="h-3.5 w-3.5 text-student-primary" />
                  <span>Your Written Response:</span>
                </span>
                <span className="text-student-muted">
                  Words: <span className="font-bold text-student-ink">{currentTaskWords}</span> | Characters:{' '}
                  <span className="font-bold text-student-ink">
                    {(taskInputs[activePracticeTask.id] || '').length}
                  </span>
                </span>
              </div>

              <textarea
                rows={9}
                value={taskInputs[activePracticeTask.id] || ''}
                disabled={taskSubmitted[activePracticeTask.id]}
                onChange={(e) =>
                  setTaskInputs((prev) => ({
                    ...prev,
                    [activePracticeTask.id]: e.target.value,
                  }))
                }
                placeholder={activePracticeTask.placeholderText}
                className="w-full rounded-xl border border-student-border bg-white p-4 text-xs font-mono text-student-ink placeholder-[#9aa0b0] focus:border-student-primary focus:outline-none transition-all disabled:bg-student-canvas"
              />
            </div>

            {/* Submit Bar & Action Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-3">
                {taskSubmitted[activePracticeTask.id] ? (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-800">
                      ✓ Response Submitted (Score: {currentTaskWords >= 60 ? '20' : currentTaskWords >= 40 ? '17' : '14'}/20 Marks)
                    </span>
                    <button
                      type="button"
                      onClick={() => handleResetTask(activePracticeTask.id)}
                      className="text-xs font-semibold text-student-muted hover:text-student-ink underline cursor-pointer"
                    >
                      Edit Response
                    </button>
                    {activePracticeTask.id < FORMAL_WRITING_B2_DATA.practiceTasks.length && (
                      <button
                        type="button"
                        onClick={() => {
                          stopAudio();
                          const nextTask = FORMAL_WRITING_B2_DATA.practiceTasks.find(
                            (t) => t.id === activePracticeTask.id + 1
                          );
                          if (nextTask) setSelectedTaskId(nextTask.id);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover transition-all cursor-pointer"
                      >
                        <span>Next Task</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSubmitTask(activePracticeTask)}
                    disabled={currentTaskWords < 10}
                    className="flex items-center gap-2 rounded-xl bg-student-primary px-6 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover disabled:opacity-40 transition-all cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    <span>Submit Task {activePracticeTask.id}</span>
                  </button>
                )}
              </div>

              {/* Toggle Model Answer */}
              <button
                type="button"
                onClick={() =>
                  setShowModelAnswer((prev) => ({
                    ...prev,
                    [activePracticeTask.id]: !prev[activePracticeTask.id],
                  }))
                }
                className="flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-3.5 py-2 text-xs font-semibold text-student-muted hover:bg-student-canvas transition-all cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>
                  {showModelAnswer[activePracticeTask.id]
                    ? 'Hide Model Answer'
                    : 'Show Model Answer (आदर्श उत्तर)'}
                </span>
              </button>
            </div>

            {/* Model Answer Reveal Box */}
            {showModelAnswer[activePracticeTask.id] && (
              <div className="rounded-xl border border-student-primary/25 bg-white p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-student-border pb-2">
                  <span className="text-xs font-bold text-student-primary uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span>Reference Model Answer (आदर्श उत्तर)</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => speakText(activePracticeTask.modelAnswer)}
                    className="text-xs font-semibold text-student-primary hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Listen</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                  <div className="bg-student-canvas p-3.5 rounded-lg border border-student-border whitespace-pre-line text-student-ink">
                    {activePracticeTask.modelAnswer}
                  </div>
                  <div className="bg-amber-50/40 p-3.5 rounded-lg border border-amber-200/80 whitespace-pre-line text-student-ink font-sans">
                    {activePracticeTask.modelAnswerHindi}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {allFiveTasksSubmitted && (
          <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-student-border pt-5 pb-4">
            <button
              type="button"
              onClick={handleSaveAndQuit}
              className="inline-flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-4 py-2 text-xs font-bold text-student-ink shadow-card hover:border-student-primary hover:text-student-primary transition-all cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>Save & Quit</span>
            </button>
            <button
              type="button"
              onClick={handleNextLesson}
              className="inline-flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover transition-all cursor-pointer"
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


type FormalWritingB2LessonViewBlocks = FormalWritingB2DataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function FormalWritingB2LessonView(props: FormalWritingB2LessonViewProps) {
  return (
    <LessonContentGate<FormalWritingB2LessonViewBlocks> lessonKey="b2_u05_formal_writing">
      {(content) => <FormalWritingB2LessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
