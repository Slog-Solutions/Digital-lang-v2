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
  Clock3,
  Check,
  Award,
  AlertCircle,
  AlignLeft,
  FileText,
  Lightbulb,
  CheckCheck,
  Send,
  Timer,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Target,
  Edit3,
  Bookmark,
  Layers,
  HelpCircle,
  Copy,
  History,
} from 'lucide-react';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/a2_u07_paragraph_writing).
// Original import, kept for reference:
// import {
//   PARAGRAPH_WRITING_DATA,
//   evaluateParagraphSubmission,
//   type ParagraphEvaluationResult,
//   type ModelParagraph,
//   type WritingTaskTier,
// } from './paragraphWritingData';
import { studentTelemetry } from '../../lib/student-telemetry';
import {
  buildWrittenSubmissionDetails,
  openGrammarAttemptHistory,
  recordExerciseAttempt,
  getActiveLessonDurationSeconds,
  formatDurationCompact,
} from './resultTracker';
import { LessonContentGate } from './content/LessonContentGate';
import { evaluateParagraphSubmission } from './content/scoring/paragraphWriting';
import type { ParagraphEvaluationResult, ModelParagraph, WritingTaskTier, ParagraphWritingDataContent } from './content/types/paragraphWritingData';

interface ParagraphWritingLessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
}

