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
  MessageSquare,
  Users,
  Mic,
  ArrowRightLeft,
  GraduationCap,
  Briefcase,
  HelpCircle,
  Send,
  Timer,
  Stethoscope,
  ShoppingBag,
  Building2,
  MapPin,
  Compass,
} from 'lucide-react';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/a2_u05_conversation_roleplay).
// Original import, kept for reference:
// import {
//   CONVERSATION_ROLEPLAY_DATA,
//   type ConversationTurn,
//   type DialogueModule,
//   type RoleplayActivity,
//   type DialogueCompletionQuestion,
// } from './conversationRoleplayData';
import { studentTelemetry } from '../../lib/student-telemetry';
import {
  recordExerciseAttempt,
  getActiveLessonDurationSeconds,
  formatDurationCompact,
} from './resultTracker';
import { LessonContentGate } from './content/LessonContentGate';
import type { ConversationTurn, DialogueModule, RoleplayActivity, DialogueCompletionQuestion, ConversationRoleplayDataContent } from './content/types/conversationRoleplayData';

interface ConversationRoleplayLessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
}

function ConversationRoleplayLessonViewContent({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
  content,
}: ConversationRoleplayLessonViewProps & { content: ConversationRoleplayLessonViewBlocks }) {
  const { CONVERSATION_ROLEPLAY_DATA } = content;
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<
    'all' | 'video' | 'concepts' | 'sentences' | 'dialogues' | 'roleplays' | 'quiz'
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

  // Sub-tabs
  const [sentenceCategoryTab, setSentenceCategoryTab] = useState<'cat_starting' | 'cat_continuing' | 'cat_ending'>('cat_starting');
  const [activeDialogueIdx, setActiveDialogueIdx] = useState(0);
  const [activeRoleplayIdx, setActiveRoleplayIdx] = useState(0);

  // Audio / Speech Synthesis state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [activeAudioText, setActiveAudioText] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<'1×' | '0.75×' | '1.25×'>('1×');

  // Video State
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoHasError, setVideoHasError] = useState(false);

  // Dialogue Auto-play state
  const [playingDialogId, setPlayingDialogId] = useState<string | null>(null);

  // Roleplay Speaking Timer state
  const [roleplayTimerSeconds, setRoleplayTimerSeconds] = useState(180);
  const [isRoleplayTimerRunning, setIsRoleplayTimerRunning] = useState(false);
  const [isRecordingSimulated, setIsRecordingSimulated] = useState(false);
  const [recordingSuccess, setRecordingSuccess] = useState(false);

  // Quiz State
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, 'A' | 'B' | 'C' | 'D'>>({});
  const [isQuizSubmitted, setIsQuizSubmitted] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [quizScore, setQuizScore] = useState<number | null>(null);
  const [timeRemainingSeconds, setTimeRemainingSeconds] = useState(5 * 60); // 5 minutes
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerStarted, setTimerStarted] = useState(false);
  const [wasAutoSubmitted, setWasAutoSubmitted] = useState(false);

  function handleStartQuiz() {
    setTimerStarted(true);
    setIsTimerRunning(true);
  }

  // Stop TTS Audio
  function stopTTSAudio() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAudio(false);
    setActiveAudioText(null);
    setPlayingDialogId(null);
  }

  // Speak text with Web Speech API
  function playTTSAudio(text: string, onEndCallback?: () => void) {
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
      if (onEndCallback) onEndCallback();
    };

    utterance.onerror = () => {
      setIsPlayingAudio(false);
      setActiveAudioText(null);
      if (onEndCallback) onEndCallback();
    };

    window.speechSynthesis.speak(utterance);
  }

  // Play full dialogue sequentially
  function playFullDialogue(turns: ConversationTurn[], dialogKey: string) {
    if (playingDialogId === dialogKey) {
      stopTTSAudio();
      return;
    }
    setPlayingDialogId(dialogKey);
    let currentIdx = 0;

    function playNext() {
      if (currentIdx >= turns.length) {
        setPlayingDialogId(null);
        return;
      }
      const turn = turns[currentIdx];
      currentIdx++;
      playTTSAudio(`${turn.speaker}: ${turn.englishText}`, () => {
        setTimeout(playNext, 600);
      });
    }

    playNext();
  }

  // Quiz Timer countdown
  useEffect(() => {
    if (!isTimerRunning || isQuizSubmitted || !timerStarted) return;
    const interval = setInterval(() => {
      setTimeRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setWasAutoSubmitted(true);
          evaluateQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerRunning, isQuizSubmitted, timerStarted]);

  // Roleplay Practice Timer
  useEffect(() => {
    if (!isRoleplayTimerRunning) return;
    const interval = setInterval(() => {
      setRoleplayTimerSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsRoleplayTimerRunning(false);
          setIsRecordingSimulated(false);
          setRecordingSuccess(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isRoleplayTimerRunning]);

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

  function handleSelectAnswer(questionId: number, optionKey: 'A' | 'B' | 'C' | 'D') {
    if (isQuizSubmitted || !timerStarted) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionKey,
    }));
  }

  function evaluateQuiz() {
    let score = 0;
    CONVERSATION_ROLEPLAY_DATA.completionQuiz.questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctAnswer) {
        score++;
      }
    });

    const total = CONVERSATION_ROLEPLAY_DATA.completionQuiz.totalQuestions;
    const percentage = Math.round((score / total) * 100);
    const grade = percentage >= 80 ? 'A (Mastery)' : percentage >= 60 ? 'B (Proficient)' : 'C (Needs Review)';

    setQuizScore(score);
    setIsQuizSubmitted(true);
    setShowSubmitModal(false);
    setIsTimerRunning(false);

    recordExerciseAttempt({
      spaceId: '03_level_a2_elementary',
      spaceName: 'Level A2 Elementary',
      unitName: 'Conversation and Roleplay',
      topicName: 'Conversation Completion 5-Question Quiz',
      category: 'Spoken Dialogue & Social Interaction',
      score,
      total,
      percentage,
      difficulty: 'A2 Elementary',
      cefrLevel: 'A2',
      timeSpentSeconds: 15 * 60 - timeRemainingSeconds || 90,
      weakAreas: CONVERSATION_ROLEPLAY_DATA.completionQuiz.questions
        .filter((q) => selectedAnswers[q.id] !== q.correctAnswer)
        .map((q) => `${q.promptSpeakerA} / ${q.promptSpeakerB}`),
      recommendations: percentage >= 80 ? 'Mastery of social dialogue starters and responses.' : 'Review conversational turns in hotel, doctor, and airport scenarios.',
      teacherNotes: `Conversation quiz completed: ${score}/${total} (${percentage}%). Grade: ${grade}.${wasAutoSubmitted ? ' (Auto-submitted: time expired)' : ''}`,
      errors: CONVERSATION_ROLEPLAY_DATA.completionQuiz.questions
        .filter((q) => selectedAnswers[q.id] !== q.correctAnswer)
        .map((q) => ({
          prompt: `${q.promptSpeakerA} -> ${q.promptSpeakerB}`,
          given: q.options[selectedAnswers[q.id] as 'A' | 'B' | 'C' | 'D'] || 'Not answered',
          correct: q.options[q.correctAnswer as 'A' | 'B' | 'C' | 'D'],
          explanation: q.explanation,
        })),
    });

    // Telemetry log for teacher report card
    studentTelemetry.log({
      kind: 'TEST_FINISH',
      title: 'Conversation & Roleplay 5-Question Check',
      category: 'Conversation & Roleplay',
      score,
      total,
      percentage,
      payload: {
        grade,
        module: '03_Level_A2_Elementary',
      },
    });
  }

  function handleResetQuiz() {
    setSelectedAnswers({});
    setIsQuizSubmitted(false);
    setQuizScore(null);
    setTimeRemainingSeconds(5 * 60);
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

  const answeredCount = Object.keys(selectedAnswers).length;
  const currentDialogue = CONVERSATION_ROLEPLAY_DATA.dailyConversations[activeDialogueIdx];
  const currentRoleplay = CONVERSATION_ROLEPLAY_DATA.roleplayActivities[activeRoleplayIdx];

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
              {CONVERSATION_ROLEPLAY_DATA.header.badge}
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
            {CONVERSATION_ROLEPLAY_DATA.header.displayName}
          </h1>
          <p className="mt-1 text-sm text-student-muted">
            {CONVERSATION_ROLEPLAY_DATA.learningObjectives}
          </p>
        </div>

        {/* Section Navigation Tabs */}
        <div className="mt-5 flex flex-wrap gap-2 border-t border-student-border pt-4">
          {[
            { id: 'all', label: 'All Content', icon: BookOpen },
            { id: 'video', label: 'Video Masterclass', icon: VideoIcon },
            { id: 'concepts', label: '1 & 2. What is Conversation & Roleplay?', icon: Sparkles },
            { id: 'sentences', label: '3. Common Sentences', icon: MessageSquare },
            { id: 'dialogues', label: '4. Daily Life Dialogues', icon: Users },
            { id: 'roleplays', label: '5. Roleplay Activities', icon: Mic },
            { id: 'quiz', label: '6. Dialogue Completion Test', icon: Award },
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
                  {CONVERSATION_ROLEPLAY_DATA.video.title}
                </h2>
                <p className="text-xs text-student-muted">
                  {CONVERSATION_ROLEPLAY_DATA.video.description}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
              {CONVERSATION_ROLEPLAY_DATA.video.filename}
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
                <source src={CONVERSATION_ROLEPLAY_DATA.video.primarySrc} type="video/mp4" />
                <source src={CONVERSATION_ROLEPLAY_DATA.video.secondarySrc} type="video/mp4" />
                <source src={CONVERSATION_ROLEPLAY_DATA.video.fallbackSrc} type="video/mp4" />
                Your browser does not support HTML5 video.
              </video>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-900 via-student-primary to-slate-900 text-white">
                <div className="h-16 w-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center mb-4 border border-white/20">
                  <VideoIcon className="h-8 w-8 text-student-primary" />
                </div>
                <h3 className="text-xl font-black">Conversation & Roleplay Video Masterclass</h3>
                <p className="mt-2 max-w-md text-xs text-slate-300">
                  File: <code className="bg-black/30 px-2 py-0.5 rounded text-amber-300">{CONVERSATION_ROLEPLAY_DATA.video.filename}</code>
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Place video file in <code className="text-white">/public/videos/{CONVERSATION_ROLEPLAY_DATA.video.filename}</code> for offline playback.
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
        </section>
      )}

      {/* ── 1 & 2. WHAT IS CONVERSATION & WHAT IS ROLEPLAY? ── */}
      {(activeTab === 'all' || activeTab === 'concepts') && (
        <section className="rounded-2xl border border-student-border bg-white p-6 shadow-xs mb-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-student-soft text-student-primary">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-black text-student-ink">
                Foundational Concepts: Conversation vs Roleplay
              </h2>
              <p className="text-xs text-student-muted">
                Understand communicative dialogue foundations and situation simulation.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
            {/* Conversation Card */}
            <div className="rounded-2xl border border-student-primary/25 bg-student-soft/40 p-5 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-student-primary">Concept 1</span>
                <h3 className="text-base font-black text-student-ink mt-1">
                  {CONVERSATION_ROLEPLAY_DATA.definitions.conversation.title}
                </h3>
                <p className="mt-2 text-xs font-bold text-student-ink leading-relaxed">
                  {CONVERSATION_ROLEPLAY_DATA.definitions.conversation.english}
                </p>
                <p className="mt-1.5 text-xs text-slate-600 font-medium leading-relaxed">
                  {CONVERSATION_ROLEPLAY_DATA.definitions.conversation.hindi}
                </p>

                <div className="mt-3.5 rounded-xl border border-student-primary/60 bg-white p-3 space-y-1 text-xs">
                  <span className="font-bold text-student-primary block mb-1">Examples:</span>
                  {CONVERSATION_ROLEPLAY_DATA.definitions.conversation.examples.map((ex, idx) => (
                    <div key={idx} className="flex items-center justify-between">
                      <span className="text-slate-800 font-medium">• {ex.en} ({ex.hi})</span>
                      <button
                        type="button"
                        onClick={() => playTTSAudio(ex.en)}
                        className="text-student-primary hover:underline p-1"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => playTTSAudio(CONVERSATION_ROLEPLAY_DATA.definitions.conversation.english)}
                className="mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-white border border-student-primary/25 py-2 text-xs font-bold text-student-primary hover:bg-student-soft transition-all"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Listen Definition</span>
              </button>
            </div>

            {/* Roleplay Card */}
            <div className="rounded-2xl border border-student-primary/25 bg-student-soft/40 p-5 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-student-primary">Concept 2</span>
                <h3 className="text-base font-black text-student-ink mt-1">
                  {CONVERSATION_ROLEPLAY_DATA.definitions.roleplay.title}
                </h3>
                <p className="mt-2 text-xs font-bold text-student-ink leading-relaxed">
                  {CONVERSATION_ROLEPLAY_DATA.definitions.roleplay.english}
                </p>
                <p className="mt-1.5 text-xs text-slate-600 font-medium leading-relaxed">
                  {CONVERSATION_ROLEPLAY_DATA.definitions.roleplay.hindi}
                </p>

                <div className="mt-3.5 rounded-xl border border-student-primary/60 bg-white p-3 space-y-1 text-xs">
                  <span className="font-bold text-student-primary block mb-1">Roleplay Examples:</span>
                  {CONVERSATION_ROLEPLAY_DATA.definitions.roleplay.examples.map((ex, idx) => (
                    <div key={idx} className="flex items-center justify-between">
                      <span className="text-slate-800 font-medium">• {ex}</span>
                      <button
                        type="button"
                        onClick={() => playTTSAudio(ex)}
                        className="text-student-primary hover:underline p-1"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => playTTSAudio(CONVERSATION_ROLEPLAY_DATA.definitions.roleplay.english)}
                className="mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-white border border-student-primary/25 py-2 text-xs font-bold text-student-primary hover:bg-student-soft transition-all"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Listen Definition</span>
              </button>
            </div>
          </div>

          {/* Simple Difference Table */}
          <div className="overflow-hidden rounded-2xl border border-student-border bg-white shadow-card">
            <div className="bg-slate-100 p-3.5 border-b border-student-border flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-student-ink">
                Simple Difference: Conversation vs Roleplay
              </span>
              <span className="text-[11px] text-slate-500 font-bold">Contrast Matrix</span>
            </div>

            <div className="grid grid-cols-3 bg-slate-50 p-2.5 text-xs font-bold text-slate-600 border-b border-student-border">
              <div>Feature</div>
              <div>Conversation (सामान्य बातचीत)</div>
              <div>Roleplay (किरदार का अभिनय)</div>
            </div>

            <div className="divide-y divide-student-border">
              {CONVERSATION_ROLEPLAY_DATA.definitions.roleplay.differenceTable.map((row, idx) => (
                <div key={idx} className="grid grid-cols-3 p-3 text-xs hover:bg-slate-50 transition-colors">
                  <div className="font-bold text-slate-500">{row.feature}</div>
                  <div className="font-bold text-student-primary">{row.conversation}</div>
                  <div className="font-bold text-student-primary">{row.roleplay}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── 3. COMMON CONVERSATION SENTENCES ── */}
      {(activeTab === 'all' || activeTab === 'sentences') && (
        <section className="rounded-2xl border border-student-border bg-white p-6 shadow-xs mb-6">
          <div className="flex items-center gap-2 mb-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-student-soft text-student-primary">
              <MessageSquare className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-black text-student-ink">
                {CONVERSATION_ROLEPLAY_DATA.commonSentences.title}
              </h2>
              <p className="text-xs text-student-muted">
                {CONVERSATION_ROLEPLAY_DATA.commonSentences.subtitle}
              </p>
            </div>
          </div>

          {/* Subtabs */}
          <div className="flex flex-wrap gap-2 my-4">
            {CONVERSATION_ROLEPLAY_DATA.commonSentences.categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSentenceCategoryTab(cat.id as any)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all ${
                  sentenceCategoryTab === cat.id
                    ? 'bg-student-primary text-white shadow-xs'
                    : 'bg-slate-100 text-student-muted hover:bg-slate-200'
                }`}
              >
                {cat.title}
              </button>
            ))}
          </div>

          {/* Active Category Sentences Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {CONVERSATION_ROLEPLAY_DATA.commonSentences.categories
              .find((c) => c.id === sentenceCategoryTab)
              ?.sentences.map((sent, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-student-border bg-white p-3.5 shadow-card hover:border-student-primary transition-all flex flex-col justify-between"
                >
                  <div>
                    <span className="text-[10px] font-bold text-slate-400">#{idx + 1}</span>
                    <p className="text-xs font-black text-student-ink mt-1">{sent.english}</p>
                    <p className="text-[11px] text-slate-500 font-medium mt-0.5">{sent.hindi}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => playTTSAudio(sent.english)}
                    className="mt-3 flex items-center justify-center gap-1 rounded-lg bg-slate-100 py-1.5 text-[11px] font-bold text-student-primary hover:bg-student-soft transition-all"
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>Pronounce</span>
                  </button>
                </div>
              ))}
          </div>
        </section>
      )}

      {/* ── 4. DAILY LIFE CONVERSATIONS (5 REAL-LIFE DIALOGUES) ── */}
      {(activeTab === 'all' || activeTab === 'dialogues') && (
        <section className="rounded-2xl border border-student-border bg-white p-6 shadow-xs mb-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-3 mb-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-student-soft text-student-primary">
                <Users className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-lg font-black text-student-ink">
                  4. Daily Life Conversations with Hindi Meanings
                </h2>
                <p className="text-xs text-student-muted">
                  5 authentic communicative situations: college, restaurant, directions, meeting friends & job interview.
                </p>
              </div>
            </div>

            {/* Play Full Dialogue Button */}
            <button
              type="button"
              onClick={() => playFullDialogue(currentDialogue.turns, currentDialogue.id)}
              className="flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs transition-all"
            >
              {playingDialogId === currentDialogue.id ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  <span>Pause Dialogue</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  <span>Play Full Dialogue</span>
                </>
              )}
            </button>
          </div>

          {/* Dialogue Tabs Switcher */}
          <div className="flex flex-wrap gap-2 mb-6">
            {CONVERSATION_ROLEPLAY_DATA.dailyConversations.map((conv, idx) => (
              <button
                key={conv.id}
                type="button"
                onClick={() => {
                  stopTTSAudio();
                  setActiveDialogueIdx(idx);
                }}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all ${
                  activeDialogueIdx === idx
                    ? 'bg-student-primary-hover text-white shadow-xs'
                    : 'bg-slate-100 text-student-muted hover:bg-slate-200'
                }`}
              >
                {conv.title.split(':')[0]}
              </button>
            ))}
          </div>

          {/* Active Dialogue Module Box */}
          <div className="rounded-2xl border border-student-primary/25 bg-gradient-to-br from-student-soft/30 via-white to-student-soft/20 p-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-student-primary/25 pb-3 mb-4">
              <div>
                <h3 className="text-base font-black text-student-ink">{currentDialogue.title}</h3>
                <p className="text-xs text-slate-600">
                  <strong>Situation:</strong> {currentDialogue.situation}
                </p>
              </div>

              {/* Context Image Banner */}
              <div className="h-14 w-28 rounded-xl overflow-hidden border border-student-border bg-slate-100 shadow-card">
                <img
                  src={currentDialogue.imageUrl}
                  alt={currentDialogue.alt}
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
            </div>

            {/* Conversation Turn Bubbles */}
            <div className="space-y-3">
              {currentDialogue.turns.map((turn, idx) => {
                const isEven = idx % 2 === 0;
                return (
                  <div
                    key={turn.id}
                    className={`flex items-start gap-3 ${isEven ? 'justify-start' : 'justify-end'}`}
                  >
                    <div
                      className={`max-w-md rounded-2xl p-4 shadow-card ${
                        isEven
                          ? 'border border-student-primary/25 bg-student-soft/80 text-student-ink rounded-tl-xs'
                          : 'border border-student-primary/25 bg-student-soft text-student-ink rounded-tr-xs'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3 mb-1">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                          {turn.speaker}
                        </span>
                        <button
                          type="button"
                          onClick={() => playTTSAudio(turn.englishText)}
                          className="p-1 rounded-md text-student-primary hover:bg-white/80 transition-all"
                          title="Listen line"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="text-xs font-bold">{turn.englishText}</p>
                      <p className="text-[11px] text-slate-600 font-medium mt-0.5">{turn.hindiText}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── 5. ROLEPLAY ACTIVITIES – REAL-LIFE SITUATIONS ── */}
      {(activeTab === 'all' || activeTab === 'roleplays') && (
        <section className="rounded-2xl border border-student-border bg-white p-6 shadow-xs mb-6">
          <div className="flex items-center gap-2 mb-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
              <Mic className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-black text-student-ink">
                5. Roleplay Activities – Real-Life Situations
              </h2>
              <p className="text-xs text-student-muted">
                Divide into pairs or small groups. Take assigned roles and communicate naturally in English.
              </p>
            </div>
          </div>

          {/* Roleplay Scenarios Carousel / Selector */}
          <div className="flex flex-wrap gap-2 my-4 border-b border-student-border pb-3">
            {CONVERSATION_ROLEPLAY_DATA.roleplayActivities.map((act, idx) => (
              <button
                key={act.id}
                type="button"
                onClick={() => {
                  setActiveRoleplayIdx(idx);
                  setRoleplayTimerSeconds(act.speakingTimeLimitSec);
                  setIsRoleplayTimerRunning(false);
                  setIsRecordingSimulated(false);
                  setRecordingSuccess(false);
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                  activeRoleplayIdx === idx
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-slate-100 text-student-muted hover:bg-slate-200'
                }`}
              >
                {act.title.split(':')[0]}
              </button>
            ))}
          </div>

          {/* Active Roleplay Card */}
          <div className="rounded-2xl border border-amber-200 bg-amber-50/20 p-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-amber-200 pb-4 mb-5">
              <div>
                <h3 className="text-base font-black text-student-ink">{currentRoleplay.title}</h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  <strong>Situation:</strong> {currentRoleplay.situation}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                    {currentRoleplay.roleA}
                  </span>
                  <span className="text-slate-400 font-bold">vs</span>
                  <span className="rounded-md bg-student-soft px-2 py-0.5 text-[11px] font-bold text-student-primary">
                    {currentRoleplay.roleB}
                  </span>
                </div>
              </div>

              {/* Practice Timer & Controls */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3.5 py-1.5 text-xs font-black text-amber-900">
                  <Clock3 className="h-4 w-4" />
                  <span>{formatTimer(roleplayTimerSeconds)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsRoleplayTimerRunning(!isRoleplayTimerRunning);
                    setIsRecordingSimulated(!isRoleplayTimerRunning);
                  }}
                  className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-xs transition-all ${
                    isRoleplayTimerRunning
                      ? 'bg-amber-700 hover:bg-amber-800'
                      : 'bg-student-primary hover:bg-student-primary-hover'
                  }`}
                >
                  <Mic className="h-3.5 w-3.5" />
                  <span>{isRoleplayTimerRunning ? 'Pause Roleplay' : 'Start Roleplay Drill'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRoleplayTimerSeconds(currentRoleplay.speakingTimeLimitSec);
                    setIsRoleplayTimerRunning(false);
                    setIsRecordingSimulated(false);
                    setRecordingSuccess(false);
                  }}
                  className="p-1.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Context Photo & Useful Sentences */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="rounded-2xl overflow-hidden border border-student-border bg-white shadow-card h-48 md:h-auto">
                <img
                  src={currentRoleplay.imageUrl}
                  alt={currentRoleplay.alt}
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>

              <div className="md:col-span-2 space-y-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
                  Useful Sentences for this Roleplay (अभ्यास के लिए उपयोगी वाक्य):
                </span>
                {currentRoleplay.usefulSentences.map((sent, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-xl bg-white p-3 border border-amber-100 shadow-card hover:border-amber-400 transition-all"
                  >
                    <div>
                      <p className="text-xs font-bold text-student-ink">{sent.english}</p>
                      <p className="text-[11px] text-slate-500 font-medium">{sent.hindi}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => playTTSAudio(sent.english)}
                      className="p-1 text-amber-600 hover:text-amber-800 shrink-0"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Recording Feedback */}
            {isRecordingSimulated && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-bold text-red-700 flex items-center gap-2 animate-pulse">
                <div className="h-2.5 w-2.5 rounded-full bg-red-600" />
                <span>Microphone active: Act out your role aloud in English with your partner...</span>
              </div>
            )}

            {recordingSuccess && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Time up! Great practice session completing this roleplay dialogue.</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setRecordingSuccess(false);
                    setRoleplayTimerSeconds(currentRoleplay.speakingTimeLimitSec);
                  }}
                  className="text-xs underline text-emerald-700"
                >
                  Restart
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── 6. CONVERSATION PRACTICE – COMPLETE THE DIALOGUE (5 MCQS) ── */}
      {(activeTab === 'all' || activeTab === 'quiz') && (
        <section className="rounded-2xl border border-student-border bg-white p-6 shadow-xs mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-student-border pb-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                <Award className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-black text-student-ink">
                  {CONVERSATION_ROLEPLAY_DATA.completionQuiz.title}
                </h2>
                <p className="text-xs text-student-muted">
                  {CONVERSATION_ROLEPLAY_DATA.completionQuiz.subtitle}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              {/* Progress Count */}
              <div className="rounded-xl border border-student-border bg-slate-50 px-3.5 py-1.5 text-xs font-bold text-student-ink">
                <span>{answeredCount} / {CONVERSATION_ROLEPLAY_DATA.completionQuiz.totalQuestions} answered</span>
              </div>

              {/* Timer */}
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
              {!isQuizSubmitted ? (
                !timerStarted ? (
                  <button
                    type="button"
                    onClick={handleStartQuiz}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 shadow-card transition-all cursor-pointer"
                    title="Click to start 5-minute practice test timer"
                  >
                    <Play className="h-3 w-3 fill-current" />
                    <span>Start Timer</span>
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

          {/* Locked Notice if not started */}
          {!timerStarted && !isQuizSubmitted && (
            <div className="mb-6 flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50/90 p-4 text-xs text-amber-900 shadow-xs">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
                <div>
                  <span className="font-bold block text-sm text-student-ink">Test is Locked</span>
                  <span className="text-student-muted">
                    Questions will unlock and the 5-minute timer will begin once you click <strong>Start Timer</strong>.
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

          {/* 5 Dialogue Questions List */}
          <div className="space-y-4">
            {CONVERSATION_ROLEPLAY_DATA.completionQuiz.questions.map((q, idx) => {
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
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-100 text-xs font-black text-slate-700">
                          {idx + 1}
                        </span>
                        <span className="text-xs font-bold text-student-primary">Complete the dialogue:</span>
                      </div>
                      <div className="pl-8 text-xs font-bold text-student-ink space-y-1">
                        <p><strong className="text-slate-500">A:</strong> {q.promptSpeakerA}</p>
                        <p><strong className="text-slate-500">B:</strong> {q.promptSpeakerB}</p>
                      </div>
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
                  <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    {(['A', 'B', 'C', 'D'] as const).map((optKey) => {
                      const optionText = q.options[optKey];
                      const isOptionSelected = selected === optKey;
                      const isOptionCorrect = q.correctAnswer === optKey;

                      let btnStyle = 'border-student-border bg-white hover:bg-slate-50 text-student-ink';
                      if (isQuizSubmitted) {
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
                          disabled={isQuizSubmitted || !timerStarted}
                          onClick={() => handleSelectAnswer(q.id, optKey)}
                          className={`flex items-center gap-3 rounded-xl border p-3 text-left text-xs transition-all ${btnStyle} ${
                            !timerStarted && !isQuizSubmitted ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
                          }`}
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
                  'Test not started · Click "Start Timer" above to begin the 5-minute assessment.'
                ) : (
                  `${answeredCount} of ${CONVERSATION_ROLEPLAY_DATA.completionQuiz.totalQuestions} answered · Ensure all ${CONVERSATION_ROLEPLAY_DATA.completionQuiz.totalQuestions} questions are answered before submitting.`
                )
              ) : (
                `${answeredCount} of ${CONVERSATION_ROLEPLAY_DATA.completionQuiz.totalQuestions} answered · Score: ${quizScore ?? 0}/${CONVERSATION_ROLEPLAY_DATA.completionQuiz.totalQuestions} (${Math.round(((quizScore ?? 0) / CONVERSATION_ROLEPLAY_DATA.completionQuiz.totalQuestions) * 100)}%)`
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
                    <span>Start Timer</span>
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Submit Answers</span>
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
              <h3 className="text-base font-black text-student-ink">Submit Dialogue Test?</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              You have answered <strong>{answeredCount} of {CONVERSATION_ROLEPLAY_DATA.completionQuiz.totalQuestions}</strong> questions.
              {answeredCount < CONVERSATION_ROLEPLAY_DATA.completionQuiz.totalQuestions && (
                <span className="text-amber-700 block mt-1">
                  You have {CONVERSATION_ROLEPLAY_DATA.completionQuiz.totalQuestions - answeredCount} unanswered questions.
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


type ConversationRoleplayLessonViewBlocks = ConversationRoleplayDataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function ConversationRoleplayLessonView(props: ConversationRoleplayLessonViewProps) {
  return (
    <LessonContentGate<ConversationRoleplayLessonViewBlocks> lessonKey="a2_u05_conversation_roleplay">
      {(content) => <ConversationRoleplayLessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
