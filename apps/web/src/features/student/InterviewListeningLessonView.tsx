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
  Lightbulb,
  Send,
  Timer,
  RefreshCw,
  Edit3,
  Mic,
  Square,
  Users,
  MessageSquare,
  HelpCircle,
  Headphones,
  UserCheck,
  Briefcase,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  History,
  User,
  Star,
} from 'lucide-react';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/b1_u04_interviews_listening).
// Original import, kept for reference:
// import {
//   INTERVIEW_LISTENING_DATA,
//   type CommonInterviewQuestion,
//   type InterviewConversationTurn,
//   type MockInterviewPrompt,
// } from './interviewListeningData';
import { studentTelemetry } from '../../lib/student-telemetry';
import {
  buildWrittenSubmissionDetails,
  openGrammarAttemptHistory,
  recordExerciseAttempt,
  getActiveLessonDurationSeconds,
  formatDurationCompact,
  type VoiceAnswerRecord,
} from './resultTracker';
import { LessonContentGate } from './content/LessonContentGate';
import type { CommonInterviewQuestion, InterviewConversationTurn, MockInterviewPrompt, InterviewListeningDataContent } from './content/types/interviewListeningData';

interface InterviewListeningLessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
}

function InterviewListeningLessonViewContent({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
  content,
}: InterviewListeningLessonViewProps & { content: InterviewListeningLessonViewBlocks }) {
  const { INTERVIEW_LISTENING_DATA } = content;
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
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<
    'all' | 'video' | 'concepts' | 'types' | 'self_intro' | 'questions' | 'dialogue' | 'instructor_interview'
  >('all');

  // Audio / Speech Synthesis state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [activeAudioKey, setActiveAudioKey] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<'1×' | '0.75×' | '1.25×'>('1×');

  // Video state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoHasError, setVideoHasError] = useState(false);

  // Common questions category filter
  const [selectedQuestionCategory, setSelectedQuestionCategory] = useState<string>('all');

  // Sample conversation auto-play state
  const [playingTurnIdx, setPlayingTurnIdx] = useState<number | null>(null);

  // Instructor Interview Simulator State
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [studentAnswers, setStudentAnswers] = useState<Record<number, string>>({});
  const [recordedAudios, setRecordedAudios] = useState<Record<number, string>>({});
  const [recordingDurations, setRecordingDurations] = useState<Record<number, number>>({});
  const [currentTextResponse, setCurrentTextResponse] = useState('');
  const [questionFeedbacks, setQuestionFeedbacks] = useState<
    Record<
      number,
      {
        score: number;
        strengths: string[];
        tips: string[];
        grade: string;
      }
    >
  >({});
  const [isEvaluatingQuestion, setIsEvaluatingQuestion] = useState(false);
  const [isInterviewCompleted, setIsInterviewCompleted] = useState(false);
  const [savedToHistoryCount, setSavedToHistoryCount] = useState(0);

  // Recording & session refs in Instructor Interview
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const sessionAttemptIdRef = useRef<string>(`b1_interview_${Date.now()}`);
  const recordingTargetIdxRef = useRef<number>(0);
  const recordingStartedAtRef = useRef<number>(0);
  const recordingStreamRef = useRef<MediaStream | null>(null);
  const latestStateRef = useRef({
    studentAnswers,
    recordedAudios,
    recordingDurations,
    questionFeedbacks,
    isInterviewCompleted,
    savedToHistoryCount,
  });
  latestStateRef.current = {
    studentAnswers,
    recordedAudios,
    recordingDurations,
    questionFeedbacks,
    isInterviewCompleted,
    savedToHistoryCount,
  };

  // Stop TTS Audio
  function stopTTSAudio() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAudio(false);
    setActiveAudioKey(null);
    setPlayingTurnIdx(null);
  }

  // Speak text with Web Speech API
  function playTTSAudio(key: string, text: string, onEndCallback?: () => void) {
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

  // Play entire job interview conversation sequentially
  function playEntireInterview() {
    stopTTSAudio();
    const currentIdx = 0;
    const turns = INTERVIEW_LISTENING_DATA.section5ConversationExample;

    function playTurn(idx: number) {
      if (idx >= turns.length) {
        setPlayingTurnIdx(null);
        return;
      }

      const turn = turns[idx];
      setPlayingTurnIdx(idx);
      playTTSAudio(
        turn.audioKey,
        `${turn.speaker}: ${turn.englishText}`,
        () => {
          setTimeout(() => {
            playTurn(idx + 1);
          }, 350);
        }
      );
    }

    playTurn(currentIdx);
  }

  // Recording Timer effect & cleanup on unmount
  useEffect(() => {
    let t: ReturnType<typeof setInterval> | null = null;
    if (isRecording) {
      t = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (t) clearInterval(t);
    };
  }, [isRecording]);

  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      if (recordingStreamRef.current) {
        recordingStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Voice recording handlers
  async function startRecording() {
    stopTTSAudio();
    setRecordingSeconds(0);
    audioChunksRef.current = [];
    const targetIdx = currentQuestionIdx;
    recordingTargetIdxRef.current = targetIdx;
    recordingStartedAtRef.current = Date.now();

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        recordingStreamRef.current = stream;
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        mediaRecorder.onstop = () => {
          const mimeType = mediaRecorder.mimeType || 'audio/webm';
          const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
          const fallbackUrl = URL.createObjectURL(audioBlob);

          const persistAudio = (audioValue: string) => {
            const nextAudios = { ...latestStateRef.current.recordedAudios, [targetIdx]: audioValue };
            setRecordedAudios(nextAudios);
            if (
              latestStateRef.current.savedToHistoryCount > 0 ||
              latestStateRef.current.questionFeedbacks[targetIdx]
            ) {
              saveInterviewAttemptRecord(
                latestStateRef.current.studentAnswers,
                nextAudios,
                latestStateRef.current.recordingDurations,
                latestStateRef.current.questionFeedbacks,
                latestStateRef.current.isInterviewCompleted
              );
            }
          };

          const reader = new FileReader();
          reader.onloadend = () => {
            const dataUrl = typeof reader.result === 'string' ? reader.result : fallbackUrl;
            persistAudio(dataUrl.length <= 2_500_000 ? dataUrl : fallbackUrl);
          };
          reader.onerror = () => persistAudio(fallbackUrl);
          reader.readAsDataURL(audioBlob);

          stream.getTracks().forEach((track) => track.stop());
          recordingStreamRef.current = null;
        };

        mediaRecorder.start();
        setIsRecording(true);
      } else {
        setIsRecording(true);
      }
    } catch (err) {
      console.warn('Microphone permission not granted, running simulation mode:', err);
      setIsRecording(true);
    }
  }

  function stopRecording() {
    const targetIdx = recordingTargetIdxRef.current;
    const elapsedSecs = Math.max(
      1,
      Math.round((Date.now() - recordingStartedAtRef.current) / 1000) || recordingSeconds || 1
    );
    setRecordingDurations((prev) => ({ ...prev, [targetIdx]: elapsedSecs }));

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    } else {
      setRecordedAudios((prev) => ({ ...prev, [targetIdx]: 'simulated-interview-voice' }));
    }
    setIsRecording(false);
  }

  /** Build per-question instructor feedback deterministically for an answer/voice pair. */
  function buildQuestionFeedback(qIdx: number, text: string, hasAudio: boolean) {
    const words = text.length > 0 ? text.split(/\s+/).filter(Boolean).length : 0;
    let score = 16;
    if (words >= 25) score += 2;
    if (hasAudio) score += 2;
    score = Math.min(20, Math.max(14, score));

    let grade = 'A';
    if (score >= 18) grade = 'A+ (Exceptional Response)';
    else if (score >= 16) grade = 'A (Very Good Professional Delivery)';
    else grade = 'B+ (Good Foundation)';

    const prompt = INTERVIEW_LISTENING_DATA.section6InstructorInterview[qIdx];
    const strengths = [
      'Responded directly to the question with a polite and professional tone.',
      `Addressed core focus: ${prompt.idealAnswerPoints[0] || 'clear personal context'}.`,
    ];
    if (hasAudio) strengths.push('Demonstrated strong vocal confidence through audio submission.');

    const tips = [
      `Try incorporating this phrasing: "${prompt.idealAnswerPoints[1] || 'elaborate with a specific example'}".`,
    ];

    return { score, strengths, tips, grade };
  }

  /** Persist all written and voice answers captured so far into Attempt History. */
  function saveInterviewAttemptRecord(
    answersMap: Record<number, string>,
    audiosMap: Record<number, string>,
    durationsMap: Record<number, number>,
    feedbacksMap: Record<
      number,
      { score: number; strengths: string[]; tips: string[]; grade: string }
    >,
    isCompletedSession: boolean
  ) {
    const items = INTERVIEW_LISTENING_DATA.section6InstructorInterview;
    const voiceResponses: VoiceAnswerRecord[] = [];
    const plainWrittenParts: string[] = [];
    const summaryBlocks: string[] = [];

    items.forEach((prompt, idx) => {
      const writtenText = (answersMap[idx] || '').trim();
      const audioVal = audiosMap[idx];
      const durSecs = durationsMap[idx];
      const fb = feedbacksMap[idx];
      if (!writtenText && !audioVal && !fb) return;

      const isSimulated = audioVal === 'simulated-interview-voice';
      const audioDataUrl = audioVal && !isSimulated ? audioVal : undefined;

      voiceResponses.push({
        questionIndex: idx + 1,
        questionPrompt: prompt.instructorQuestion,
        writtenAnswer: writtenText || undefined,
        audioDataUrl,
        durationSeconds: durSecs,
        isSimulated: isSimulated || undefined,
      });

      if (writtenText) {
        plainWrittenParts.push(writtenText);
      }

      const voiceLabel = audioVal
        ? `Recorded (${formatSecs(durSecs ?? 0)}${isSimulated ? ' · Simulated Mic' : ''})`
        : 'Not recorded';
      summaryBlocks.push(
        `Q${idx + 1}. ${prompt.instructorQuestion}\nWritten Answer: ${writtenText || '(Voice-only response)'}\nVoice Answer: ${voiceLabel}`
      );
    });

    if (voiceResponses.length === 0) return;

    const grammarSourceText = plainWrittenParts.join('\n\n');
    const combinedSummaryText = summaryBlocks.join('\n\n');
    const totalDurationSecs = Object.values(durationsMap).reduce((sum, s) => sum + (s || 0), 0);

    const grammarDetails = buildWrittenSubmissionDetails({
      taskType: 'B1 Instructor Mock Interview (Written & Voice)',
      prompt: `Give an Interview to Your Instructor (${voiceResponses.length} of ${items.length} questions answered)`,
      submittedText: grammarSourceText || '(Voice-only interview submission)',
      voiceResponses,
    });

    grammarDetails.writtenSubmission.submittedText = combinedSummaryText;
    if (!grammarSourceText) {
      grammarDetails.writtenSubmission.wordCount = 0;
    }
    grammarDetails.writtenSubmission.grammarAccuracy = undefined;

    recordExerciseAttempt({
      attemptId: sessionAttemptIdRef.current,
      spaceId: '04_level_b1_intermediate',
      spaceName: 'Level B1 Intermediate',
      unitName: 'Interviews And Listening',
      topicName: 'Give an Interview to Your Instructor (5 Questions)',
      category: 'Interview & Spoken Fluency',
      score: 0,
      total: 0,
      percentage: 0,
      grade: 'Submitted to Instructor',
      difficulty: 'B1 Intermediate',
      cefrLevel: 'B1',
      timeSpentSeconds: Math.max(60, totalDurationSecs || voiceResponses.length * 45),
      errors: [],
      weakAreas: [],
      recommendations: 'Submitted to your instructor for review.',
      teacherNotes: `Instructor interview (${voiceResponses.length} Qs): ${voiceResponses.filter((v) => v.writtenAnswer).length} written + ${voiceResponses.filter((v) => v.audioDataUrl || v.isSimulated).length} voice answer(s) submitted to teacher for review (ungraded).`,
      writtenSubmission: grammarDetails.writtenSubmission,
    });

    setSavedToHistoryCount(voiceResponses.length);
  }

  // Submit all 5 interview questions together to instructor (no auto-evaluation or score)
  function handleSubmitAllToInstructor() {
    if (isRecording) stopRecording();
    stopTTSAudio();

    const updatedAnswers = { ...studentAnswers, [currentQuestionIdx]: currentTextResponse };
    setStudentAnswers(updatedAnswers);

    const items = INTERVIEW_LISTENING_DATA.section6InstructorInterview;
    const latestAudios = latestStateRef.current.recordedAudios;
    const hasAnyResponse = items.some(
      (_, idx) => (updatedAnswers[idx] || '').trim().length > 0 || Boolean(latestAudios[idx])
    );

    if (!hasAnyResponse) {
      alert('Please speak or type your answer for at least one question before submitting to the instructor.');
      return;
    }

    setIsEvaluatingQuestion(true);
    setTimeout(() => {
      setIsEvaluatingQuestion(false);
      setIsInterviewCompleted(true);
      saveInterviewAttemptRecord(
        updatedAnswers,
        latestStateRef.current.recordedAudios,
        latestStateRef.current.recordingDurations,
        {},
        true
      );

      studentTelemetry.log({
        kind: 'TEST_FINISH',
        title: 'Mock Interview Simulator: 5-Question Instructor Interview (Submitted to Teacher)',
        category: 'Interview and Listening',
        payload: {
          questionsAnswered: items.filter(
            (_, idx) => (updatedAnswers[idx] || '').trim().length > 0 || Boolean(latestStateRef.current.recordedAudios[idx])
          ).length,
          submittedToTeacherOnly: true,
        },
      });
    }, 300);
  }

  // Navigate to previous question while preserving draft response
  function handlePreviousQuestion() {
    if (currentQuestionIdx <= 0) return;
    if (isRecording) stopRecording();
    stopTTSAudio();

    const nextAnswers = { ...studentAnswers, [currentQuestionIdx]: currentTextResponse };
    setStudentAnswers(nextAnswers);
    const prevIdx = currentQuestionIdx - 1;
    setCurrentQuestionIdx(prevIdx);
    setCurrentTextResponse(nextAnswers[prevIdx] || '');

    const prevPrompt = INTERVIEW_LISTENING_DATA.section6InstructorInterview[prevIdx];
    playTTSAudio(prevPrompt.audioKey, `Question ${prevIdx + 1}: ${prevPrompt.instructorQuestion}`);
  }

  // Move to next question while saving current question's draft attempt
  function handleNextQuestion() {
    if (isRecording) stopRecording();
    const updatedAnswers = { ...studentAnswers, [currentQuestionIdx]: currentTextResponse };
    setStudentAnswers(updatedAnswers);

    if (currentQuestionIdx < INTERVIEW_LISTENING_DATA.section6InstructorInterview.length - 1) {
      const nextIdx = currentQuestionIdx + 1;
      setCurrentQuestionIdx(nextIdx);
      setCurrentTextResponse(updatedAnswers[nextIdx] || '');
      // Auto speak next question
      const nextPrompt = INTERVIEW_LISTENING_DATA.section6InstructorInterview[nextIdx];
      playTTSAudio(nextPrompt.audioKey, `Question ${nextIdx + 1}: ${nextPrompt.instructorQuestion}`);
    }
  }

  function handleResetInterview() {
    if (isRecording) stopRecording();
    stopTTSAudio();
    sessionAttemptIdRef.current = `b1_interview_${Date.now()}`;
    setCurrentQuestionIdx(0);
    setStudentAnswers({});
    setRecordedAudios({});
    setRecordingDurations({});
    setCurrentTextResponse('');
    setQuestionFeedbacks({});
    setIsInterviewCompleted(false);
    setSavedToHistoryCount(0);
  }

  // Filtered Common Questions
  const filteredQuestions = INTERVIEW_LISTENING_DATA.section4CommonQuestions.filter((q) => {
    if (selectedQuestionCategory === 'all') return true;
    return q.category === selectedQuestionCategory;
  });

  const currentPrompt = INTERVIEW_LISTENING_DATA.section6InstructorInterview[currentQuestionIdx];
  const currentFeedback = questionFeedbacks[currentQuestionIdx];

  const formatSecs = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-student-canvas pb-24 text-student-ink">
      {/* ── TOP STICKY BAR ── */}
      <header className="sticky top-0 z-30 border-b border-student-sidebar-border dark-nav-bar bg-student-sidebar text-student-sidebar-ink backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                stopTTSAudio();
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
                  B1 · Intermediate · Unit 04
                </span>
                <span className="text-xs text-student-muted">Professional Career & Interview Lab</span>
              </div>
              <h1 className="text-base sm:text-lg font-black text-student-ink">
                Interview Skills & Listening <span className="font-normal text-xs text-student-muted">(इंटरव्यू कौशल)</span>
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

            {/* Stop audio button */}
            {isPlayingAudio && (
              <button
                type="button"
                onClick={stopTTSAudio}
                className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 transition-all animate-pulse"
              >
                <VolumeX className="h-3.5 w-3.5" />
                <span>Stop Voice</span>
              </button>
            )}

            {/* Jump to Instructor Mock Interview */}
            <button
              type="button"
              onClick={() => {
                setActiveTab('instructor_interview');
                const testEl = document.getElementById('section-mock-interview');
                if (testEl) testEl.scrollIntoView({ behavior: 'smooth' });
              }}
              className="hidden sm:flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-student-primary to-student-primary px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:from-student-primary-hover hover:to-student-primary transition-all"
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>Interview with Instructor</span>
            </button>
          </div>
        </div>

        {/* Navigation Sub-Tabs */}
        <div className="mx-auto flex max-w-7xl overflow-x-auto px-4 py-2 sm:px-6 gap-1.5 no-scrollbar text-xs font-bold">
          {[
            { id: 'all', label: 'All Content' },
            { id: 'video', label: 'Masterclass Video' },
            { id: 'concepts', label: '1. What is an Interview?' },
            { id: 'types', label: '2. Types of Interviews' },
            { id: 'self_intro', label: '3. Self-Introduction' },
            { id: 'questions', label: '4. 15 Common Q&As' },
            { id: 'dialogue', label: '5. Sample Job Interview' },
            { id: 'instructor_interview', label: '6. Interview with Instructor' },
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
                    {INTERVIEW_LISTENING_DATA.video.title}
                  </h2>
                  <p className="text-xs text-student-muted">
                    {INTERVIEW_LISTENING_DATA.video.description}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                {INTERVIEW_LISTENING_DATA.video.filename}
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
                  <source src={INTERVIEW_LISTENING_DATA.video.primarySrc} type="video/mp4" />
                  <source src={INTERVIEW_LISTENING_DATA.video.secondarySrc} type="video/mp4" />
                  <source src={INTERVIEW_LISTENING_DATA.video.fallbackSrc} type="video/mp4" />
                  Your browser does not support HTML5 video.
                </video>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-900 via-student-primary to-slate-900 text-white">
                  <div className="h-16 w-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center mb-4 border border-white/20">
                    <VideoIcon className="h-8 w-8 text-student-primary" />
                  </div>
                  <h3 className="text-xl font-black">Interview Skills Video Masterclass</h3>
                  <p className="mt-2 max-w-md text-xs text-slate-300">
                    File: <code className="bg-black/30 px-2 py-0.5 rounded text-amber-300">{INTERVIEW_LISTENING_DATA.video.filename}</code>
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Place video file in <code className="text-white">/public/videos/{INTERVIEW_LISTENING_DATA.video.filename}</code> for offline video playback.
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

        {/* ── SECTION 1: WHAT IS AN INTERVIEW? ── */}
        {(activeTab === 'all' || activeTab === 'concepts') && (
          <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft font-black text-xs text-student-primary">
                  1
                </span>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-student-ink">
                    {INTERVIEW_LISTENING_DATA.section1Definition.headingEnglish}
                  </h2>
                  <span className="text-xs font-medium text-student-muted">
                    {INTERVIEW_LISTENING_DATA.section1Definition.headingHindi}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  playTTSAudio(
                    'def_interview',
                    INTERVIEW_LISTENING_DATA.section1Definition.english
                  )
                }
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all shadow-card ${
                  activeAudioKey === 'def_interview' && isPlayingAudio
                    ? 'border-student-primary bg-student-soft text-student-primary'
                    : 'border-student-border bg-white text-student-muted hover:bg-student-canvas'
                }`}
              >
                <Volume2 className="h-3.5 w-3.5 text-student-primary" />
                <span>{activeAudioKey === 'def_interview' && isPlayingAudio ? 'Speaking...' : 'Listen Audio'}</span>
              </button>
            </div>

            {/* Definition Box */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
              <div className="rounded-2xl border border-student-primary/25 bg-student-soft/40 p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-student-primary block mb-1">
                  English Explanation
                </span>
                <p className="text-sm font-semibold text-student-ink leading-relaxed">
                  {INTERVIEW_LISTENING_DATA.section1Definition.english}
                </p>
              </div>

              <div className="rounded-2xl border border-amber-100 bg-amber-50/40 p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block mb-1">
                  हिंदी में समझें
                </span>
                <p className="text-sm font-semibold text-slate-800 leading-relaxed">
                  {INTERVIEW_LISTENING_DATA.section1Definition.hindi}
                </p>
              </div>
            </div>

            {/* Simple Example Card */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
              <span className="rounded-md bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-700 border border-slate-200 block mb-2.5 w-fit">
                Fundamental Exchange Example:
              </span>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-bold text-student-primary w-24">Interviewer:</span>
                  <span className="font-semibold text-slate-900">
                    {INTERVIEW_LISTENING_DATA.section1Definition.example.interviewerEnglish}
                  </span>
                  <span className="text-slate-500">
                    ({INTERVIEW_LISTENING_DATA.section1Definition.example.interviewerHindi})
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-bold text-emerald-700 w-24">Candidate:</span>
                  <span className="font-semibold text-slate-900">
                    {INTERVIEW_LISTENING_DATA.section1Definition.example.candidateEnglish}
                  </span>
                  <span className="text-slate-500">
                    ({INTERVIEW_LISTENING_DATA.section1Definition.example.candidateHindi})
                  </span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ── SECTION 2: TYPES OF INTERVIEWS ── */}
        {(activeTab === 'all' || activeTab === 'types') && (
          <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
            <div className="flex items-center gap-2.5 border-b border-student-border pb-3 mb-4">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft font-black text-xs text-student-primary">
                2
              </span>
              <div>
                <h2 className="text-base sm:text-lg font-black text-student-ink">
                  Types of Interviews
                </h2>
                <span className="text-xs font-medium text-student-muted">
                  इंटरव्यू के प्रकार (6 Major Formats)
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {INTERVIEW_LISTENING_DATA.section2Types.map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl border border-student-primary/25 bg-gradient-to-br from-student-soft/30 via-white to-student-soft/20 p-4 hover:border-student-primary transition-all shadow-card flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="flex h-5 w-5 items-center justify-center rounded-md bg-student-soft text-student-primary text-[10px] font-black">
                        {t.id}
                      </span>
                      <button
                        type="button"
                        onClick={() => playTTSAudio(`type_${t.id}`, t.typeEnglish)}
                        className="p-1 rounded-md text-slate-400 hover:text-student-primary"
                        title="Listen"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <h3 className="text-sm font-black text-slate-900">{t.typeEnglish}</h3>
                    <p className="text-xs font-bold text-student-primary mt-0.5">{t.typeHindi}</p>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-2.5 border-t border-student-primary/25 pt-1.5 font-medium">
                    {t.explanationHindi}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── SECTION 3: HOW TO INTRODUCE YOURSELF IN AN INTERVIEW ── */}
        {(activeTab === 'all' || activeTab === 'self_intro') && (
          <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft font-black text-xs text-student-primary">
                  3
                </span>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-student-ink">
                    {INTERVIEW_LISTENING_DATA.section3SelfIntro.headingEnglish}
                  </h2>
                  <span className="text-xs font-medium text-student-muted">
                    {INTERVIEW_LISTENING_DATA.section3SelfIntro.headingHindi}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  playTTSAudio(
                    INTERVIEW_LISTENING_DATA.section3SelfIntro.audioKey,
                    INTERVIEW_LISTENING_DATA.section3SelfIntro.exampleEnglish
                  )
                }
                className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-bold transition-all shadow-card ${
                  activeAudioKey === INTERVIEW_LISTENING_DATA.section3SelfIntro.audioKey && isPlayingAudio
                    ? 'border-student-primary bg-student-soft text-student-primary animate-pulse'
                    : 'border-student-border bg-white text-student-muted hover:bg-student-canvas'
                }`}
              >
                <Volume2 className="h-4 w-4 text-student-primary" />
                <span>
                  {activeAudioKey === INTERVIEW_LISTENING_DATA.section3SelfIntro.audioKey && isPlayingAudio
                    ? 'Speaking Model Intro...'
                    : 'Listen Model Intro'}
                </span>
              </button>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900 mb-4 font-medium">
              💡 <span className="font-bold">{INTERVIEW_LISTENING_DATA.section3SelfIntro.contextEnglish}</span> ({INTERVIEW_LISTENING_DATA.section3SelfIntro.contextHindi})
            </div>

            {/* Self-Introduction Content Card */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* English Version */}
              <div className="rounded-2xl border border-student-primary/25 bg-white p-4 shadow-card">
                <span className="text-[10px] font-bold uppercase tracking-wider text-student-primary block mb-2">
                  Model English Self-Introduction:
                </span>
                <p className="text-xs font-medium text-student-ink leading-relaxed whitespace-pre-line bg-student-soft/30 p-3 rounded-xl border border-student-primary/25">
                  {INTERVIEW_LISTENING_DATA.section3SelfIntro.exampleEnglish}
                </p>
              </div>

              {/* Hindi Version */}
              <div className="rounded-2xl border border-amber-100 bg-white p-4 shadow-card">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block mb-2">
                  हिंदी अनुवाद एवं समझ:
                </span>
                <p className="text-xs font-medium text-slate-800 leading-relaxed whitespace-pre-line bg-amber-50/30 p-3 rounded-xl border border-amber-100">
                  {INTERVIEW_LISTENING_DATA.section3SelfIntro.exampleHindi}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* ── SECTION 4: 15 COMMON INTERVIEW QUESTIONS AND ANSWERS ── */}
        {(activeTab === 'all' || activeTab === 'questions') && (
          <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft font-black text-xs text-student-primary">
                  4
                </span>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-student-ink">
                    Common Interview Questions and Answers
                  </h2>
                  <span className="text-xs font-medium text-student-muted">
                    अक्सर पूछे जाने वाले 15 महत्वपूर्ण सवाल और जवाब (Simple English & Hindi)
                  </span>
                </div>
              </div>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap gap-1.5 mb-5">
              {[
                { id: 'all', label: 'All 15 Questions' },
                { id: 'intro', label: 'Self Intro' },
                { id: 'strengths', label: 'Strengths & Weaknesses' },
                { id: 'goals', label: 'Career Goals' },
                { id: 'teamwork', label: 'Teamwork' },
                { id: 'behavioral', label: 'Behavioral & Company' },
                { id: 'closing', label: 'Closing & Selection' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSelectedQuestionCategory(f.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all border ${
                    selectedQuestionCategory === f.id
                      ? 'border-student-primary bg-student-soft/70 text-student-primary shadow-card'
                      : 'border-student-border bg-white text-student-muted hover:bg-student-canvas'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Questions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredQuestions.map((q) => (
                <div
                  key={q.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card hover:border-student-primary transition-all flex flex-col justify-between"
                >
                  <div>
                    {/* Question Header */}
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-start gap-2">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-student-soft text-student-primary text-xs font-black">
                          Q{q.questionNumber}
                        </span>
                        <div>
                          <h4 className="text-xs font-black text-slate-900 leading-snug">
                            {q.questionEnglish}
                          </h4>
                          <p className="text-[11px] font-semibold text-student-primary">{q.questionHindi}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => playTTSAudio(q.audioKey, `${q.questionEnglish}. Answer: ${q.answerEnglish}`)}
                        className="p-1 rounded-lg text-slate-400 hover:text-student-primary shrink-0"
                        title="Listen question & answer"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Answer Box */}
                    <div className="rounded-xl bg-slate-50 border border-slate-100 p-2.5 mt-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block mb-0.5">
                        Answer:
                      </span>
                      <p className="text-xs font-semibold text-slate-900 leading-relaxed">
                        {q.answerEnglish}
                      </p>
                      <p className="text-[11px] text-slate-600 mt-1 leading-relaxed border-t border-slate-200/60 pt-1">
                        {q.answerHindi}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── SECTION 5: INTERVIEW CONVERSATION EXAMPLE (SAMPLE JOB INTERVIEW) ── */}
        {(activeTab === 'all' || activeTab === 'dialogue') && (
          <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft font-black text-xs text-student-primary">
                  5
                </span>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-student-ink">
                    Interview Conversation Example
                  </h2>
                  <span className="text-xs font-medium text-student-muted">
                    Sample Job Interview Dialogue (12-Turn Practical Interaction)
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={playEntireInterview}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all shadow-card ${
                  playingTurnIdx !== null
                    ? 'border border-student-primary bg-student-soft text-student-primary animate-pulse'
                    : 'border border-student-border bg-white text-student-muted hover:bg-student-canvas'
                }`}
              >
                <Volume2 className="h-4 w-4 text-student-primary" />
                <span>{playingTurnIdx !== null ? 'Playing Interview...' : 'Play Entire Interview'}</span>
              </button>
            </div>

            {/* 12-Turn Conversation Container */}
            <div className="space-y-3">
              {INTERVIEW_LISTENING_DATA.section5ConversationExample.map((turn, idx) => {
                const isInterviewer = turn.speaker === 'Interviewer';
                const isCurrentlyPlayingThis = playingTurnIdx === idx;

                return (
                  <div
                    key={turn.id}
                    className={`flex items-start gap-3 p-3.5 rounded-2xl border transition-all ${
                      isCurrentlyPlayingThis
                        ? 'border-student-primary bg-student-soft/70 ring-2 ring-student-primary/30'
                        : isInterviewer
                        ? 'border-student-primary/25 bg-student-soft/30'
                        : 'border-emerald-100 bg-white'
                    }`}
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-black shadow-card ${
                        isInterviewer ? 'bg-student-primary text-white' : 'bg-emerald-600 text-white'
                      }`}
                    >
                      {isInterviewer ? 'INT' : 'YOU'}
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-xs font-bold text-slate-500">
                          {turn.speaker}
                        </span>
                        <button
                          type="button"
                          onClick={() => playTTSAudio(turn.audioKey, `${turn.speaker}: ${turn.englishText}`)}
                          className="text-slate-400 hover:text-student-primary p-0.5"
                          title="Listen turn"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <p className="text-xs font-bold text-slate-900">{turn.englishText}</p>
                      <p className="text-[11px] text-student-muted mt-0.5">{turn.hindiText}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ── SECTION 6: INSTRUCTOR MOCK INTERVIEW SIMULATOR ── */}
        {(activeTab === 'all' || activeTab === 'instructor_interview') && (
          <section
            id="section-mock-interview"
            className="rounded-3xl border-2 border-student-primary/25 bg-white p-5 sm:p-7 shadow-xs relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-student-primary via-student-primary to-student-primary" />

            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-student-border pb-4 mb-5">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="rounded-full bg-student-soft text-student-primary text-[10px] font-black px-2.5 py-0.5 uppercase tracking-wider">
                    Live Lab Simulation
                  </span>
                  <span className="text-xs font-bold text-slate-500">Instructor Evaluation</span>
                </div>
                <h2 className="text-lg sm:text-xl font-black text-student-ink">
                  Give an Interview to Your Instructor
                </h2>
                <p className="text-xs font-medium text-student-muted">
                  अपने प्रशिक्षक को इंटरव्यू दें (5-Question Oral & Written Mock Round)
                </p>
              </div>

              {/* Question Progress tracker */}
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-student-soft border border-student-primary/25 px-3 py-1 text-xs font-bold text-student-primary">
                  Question {currentQuestionIdx + 1} of {INTERVIEW_LISTENING_DATA.section6InstructorInterview.length}
                </span>
              </div>
            </div>

            {!isInterviewCompleted ? (
              <div>
                {/* Instructor Question Card */}
                <div className="rounded-2xl border-2 border-student-primary/25 bg-gradient-to-br from-student-soft/60 via-white to-student-soft/30 p-5 mb-5 shadow-card">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-student-primary text-white shadow-xs">
                        <UserCheck className="h-5 w-5" />
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-student-primary">
                          Your Instructor asks:
                        </span>
                        <h3 className="text-sm sm:text-base font-black text-slate-900 mt-0.5">
                          &ldquo;{currentPrompt.instructorQuestion}&rdquo;
                        </h3>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => playTTSAudio(currentPrompt.audioKey, currentPrompt.instructorQuestion)}
                      className="flex items-center gap-1 rounded-xl bg-white border border-student-primary/25 px-3 py-1.5 text-xs font-bold text-student-primary hover:bg-student-soft transition-all shadow-card shrink-0"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>Hear Instructor</span>
                    </button>
                  </div>

                  <p className="text-xs text-student-muted font-medium border-t border-student-primary/25 pt-2 mt-2">
                    {currentPrompt.instructorQuestionHindi}
                  </p>

                  {/* Ideal response pointers */}
                  <div className="mt-3 bg-white/80 rounded-xl p-3 border border-student-primary/25 text-xs">
                    <span className="font-bold text-student-primary block mb-1">
                      Instructor&apos;s Expected Points:
                    </span>
                    <ul className="list-disc pl-4 text-slate-600 space-y-0.5 text-[11px]">
                      {currentPrompt.idealAnswerPoints.map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Candidate Response Workspace */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <label htmlFor="student-interview-response" className="text-xs font-black text-student-ink flex items-center gap-1.5">
                      <Edit3 className="h-3.5 w-3.5 text-student-primary" />
                      <span>Your Answer to the Instructor:</span>
                    </label>

                    {/* Microphone toggle */}
                    <button
                      type="button"
                      onClick={isRecording ? stopRecording : startRecording}
                      className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                        isRecording
                          ? 'bg-rose-600 text-white animate-pulse'
                          : 'bg-student-soft border border-student-primary/25 text-student-primary hover:bg-student-soft'
                      }`}
                    >
                      {isRecording ? <Square className="h-3 w-3" /> : <Mic className="h-3 w-3" />}
                      <span>{isRecording ? `Recording (${formatSecs(recordingSeconds)})` : 'Speak / Record Voice'}</span>
                    </button>
                  </div>

                  <textarea
                    id="student-interview-response"
                    rows={4}
                    value={currentTextResponse}
                    onChange={(e) => setCurrentTextResponse(e.target.value)}
                    placeholder="Deliver your answer clearly in English. For example: Good morning sir. My name is... I completed my graduation and I have strong interest in..."
                    className="w-full rounded-2xl border-2 border-slate-200 bg-white p-4 text-xs font-medium text-student-ink placeholder-slate-400 focus:border-student-primary focus:outline-hidden focus:ring-4 focus:ring-student-primary/10 transition-all leading-relaxed shadow-card"
                  />

                  {/* Recorded Audio Status */}
                  {recordedAudios[currentQuestionIdx] && (
                    <div className="mt-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2.5 text-xs text-emerald-800 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Headphones className="h-3.5 w-3.5 text-emerald-600" />
                          <span className="font-bold">
                            Voice Answer Captured ({formatSecs(recordingDurations[currentQuestionIdx] ?? recordingSeconds)})
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const updatedAudios = { ...recordedAudios };
                            delete updatedAudios[currentQuestionIdx];
                            setRecordedAudios(updatedAudios);
                            const updatedDurations = { ...recordingDurations };
                            delete updatedDurations[currentQuestionIdx];
                            setRecordingDurations(updatedDurations);
                          }}
                          className="text-[11px] text-rose-600 font-bold hover:underline cursor-pointer"
                        >
                          Delete &amp; Re-record
                        </button>
                      </div>
                      {recordedAudios[currentQuestionIdx] !== 'simulated-interview-voice' && (
                        <audio
                          controls
                          src={recordedAudios[currentQuestionIdx]}
                          className="w-full h-9"
                        />
                      )}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-student-border pt-4">
                  <div className="text-xs text-student-muted">
                    {currentQuestionIdx < INTERVIEW_LISTENING_DATA.section6InstructorInterview.length - 1
                      ? 'Your written & voice answers are saved automatically as you move forward. Submit all 5 answers to your instructor on Question 5.'
                      : 'Review your answers and click "Submit Answer to Instructor" to send all 5 responses to your teacher.'}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePreviousQuestion}
                      disabled={currentQuestionIdx === 0}
                      className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-card cursor-pointer"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      <span>Previous Question</span>
                    </button>

                    {currentQuestionIdx < INTERVIEW_LISTENING_DATA.section6InstructorInterview.length - 1 ? (
                      <button
                        type="button"
                        onClick={handleNextQuestion}
                        className="flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover transition-all shadow-xs cursor-pointer"
                      >
                        <span>Next Question</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSubmitAllToInstructor}
                        disabled={isEvaluatingQuestion}
                        className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-student-primary to-student-primary px-5 py-2 text-xs font-bold text-white hover:from-student-primary-hover hover:to-student-primary transition-all shadow-xs disabled:opacity-50 cursor-pointer"
                      >
                        {isEvaluatingQuestion ? (
                          <>
                            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                            <span>Submitting...</span>
                          </>
                        ) : (
                          <>
                            <Send className="h-3.5 w-3.5" />
                            <span>Submit Answer to Instructor</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              /* Final Confirmation Card (Submitted to Teacher Only — No Auto Score) */
              <div className="rounded-2xl border-2 border-emerald-300 bg-gradient-to-br from-emerald-50/50 via-white to-slate-50 p-6 text-center animate-in fade-in-50">
                <div className="h-16 w-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-3 shadow-card">
                  <CheckCircle2 className="h-8 w-8" />
                </div>

                <h3 className="text-lg font-black text-slate-900">
                  Submitted to Instructor!
                </h3>
                <p className="text-xs text-slate-600 mt-1 max-w-md mx-auto">
                  All {savedToHistoryCount > 0 ? savedToHistoryCount : 5} written and voice interview responses have been saved together and sent to your instructor for review.
                </p>

                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={openGrammarAttemptHistory}
                    className="flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs cursor-pointer"
                  >
                    <History className="h-3.5 w-3.5" />
                    <span>View in Attempt History</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetInterview}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-card cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Retake Mock Interview</span>
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* ── END OF PAGE ACTIONS (Shown after submitting interview to instructor) ── */}
        {isInterviewCompleted && (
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


type InterviewListeningLessonViewBlocks = InterviewListeningDataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function InterviewListeningLessonView(props: InterviewListeningLessonViewProps) {
  return (
    <LessonContentGate<InterviewListeningLessonViewBlocks> lessonKey="b1_u04_interviews_listening">
      {(content) => <InterviewListeningLessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