function ParagraphWritingLessonViewContent({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
  content,
}: ParagraphWritingLessonViewProps & { content: ParagraphWritingLessonViewBlocks }) {
  const { PARAGRAPH_WRITING_DATA } = content;
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<
    'all' | 'video' | 'concepts' | 'rules' | 'connectors' | 'examples' | 'practice_tasks' | 'writing_test'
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

  function handleSaveAndQuit() {
    stopAudio();
    if (onSaveAndExit) {
      onSaveAndExit();
    } else {
      onBackToDashboard();
    }
  }

  function handleNextLesson() {
    stopAudio();
    if (onNextLesson) {
      onNextLesson();
    } else if (onSaveAndExit) {
      onSaveAndExit();
    } else {
      onBackToDashboard();
    }
  }

  // Audio / Speech Synthesis state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [activeAudioKey, setActiveAudioKey] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<'1×' | '0.75×' | '1.25×'>('1×');

  // Video state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoHasError, setVideoHasError] = useState(false);

  // Example selector state
  const [selectedExampleId, setSelectedExampleId] = useState<string>('ex_1');

  // Practice task selector state
  const [activeTaskTierId, setActiveTaskTierId] = useState<string>('tier_easy');
  const [selectedTaskTopicId, setSelectedTaskTopicId] = useState<string>('topic_1');
  // Active topic applied to Section 8 Practical Writing Test (null = default "My Future Goals")
  const [practicalTaskTopicId, setPracticalTaskTopicId] = useState<string | null>(null);

  // Practical Writing Test state
  const [studentParagraph, setStudentParagraph] = useState('');
  const [timerSeconds, setTimerSeconds] = useState(20 * 60); // 20 minutes
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [hasStartedTimer, setHasStartedTimer] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState<ParagraphEvaluationResult | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [showModelAnswer, setShowModelAnswer] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const selectedPracticalInfo = useMemo(() => {
    if (!practicalTaskTopicId) return null;
    for (const tier of PARAGRAPH_WRITING_DATA.section7Tasks) {
      const topic = tier.topics.find((t) => t.id === practicalTaskTopicId);
      if (topic) return { tier, topic };
    }
    return null;
  }, [practicalTaskTopicId]);

  const { targetMinWords, targetMaxWords } = useMemo(() => {
    const rangeMatch = selectedPracticalInfo?.tier.targetWordRange.match(/(\d+)[–-](\d+)/);
    if (rangeMatch) {
      return {
        targetMinWords: Number(rangeMatch[1]),
        targetMaxWords: Number(rangeMatch[2]),
      };
    }
    return {
      targetMinWords: PARAGRAPH_WRITING_DATA.section8Test.minWords,
      targetMaxWords: PARAGRAPH_WRITING_DATA.section8Test.maxWords,
    };
  }, [selectedPracticalInfo]);

  const activeTestTitle = selectedPracticalInfo
    ? selectedPracticalInfo.topic.titleEnglish
    : 'My Future Goals';
  const activeTestQuestionEn = selectedPracticalInfo
    ? `Write a paragraph on "${selectedPracticalInfo.topic.titleEnglish}".`
    : PARAGRAPH_WRITING_DATA.section8Test.questionEnglish;
  const activeTestQuestionHi = selectedPracticalInfo
    ? `प्रश्न: "${selectedPracticalInfo.topic.titleHindi}" विषय पर एक अनुच्छेद लिखिए।`
    : PARAGRAPH_WRITING_DATA.section8Test.questionHindi;
  const activeTestInstructionsEn = useMemo(
    () =>
      PARAGRAPH_WRITING_DATA.section8Test.instructions.map((inst, idx) =>
        idx === 0 && selectedPracticalInfo ? `Write ${targetMinWords}–${targetMaxWords} words.` : inst
      ),
    [selectedPracticalInfo, targetMinWords, targetMaxWords]
  );
  const activeTestInstructionsHi = useMemo(
    () =>
      PARAGRAPH_WRITING_DATA.section8Test.instructionsHindi.map((inst, idx) =>
        idx === 0 && selectedPracticalInfo ? `${targetMinWords}–${targetMaxWords} शब्दों में लिखें।` : inst
      ),
    [selectedPracticalInfo, targetMinWords, targetMaxWords]
  );

  function handleSelectTaskForPracticalTest(tierId: string, topicId: string, openTestSection = false) {
    setActiveTaskTierId(tierId);
    setSelectedTaskTopicId(topicId);
    setPracticalTaskTopicId(topicId);
    setEvaluationResult(null);
    setIsSubmitted(false);
    setShowModelAnswer(false);

    if (openTestSection) {
      if (activeTab !== 'all' && activeTab !== 'writing_test') {
        setActiveTab('writing_test');
      } else {
        setTimeout(() => {
          document.getElementById('section-practical-test')?.scrollIntoView({ behavior: 'smooth' });
        }, 50);
      }
    }
  }

  // Live word counter
  const wordCount = useMemo(() => {
    const trimmed = studentParagraph.trim();
    return trimmed.length > 0 ? trimmed.split(/\s+/).filter(Boolean).length : 0;
  }, [studentParagraph]);

  const charCount = studentParagraph.length;

  // Practical Writing Test countdown timer
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            setIsTimerRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, timerSeconds]);

  // Audio helper
  function stopAudio() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAudio(false);
    setActiveAudioKey(null);
  }

  function playAudio(key: string, text: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    if (activeAudioKey === key && isPlayingAudio) {
      stopAudio();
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
    };

    utterance.onerror = () => {
      setIsPlayingAudio(false);
      setActiveAudioKey(null);
    };

    window.speechSynthesis.speak(utterance);
  }

  // Handle Practical Test Submission & Evaluation
  function handleEvaluateTest() {
    if (!studentParagraph.trim()) {
      alert('Please write your response before submitting.');
      return;
    }

    setIsEvaluating(true);
    stopAudio();

    // Perform rubric evaluation
    setTimeout(() => {
      const result = evaluateParagraphSubmission(studentParagraph, {
        topicTitle: activeTestTitle,
        guidingQuestions: selectedPracticalInfo?.topic.guidingQuestions,
        minWords: targetMinWords,
        maxWords: targetMaxWords,
      });
      setEvaluationResult(result);
      setIsSubmitted(true);
      setIsEvaluating(false);

      // Stop timer on submission
      setIsTimerRunning(false);

      const pct = Math.round((result.totalScore / 20) * 100);
      const gradeLabel =
        pct >= 85
          ? 'A (Mastery)'
          : pct >= 70
            ? 'B (Proficient)'
            : pct >= 50
              ? 'C (Developing)'
              : 'Needs Practice';

      const grammarDetails = buildWrittenSubmissionDetails({
        taskType: 'Paragraph Writing Test',
        prompt: activeTestQuestionEn,
        submittedText: studentParagraph,
        connectorsUsed: result.detectedConnectingWords,
        rubricBreakdown: [
          { label: 'Word Count Compliance', score: result.scoreBreakdown.wordCountScore, maxScore: 5 },
          { label: 'Paragraph Structure', score: result.scoreBreakdown.structureScore, maxScore: 5 },
          { label: 'Connecting Words', score: result.scoreBreakdown.connectingWordsScore, maxScore: 4 },
          { label: 'Topic Relevance', score: result.scoreBreakdown.topicRelevanceScore, maxScore: 3 },
          { label: 'Grammar & Mechanics', score: result.scoreBreakdown.mechanicsScore, maxScore: 3 },
        ],
        extraStrengths: result.feedback.strengths,
        extraImprovements: result.feedback.improvements,
      });

      recordExerciseAttempt({
        spaceId: '03_level_a2_elementary',
        spaceName: 'A2 Elementary',
        unitName: 'Paragraph Writing',
        topicName: `Paragraph Writing Test (${activeTestTitle})`,
        category: 'Writing Task',
        score: result.totalScore,
        total: 20,
        percentage: pct,
        grade: gradeLabel,
        difficulty: 'A2 Elementary',
        cefrLevel: 'A2',
        timeSpentSeconds: 20 * 60 - timerSeconds || 120,
        paperType: 'comprehension',
        errors: grammarDetails.errors,
        weakAreas: grammarDetails.writtenSubmission.improvements?.slice(0, 5) || result.feedback.improvements || [],
        recommendations: result.feedback.strengths.join(' ') || result.feedback.hindiSummary,
        teacherNotes: `Paragraph test (${activeTestTitle}) evaluated: ${result.totalScore}/20 (${pct}%) with ${result.wordCount} words (${grammarDetails.report.accuracyPercentage}% grammar accuracy).`,
        writtenSubmission: grammarDetails.writtenSubmission,
      });

      // Telemetry log for teacher report card
      studentTelemetry.log({
        kind: 'TEST_FINISH',
        title: `Paragraph Writing Test (${activeTestTitle})`,
        category: 'Writing Task',
        score: result.totalScore,
        total: 20,
        percentage: Math.round((result.totalScore / 20) * 100),
        payload: {
          wordCount: result.wordCount,
          targetMet: result.targetMet,
          connectingWordsCount: result.connectingWordsCount,
          grade: result.grade,
          gradeLabel: result.gradeLabel,
          timeSpentSeconds: 20 * 60 - timerSeconds,
          writtenSubmission: grammarDetails.writtenSubmission,
        },
      });
    }, 450);
  }

  // Load sample answer into editor for study
  function handleLoadSampleAnswer() {
    setStudentParagraph(PARAGRAPH_WRITING_DATA.section8Test.sampleModelAnswer.paragraphText);
  }

  function handleResetTest() {
    setStudentParagraph('');
    setEvaluationResult(null);
    setIsSubmitted(false);
    setTimerSeconds(20 * 60);
    setIsTimerRunning(false);
    setHasStartedTimer(false);
  }

  // Format timer
  const minutes = Math.floor(timerSeconds / 60);
  const seconds = timerSeconds % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const currentExample = PARAGRAPH_WRITING_DATA.section6Examples.find((e) => e.id === selectedExampleId) || PARAGRAPH_WRITING_DATA.section6Examples[0];
  const currentTaskTier = PARAGRAPH_WRITING_DATA.section7Tasks.find((t) => t.id === activeTaskTierId) || PARAGRAPH_WRITING_DATA.section7Tasks[0];

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-student-canvas pb-24 text-student-ink">
      {/* ── TOP STICKY BAR ── */}
      <header className="sticky top-0 z-30 border-b border-student-sidebar-border dark-nav-bar bg-student-sidebar text-student-sidebar-ink backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                stopAudio();
                onBackToDashboard();
              }}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-student-border bg-white text-student-muted hover:bg-student-canvas transition-all shadow-card"
              title="Back to dashboard"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-student-soft px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-student-primary">
                  A2 · Elementary · Unit 07
                </span>
                <span className="text-xs text-student-muted">English Writing Lab</span>
              </div>
              <h1 className="text-base sm:text-lg font-black text-student-ink">
                Paragraph Writing <span className="font-normal text-xs text-student-muted">(अनुच्छेद लेखन)</span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-3 py-1.5 text-xs font-bold text-student-primary shadow-card">
              <Clock3 className="h-3.5 w-3.5 text-student-primary" />
              <span>Lesson Time: {formatDurationCompact(liveLessonSeconds)}</span>
            </div>

            {/* Audio Speed Selector */}
            <div className="flex items-center rounded-xl border border-student-border bg-student-canvas p-0.5 text-xs font-bold text-student-muted">
              {(['0.75×', '1×', '1.25×'] as const).map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setAudioSpeed(spd)}
                  className={`rounded-lg px-2 py-1 transition-all ${
                    audioSpeed === spd ? 'bg-white text-student-primary shadow-card' : 'hover:text-student-ink'
                  }`}
                >
                  {spd}
                </button>
              ))}
            </div>

            {/* Stop audio button if speaking */}
            {isPlayingAudio && (
              <button
                type="button"
                onClick={stopAudio}
                className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 transition-all animate-pulse"
              >
                <VolumeX className="h-3.5 w-3.5" />
                <span>Stop Voice</span>
              </button>
            )}

            {/* Jump to Practical Test */}
            <button
              type="button"
              onClick={() => {
                setActiveTab('writing_test');
                const testEl = document.getElementById('section-practical-test');
                if (testEl) testEl.scrollIntoView({ behavior: 'smooth' });
              }}
              className="hidden sm:flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-student-primary to-student-primary px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:from-student-primary-hover hover:to-student-primary transition-all"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>Practice Test (20 Marks)</span>
            </button>
          </div>
        </div>

        {/* Navigation Sub-Tabs */}
        <div className="mx-auto flex max-w-7xl overflow-x-auto px-4 py-2 sm:px-6 gap-1.5 no-scrollbar text-xs font-bold">
          {[
            { id: 'all', label: 'All Content' },
            { id: 'video', label: 'Masterclass Video' },
            { id: 'concepts', label: '1. Definition & Structure' },
            { id: 'rules', label: '2. Rules & Steps' },
            { id: 'connectors', label: '3. Connecting Words' },
            { id: 'examples', label: '4. Model Paragraphs (5)' },
            { id: 'practice_tasks', label: '5. Writing Tasks' },
            { id: 'writing_test', label: '6. Practical Test & Evaluation' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`whitespace-nowrap rounded-xl px-3 py-1.5 transition-all ${
                activeTab === tab.id
                  ? 'bg-student-primary text-white shadow-card'
                  : 'bg-white text-student-muted hover:bg-student-canvas hover:text-student-ink border border-student-border'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* ── MAIN CONTENT CONTAINER ── */}
      <main className="mx-auto max-w-5xl px-4 pt-6 sm:px-6 space-y-8">
        {/* ── SECTION 0: VIDEO MASTERCLASS PLACEHOLDER ── */}
        {(activeTab === 'all' || activeTab === 'video') && (
          <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-student-soft text-student-primary">
                  <VideoIcon className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-student-ink">
                    {PARAGRAPH_WRITING_DATA.video.title}
                  </h2>
                  <p className="text-xs text-student-muted">
                    {PARAGRAPH_WRITING_DATA.video.description}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                {PARAGRAPH_WRITING_DATA.video.filename}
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
                  <source src={PARAGRAPH_WRITING_DATA.video.primarySrc} type="video/mp4" />
                  <source src={PARAGRAPH_WRITING_DATA.video.secondarySrc} type="video/mp4" />
                  <source src={PARAGRAPH_WRITING_DATA.video.fallbackSrc} type="video/mp4" />
                  Your browser does not support HTML5 video.
                </video>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-900 via-student-primary to-slate-900 text-white">
                  <div className="h-16 w-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center mb-4 border border-white/20">
                    <VideoIcon className="h-8 w-8 text-student-primary" />
                  </div>
                  <h3 className="text-xl font-black">Paragraph Writing Video Masterclass</h3>
                  <p className="mt-2 max-w-md text-xs text-slate-300">
                    File: <code className="bg-black/30 px-2 py-0.5 rounded text-amber-300">{PARAGRAPH_WRITING_DATA.video.filename}</code>
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Place video file in <code className="text-white">/public/videos/{PARAGRAPH_WRITING_DATA.video.filename}</code> for offline video playback.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setVideoHasError(false);
                      if (videoRef.current) videoRef.current.load();
                    }}
                    className="mt-4 flex items-center gap-2 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover transition-all shadow-xs"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Retry Loading Video</span>
                  </button>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ── SECTION 1 & 2: WHAT IS PARAGRAPH WRITING & STRUCTURE ── */}
        {(activeTab === 'all' || activeTab === 'concepts') && (
          <div className="space-y-6">
            {/* 1. What is Paragraph Writing? */}
            <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-3 mb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft font-black text-xs text-student-primary">
                    1
                  </span>
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-student-ink">
                      {PARAGRAPH_WRITING_DATA.section1Definition.headingEnglish}
                    </h2>
                    <span className="text-xs font-medium text-student-muted">
                      {PARAGRAPH_WRITING_DATA.section1Definition.headingHindi}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    playAudio(
                      'def_paragraph',
                      `${PARAGRAPH_WRITING_DATA.section1Definition.english} For example: ${PARAGRAPH_WRITING_DATA.section1Definition.example.englishText}`
                    )
                  }
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all shadow-card ${
                    activeAudioKey === 'def_paragraph' && isPlayingAudio
                      ? 'border-student-primary bg-student-soft text-student-primary'
                      : 'border-student-border bg-white text-student-muted hover:bg-student-canvas'
                  }`}
                >
                  <Volume2 className="h-3.5 w-3.5 text-student-primary" />
                  <span>{activeAudioKey === 'def_paragraph' && isPlayingAudio ? 'Speaking...' : 'Listen Audio'}</span>
                </button>
              </div>

              {/* Definition Box */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                <div className="rounded-2xl border border-student-primary/25 bg-student-soft/40 p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-student-primary block mb-1">
                    English Definition
                  </span>
                  <p className="text-sm font-semibold text-student-ink leading-relaxed">
                    {PARAGRAPH_WRITING_DATA.section1Definition.english}
                  </p>
                </div>

                <div className="rounded-2xl border border-amber-100 bg-amber-50/40 p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block mb-1">
                    हिंदी में समझें
                  </span>
                  <p className="text-sm font-semibold text-slate-800 leading-relaxed">
                    {PARAGRAPH_WRITING_DATA.section1Definition.hindi}
                  </p>
                </div>
              </div>

              {/* Example Card */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-700 border border-slate-200">
                    Example Topic: {PARAGRAPH_WRITING_DATA.section1Definition.example.topicEnglish} ({PARAGRAPH_WRITING_DATA.section1Definition.example.topicHindi})
                  </span>
                </div>
                <p className="text-sm font-medium text-student-ink leading-relaxed mb-2">
                  {PARAGRAPH_WRITING_DATA.section1Definition.example.englishText}
                </p>
                <p className="text-xs font-medium text-student-muted leading-relaxed border-t border-slate-200/80 pt-2">
                  {PARAGRAPH_WRITING_DATA.section1Definition.example.hindiText}
                </p>
              </div>
            </section>

            {/* 2. Structure of a Paragraph */}
            <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-3 mb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft font-black text-xs text-student-primary">
                    2
                  </span>
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-student-ink">
                      {PARAGRAPH_WRITING_DATA.section2Structure.headingEnglish}
                    </h2>
                    <span className="text-xs font-medium text-student-muted">
                      {PARAGRAPH_WRITING_DATA.section2Structure.headingHindi}
                    </span>
                  </div>
                </div>

                <div className="text-xs text-student-muted italic">
                  {PARAGRAPH_WRITING_DATA.section2Structure.summaryEnglish} ({PARAGRAPH_WRITING_DATA.section2Structure.summaryHindi})
                </div>
              </div>

              {/* 3 Main Parts */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {PARAGRAPH_WRITING_DATA.section2Structure.parts.map((part) => (
                  <div
                    key={part.id}
                    className={`rounded-2xl border p-4 shadow-card transition-all ${part.colorClass}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/80 border border-current">
                        Part {part.partNumber} · {part.stage}
                      </span>
                      <button
                        type="button"
                        onClick={() => playAudio(`part_${part.id}`, `${part.name}. ${part.roleEnglish}. For example: ${part.exampleEnglish}`)}
                        className="p-1 rounded-lg bg-white/70 hover:bg-white transition-all"
                        title="Listen explanation & example"
                      >
                        <Volume2 className="h-3.5 w-3.5 text-current" />
                      </button>
                    </div>

                    <h3 className="text-base font-black text-slate-900 mb-0.5">
                      {part.name} <span className="font-semibold text-xs opacity-80">({part.hindiName})</span>
                    </h3>

                    <p className="text-xs font-medium text-slate-800 leading-relaxed mb-2">
                      {part.roleEnglish}
                    </p>
                    <p className="text-[11px] text-slate-600 leading-relaxed mb-3">
                      {part.roleHindi}
                    </p>

                    <div className="rounded-xl bg-white/90 p-2.5 text-xs border border-white">
                      <span className="font-bold text-[10px] uppercase text-slate-500 block mb-0.5">Example:</span>
                      <p className="font-semibold text-slate-800">{part.exampleEnglish}</p>
                      <p className="text-[11px] text-slate-600 mt-1">{part.exampleHindi}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ── SECTION 3 & 4: RULES & HOW TO WRITE (6 STEPS) ── */}
        {(activeTab === 'all' || activeTab === 'rules') && (
          <div className="space-y-6">
            {/* 3. Rules of Paragraph Writing */}
            <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
              <div className="flex items-center gap-2.5 border-b border-student-border pb-3 mb-4">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft font-black text-xs text-student-primary">
                  3
                </span>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-student-ink">
                    {PARAGRAPH_WRITING_DATA.section3Rules.headingEnglish}
                  </h2>
                  <span className="text-xs font-medium text-student-muted">
                    {PARAGRAPH_WRITING_DATA.section3Rules.headingHindi}
                  </span>
                </div>
              </div>

              {/* Rules Table */}
              <div className="overflow-hidden rounded-2xl border border-student-border">
                <table className="w-full text-left text-xs">
                  <thead className="bg-student-canvas border-b border-student-border text-student-muted">
                    <tr>
                      <th className="py-2.5 px-3 font-bold text-center w-12">#</th>
                      <th className="py-2.5 px-3 font-bold">Rule (नियम)</th>
                      <th className="py-2.5 px-4 font-bold">English Explanation</th>
                      <th className="py-2.5 px-4 font-bold">हिंदी में समझें</th>
                      <th className="py-2.5 px-3 text-center w-12">Audio</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-student-border text-student-ink">
                    {PARAGRAPH_WRITING_DATA.section3Rules.rules.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-2.5 px-3 text-center font-bold text-student-primary">{item.id}</td>
                        <td className="py-2.5 px-3 font-black text-student-ink">{item.rule}</td>
                        <td className="py-2.5 px-4 font-medium text-slate-800">{item.englishExplanation}</td>
                        <td className="py-2.5 px-4 font-medium text-student-muted">{item.hindiExplanation}</td>
                        <td className="py-2.5 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => playAudio(`rule_${item.id}`, `Rule ${item.id}: ${item.rule}. ${item.englishExplanation}`)}
                            className="p-1 rounded-lg hover:bg-student-soft text-student-primary transition-all"
                            title={`Listen Rule ${item.id}`}
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* 4. How to Write a Paragraph? (6 Easy Steps) */}
            <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-3 mb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft font-black text-xs text-student-primary">
                    4
                  </span>
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-student-ink">
                      {PARAGRAPH_WRITING_DATA.section4Steps.headingEnglish}
                    </h2>
                    <span className="text-xs font-medium text-student-muted">
                      {PARAGRAPH_WRITING_DATA.section4Steps.headingHindi}
                    </span>
                  </div>
                </div>
                <span className="text-xs font-bold text-student-primary bg-student-soft px-2.5 py-1 rounded-xl">
                  {PARAGRAPH_WRITING_DATA.section4Steps.summaryEnglish} ({PARAGRAPH_WRITING_DATA.section4Steps.summaryHindi})
                </span>
              </div>

              {/* 6 Steps Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {PARAGRAPH_WRITING_DATA.section4Steps.steps.map((st) => (
                  <div
                    key={st.stepNumber}
                    className="group relative rounded-2xl border border-student-border bg-white p-4 shadow-card hover:border-student-primary/40 hover:shadow-xs transition-all"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-student-soft text-student-primary font-black text-xs">
                        {st.stepNumber}
                      </span>
                      <button
                        type="button"
                        onClick={() => playAudio(`step_${st.stepNumber}`, `Step ${st.stepNumber}: ${st.titleEnglish}. ${st.descEnglish}`)}
                        className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-student-primary transition-all"
                        title="Listen step"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <h3 className="text-sm font-black text-student-ink mb-0.5">
                      {st.titleEnglish} <span className="text-xs font-semibold text-student-muted">({st.titleHindi})</span>
                    </h3>
                    <p className="text-xs font-medium text-slate-800 leading-relaxed mb-1.5">
                      {st.descEnglish}
                    </p>
                    <p className="text-[11px] text-student-muted leading-relaxed">
                      {st.descHindi}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ── SECTION 5: USEFUL CONNECTING WORDS ── */}
        {(activeTab === 'all' || activeTab === 'connectors') && (
          <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft font-black text-xs text-student-primary">
                  5
                </span>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-student-ink">
                    {PARAGRAPH_WRITING_DATA.section5ConnectingWords.headingEnglish}
                  </h2>
                  <span className="text-xs font-medium text-student-muted">
                    {PARAGRAPH_WRITING_DATA.section5ConnectingWords.headingHindi}
                  </span>
                </div>
              </div>

              <div className="text-xs text-student-muted italic">
                {PARAGRAPH_WRITING_DATA.section5ConnectingWords.summaryEnglish}
              </div>
            </div>

            {/* Connecting Words Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 mb-5">
              {PARAGRAPH_WRITING_DATA.section5ConnectingWords.words.map((cw, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-student-primary/25 bg-gradient-to-br from-student-soft/40 via-white to-student-soft/30 p-3 hover:border-student-primary transition-all flex flex-col justify-between"
                >
                  <div className="flex items-start justify-between">
                    <span className="text-xs font-black text-student-primary">{cw.word}</span>
                    <button
                      type="button"
                      onClick={() => playAudio(`cw_${cw.word}`, `${cw.word}`)}
                      className="text-slate-400 hover:text-student-primary p-0.5"
                      title={`Listen ${cw.word}`}
                    >
                      <Volume2 className="h-3 w-3" />
                    </button>
                  </div>
                  <div className="mt-2 text-xs font-semibold text-slate-700">
                    {cw.hindiMeaning}
                  </div>
                </div>
              ))}
            </div>

            {/* Connecting Words in Context Example */}
            <div className="rounded-2xl border border-student-primary/25 bg-student-soft/40 p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="rounded-md bg-student-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-student-primary">
                  {PARAGRAPH_WRITING_DATA.section5ConnectingWords.example.titleEnglish}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    playAudio(
                      'cw_example',
                      PARAGRAPH_WRITING_DATA.section5ConnectingWords.example.englishText
                    )
                  }
                  className="flex items-center gap-1 text-xs font-bold text-student-primary hover:underline"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Listen Example</span>
                </button>
              </div>

              <p className="text-sm font-semibold text-student-ink leading-relaxed mb-2">
                I wake up early in the morning.{' '}
                <span className="font-bold text-student-primary underline decoration-student-primary/40">Firstly</span>, I brush my teeth.{' '}
                <span className="font-bold text-student-primary underline decoration-student-primary/40">Then</span>, I take a bath.{' '}
                <span className="font-bold text-student-primary underline decoration-student-primary/40">After that</span>, I have breakfast.{' '}
                <span className="font-bold text-student-primary underline decoration-student-primary/40">Finally</span>, I go to college.
              </p>
              <p className="text-xs font-medium text-student-muted leading-relaxed border-t border-student-primary/20 pt-2">
                {PARAGRAPH_WRITING_DATA.section5ConnectingWords.example.hindiText}
              </p>
            </div>
          </section>
        )}

        {/* ── SECTION 6: FIVE MODEL EXAMPLES WITH AUDIO ── */}
        {(activeTab === 'all' || activeTab === 'examples') && (
          <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft font-black text-xs text-student-primary">
                  6
                </span>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-student-ink">
                    Five Examples of Paragraph Writing
                  </h2>
                  <span className="text-xs font-medium text-student-muted">
                    पाँच आदर्श पैराग्राफ (English + Hindi)
                  </span>
                </div>
              </div>

              <div className="text-xs text-student-muted">
                Click an example below to study and listen.
              </div>
            </div>

            {/* Example Selection Pills */}
            <div className="flex flex-wrap gap-2 mb-5">
              {PARAGRAPH_WRITING_DATA.section6Examples.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => {
                    setSelectedExampleId(ex.id);
                    stopAudio();
                  }}
                  className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all border ${
                    selectedExampleId === ex.id
                      ? 'border-student-primary bg-student-soft/70 text-student-primary shadow-card'
                      : 'border-student-border bg-white text-student-muted hover:bg-student-canvas'
                  }`}
                >
                  <span className="h-5 w-5 rounded-md bg-white flex items-center justify-center text-[10px] font-black border border-slate-200">
                    {ex.exampleNumber}
                  </span>
                  <span>{ex.titleEnglish}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${ex.badgeColor}`}>
                    {ex.difficulty}
                  </span>
                </button>
              ))}
            </div>

            {/* Current Selected Example Display */}
            <div className="rounded-2xl border border-student-primary/25 bg-gradient-to-br from-student-soft/30 via-white to-slate-50 p-5 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-primary/25 pb-3 mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${currentExample.badgeColor}`}>
                      Example {currentExample.exampleNumber} · {currentExample.difficulty}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">~{currentExample.approxWords} words</span>
                  </div>
                  <h3 className="text-base font-black text-student-ink mt-1">
                    {currentExample.titleEnglish} <span className="font-normal text-xs text-student-muted">({currentExample.titleHindi})</span>
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => playAudio(currentExample.audioKey, currentExample.englishText)}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all shadow-card ${
                    activeAudioKey === currentExample.audioKey && isPlayingAudio
                      ? 'border border-student-primary bg-student-soft text-student-primary animate-pulse'
                      : 'border border-student-border bg-white text-student-muted hover:bg-student-canvas'
                  }`}
                >
                  <Volume2 className="h-4 w-4 text-student-primary" />
                  <span>
                    {activeAudioKey === currentExample.audioKey && isPlayingAudio
                      ? 'Playing English Audio...'
                      : 'Listen to Paragraph'}
                  </span>
                </button>
              </div>

              {/* English Version */}
              <div className="mb-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-student-primary block mb-1">
                  English Paragraph:
                </span>
                <p className="text-sm font-medium text-student-ink leading-relaxed bg-white p-4 rounded-xl border border-slate-200 shadow-card">
                  {currentExample.englishText}
                </p>
              </div>

              {/* Hindi Version */}
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 block mb-1">
                  हिंदी अनुवाद:
                </span>
                <p className="text-xs font-medium text-slate-700 leading-relaxed bg-amber-50/30 p-4 rounded-xl border border-amber-100">
                  {currentExample.hindiText}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* ── SECTION 7: PARAGRAPH WRITING TASKS (PRACTICE) ── */}
        {(activeTab === 'all' || activeTab === 'practice_tasks') && (
          <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft font-black text-xs text-student-primary">
                  7
                </span>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-student-ink">
                    Paragraph Writing Tasks
                  </h2>
                  <span className="text-xs font-medium text-student-muted">
                    अभ्यास कार्य (Easy, Medium & Advanced Tiers)
                  </span>
                </div>
              </div>
              <span className="text-xs font-semibold text-slate-600">
                15 Practice Topics across 3 Difficulty Levels
              </span>
            </div>

            {/* Tier Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
              {PARAGRAPH_WRITING_DATA.section7Tasks.map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => {
                    const firstTopicId = tier.topics[0]?.id || 'topic_1';
                    handleSelectTaskForPracticalTest(tier.id, firstTopicId);
                  }}
                  className={`flex flex-col text-left p-3.5 rounded-2xl border transition-all ${
                    activeTaskTierId === tier.id
                      ? 'border-student-primary bg-student-soft/40 shadow-xs'
                      : 'border-student-border bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-black text-student-ink">{tier.level}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${tier.badgeColor}`}>
                      {tier.targetWordRange}
                    </span>
                  </div>
                  <span className="text-[11px] text-student-muted">{tier.hindiLevel}</span>
                </button>
              ))}
            </div>

            {/* Topics in Current Tier */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-700">
                  Topics in {currentTaskTier.level} ({currentTaskTier.targetWordRange})
                </h4>
                <span className="text-xs text-student-muted">Select any topic to view guiding outline:</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                {currentTaskTier.topics.map((top) => (
                  <button
                    key={top.id}
                    type="button"
                    onClick={() => handleSelectTaskForPracticalTest(activeTaskTierId, top.id)}
                    className={`flex items-start justify-between gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      selectedTaskTopicId === top.id
                        ? 'border-student-primary bg-white shadow-card ring-1 ring-student-primary/30'
                        : 'border-student-border bg-white/70 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-student-soft text-student-primary text-[10px] font-black">
                        {top.number}
                      </span>
                      <div>
                        <div className="text-xs font-black text-student-ink">{top.titleEnglish}</div>
                        <div className="text-[11px] text-student-muted">{top.titleHindi}</div>
                      </div>
                    </div>
                    {practicalTaskTopicId === top.id && (
                      <span className="shrink-0 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        Active in Test ✓
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Guiding Questions for selected topic */}
              {(() => {
                const topic = currentTaskTier.topics.find((t) => t.id === selectedTaskTopicId) || currentTaskTier.topics[0];
                return topic ? (
                  <div className="rounded-xl border border-student-primary/25 bg-student-soft/50 p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Lightbulb className="h-4 w-4 text-student-primary" />
                        <span className="text-xs font-bold text-student-primary">
                          Guiding Questions for &ldquo;{topic.titleEnglish}&rdquo;:
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSelectTaskForPracticalTest(activeTaskTierId, topic.id, true)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-student-primary px-3 py-1.5 text-[11px] font-bold text-white hover:bg-student-primary-hover transition-all shadow-card cursor-pointer"
                      >
                        <span>Write This Task in Practical Test</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1">
                      {topic.guidingQuestions.map((q, idx) => (
                        <li key={idx}>{q}</li>
                      ))}
                    </ul>
                  </div>
                ) : null;
              })()}
            </div>
          </section>
        )}

        {/* ── SECTION 8: PRACTICAL WRITING TEST & INTELLIGENT EVALUATOR ── */}
        {(activeTab === 'all' || activeTab === 'writing_test') && (
          <section
            id="section-practical-test"
            className="rounded-3xl border-2 border-student-primary/25 bg-white p-5 sm:p-7 shadow-xs relative overflow-hidden"
          >
            {/* Top decorative accent */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-student-primary via-student-primary to-student-primary" />

            {/* Test Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-student-border pb-4 mb-5">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black px-2.5 py-0.5 uppercase tracking-wider">
                    {PARAGRAPH_WRITING_DATA.section8Test.badge}
                  </span>
                  <span className="text-xs font-bold text-slate-500">Evaluation Engine</span>
                </div>
                <h2 className="text-lg sm:text-xl font-black text-student-ink">
                  {PARAGRAPH_WRITING_DATA.section8Test.headingEnglish}
                </h2>
                <p className="text-xs font-medium text-student-muted">
                  {PARAGRAPH_WRITING_DATA.section8Test.headingHindi}
                </p>
              </div>

              {/* Timer & Marks Widget */}
              <div className="flex items-center gap-3">
                {/* 20 Total Marks */}
                <div className="flex items-center gap-2 rounded-2xl border border-student-primary/25 bg-student-soft/50 px-3.5 py-2">
                  <Award className="h-4 w-4 text-student-primary" />
                  <div>
                    <div className="text-[10px] uppercase font-bold text-slate-500">Total Marks</div>
                    <div className="text-sm font-black text-student-primary">
                      {PARAGRAPH_WRITING_DATA.section8Test.totalMarks} Marks
                    </div>
                  </div>
                </div>

                {/* 20 min Timer */}
                <div className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50/60 px-3.5 py-2">
                  <Clock3 className="h-4 w-4 text-amber-700" />
                  <div>
                    <div className="text-[10px] uppercase font-bold text-slate-500">Time Limit</div>
                    <div className="text-sm font-black text-amber-900 font-mono">
                      {formattedTime}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 ml-1">
                    <button
                      type="button"
                      onClick={() => {
                        setIsTimerRunning(!isTimerRunning);
                        setHasStartedTimer(true);
                      }}
                      className="p-1 rounded-lg bg-white/80 hover:bg-white text-slate-700 shadow-card"
                      title={isTimerRunning ? 'Pause timer' : 'Start timer'}
                    >
                      {isTimerRunning ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTimerSeconds(20 * 60);
                        setIsTimerRunning(false);
                      }}
                      className="p-1 rounded-lg bg-white/80 hover:bg-white text-slate-700 shadow-card"
                      title="Reset timer"
                    >
                      <RotateCcw className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Test Prompt & Instructions */}
            <div className="mb-5 rounded-2xl border border-student-primary/25 bg-gradient-to-br from-student-soft/50 via-white to-student-soft/30 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                <div>
                  {selectedPracticalInfo && (
                    <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${selectedPracticalInfo.tier.badgeColor}`}>
                        Selected from Section 7 · {selectedPracticalInfo.tier.level}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setPracticalTaskTopicId(null);
                          setEvaluationResult(null);
                          setIsSubmitted(false);
                        }}
                        className="text-[11px] font-bold text-student-primary hover:underline cursor-pointer"
                      >
                        Reset to Default (My Future Goals)
                      </button>
                    </div>
                  )}
                  <h3 className="text-base font-black text-student-ink">
                    {activeTestQuestionEn}
                  </h3>
                  <p className="text-xs font-semibold text-slate-600 mt-0.5">
                    {activeTestQuestionHi}
                  </p>
                </div>

                {/* Inline Topic Switcher synced with Section 7 Writing Tasks */}
                <div className="shrink-0">
                  <label htmlFor="practical-test-topic-select" className="text-[10px] font-bold uppercase tracking-wider text-student-muted block mb-1">
                    Choose Test Topic:
                  </label>
                  <select
                    id="practical-test-topic-select"
                    value={practicalTaskTopicId ?? 'default'}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === 'default') {
                        setPracticalTaskTopicId(null);
                        setEvaluationResult(null);
                        setIsSubmitted(false);
                      } else {
                        const matchedTier = PARAGRAPH_WRITING_DATA.section7Tasks.find((t) =>
                          t.topics.some((top) => top.id === val)
                        );
                        if (matchedTier) {
                          handleSelectTaskForPracticalTest(matchedTier.id, val);
                        }
                      }
                    }}
                    className="rounded-xl border border-student-primary/25 bg-white px-3 py-1.5 text-xs font-bold text-student-ink focus:border-student-primary focus:outline-hidden shadow-card"
                  >
                    <option value="default">Default: My Future Goals (100–120 words)</option>
                    {PARAGRAPH_WRITING_DATA.section7Tasks.map((tier) => (
                      <optgroup key={tier.id} label={`${tier.level} (${tier.targetWordRange})`}>
                        {tier.topics.map((top) => (
                          <option key={top.id} value={top.id}>
                            {top.titleEnglish} ({top.titleHindi})
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>
              </div>

              {selectedPracticalInfo && (
                <div className="mt-3 rounded-xl border border-student-primary/25 bg-white/80 p-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-student-primary flex items-center gap-1 mb-1">
                    <Lightbulb className="h-3.5 w-3.5" />
                    Guiding Questions for &ldquo;{selectedPracticalInfo.topic.titleEnglish}&rdquo;:
                  </span>
                  <ul className="list-disc pl-5 text-xs text-slate-700 space-y-0.5">
                    {selectedPracticalInfo.topic.guidingQuestions.map((q, qIdx) => (
                      <li key={qIdx}>{q}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Instructions list */}
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 border-t border-student-primary/80 pt-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-student-primary block mb-1">
                    Instructions:
                  </span>
                  <ul className="text-xs text-slate-700 space-y-0.5">
                    {activeTestInstructionsEn.map((inst, i) => (
                      <li key={i} className="flex items-center gap-1.5">
                        <Check className="h-3 w-3 text-emerald-600 shrink-0" />
                        <span>{inst}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block mb-1">
                    निर्देश (हिंदी में):
                  </span>
                  <ul className="text-xs text-slate-700 space-y-0.5">
                    {activeTestInstructionsHi.map((inst, i) => (
                      <li key={i} className="flex items-center gap-1.5">
                        <Check className="h-3 w-3 text-emerald-600 shrink-0" />
                        <span>{inst}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* ── INTERACTIVE WRITING AREA ── */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="student-paragraph-input" className="text-xs font-black text-student-ink flex items-center gap-1.5">
                  <Edit3 className="h-3.5 w-3.5 text-student-primary" />
                  <span>Write your paragraph on &ldquo;{activeTestTitle}&rdquo; here:</span>
                </label>

                {/* Helper buttons */}
                <div className="flex items-center gap-2">
                  {!selectedPracticalInfo && (
                    <button
                      type="button"
                      onClick={handleLoadSampleAnswer}
                      className="text-[11px] font-bold text-student-primary hover:underline flex items-center gap-1 cursor-pointer"
                      title="Load an exemplar model paragraph to study"
                    >
                      <BookOpen className="h-3 w-3" />
                      <span>Load Exemplar Answer</span>
                    </button>
                  )}
                  {studentParagraph && (
                    <button
                      type="button"
                      onClick={() => setStudentParagraph('')}
                      className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <textarea
                id="student-paragraph-input"
                rows={7}
                value={studentParagraph}
                onChange={(e) => {
                  setStudentParagraph(e.target.value);
                  if (!hasStartedTimer && !isTimerRunning) {
                    setIsTimerRunning(true);
                    setHasStartedTimer(true);
                  }
                }}
                placeholder={`Start writing your paragraph on '${activeTestTitle}' here... Introduce the topic clearly, develop details in the body, and conclude meaningfully using connecting words like Firstly, Secondly, Moreover, and In conclusion.`}
                className="w-full rounded-2xl border-2 border-slate-200 bg-white p-4 text-sm font-medium text-student-ink placeholder-slate-400 focus:border-student-primary focus:outline-hidden focus:ring-4 focus:ring-student-primary/10 transition-all leading-relaxed shadow-card"
              />

              {/* Dynamic Word Count & Metrics Bar */}
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-3 text-xs">
                  {/* Word count with target indicator */}
                  <div
                    className={`flex items-center gap-1.5 font-bold px-2.5 py-1 rounded-xl transition-all ${
                      wordCount >= targetMinWords && wordCount <= targetMaxWords
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : wordCount >= targetMinWords - 15 && wordCount < targetMinWords
                        ? 'bg-student-soft text-student-primary border border-student-primary/25'
                        : wordCount > targetMaxWords && wordCount <= targetMaxWords + 15
                        ? 'bg-student-soft text-student-primary border border-student-primary/25'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    <span>{wordCount} words</span>
                    <span className="text-[10px] opacity-75 font-normal">(Target: {targetMinWords}–{targetMaxWords} words)</span>
                  </div>

                  <span className="text-slate-400">·</span>
                  <span className="text-student-muted font-medium">{charCount} characters</span>
                </div>

                <div className="text-xs text-student-muted">
                  {wordCount < targetMinWords ? (
                    <span className="text-amber-700 font-semibold">
                      Need {targetMinWords - wordCount} more words to reach target range
                    </span>
                  ) : wordCount <= targetMaxWords ? (
                    <span className="text-emerald-700 font-bold flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Perfect word target achieved!
                    </span>
                  ) : (
                    <span className="text-student-primary font-semibold">
                      {wordCount - targetMaxWords} words above {targetMaxWords} (try to keep concise)
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons: Submit for Evaluation */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-student-border pt-4">
              <div className="text-xs text-student-muted">
                Click below to run automated evaluation across Word Count, Structure, Connecting Words, and Topic Relevance.
              </div>

              <div className="flex items-center gap-2">
                {isSubmitted && (
                  <button
                    type="button"
                    onClick={handleResetTest}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-card"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset & Try Again</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleEvaluateTest}
                  disabled={isEvaluating}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-student-primary to-student-primary px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:from-student-primary-hover hover:to-student-primary transition-all disabled:opacity-50"
                >
                  {isEvaluating ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      <span>Evaluating Paragraph...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" />
                      <span>{evaluationResult ? 'Re-evaluate Paragraph' : 'Submit & Evaluate Paragraph'}</span>
                    </>
                  )}
                </button>

                {evaluationResult && (
                  <>
                    <button
                      type="button"
                      onClick={handleSaveAndQuit}
                      className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shadow-card"
                      title="Save progress and return to dashboard"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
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
                  </>
                )}
              </div>
            </div>

            {/* ── EVALUATION REPORT CARD ── */}
            {evaluationResult && (
              <div className="mt-6 rounded-2xl border-2 border-student-primary/25 bg-gradient-to-br from-student-soft/40 via-white to-student-soft/20 p-5 shadow-xs animate-in fade-in-50 duration-300">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-primary/25 pb-4 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-student-primary text-white font-black text-lg shadow-xs">
                      {evaluationResult.totalScore}
                      <span className="text-[10px] font-normal opacity-80">/20</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-black text-student-ink">Paragraph Evaluation Result</span>
                        <span className="rounded-md bg-student-soft text-student-primary px-2 py-0.5 text-xs font-black">
                          Grade {evaluationResult.grade}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" />
                          Saved in Attempt History
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-student-primary">{evaluationResult.gradeLabel}</p>
                    </div>
                  </div>

                  <div className="text-xs text-right text-slate-600">
                    <div>
                      Word Count: <span className="font-bold text-slate-800">{evaluationResult.wordCount} words</span>
                    </div>
                    <div>
                      Sentence Count: <span className="font-bold text-slate-800">{evaluationResult.sentenceCount} sentences</span>
                    </div>
                  </div>
                </div>

                {/* Score Breakdown Bars (5 Categories) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 mb-5">
                  {/* 1. Word Limit */}
                  <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-card">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-slate-700">1. Word Count Compliance</span>
                      <span className="font-black text-student-primary">
                        {evaluationResult.scoreBreakdown.wordCountScore} / 5
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{ width: `${(evaluationResult.scoreBreakdown.wordCountScore / 5) * 100}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-500 mt-1 block">Target: {targetMinWords}–{targetMaxWords} words</span>
                  </div>

                  {/* 2. Structure */}
                  <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-card">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-slate-700">2. Paragraph Structure</span>
                      <span className="font-black text-student-primary">
                        {evaluationResult.scoreBreakdown.structureScore} / 5
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-blue-500 rounded-full"
                        style={{ width: `${(evaluationResult.scoreBreakdown.structureScore / 5) * 100}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-500 mt-1 block">Intro, Body & Conclusion</span>
                  </div>

                  {/* 3. Connecting Words */}
                  <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-card">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-slate-700">3. Connecting Words</span>
                      <span className="font-black text-student-primary">
                        {evaluationResult.scoreBreakdown.connectingWordsScore} / 4
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-student-primary rounded-full"
                        style={{ width: `${(evaluationResult.scoreBreakdown.connectingWordsScore / 4) * 100}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-500 mt-1 block">
                      Found {evaluationResult.connectingWordsCount} transition(s)
                    </span>
                  </div>

                  {/* 4. Topic Relevance */}
                  <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-card">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-slate-700">4. Topic Relevance</span>
                      <span className="font-black text-student-primary">
                        {evaluationResult.scoreBreakdown.topicRelevanceScore} / 3
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-amber-500 rounded-full"
                        style={{ width: `${(evaluationResult.scoreBreakdown.topicRelevanceScore / 3) * 100}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-500 mt-1 block">&ldquo;{activeTestTitle}&rdquo; vocabulary</span>
                  </div>

                  {/* 5. Mechanics & Punctuation */}
                  <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-card">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-slate-700">5. Grammar & Punctuation</span>
                      <span className="font-black text-student-primary">
                        {evaluationResult.scoreBreakdown.mechanicsScore} / 3
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-student-primary rounded-full"
                        style={{ width: `${(evaluationResult.scoreBreakdown.mechanicsScore / 3) * 100}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-500 mt-1 block">Capitalization & Full Stops</span>
                  </div>
                </div>

                {/* Detected Connecting Words Badges */}
                {evaluationResult.detectedConnectingWords.length > 0 && (
                  <div className="mb-4 rounded-xl border border-student-primary/25 bg-student-soft/50 p-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-student-primary block mb-1.5">
                      Detected Connecting Words ({evaluationResult.connectingWordsCount}):
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {evaluationResult.detectedConnectingWords.map((cw, i) => (
                        <span
                          key={i}
                          className="rounded-lg bg-white px-2 py-0.5 text-xs font-bold text-student-primary border border-student-primary/25 shadow-card"
                        >
                          ✓ {cw}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Strengths & Improvement Tips */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                  {/* Strengths */}
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5">
                    <span className="text-xs font-bold text-emerald-800 flex items-center gap-1 mb-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      Strengths Identified:
                    </span>
                    <ul className="text-xs text-slate-700 space-y-1">
                      {evaluationResult.feedback.strengths.map((str, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-emerald-600 font-bold">•</span>
                          <span>{str}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Areas for Improvement */}
                  <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-3.5">
                    <span className="text-xs font-bold text-amber-800 flex items-center gap-1 mb-1.5">
                      <AlertCircle className="h-3.5 w-3.5 text-amber-600" />
                      Improvement Recommendations:
                    </span>
                    <ul className="text-xs text-slate-700 space-y-1">
                      {evaluationResult.feedback.improvements.map((imp, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-amber-600 font-bold">•</span>
                          <span>{imp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Hindi Teacher's Summary */}
                <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs font-semibold text-slate-800">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-student-primary block mb-0.5">
                    शिक्षक का संदेश (Teacher&rsquo;s Remarks):
                  </span>
                  {evaluationResult.feedback.hindiSummary}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
                  <span className="text-[11px] font-medium text-slate-600">
                    Saved in Grammar &amp; Test Bank → Attempt History with full written answer and errors.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      stopAudio();
                      openGrammarAttemptHistory();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover transition-all shadow-xs cursor-pointer"
                  >
                    <History className="h-3.5 w-3.5" />
                    <span>View in Attempt History</span>
                  </button>
                </div>
              </div>
            )}

            {/* Model Answer Drawer Toggle (Shown for default My Future Goals exemplar) */}
            {!selectedPracticalInfo && (
              <div className="mt-5 border-t border-student-border pt-4">
                <button
                  type="button"
                  onClick={() => setShowModelAnswer(!showModelAnswer)}
                  className="flex items-center gap-2 text-xs font-bold text-student-primary hover:text-student-primary-hover transition-all"
                >
                  {showModelAnswer ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  <span>
                    {showModelAnswer
                      ? 'Hide Model Answer Breakdown'
                      : 'View Exemplar Model Answer Breakdown (112 Words)'}
                  </span>
                </button>

                {showModelAnswer && (
                  <div className="mt-3 rounded-2xl border border-student-primary/25 bg-slate-50/80 p-4 space-y-3 animate-in fade-in-50 duration-200">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-black text-slate-800">
                        {PARAGRAPH_WRITING_DATA.section8Test.sampleModelAnswer.title}
                      </h4>
                      <button
                        type="button"
                        onClick={() =>
                          playAudio('model_answer', PARAGRAPH_WRITING_DATA.section8Test.sampleModelAnswer.paragraphText)
                        }
                        className="flex items-center gap-1 text-xs font-bold text-student-primary hover:underline"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>Listen Model Paragraph</span>
                      </button>
                    </div>

                    <p className="text-xs font-medium text-slate-800 leading-relaxed bg-white p-3.5 rounded-xl border border-slate-200">
                      {PARAGRAPH_WRITING_DATA.section8Test.sampleModelAnswer.paragraphText}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                      <div className="p-2.5 rounded-xl bg-blue-50/70 border border-blue-200 text-blue-900">
                        <span className="font-bold text-[10px] uppercase block mb-1">1. Introduction (परिचय):</span>
                        <p className="text-[11px] font-medium leading-relaxed">
                          {PARAGRAPH_WRITING_DATA.section8Test.sampleModelAnswer.breakdown.intro}
                        </p>
                      </div>

                      <div className="p-2.5 rounded-xl bg-student-soft/70 border border-student-primary/25 text-student-primary">
                        <span className="font-bold text-[10px] uppercase block mb-1">2. Main Body (मुख्य भाग):</span>
                        <p className="text-[11px] font-medium leading-relaxed">
                          {PARAGRAPH_WRITING_DATA.section8Test.sampleModelAnswer.breakdown.body}
                        </p>
                      </div>

                      <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200 text-emerald-900">
                        <span className="font-bold text-[10px] uppercase block mb-1">3. Conclusion (निष्कर्ष):</span>
                        <p className="text-[11px] font-medium leading-relaxed">
                          {PARAGRAPH_WRITING_DATA.section8Test.sampleModelAnswer.breakdown.conclusion}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* ── END OF PAGE ACTIONS (Shown after paragraph is submitted & evaluated) ── */}
        {evaluationResult && (
          <div className="mt-8 mb-4 flex flex-wrap items-center justify-end gap-2.5 pt-4 border-t border-student-border">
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
      </main>
    </div>
  );
}

type ParagraphWritingLessonViewBlocks = ParagraphWritingDataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function ParagraphWritingLessonView(props: ParagraphWritingLessonViewProps) {
  return (
    <LessonContentGate<ParagraphWritingLessonViewBlocks> lessonKey="a2_u07_paragraph_writing">
      {(content) => <ParagraphWritingLessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
