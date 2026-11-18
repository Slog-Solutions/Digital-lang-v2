import { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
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
import {
  INTERVIEW_LISTENING_DATA,
  type CommonInterviewQuestion,
  type InterviewConversationTurn,
  type MockInterviewPrompt,
} from './interviewListeningData';
import { studentTelemetry } from '../../lib/student-telemetry';
import {
  buildWrittenSubmissionDetails,
  openGrammarAttemptHistory,
  recordExerciseAttempt,
  type VoiceAnswerRecord,
} from './resultTracker';
import { LessonSaveExitFooter } from './LessonSaveExitFooter';

interface InterviewListeningLessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  studentId?: string;
  studentName?: string;
}

export function InterviewListeningLessonView({
  onBackToDashboard,
  onSaveAndExit,
  studentId,
  studentName,
}: InterviewListeningLessonViewProps) {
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
    let currentIdx = 0;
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
        score: fb?.score,
        grade: fb?.grade,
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
    const scores = Object.values(feedbacksMap).map((f) => f.score);
    const totalScore =
      scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 16;
    const pct = Math.round((totalScore / 20) * 100);
    const totalDurationSecs = Object.values(durationsMap).reduce((sum, s) => sum + (s || 0), 0);

    const grammarDetails = buildWrittenSubmissionDetails({
      taskType: 'B1 Instructor Mock Interview (Written & Voice)',
      prompt: `Give an Interview to Your Instructor (${voiceResponses.length} of ${items.length} questions answered)`,
      submittedText: grammarSourceText || '(Voice-only interview submission)',
      extraStrengths: Array.from(new Set(Object.values(feedbacksMap).flatMap((f) => f.strengths))),
      extraImprovements: Array.from(new Set(Object.values(feedbacksMap).flatMap((f) => f.tips))),
      voiceResponses,
    });

    grammarDetails.writtenSubmission.submittedText = combinedSummaryText;
    if (!grammarSourceText) {
      grammarDetails.writtenSubmission.wordCount = 0;
      grammarDetails.writtenSubmission.grammarAccuracy = undefined;
    }

    recordExerciseAttempt({
      attemptId: sessionAttemptIdRef.current,
      spaceId: '04_level_b1_intermediate',
      spaceName: 'Level B1 Intermediate',
      unitName: 'Interviews And Listening',
      topicName: isCompletedSession
        ? 'Give an Interview to Your Instructor (5 Questions)'
        : `Give an Interview to Your Instructor (${voiceResponses.length}/5 Answered)`,
      category: 'Interview & Spoken Fluency',
      score: totalScore,
      total: 20,
      percentage: pct,
      difficulty: 'B1 Intermediate',
      cefrLevel: 'B1',
      timeSpentSeconds: Math.max(60, totalDurationSecs || voiceResponses.length * 45),
      errors: grammarSourceText ? grammarDetails.errors : [],
      weakAreas: grammarSourceText
        ? grammarDetails.writtenSubmission.improvements?.slice(0, 5)
        : Object.values(feedbacksMap)
            .flatMap((f) => f.tips)
            .slice(0, 5),
      recommendations:
        pct >= 80
          ? 'Confident and well-structured written & voice interview answers.'
          : 'Elaborate answers using the STAR method (Situation, Task, Action, Result).',
      teacherNotes: `Instructor interview (${voiceResponses.length} Qs): ${voiceResponses.filter((v) => v.writtenAnswer).length} written + ${voiceResponses.filter((v) => v.audioDataUrl || v.isSimulated).length} voice answer(s) saved. Avg ${totalScore}/20 (${pct}%).`,
      writtenSubmission: grammarDetails.writtenSubmission,
    });

    setSavedToHistoryCount(voiceResponses.length);
  }

  // Evaluate current interview response & save written + voice answer to Attempt History
  function handleEvaluateCurrentResponse() {
    const qIdx = currentQuestionIdx;
    const text = currentTextResponse.trim();
    const currentlyRecording = isRecording;
    if (currentlyRecording) stopRecording();
    const hasAudio = Boolean(recordedAudios[qIdx] || currentlyRecording);

    if (text.length < 10 && !hasAudio) {
      alert('Please speak or type your answer before submitting to the instructor.');
      return;
    }

    setIsEvaluatingQuestion(true);
    stopTTSAudio();

    setTimeout(() => {
      const feedback = buildQuestionFeedback(qIdx, text, hasAudio);
      const updatedFeedbacks = { ...questionFeedbacks, [qIdx]: feedback };
      const updatedAnswers = { ...studentAnswers, [qIdx]: currentTextResponse };
      setQuestionFeedbacks(updatedFeedbacks);
      setStudentAnswers(updatedAnswers);
      setIsEvaluatingQuestion(false);

      saveInterviewAttemptRecord(
        updatedAnswers,
        latestStateRef.current.recordedAudios,
        latestStateRef.current.recordingDurations,
        updatedFeedbacks,
        false
      );
    }, 400);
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

  // Move to next question or complete interview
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
    } else {
      const currentText = currentTextResponse.trim();
      const hasCurrentAudio = Boolean(latestStateRef.current.recordedAudios[currentQuestionIdx]);
      const updatedFeedbacks = { ...questionFeedbacks };
      if ((currentText.length > 0 || hasCurrentAudio) && !updatedFeedbacks[currentQuestionIdx]) {
        updatedFeedbacks[currentQuestionIdx] = buildQuestionFeedback(
          currentQuestionIdx,
          currentText,
          hasCurrentAudio
        );
        setQuestionFeedbacks(updatedFeedbacks);
      }

      setIsInterviewCompleted(true);
      saveInterviewAttemptRecord(
        updatedAnswers,
        latestStateRef.current.recordedAudios,
        latestStateRef.current.recordingDurations,
        updatedFeedbacks,
        true
      );

      const scores = Object.values(updatedFeedbacks).map((f) => f.score);
      const totalScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 18;
      studentTelemetry.log({
        kind: 'TEST_FINISH',
        title: 'Mock Interview Simulator: 5-Question Instructor Interview',
        category: 'Interview and Listening',
        score: totalScore,
        total: 20,
        percentage: Math.round((totalScore / 20) * 100),
        payload: {
          questionsAnswered: Object.keys(updatedAnswers).length,
          averageScore: totalScore,
          passed: totalScore >= 14,
        },
      });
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
    <div className="flex-1 min-h-0 overflow-y-auto bg-[#f8f9fb] pb-24 text-[#202438]">
      {/* ── TOP STICKY BAR ── */}
      <header className="sticky top-0 z-30 border-b border-[#e7e9ef] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                stopTTSAudio();
                onBackToDashboard();
              }}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#e7e9ef] bg-white text-[#454954] hover:bg-[#f1f3f7] transition-all shadow-2xs"
              title="Back to dashboard"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#5555d9]">
                  B1 · Intermediate · Unit 04
                </span>
                <span className="text-xs text-[#73798b]">Professional Career & Interview Lab</span>
              </div>
              <h1 className="text-base sm:text-lg font-black text-[#202438]">
                Interview Skills & Listening <span className="font-normal text-xs text-[#73798b]">(इंटरव्यू कौशल)</span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Audio Speed Selector */}
            <div className="flex items-center rounded-xl border border-[#e7e9ef] bg-[#f8f9fb] p-0.5 text-xs font-bold text-[#454954]">
              {(['0.75×', '1×', '1.25×'] as const).map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setAudioSpeed(spd)}
                  className={`rounded-lg px-2 py-1 transition-all ${
                    audioSpeed === spd ? 'bg-white text-[#5555d9] shadow-2xs' : 'hover:text-[#202438]'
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
              className="hidden sm:flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5555d9] to-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:from-[#4343c4] hover:to-indigo-700 transition-all"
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
                  ? 'bg-[#5555d9] text-white shadow-2xs'
                  : 'bg-white text-[#73798b] hover:bg-[#f1f3f7] hover:text-[#202438] border border-[#e7e9ef]'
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
          <section className="rounded-3xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-[#5555d9]">
                  <VideoIcon className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-[#202438]">
                    {INTERVIEW_LISTENING_DATA.video.title}
                  </h2>
                  <p className="text-xs text-[#73798b]">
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
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white">
                  <div className="h-16 w-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center mb-4 border border-white/20">
                    <VideoIcon className="h-8 w-8 text-[#5555d9]" />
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
                    className="mt-4 flex items-center gap-2 rounded-xl bg-[#5555d9] px-4 py-2 text-xs font-bold text-white hover:bg-[#4343c4] transition-all shadow-xs"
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
          <section className="rounded-3xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0f1f6] pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 font-black text-xs text-[#5555d9]">
                  1
                </span>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-[#202438]">
                    {INTERVIEW_LISTENING_DATA.section1Definition.headingEnglish}
                  </h2>
                  <span className="text-xs font-medium text-[#73798b]">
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
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all shadow-2xs ${
                  activeAudioKey === 'def_interview' && isPlayingAudio
                    ? 'border-indigo-400 bg-indigo-50 text-[#5555d9]'
                    : 'border-[#e7e9ef] bg-white text-[#454954] hover:bg-[#f1f3f7]'
                }`}
              >
                <Volume2 className="h-3.5 w-3.5 text-[#5555d9]" />
                <span>{activeAudioKey === 'def_interview' && isPlayingAudio ? 'Speaking...' : 'Listen Audio'}</span>
              </button>
            </div>

            {/* Definition Box */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
              <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#5555d9] block mb-1">
                  English Explanation
                </span>
                <p className="text-sm font-semibold text-[#202438] leading-relaxed">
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
                  <span className="font-bold text-[#5555d9] w-24">Interviewer:</span>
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
          <section className="rounded-3xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-2xs">
            <div className="flex items-center gap-2.5 border-b border-[#f0f1f6] pb-3 mb-4">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 font-black text-xs text-[#5555d9]">
                2
              </span>
              <div>
                <h2 className="text-base sm:text-lg font-black text-[#202438]">
                  Types of Interviews
                </h2>
                <span className="text-xs font-medium text-[#73798b]">
                  इंटरव्यू के प्रकार (6 Major Formats)
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {INTERVIEW_LISTENING_DATA.section2Types.map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/30 via-white to-purple-50/20 p-4 hover:border-indigo-300 transition-all shadow-2xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="flex h-5 w-5 items-center justify-center rounded-md bg-indigo-100 text-[#5555d9] text-[10px] font-black">
                        {t.id}
                      </span>
                      <button
                        type="button"
                        onClick={() => playTTSAudio(`type_${t.id}`, t.typeEnglish)}
                        className="p-1 rounded-md text-slate-400 hover:text-[#5555d9]"
                        title="Listen"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <h3 className="text-sm font-black text-slate-900">{t.typeEnglish}</h3>
                    <p className="text-xs font-bold text-[#5555d9] mt-0.5">{t.typeHindi}</p>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-2.5 border-t border-indigo-50 pt-1.5 font-medium">
                    {t.explanationHindi}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── SECTION 3: HOW TO INTRODUCE YOURSELF IN AN INTERVIEW ── */}
        {(activeTab === 'all' || activeTab === 'self_intro') && (
          <section className="rounded-3xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0f1f6] pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 font-black text-xs text-[#5555d9]">
                  3
                </span>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-[#202438]">
                    {INTERVIEW_LISTENING_DATA.section3SelfIntro.headingEnglish}
                  </h2>
                  <span className="text-xs font-medium text-[#73798b]">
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
                className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-bold transition-all shadow-2xs ${
                  activeAudioKey === INTERVIEW_LISTENING_DATA.section3SelfIntro.audioKey && isPlayingAudio
                    ? 'border-indigo-400 bg-indigo-50 text-[#5555d9] animate-pulse'
                    : 'border-[#e7e9ef] bg-white text-[#454954] hover:bg-[#f1f3f7]'
                }`}
              >
                <Volume2 className="h-4 w-4 text-[#5555d9]" />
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
              <div className="rounded-2xl border border-indigo-100 bg-white p-4 shadow-2xs">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#5555d9] block mb-2">
                  Model English Self-Introduction:
                </span>
                <p className="text-xs font-medium text-[#202438] leading-relaxed whitespace-pre-line bg-indigo-50/30 p-3 rounded-xl border border-indigo-100">
                  {INTERVIEW_LISTENING_DATA.section3SelfIntro.exampleEnglish}
                </p>
              </div>

              {/* Hindi Version */}
              <div className="rounded-2xl border border-amber-100 bg-white p-4 shadow-2xs">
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
          <section className="rounded-3xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0f1f6] pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 font-black text-xs text-[#5555d9]">
                  4
                </span>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-[#202438]">
                    Common Interview Questions and Answers
                  </h2>
                  <span className="text-xs font-medium text-[#73798b]">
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
                      ? 'border-[#5555d9] bg-indigo-50/70 text-[#5555d9] shadow-2xs'
                      : 'border-[#e7e9ef] bg-white text-[#73798b] hover:bg-[#f8f9fb]'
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
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs hover:border-indigo-300 transition-all flex flex-col justify-between"
                >
                  <div>
                    {/* Question Header */}
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-start gap-2">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-[#5555d9] text-xs font-black">
                          Q{q.questionNumber}
                        </span>
                        <div>
                          <h4 className="text-xs font-black text-slate-900 leading-snug">
                            {q.questionEnglish}
                          </h4>
                          <p className="text-[11px] font-semibold text-[#5555d9]">{q.questionHindi}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => playTTSAudio(q.audioKey, `${q.questionEnglish}. Answer: ${q.answerEnglish}`)}
                        className="p-1 rounded-lg text-slate-400 hover:text-[#5555d9] shrink-0"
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
          <section className="rounded-3xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0f1f6] pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 font-black text-xs text-[#5555d9]">
                  5
                </span>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-[#202438]">
                    Interview Conversation Example
                  </h2>
                  <span className="text-xs font-medium text-[#73798b]">
                    Sample Job Interview Dialogue (12-Turn Practical Interaction)
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={playEntireInterview}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all shadow-2xs ${
                  playingTurnIdx !== null
                    ? 'border border-indigo-400 bg-indigo-50 text-[#5555d9] animate-pulse'
                    : 'border border-[#e7e9ef] bg-white text-[#454954] hover:bg-[#f1f3f7]'
                }`}
              >
                <Volume2 className="h-4 w-4 text-[#5555d9]" />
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
                        ? 'border-[#5555d9] bg-indigo-50/70 ring-2 ring-[#5555d9]/30'
                        : isInterviewer
                        ? 'border-indigo-100 bg-indigo-50/30'
                        : 'border-emerald-100 bg-white'
                    }`}
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-black shadow-2xs ${
                        isInterviewer ? 'bg-[#5555d9] text-white' : 'bg-emerald-600 text-white'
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
                          className="text-slate-400 hover:text-[#5555d9] p-0.5"
                          title="Listen turn"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <p className="text-xs font-bold text-slate-900">{turn.englishText}</p>
                      <p className="text-[11px] text-[#73798b] mt-0.5">{turn.hindiText}</p>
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
            className="rounded-3xl border-2 border-indigo-200 bg-white p-5 sm:p-7 shadow-xs relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#5555d9] via-indigo-500 to-purple-600" />

            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#f0f1f6] pb-4 mb-5">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="rounded-full bg-indigo-100 text-[#5555d9] text-[10px] font-black px-2.5 py-0.5 uppercase tracking-wider">
                    Live Lab Simulation
                  </span>
                  <span className="text-xs font-bold text-slate-500">Instructor Evaluation</span>
                </div>
                <h2 className="text-lg sm:text-xl font-black text-[#202438]">
                  Give an Interview to Your Instructor
                </h2>
                <p className="text-xs font-medium text-[#73798b]">
                  अपने प्रशिक्षक को इंटरव्यू दें (5-Question Oral & Written Mock Round)
                </p>
              </div>

              {/* Question Progress tracker */}
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-xs font-bold text-[#5555d9]">
                  Question {currentQuestionIdx + 1} of {INTERVIEW_LISTENING_DATA.section6InstructorInterview.length}
                </span>
              </div>
            </div>

            {!isInterviewCompleted ? (
              <div>
                {/* Instructor Question Card */}
                <div className="rounded-2xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50/60 via-white to-purple-50/30 p-5 mb-5 shadow-2xs">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5555d9] text-white shadow-xs">
                        <UserCheck className="h-5 w-5" />
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-[#5555d9]">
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
                      className="flex items-center gap-1 rounded-xl bg-white border border-indigo-200 px-3 py-1.5 text-xs font-bold text-[#5555d9] hover:bg-indigo-50 transition-all shadow-2xs shrink-0"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>Hear Instructor</span>
                    </button>
                  </div>

                  <p className="text-xs text-[#73798b] font-medium border-t border-indigo-100 pt-2 mt-2">
                    {currentPrompt.instructorQuestionHindi}
                  </p>

                  {/* Ideal response pointers */}
                  <div className="mt-3 bg-white/80 rounded-xl p-3 border border-indigo-100 text-xs">
                    <span className="font-bold text-[#5555d9] block mb-1">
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
                    <label htmlFor="student-interview-response" className="text-xs font-black text-[#202438] flex items-center gap-1.5">
                      <Edit3 className="h-3.5 w-3.5 text-[#5555d9]" />
                      <span>Your Answer to the Instructor:</span>
                    </label>

                    {/* Microphone toggle */}
                    <button
                      type="button"
                      onClick={isRecording ? stopRecording : startRecording}
                      className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                        isRecording
                          ? 'bg-rose-600 text-white animate-pulse'
                          : 'bg-indigo-50 border border-indigo-200 text-[#5555d9] hover:bg-indigo-100'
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
                    className="w-full rounded-2xl border-2 border-slate-200 bg-white p-4 text-xs font-medium text-[#202438] placeholder-slate-400 focus:border-[#5555d9] focus:outline-hidden focus:ring-4 focus:ring-[#5555d9]/10 transition-all leading-relaxed shadow-2xs"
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

                {/* Question Feedback Card */}
                {currentFeedback && (
                  <div className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 animate-in fade-in-50">
                    <div className="flex items-center justify-between border-b border-emerald-200/80 pb-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white font-black text-xs">
                          {currentFeedback.score}/20
                        </span>
                        <span className="text-xs font-bold text-emerald-950">
                          {currentFeedback.grade}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-700 bg-white px-2 py-0.5 rounded-md border border-emerald-200">
                        Evaluated by Instructor
                      </span>
                    </div>

                    <div className="text-xs space-y-1 text-slate-700">
                      <div>
                        <span className="font-bold text-emerald-800">Strengths: </span>
                        {currentFeedback.strengths.join(' ')}
                      </div>
                      <div>
                        <span className="font-bold text-amber-800">Instructor Tip: </span>
                        {currentFeedback.tips.join(' ')}
                      </div>
                    </div>

                    {savedToHistoryCount > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-emerald-200/70 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <span className="font-bold text-emerald-700 flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Saved written &amp; voice answer(s) to Attempt History ({savedToHistoryCount}/5)
                        </span>
                        <button
                          type="button"
                          onClick={openGrammarAttemptHistory}
                          className="inline-flex items-center gap-1 font-bold text-[#5555d9] hover:underline cursor-pointer"
                        >
                          <History className="h-3 w-3" />
                          <span>View in Attempt History</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#f0f1f6] pt-4">
                  <div className="text-xs text-[#73798b]">
                    Submit your answer to get instant instructor evaluation and save both written &amp; voice responses.
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePreviousQuestion}
                      disabled={currentQuestionIdx === 0}
                      className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-2xs cursor-pointer"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      <span>Previous Question</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleEvaluateCurrentResponse}
                      disabled={isEvaluatingQuestion}
                      className="flex items-center gap-1.5 rounded-xl bg-[#5555d9] px-4 py-2 text-xs font-bold text-white hover:bg-[#4343c4] transition-all shadow-xs disabled:opacity-50 cursor-pointer"
                    >
                      {isEvaluatingQuestion ? (
                        <>
                          <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                          <span>Evaluating...</span>
                        </>
                      ) : (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>{questionFeedbacks[currentQuestionIdx] ? 'Update Answer' : 'Submit Answer to Instructor'}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 text-xs font-bold text-white hover:from-emerald-700 hover:to-teal-700 transition-all shadow-xs cursor-pointer"
                    >
                      <span>
                        {currentQuestionIdx < INTERVIEW_LISTENING_DATA.section6InstructorInterview.length - 1
                          ? 'Next Question'
                          : 'Complete Interview'}
                      </span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* Final Report Card */
              <div className="rounded-2xl border-2 border-emerald-300 bg-gradient-to-br from-emerald-50/50 via-white to-slate-50 p-6 text-center animate-in fade-in-50">
                <div className="h-16 w-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-3 shadow-2xs">
                  <Award className="h-8 w-8" />
                </div>

                <h3 className="text-lg font-black text-slate-900">
                  Congratulations! Mock Interview Completed
                </h3>
                <p className="text-xs text-slate-600 mt-1 max-w-md mx-auto">
                  All answered written and voice responses have been saved to your Attempt History.
                </p>

                <div className="mt-4 inline-flex items-center gap-3 rounded-2xl bg-white border border-emerald-200 px-5 py-3 shadow-xs">
                  <div className="text-left">
                    <div className="text-[10px] uppercase font-bold text-slate-500">Instructor Decision</div>
                    <div className="text-sm font-black text-emerald-700">Recommended for Selection ✓</div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={openGrammarAttemptHistory}
                    className="flex items-center gap-1.5 rounded-xl bg-[#5555d9] px-4 py-2 text-xs font-bold text-white hover:bg-[#4343c4] shadow-xs cursor-pointer"
                  >
                    <History className="h-3.5 w-3.5" />
                    <span>View in Attempt History</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetInterview}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-2xs cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Retake Mock Interview</span>
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        <LessonSaveExitFooter
          lessonTitle="Interviews and Listening"
          onCheckPendingTasks={() => {
            if (currentTextResponse.trim().length > 0 && !questionFeedbacks[currentQuestionIdx]) {
              return {
                hasPending: true,
                message: 'Task pending of this lesson: Please click "Submit Answer to Instructor".',
              };
            }
            return null;
          }}
          onSaveAndExit={() => {
            stopTTSAudio();
            (onSaveAndExit || onBackToDashboard)();
          }}
        />
      </main>
    </div>
  );
}

