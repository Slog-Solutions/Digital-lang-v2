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
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Edit3,
  Mic,
  MicOff,
  Square,
  ArrowUp,
  ArrowDown,
  Radio,
  FileQuestion,
  Headphones,
  History,
  Lock,
  FileText,
} from 'lucide-react';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/b1_u01_narration).
// Original import, kept for reference:
// import {
//   NARRATION_EXPERIENCES_DATA,
//   type ModelNarration,
//   type SequencingEvent,
// } from './narrationExperiencesData';
import {
  evaluateEnglishText,
  type GrammarIssue,
} from './grammarCheckerEngine';
import { studentTelemetry } from '../../lib/student-telemetry';
import {
  buildWrittenSubmissionDetails,
  openGrammarAttemptHistory,
  recordExerciseAttempt,
  getActiveLessonDurationSeconds,
  formatDurationCompact,
  type VoiceAnswerRecord,
} from './resultTracker';
import { VideoFavouriteButton } from './VideoFavouriteButton';
import { LessonContentGate } from './content/LessonContentGate';
import type { ModelNarration, SequencingEvent, NarrationExperiencesDataContent } from './content/types/narrationExperiencesData';

interface NarrationExperiencesLessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
}

function NarrationExperiencesLessonViewContent({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
  content,
}: NarrationExperiencesLessonViewProps & { content: NarrationExperiencesLessonViewBlocks }) {
  const { NARRATION_EXPERIENCES_DATA } = content;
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
    'all' | 'video' | 'concepts' | 'structure' | 'tenses' | 'vocabulary' | 'examples' | 'speaking' | 'tasks' | 'quiz' | 'recorder'
  >('all');

  // Audio / Speech Synthesis state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [activeAudioKey, setActiveAudioKey] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<'1×' | '0.75×' | '1.25×'>('1×');

  // Video state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoHasError, setVideoHasError] = useState(false);

  // Example selector state
  const [selectedExampleId, setSelectedExampleId] = useState<string>('ex_college_first_day');

  // Task 1: Complete the Story state
  const [task1Inputs, setTask1Inputs] = useState<Record<string, string>>({
    b1: '',
    b2: '',
    b3: '',
    b4: '',
    b5: '',
  });
  const [showTask1Sample, setShowTask1Sample] = useState(false);

  // Task 2: Sequencing state
  const [orderedEvents, setOrderedEvents] = useState<SequencingEvent[]>(() => {
    // Initial scrambled order
    return [
      { id: 'e3', text: 'I reached the railway station.', correctOrderIndex: 2 },
      { id: 'e4', text: 'I boarded the train.', correctOrderIndex: 3 },
      { id: 'e2', text: 'I packed my bags.', correctOrderIndex: 1 },
      { id: 'e6', text: 'I reached my destination.', correctOrderIndex: 5 },
      { id: 'e1', text: 'I booked my train ticket.', correctOrderIndex: 0 },
      { id: 'e5', text: 'I enjoyed the journey.', correctOrderIndex: 4 },
    ];
  });
  const [sequenceStatus, setSequenceStatus] = useState<'idle' | 'correct' | 'incorrect'>('idle');

  // Quiz state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [isQuizSubmitted, setIsQuizSubmitted] = useState(false);
  const [showExplanations, setShowExplanations] = useState(false);
  const [quizScore, setQuizScore] = useState<number | null>(null);

  // Audio Recording Studio State ("Record a Narration & Experience")
  const [selectedRecordingTopic, setSelectedRecordingTopic] = useState<string>('My First Day at College');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDurationSeconds, setRecordingDurationSeconds] = useState(0);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [isPlayingRecordedAudio, setIsPlayingRecordedAudio] = useState(false);
  const [recordingSavedToHistory, setRecordingSavedToHistory] = useState(false);
  const [transcribedText, setTranscribedText] = useState<string>('');
  const [liveTranscript, setLiveTranscript] = useState<string>('');
  const [transcriptWarning, setTranscriptWarning] = useState<string | null>(null);
  const [recordingFeedback, setRecordingFeedback] = useState<{
    fluencyScore: number;
    narrationScore: number;
    grammarScore: number;
    timingScore: number;
    grade: string;
    isNarration: boolean;
    narrationReason: string;
    detectedPastVerbs: string[];
    detectedConnectors: string[];
    grammarAccuracy: number;
    grammarIssues: GrammarIssue[];
    wordCount: number;
    transcript: string;
    strengths: string[];
    tips: string[];
  } | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordedAudioElementRef = useRef<HTMLAudioElement | null>(null);
  const recordingStreamRef = useRef<MediaStream | null>(null);
  const recordingStartedAtRef = useRef<number>(0);
  const recordingAttemptIdRef = useRef<string>(`b1_narration_voice_${Date.now()}`);
  const recognitionRef = useRef<any>(null);
  const accumulatedTranscriptRef = useRef<string>('');
  const latestInterimRef = useRef<string>('');
  const restartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isRecordingRef = useRef<boolean>(false);
  const isRestartingRecognitionRef = useRef<boolean>(false);
  const speechBlockedRef = useRef<boolean>(false);

  // Stop Web Speech Audio
  function stopTTSAudio() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAudio(false);
    setActiveAudioKey(null);
  }

  // Speak text with Web Speech API
  function playTTSAudio(key: string, text: string) {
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
    };

    utterance.onerror = () => {
      setIsPlayingAudio(false);
      setActiveAudioKey(null);
    };

    window.speechSynthesis.speak(utterance);
  }

  // Sequence Reorder Helpers
  function moveEvent(index: number, direction: 'up' | 'down') {
    const newIdx = direction === 'up' ? index - 1 : index + 1;
    if (newIdx < 0 || newIdx >= orderedEvents.length) return;
    const updated = [...orderedEvents];
    const temp = updated[index];
    updated[index] = updated[newIdx];
    updated[newIdx] = temp;
    setOrderedEvents(updated);
    setSequenceStatus('idle');
  }

  function checkSequenceOrder() {
    const isAllCorrect = orderedEvents.every((item, idx) => item.correctOrderIndex === idx);
    setSequenceStatus(isAllCorrect ? 'correct' : 'incorrect');
  }

  function resetSequenceOrder() {
    setOrderedEvents([
      { id: 'e3', text: 'I reached the railway station.', correctOrderIndex: 2 },
      { id: 'e4', text: 'I boarded the train.', correctOrderIndex: 3 },
      { id: 'e2', text: 'I packed my bags.', correctOrderIndex: 1 },
      { id: 'e6', text: 'I reached my destination.', correctOrderIndex: 5 },
      { id: 'e1', text: 'I booked my train ticket.', correctOrderIndex: 0 },
      { id: 'e5', text: 'I enjoyed the journey.', correctOrderIndex: 4 },
    ]);
    setSequenceStatus('idle');
  }

  // Quiz submission
  function handleSubmitQuiz() {
    let score = 0;
    NARRATION_EXPERIENCES_DATA.section9Quiz.questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctIndex) {
        score++;
      }
    });

    setQuizScore(score);
    setIsQuizSubmitted(true);
    setShowExplanations(true);

    const total = NARRATION_EXPERIENCES_DATA.section9Quiz.questions.length;
    const pct = Math.round((score / total) * 100);
    recordExerciseAttempt({
      spaceId: '04_level_b1_intermediate',
      spaceName: 'Level B1 Intermediate',
      unitName: 'Narration and Experiences',
      topicName: 'Narration & Sequence Markers 10-Question MCQ Quiz',
      category: 'Narrative Past Tense & Sequencing',
      score,
      total,
      percentage: pct,
      difficulty: 'B1 Intermediate',
      cefrLevel: 'B1',
      timeSpentSeconds: 120,
      weakAreas: NARRATION_EXPERIENCES_DATA.section9Quiz.questions
        .filter((q) => selectedAnswers[q.id] !== q.correctIndex)
        .map((q) => q.question),
      recommendations: pct >= 80 ? 'Mastery of narrative connectors and past aspect markers.' : 'Review sequence words (first, next, after that, finally) and past perfect.',
      teacherNotes: `Narration quiz completed: ${score}/${total} (${pct}%).`,
      errors: NARRATION_EXPERIENCES_DATA.section9Quiz.questions
        .filter((q) => selectedAnswers[q.id] !== q.correctIndex)
        .map((q) => ({
          prompt: q.question,
          given: q.options[selectedAnswers[q.id]] || 'Not answered',
          correct: q.options[q.correctIndex],
          explanation: q.explanation,
        })),
    });

    // Telemetry log for teacher report card
    studentTelemetry.log({
      kind: 'TEST_FINISH',
      title: 'Narration & Experiences 10-Question MCQ Assessment',
      category: 'Narration and Experiences',
      score,
      total: 10,
      percentage: Math.round((score / 10) * 100),
      payload: {
        unitId: 'b1_u01_narration',
        passed: score >= NARRATION_EXPERIENCES_DATA.section9Quiz.passingScore,
      },
    });
  }

  function handleResetQuiz() {
    setSelectedAnswers({});
    setIsQuizSubmitted(false);
    setShowExplanations(false);
    setQuizScore(null);
  }

  // Audio Recording Studio: Recording duration timer & unmount cleanup
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;
    if (isRecording) {
      timer = setInterval(() => {
        setRecordingDurationSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isRecording]);

  useEffect(() => {
    return () => {
      isRecordingRef.current = false;
      if (restartTimerRef.current) {
        clearTimeout(restartTimerRef.current);
        restartTimerRef.current = null;
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
        recognitionRef.current = null;
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      if (recordingStreamRef.current) {
        recordingStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  /** Commit any pending interim text into accumulatedTranscriptRef so pauses never drop words. */
  function commitPendingInterim() {
    if (latestInterimRef.current) {
      accumulatedTranscriptRef.current = (
        accumulatedTranscriptRef.current +
        ' ' +
        latestInterimRef.current
      )
        .trim()
        .replace(/\s+/g, ' ');
      latestInterimRef.current = '';
      setLiveTranscript(accumulatedTranscriptRef.current);
      setTranscribedText(accumulatedTranscriptRef.current);
    }
  }

  /** Start browser SpeechRecognition for live speech-to-text transcription. */
  function startSpeechRecognition() {
    if (!isRecordingRef.current) return;
    try {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) return;

      if (restartTimerRef.current) {
        clearTimeout(restartTimerRef.current);
        restartTimerRef.current = null;
      }

      if (recognitionRef.current) {
        const oldRec = recognitionRef.current;
        recognitionRef.current = null;
        try {
          oldRec.onend = null;
          oldRec.onerror = null;
          oldRec.onresult = null;
          oldRec.abort();
        } catch {
          // ignore
        }
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        isRestartingRecognitionRef.current = false;
      };

      recognition.onresult = (event: any) => {
        let interimText = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          const chunk = res[0]?.transcript || '';
          if (res.isFinal) {
            accumulatedTranscriptRef.current = (
              accumulatedTranscriptRef.current +
              ' ' +
              chunk
            )
              .trim()
              .replace(/\s+/g, ' ');
          } else {
            interimText += ' ' + chunk;
          }
        }

        latestInterimRef.current = interimText.trim();
        const fullCombined = (
          accumulatedTranscriptRef.current +
          ' ' +
          latestInterimRef.current
        )
          .trim()
          .replace(/\s+/g, ' ');

        setLiveTranscript(fullCombined);
        setTranscribedText(fullCombined);
      };

      recognition.onerror = (e: any) => {
        console.warn('SpeechRecognition pause/event:', e.error);
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
          isRestartingRecognitionRef.current = false;
        }
        // 'network' never recovers offline (always the case in the desktop app
        // and the offline lab) - stop the restart loop; the student types the
        // transcript instead (see transcriptWarning).
        if (
          e.error === 'network' ||
          e.error === 'not-allowed' ||
          e.error === 'service-not-allowed' ||
          e.error === 'audio-capture' ||
          e.error === 'language-not-supported'
        ) {
          speechBlockedRef.current = true;
        }
      };

      recognition.onend = () => {
        if (recognitionRef.current !== recognition) return;
        commitPendingInterim();
        if (
          isRecordingRef.current &&
          !isRestartingRecognitionRef.current &&
          !speechBlockedRef.current
        ) {
          isRestartingRecognitionRef.current = true;
          restartTimerRef.current = setTimeout(() => {
            isRestartingRecognitionRef.current = false;
            if (isRecordingRef.current) {
              startSpeechRecognition();
            }
          }, 250);
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.warn('SpeechRecognition initialization warning:', err);
      isRestartingRecognitionRef.current = false;
      if (isRecordingRef.current) {
        restartTimerRef.current = setTimeout(() => {
          if (isRecordingRef.current) {
            startSpeechRecognition();
          }
        }, 400);
      }
    }
  }

  /**
   * Evaluate transcribed speech to verify:
   * 1. Whether it is a valid narration/experience (past tense, sequence connectors, narrative pronouns)
   * 2. Grammatical errors using evaluateEnglishText
   * 3. Combined rubric score out of 20
   */
  function evaluateNarrationTranscript(transcript: string, topic: string, durationSecs: number) {
    const cleanText = transcript.trim();
    const words = cleanText ? cleanText.split(/\s+/).filter(Boolean) : [];
    const wordCount = words.length;
    const lowerWords = words.map((w) => w.toLowerCase().replace(/[^a-z'-]/g, ''));

    const irregularPastVerbs = new Set([
      'was', 'were', 'had', 'did', 'went', 'came', 'saw', 'felt', 'thought',
      'told', 'said', 'made', 'got', 'took', 'gave', 'found', 'knew', 'met',
      'ate', 'drank', 'slept', 'woke', 'ran', 'sat', 'stood', 'spoke', 'wrote',
      'read', 'bought', 'brought', 'caught', 'taught', 'left', 'lost', 'won',
      'began', 'became', 'broke', 'built', 'chose', 'drove', 'fell', 'flew',
      'forgot', 'forgave', 'grew', 'heard', 'held', 'kept', 'led', 'let',
      'paid', 'put', 'rode', 'rang', 'rose', 'sent', 'shook', 'shot', 'sang',
      'sank', 'spent', 'swam', 'threw', 'understood', 'wore', 'would', 'could',
    ]);
    const nonVerbEdWords = new Set([
      'red', 'bed', 'fed', 'shed', 'sled', 'wed', 'hundred', 'naked',
      'wicked', 'excited', 'tired', 'scared', 'bored', 'interested', 'worried',
      'surprised', 'pleased', 'united', 'crowded',
    ]);

    const detectedPastVerbs = Array.from(
      new Set(
        lowerWords.filter(
          (w) =>
            w.length > 2 &&
            (irregularPastVerbs.has(w) ||
              (w.endsWith('ed') && w.length > 4 && !nonVerbEdWords.has(w)))
        )
      )
    );

    const sequenceWords = new Set([
      'first', 'firstly', 'then', 'after', 'afterwards', 'next', 'finally',
      'later', 'when', 'while', 'before', 'suddenly', 'meanwhile', 'yesterday',
      'last', 'ago', 'morning', 'evening', 'night', 'during', 'eventually',
      'because', 'so', 'initially', 'soon', 'until', 'since',
    ]);
    const detectedConnectors = Array.from(
      new Set(lowerWords.filter((w) => sequenceWords.has(w)))
    );

    const narrativePronouns = new Set(['i', 'we', 'my', 'our', 'me', 'us', 'he', 'she', 'they']);
    const pronounHits = lowerWords.filter((w) => narrativePronouns.has(w)).length;

    const grammarReport = evaluateEnglishText(cleanText);

    // Determine if the transcript is actually a narration/experience
    const hasEnoughLength = wordCount >= 15;
    const hasPastTense = detectedPastVerbs.length >= 2;
    const hasNarrativeFlow = detectedConnectors.length >= 1 || pronounHits >= 2;
    const isNarration = hasEnoughLength && hasPastTense && hasNarrativeFlow;

    let narrationReason = '';
    if (wordCount < 15) {
      narrationReason = `Not a narration: Only ${wordCount} words detected. A narration needs at least 15+ words telling an event or experience.`;
    } else if (!hasPastTense) {
      narrationReason = `Not a narration: Found ${detectedPastVerbs.length} past-tense verb(s). Narrations describe past events using past-tense verbs (e.g., went, was, visited, enjoyed).`;
    } else if (!hasNarrativeFlow) {
      narrationReason = 'Not a narration: Missing storytelling sequence markers (e.g., first, then, after, when, finally) or personal experience pronouns (I, we, my).';
    } else {
      narrationReason = `Valid narration detected: Used ${detectedPastVerbs.length} past-tense verb(s), ${detectedConnectors.length} sequence/time marker(s), and ${pronounHits} personal narrative reference(s).`;
    }

    // Score Breakdown (out of 20)
    // 1. Narration & Structure (0-8)
    let narrationScore = 0;
    if (isNarration) {
      const verbPts = Math.min(3, detectedPastVerbs.length);
      const seqPts = Math.min(3, detectedConnectors.length + (pronounHits >= 2 ? 1 : 0));
      const lenPts = wordCount >= 40 ? 2 : 1;
      narrationScore = Math.min(8, verbPts + seqPts + lenPts);
    } else if (wordCount >= 8 && (detectedPastVerbs.length > 0 || detectedConnectors.length > 0)) {
      narrationScore = 2;
    } else {
      narrationScore = wordCount > 0 ? 1 : 0;
    }

    // 2. Grammar Accuracy (0-8)
    const rawGrammarScore = Math.round((grammarReport.accuracyPercentage / 100) * 8);
    const grammarScore = isNarration
      ? rawGrammarScore
      : Math.min(3, rawGrammarScore);

    // 3. Fluency & Timing (0-4)
    let timingScore = 1;
    if (isNarration) {
      if (durationSecs >= 45 && durationSecs <= 130 && wordCount >= 40) {
        timingScore = 4;
      } else if (durationSecs >= 20 && wordCount >= 25) {
        timingScore = 3;
      } else {
        timingScore = 2;
      }
    } else if (wordCount === 0) {
      timingScore = 0;
    }

    const fluencyScore = Math.max(0, Math.min(20, narrationScore + grammarScore + timingScore));
    const grade = !isNarration
      ? 'Not a Narration (Needs Practice)'
      : fluencyScore >= 17
      ? 'A+ (Outstanding)'
      : fluencyScore >= 14
      ? 'A (Proficient)'
      : fluencyScore >= 11
      ? 'B (Good)'
      : fluencyScore >= 8
      ? 'C (Developing)'
      : 'Needs Practice';

    const strengths: string[] = [];
    const tips: string[] = [];

    if (isNarration) {
      strengths.push(`Valid oral narration delivered on "${topic}" (${wordCount} words).`);
      strengths.push(`Used past-tense narrative verbs: ${detectedPastVerbs.slice(0, 6).join(', ')}.`);
      if (detectedConnectors.length > 0) {
        strengths.push(`Good chronological flow using connectors: ${detectedConnectors.slice(0, 5).join(', ')}.`);
      }
    } else {
      tips.push(narrationReason);
      tips.push('Include who/where/when, past-tense actions (went, saw, felt), and sequence words (first, then, finally).');
    }

    if (grammarReport.issues.length === 0 && wordCount >= 10) {
      strengths.push(`Strong grammar accuracy (${grammarReport.accuracyPercentage}%) with zero detected errors.`);
    } else if (grammarReport.issues.length > 0) {
      tips.push(`Detected ${grammarReport.issues.length} grammar/mechanics issue(s) — review the corrections below.`);
    }

    if (durationSecs < 45 && isNarration) {
      tips.push(`Speaking duration was ${durationSecs}s. Aim for 1–2 minutes by adding feelings and lessons learned.`);
    } else if (durationSecs > 130) {
      tips.push('Try to keep your narration concise within the 1–2 minute target.');
    }

    if (strengths.length === 0) {
      strengths.push('Recording captured; expand with full past-tense sentences to build a complete narration.');
    }
    if (tips.length === 0) {
      tips.push('Great job! Keep practicing past-tense "-ed" pronunciation and natural pacing.');
    }

    return {
      fluencyScore,
      narrationScore,
      grammarScore,
      timingScore,
      grade,
      isNarration,
      narrationReason,
      detectedPastVerbs,
      detectedConnectors,
      grammarAccuracy: grammarReport.accuracyPercentage,
      grammarIssues: grammarReport.issues,
      wordCount,
      transcript: cleanText,
      strengths,
      tips,
    };
  }

  /** Persist recorded narration audio, transcript & evaluation feedback to Attempt History. */
  function saveNarrationVoiceAttempt(
    audioValue: string | null,
    durationSecs: number,
    topic: string,
    feedback: {
      fluencyScore: number;
      grade: string;
      isNarration: boolean;
      narrationReason: string;
      grammarAccuracy: number;
      grammarIssues: GrammarIssue[];
      wordCount: number;
      transcript: string;
      strengths: string[];
      tips: string[];
    }
  ) {
    if (!audioValue) return;
    const isSimulated = audioValue === 'simulated-voice-narration';
    const audioDataUrl = !isSimulated ? audioValue : undefined;

    const voiceRecord: VoiceAnswerRecord = {
      questionIndex: 1,
      questionPrompt: `Narrate an Experience: ${topic}`,
      audioDataUrl,
      durationSeconds: durationSecs,
      isSimulated: isSimulated || undefined,
      score: feedback.fluencyScore,
      grade: feedback.grade,
    };

    const summaryText = `Topic: ${topic}\nNarration Check: ${feedback.isNarration ? 'Valid Narration' : 'Not a Narration'} — ${feedback.narrationReason}\nGrammar Accuracy: ${feedback.grammarAccuracy}% (${feedback.grammarIssues.length} issue(s))\nScore: ${feedback.fluencyScore}/20 (${feedback.grade})\n\nTranscript:\n${feedback.transcript}`;
    const pct = Math.round((feedback.fluencyScore / 20) * 100);

    const details = buildWrittenSubmissionDetails({
      taskType: 'B1 Narration & Experience Voice Recording',
      prompt: `Record a Narration & Experience — ${topic}`,
      submittedText: summaryText,
      extraStrengths: feedback.strengths,
      extraImprovements: feedback.tips,
      voiceResponses: [voiceRecord],
    });
    details.writtenSubmission.wordCount = feedback.wordCount;
    details.writtenSubmission.grammarAccuracy = feedback.grammarAccuracy;

    recordExerciseAttempt({
      attemptId: recordingAttemptIdRef.current,
      spaceId: '04_level_b1_intermediate',
      spaceName: 'Level B1 Intermediate',
      unitName: 'Narration And Experiences',
      topicName: `Recorded Narration: ${topic}`,
      category: 'Speaking & Oral Narration',
      score: feedback.fluencyScore,
      total: 20,
      percentage: pct,
      grade: feedback.grade,
      difficulty: 'B1 Intermediate',
      cefrLevel: 'B1',
      timeSpentSeconds: Math.max(1, durationSecs),
      errors: feedback.grammarIssues.map((iss) => ({
        prompt: `${iss.type}: ${iss.message}`,
        given: iss.originalText || null,
        correct: iss.suggestedReplacement || null,
      })),
      weakAreas: feedback.tips,
      recommendations: feedback.strengths.join(' '),
      teacherNotes: `Recorded oral narration on "${topic}" (${formatSecs(durationSecs)}, ${feedback.wordCount} words, ${feedback.isNarration ? 'Valid Narration' : 'Not a Narration'}, Grammar ${feedback.grammarAccuracy}%): ${feedback.fluencyScore}/20 (${pct}%).`,
      writtenSubmission: details.writtenSubmission,
    });

    setRecordingSavedToHistory(true);
  }

  // Start or Continue Recording
  async function startRecording(resume = false) {
    stopTTSAudio();
    if (!resume) {
      recordingAttemptIdRef.current = `b1_narration_voice_${Date.now()}`;
      recordingStartedAtRef.current = Date.now();
      setRecordedAudioUrl(null);
      setRecordingFeedback(null);
      setRecordingSavedToHistory(false);
      setRecordingDurationSeconds(0);
      setTranscribedText('');
      setLiveTranscript('');
      accumulatedTranscriptRef.current = '';
      latestInterimRef.current = '';
      audioChunksRef.current = [];
    } else {
      recordingStartedAtRef.current = Date.now() - recordingDurationSeconds * 1000;
      const existing = (transcribedText || liveTranscript).trim();
      accumulatedTranscriptRef.current = existing;
      latestInterimRef.current = '';
      setLiveTranscript(existing);
      setRecordingFeedback(null);
      setRecordingSavedToHistory(false);
      audioChunksRef.current = [];
    }
    setTranscriptWarning(null);
    speechBlockedRef.current = false;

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

          const reader = new FileReader();
          reader.onloadend = () => {
            const dataUrl = typeof reader.result === 'string' ? reader.result : fallbackUrl;
            const persisted = dataUrl.length <= 2_500_000 ? dataUrl : fallbackUrl;
            setRecordedAudioUrl(persisted);
          };
          reader.onerror = () => setRecordedAudioUrl(fallbackUrl);
          reader.readAsDataURL(audioBlob);

          stream.getTracks().forEach((track) => track.stop());
          recordingStreamRef.current = null;
        };

        mediaRecorder.start();
        isRecordingRef.current = true;
        setIsRecording(true);
        startSpeechRecognition();
      } else {
        isRecordingRef.current = true;
        setIsRecording(true);
        startSpeechRecognition();
      }
    } catch (err) {
      console.warn('Microphone permission not granted or device unavailable, running in studio mode:', err);
      isRecordingRef.current = true;
      setIsRecording(true);
      startSpeechRecognition();
    }
  }

  // Stop Recording
  function stopRecording() {
    isRecordingRef.current = false;
    isRestartingRecognitionRef.current = false;
    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
    if (recognitionRef.current) {
      const rec = recognitionRef.current;
      recognitionRef.current = null;
      try {
        rec.onend = null;
        rec.stop();
      } catch {
        // ignore
      }
    }
    commitPendingInterim();

    const elapsed = Math.max(
      1,
      Math.round((Date.now() - recordingStartedAtRef.current) / 1000) || recordingDurationSeconds || 1
    );
    setRecordingDurationSeconds(elapsed);

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    } else {
      // Simulate audio placeholder
      setRecordedAudioUrl('simulated-voice-narration');
    }
    setIsRecording(false);
  }

  // Submit Narration: Speech-to-Text -> Narration Check -> Grammar Check -> Score & Save
  function submitNarrationForAssessment() {
    if (!recordedAudioUrl) return;
    const finalTranscript = (transcribedText || liveTranscript).trim();
    if (!finalTranscript) {
      setTranscriptWarning(
        'No speech-to-text transcript was captured. Please speak clearly into your microphone or type/paste your spoken narration in the transcript box above before submitting.'
      );
      return;
    }
    setTranscriptWarning(null);

    const duration = Math.max(1, recordingDurationSeconds);
    const feedback = evaluateNarrationTranscript(finalTranscript, selectedRecordingTopic, duration);

    setRecordingFeedback(feedback);
    saveNarrationVoiceAttempt(recordedAudioUrl, duration, selectedRecordingTopic, feedback);

    studentTelemetry.log({
      kind: 'TEST_FINISH',
      title: `Narration Speaking Practice: ${selectedRecordingTopic}`,
      category: 'Narration and Experiences',
      score: feedback.fluencyScore,
      total: 20,
      percentage: Math.round((feedback.fluencyScore / 20) * 100),
      payload: {
        topic: selectedRecordingTopic,
        durationSeconds: duration,
        grade: feedback.grade,
        isNarration: feedback.isNarration,
        grammarAccuracy: feedback.grammarAccuracy,
        wordCount: feedback.wordCount,
      },
    });
  }

  const currentExample =
    NARRATION_EXPERIENCES_DATA.section6Examples.find((e) => e.id === selectedExampleId) ||
    NARRATION_EXPERIENCES_DATA.section6Examples[0];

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
                  B1 · Intermediate · Unit 01
                </span>
                <span className="text-xs text-student-muted">English Storytelling Lab</span>
              </div>
              <h1 className="text-base sm:text-lg font-black text-student-ink">
                Narration and Experiences <span className="font-normal text-xs text-student-muted">(घटना और अनुभव)</span>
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

            {/* Jump to Recording Studio */}
            <button
              type="button"
              onClick={() => {
                setActiveTab('recorder');
                const studioEl = document.getElementById('section-audio-recording-studio');
                if (studioEl) studioEl.scrollIntoView({ behavior: 'smooth' });
              }}
              className="hidden sm:flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-student-primary to-student-primary px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:from-student-primary-hover hover:to-student-primary transition-all"
            >
              <Mic className="h-3.5 w-3.5" />
              <span>Record Narration</span>
            </button>
          </div>
        </div>

        {/* Navigation Sub-Tabs */}
        <div className="mx-auto flex max-w-7xl overflow-x-auto px-4 py-2 sm:px-6 gap-1.5 no-scrollbar text-xs font-bold">
          {[
            { id: 'all', label: 'All Content' },
            { id: 'video', label: 'Masterclass Video' },
            { id: 'concepts', label: '1. Concepts & Meaning' },
            { id: 'structure', label: '2. 5-Part Structure' },
            { id: 'tenses', label: '3. Tenses in Narration' },
            { id: 'vocabulary', label: '4. Vocabulary (15)' },
            { id: 'examples', label: '5. Model Stories (5)' },
            { id: 'speaking', label: '6. Speaking Topics' },
            { id: 'tasks', label: '7. Writing Tasks' },
            { id: 'quiz', label: '8. 10-Question Test' },
            { id: 'recorder', label: '9. Voice Recording Lab' },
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
                    {NARRATION_EXPERIENCES_DATA.video.title}
                  </h2>
                  <p className="text-xs text-student-muted">
                    {NARRATION_EXPERIENCES_DATA.video.description}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                {NARRATION_EXPERIENCES_DATA.video.filename}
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
                  <source src={NARRATION_EXPERIENCES_DATA.video.primarySrc} type="video/mp4" />
                  <source src={NARRATION_EXPERIENCES_DATA.video.secondarySrc} type="video/mp4" />
                  <source src={NARRATION_EXPERIENCES_DATA.video.fallbackSrc} type="video/mp4" />
                  Your browser does not support HTML5 video.
                </video>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-900 via-student-primary to-slate-900 text-white">
                  <div className="h-16 w-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center mb-4 border border-white/20">
                    <VideoIcon className="h-8 w-8 text-student-primary" />
                  </div>
                  <h3 className="text-xl font-black">Narration & Experiences Video Masterclass</h3>
                  <p className="mt-2 max-w-md text-xs text-slate-300">
                    File: <code className="bg-black/30 px-2 py-0.5 rounded text-amber-300">{NARRATION_EXPERIENCES_DATA.video.filename}</code>
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Place video file in <code className="text-white">/public/videos/{NARRATION_EXPERIENCES_DATA.video.filename}</code> for offline video playback.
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

            {/* Video Action Bar with Favourite Button */}
            <div className="mt-3 flex items-center justify-between px-1">
              <span className="text-xs text-slate-500 font-medium">Masterclass Video</span>
              <VideoFavouriteButton
                video={{
                  id: 'b1_u01_narration_and_experiences_video',
                  title: NARRATION_EXPERIENCES_DATA.video.title,
                  lessonTitle: 'Narration and Experiences',
                  spaceId: '04_level_b1_intermediate',
                  unitId: 'b1_u01_narration_and_experiences',
                  videoUrl: NARRATION_EXPERIENCES_DATA.video.primarySrc,
                  fallbackSrc: NARRATION_EXPERIENCES_DATA.video.secondarySrc,
                  levelBadge: 'B1 Intermediate',
                }}
              />
            </div>
          </section>
        )}

        {/* ── SECTION 1 & 2: WHAT IS NARRATION & WHAT ARE EXPERIENCES ── */}
        {(activeTab === 'all' || activeTab === 'concepts') && (
          <div className="space-y-6">
            {/* 1. What is Narration? */}
            <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-3 mb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft font-black text-xs text-student-primary">
                    1
                  </span>
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-student-ink">
                      {NARRATION_EXPERIENCES_DATA.section1NarrationDef.headingEnglish}
                    </h2>
                    <span className="text-xs font-medium text-student-muted">
                      {NARRATION_EXPERIENCES_DATA.section1NarrationDef.headingHindi}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    playTTSAudio(
                      'def_narration',
                      `${NARRATION_EXPERIENCES_DATA.section1NarrationDef.english} For example: ${NARRATION_EXPERIENCES_DATA.section1NarrationDef.example.englishText}`
                    )
                  }
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all shadow-card ${
                    activeAudioKey === 'def_narration' && isPlayingAudio
                      ? 'border-student-primary bg-student-soft text-student-primary'
                      : 'border-student-border bg-white text-student-muted hover:bg-student-canvas'
                  }`}
                >
                  <Volume2 className="h-3.5 w-3.5 text-student-primary" />
                  <span>{activeAudioKey === 'def_narration' && isPlayingAudio ? 'Speaking...' : 'Listen Audio'}</span>
                </button>
              </div>

              {/* Definition Box */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                <div className="rounded-2xl border border-student-primary/25 bg-student-soft/40 p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-student-primary block mb-1">
                    English Meaning
                  </span>
                  <p className="text-sm font-semibold text-student-ink leading-relaxed">
                    {NARRATION_EXPERIENCES_DATA.section1NarrationDef.english}
                  </p>
                </div>

                <div className="rounded-2xl border border-amber-100 bg-amber-50/40 p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block mb-1">
                    हिंदी में अर्थ
                  </span>
                  <p className="text-sm font-semibold text-slate-800 leading-relaxed">
                    {NARRATION_EXPERIENCES_DATA.section1NarrationDef.hindi}
                  </p>
                </div>
              </div>

              {/* Example Card */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-700 border border-slate-200 block mb-2 w-fit">
                  {NARRATION_EXPERIENCES_DATA.section1NarrationDef.example.titleEnglish} ({NARRATION_EXPERIENCES_DATA.section1NarrationDef.example.titleHindi})
                </span>
                <p className="text-sm font-medium text-student-ink leading-relaxed mb-2">
                  {NARRATION_EXPERIENCES_DATA.section1NarrationDef.example.englishText}
                </p>
                <p className="text-xs font-medium text-student-muted leading-relaxed border-t border-slate-200/80 pt-2">
                  {NARRATION_EXPERIENCES_DATA.section1NarrationDef.example.hindiText}
                </p>
              </div>
            </section>

            {/* 2. What are Experiences? */}
            <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-3 mb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft font-black text-xs text-student-primary">
                    2
                  </span>
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-student-ink">
                      {NARRATION_EXPERIENCES_DATA.section2ExperiencesDef.headingEnglish}
                    </h2>
                    <span className="text-xs font-medium text-student-muted">
                      {NARRATION_EXPERIENCES_DATA.section2ExperiencesDef.headingHindi}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    playTTSAudio(
                      'def_experiences',
                      NARRATION_EXPERIENCES_DATA.section2ExperiencesDef.english
                    )
                  }
                  className="p-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-all"
                  title="Listen definition"
                >
                  <Volume2 className="h-4 w-4 text-student-primary" />
                </button>
              </div>

              {/* Definition Box */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                <div className="rounded-2xl border border-student-primary/25 bg-student-soft/40 p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-student-primary block mb-1">
                    English Definition
                  </span>
                  <p className="text-sm font-semibold text-student-ink leading-relaxed">
                    {NARRATION_EXPERIENCES_DATA.section2ExperiencesDef.english}
                  </p>
                </div>

                <div className="rounded-2xl border border-student-primary/25 bg-student-soft/40 p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-student-primary block mb-1">
                    हिंदी में समझें
                  </span>
                  <p className="text-sm font-semibold text-slate-800 leading-relaxed">
                    {NARRATION_EXPERIENCES_DATA.section2ExperiencesDef.hindi}
                  </p>
                </div>
              </div>

              {/* Everyday Experience Examples */}
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 mb-2">
                Common Experience Examples (दैनिक अनुभव):
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {NARRATION_EXPERIENCES_DATA.section2ExperiencesDef.examples.map((exp, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-xl border border-student-border bg-white p-3 hover:border-student-primary/25 transition-all shadow-card"
                  >
                    <div>
                      <div className="text-xs font-black text-student-ink">{exp.english}</div>
                      <div className="text-[11px] text-student-muted">{exp.hindi}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => playTTSAudio(`exp_${idx}`, exp.english)}
                      className="text-slate-400 hover:text-student-primary p-1"
                      title="Pronounce"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ── SECTION 3: STRUCTURE OF NARRATION (5 PARTS) ── */}
        {(activeTab === 'all' || activeTab === 'structure') && (
          <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft font-black text-xs text-student-primary">
                  3
                </span>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-student-ink">
                    {NARRATION_EXPERIENCES_DATA.section3Structure.headingEnglish}
                  </h2>
                  <span className="text-xs font-medium text-student-muted">
                    {NARRATION_EXPERIENCES_DATA.section3Structure.headingHindi}
                  </span>
                </div>
              </div>
              <span className="text-xs font-bold text-student-primary bg-student-soft px-3 py-1 rounded-full">
                {NARRATION_EXPERIENCES_DATA.section3Structure.summaryEnglish} ({NARRATION_EXPERIENCES_DATA.section3Structure.summaryHindi})
              </span>
            </div>

            {/* 5 Parts Visual Blueprint */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {NARRATION_EXPERIENCES_DATA.section3Structure.parts.map((p) => (
                <div
                  key={p.partNumber}
                  className={`flex flex-col justify-between rounded-2xl border p-4 shadow-card transition-all ${p.colorClass}`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/80 border border-current">
                        Part {p.partNumber}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          playTTSAudio(
                            `struct_p_${p.partNumber}`,
                            `${p.name}. ${p.roleEnglish}. For example: ${p.exampleEnglish}`
                          )
                        }
                        className="p-1 rounded-lg bg-white/70 hover:bg-white text-current transition-all"
                        title="Listen part"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <h3 className="text-sm font-black text-slate-900 mb-0.5">
                      {p.name} <span className="font-semibold text-xs opacity-80">({p.hindiName})</span>
                    </h3>

                    <p className="text-xs font-medium text-slate-800 leading-relaxed mb-1.5">
                      {p.roleEnglish}
                    </p>
                    <p className="text-[11px] text-slate-600 leading-relaxed mb-3">
                      {p.roleHindi}
                    </p>
                  </div>

                  <div className="rounded-xl bg-white/90 p-2 text-xs border border-white">
                    <span className="font-bold text-[9px] uppercase text-slate-500 block">Example:</span>
                    <p className="font-semibold text-slate-800 text-[11px]">{p.exampleEnglish}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── SECTION 4 & 5: TENSES IN NARRATION & VOCABULARY ── */}
        {(activeTab === 'all' || activeTab === 'tenses' || activeTab === 'vocabulary') && (
          <div className="space-y-6">
            {/* 4. Important Tenses Used in Narration */}
            {(activeTab === 'all' || activeTab === 'tenses') && (
              <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-3 mb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft font-black text-xs text-student-primary">
                      4
                    </span>
                    <div>
                      <h2 className="text-base sm:text-lg font-black text-student-ink">
                        {NARRATION_EXPERIENCES_DATA.section4Tenses.headingEnglish}
                      </h2>
                      <span className="text-xs font-medium text-student-muted">
                        {NARRATION_EXPERIENCES_DATA.section4Tenses.headingHindi}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 flex items-center gap-1.5">
                    <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
                    <span>
                      {NARRATION_EXPERIENCES_DATA.section4Tenses.importantRuleEnglish}
                    </span>
                  </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-student-border mb-3">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-student-canvas border-b border-student-border text-student-muted">
                      <tr>
                        <th className="py-2.5 px-3 font-bold">Tense</th>
                        <th className="py-2.5 px-4 font-bold">When to use</th>
                        <th className="py-2.5 px-4 font-bold">Example</th>
                        <th className="py-2.5 px-4 font-bold">हिंदी में समझें</th>
                        <th className="py-2.5 px-3 text-center w-12">Audio</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-student-border text-student-ink">
                      {NARRATION_EXPERIENCES_DATA.section4Tenses.tenses.map((t) => (
                        <tr key={t.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-2.5 px-3 font-black text-student-primary">{t.tense}</td>
                          <td className="py-2.5 px-4 font-semibold text-slate-800">{t.whenToUse}</td>
                          <td className="py-2.5 px-4 font-bold font-mono text-student-ink">{t.example}</td>
                          <td className="py-2.5 px-4 font-medium text-student-muted">{t.hindiExplanation}</td>
                          <td className="py-2.5 px-3 text-center">
                            <button
                              type="button"
                              onClick={() => playTTSAudio(`tense_${t.id}`, `${t.tense}: ${t.example}`)}
                              className="p-1 rounded-lg hover:bg-student-soft text-student-primary transition-all"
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

                <div className="rounded-xl bg-student-soft/50 p-3 text-xs text-student-primary border border-student-primary/25">
                  <span className="font-bold">महत्वपूर्ण नियम: </span>
                  {NARRATION_EXPERIENCES_DATA.section4Tenses.importantRuleHindi}
                </div>
              </section>
            )}

            {/* 5. Useful Vocabulary for Narration */}
            {(activeTab === 'all' || activeTab === 'vocabulary') && (
              <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-3 mb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft font-black text-xs text-student-primary">
                      5
                    </span>
                    <div>
                      <h2 className="text-base sm:text-lg font-black text-student-ink">
                        {NARRATION_EXPERIENCES_DATA.section5Vocabulary.headingEnglish}
                      </h2>
                      <span className="text-xs font-medium text-student-muted">
                        {NARRATION_EXPERIENCES_DATA.section5Vocabulary.headingHindi}
                      </span>
                    </div>
                  </div>
                  <div className="text-xs text-student-muted">
                    {NARRATION_EXPERIENCES_DATA.section5Vocabulary.summaryHindi}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                  {NARRATION_EXPERIENCES_DATA.section5Vocabulary.words.map((w, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-student-primary/25 bg-gradient-to-br from-student-soft/40 via-white to-student-soft/30 p-3 hover:border-student-primary transition-all flex flex-col justify-between"
                    >
                      <div className="flex items-start justify-between">
                        <span className="text-xs font-black text-student-primary">{w.english}</span>
                        <button
                          type="button"
                          onClick={() => playTTSAudio(`voc_${idx}`, w.english)}
                          className="text-slate-400 hover:text-student-primary p-0.5"
                          title="Listen pronunciation"
                        >
                          <Volume2 className="h-3 w-3" />
                        </button>
                      </div>
                      <div className="mt-2 text-xs font-semibold text-slate-700">
                        {w.hindi}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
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
                    Five Examples of Narration and Experiences
                  </h2>
                  <span className="text-xs font-medium text-student-muted">
                    पाँच आदर्श अनुभव और कहानियाँ (English + Hindi)
                  </span>
                </div>
              </div>
              <div className="text-xs text-student-muted">
                Click any story to read and listen.
              </div>
            </div>

            {/* Model Selector Tabs */}
            <div className="flex flex-wrap gap-2 mb-5">
              {NARRATION_EXPERIENCES_DATA.section6Examples.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => {
                    setSelectedExampleId(ex.id);
                    stopTTSAudio();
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

            {/* Selected Model Card */}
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
                  onClick={() => playTTSAudio(currentExample.audioKey, currentExample.englishText)}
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
                      : 'Listen to Narration'}
                  </span>
                </button>
              </div>

              {/* English Version */}
              <div className="mb-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-student-primary block mb-1">
                  English Narration:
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

        {/* ── SECTION 7: SPEAKING PRACTICE (TELL YOUR EXPERIENCE) ── */}
        {(activeTab === 'all' || activeTab === 'speaking') && (
          <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft font-black text-xs text-student-primary">
                  7
                </span>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-student-ink">
                    {NARRATION_EXPERIENCES_DATA.section7SpeakingPractice.headingEnglish}
                  </h2>
                  <span className="text-xs font-medium text-student-muted">
                    {NARRATION_EXPERIENCES_DATA.section7SpeakingPractice.headingHindi}
                  </span>
                </div>
              </div>
              <span className="text-xs text-student-muted italic">
                {NARRATION_EXPERIENCES_DATA.section7SpeakingPractice.summaryHindi}
              </span>
            </div>

            {/* Speaking Rules */}
            <div className="rounded-2xl border border-student-primary/25 bg-student-soft/40 p-4 mb-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-student-primary block mb-1">
                Instructions for Students (निर्देश):
              </span>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-800">
                {NARRATION_EXPERIENCES_DATA.section7SpeakingPractice.instructions.map((inst, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span>
                      {inst} <span className="text-slate-500">({NARRATION_EXPERIENCES_DATA.section7SpeakingPractice.instructionsHindi[i]})</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 10 Speaking Topics Table / Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {NARRATION_EXPERIENCES_DATA.section7SpeakingPractice.topics.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between rounded-xl border border-student-border bg-white p-3 hover:border-student-primary transition-all shadow-card"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-student-soft text-student-primary text-xs font-black">
                      {t.number}
                    </span>
                    <div>
                      <div className="text-xs font-black text-student-ink">{t.titleEnglish}</div>
                      <div className="text-[11px] text-student-muted">{t.titleHindi}</div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRecordingTopic(t.titleEnglish);
                      setActiveTab('recorder');
                      const studioEl = document.getElementById('section-audio-recording-studio');
                      if (studioEl) studioEl.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="flex items-center gap-1 rounded-lg bg-student-soft hover:bg-student-soft text-student-primary px-2 py-1 text-[11px] font-bold transition-all"
                  >
                    <Mic className="h-3 w-3" />
                    <span>Record</span>
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── SECTION 8: WRITING & NARRATION TASKS ── */}
        {(activeTab === 'all' || activeTab === 'tasks') && (
          <div className="space-y-6">
            {/* Task 1: Complete the Story */}
            <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-3 mb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft font-black text-xs text-student-primary">
                    8.1
                  </span>
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-student-ink">
                      {NARRATION_EXPERIENCES_DATA.section8Tasks.task1CompleteStory.titleEnglish}
                    </h2>
                    <span className="text-xs font-medium text-student-muted">
                      {NARRATION_EXPERIENCES_DATA.section8Tasks.task1CompleteStory.titleHindi} · Topic: {NARRATION_EXPERIENCES_DATA.section8Tasks.task1CompleteStory.topic}
                    </span>
                  </div>
                </div>
                <span className="rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5">
                  {NARRATION_EXPERIENCES_DATA.section8Tasks.task1CompleteStory.difficulty}
                </span>
              </div>

              <p className="text-xs text-student-muted mb-3">
                {NARRATION_EXPERIENCES_DATA.section8Tasks.task1CompleteStory.templateLeading}
                <span className="text-slate-800 font-medium"> [Fill in the steps below to complete the story]:</span>
              </p>

              {/* Story Blanks Input */}
              <div className="space-y-2.5 mb-4">
                {NARRATION_EXPERIENCES_DATA.section8Tasks.task1CompleteStory.blanks.map((b) => (
                  <div key={b.id} className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <span className="text-xs font-bold text-slate-700 w-44 shrink-0">{b.label}</span>
                    <input
                      type="text"
                      value={task1Inputs[b.id] || ''}
                      onChange={(e) => setTask1Inputs({ ...task1Inputs, [b.id]: e.target.value })}
                      placeholder={b.hint}
                      className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs text-slate-800 focus:border-student-primary focus:outline-hidden"
                    />
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setShowTask1Sample(!showTask1Sample)}
                  className="text-xs font-bold text-student-primary hover:underline"
                >
                  {showTask1Sample ? 'Hide Exemplar Answer' : 'View Sample Completed Story'}
                </button>
              </div>

              {showTask1Sample && (
                <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5 text-xs text-emerald-950 leading-relaxed animate-in fade-in-50">
                  <span className="font-bold block mb-1">Model Story (A Rainy Day):</span>
                  {NARRATION_EXPERIENCES_DATA.section8Tasks.task1CompleteStory.sampleCompleted}
                </div>
              )}
            </section>

            {/* Task 2: Arrange the Events in Correct Order */}
            <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-3 mb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft font-black text-xs text-student-primary">
                    8.2
                  </span>
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-student-ink">
                      {NARRATION_EXPERIENCES_DATA.section8Tasks.task2Arranging.titleEnglish}
                    </h2>
                    <span className="text-xs font-medium text-student-muted">
                      {NARRATION_EXPERIENCES_DATA.section8Tasks.task2Arranging.titleHindi} ({NARRATION_EXPERIENCES_DATA.section8Tasks.task2Arranging.instructionHindi})
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={resetSequenceOrder}
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 transition-all text-xs"
                    title="Reset sequence order"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={checkSequenceOrder}
                    className="rounded-xl bg-student-primary px-3.5 py-1.5 text-xs font-bold text-white hover:bg-student-primary-hover shadow-card transition-all"
                  >
                    Check Order
                  </button>
                </div>
              </div>

              {/* Interactive Sequencing Items */}
              <div className="space-y-2 mb-4">
                {orderedEvents.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between rounded-xl border p-3 transition-all ${
                      sequenceStatus === 'correct'
                        ? 'border-emerald-300 bg-emerald-50/50'
                        : sequenceStatus === 'incorrect' && item.correctOrderIndex !== idx
                        ? 'border-rose-200 bg-rose-50/40'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-student-soft text-student-primary font-black text-xs">
                        {idx + 1}
                      </span>
                      <span className="text-xs font-semibold text-student-ink">{item.text}</span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveEvent(idx, 'up')}
                        className="p-1 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === orderedEvents.length - 1}
                        onClick={() => moveEvent(idx, 'down')}
                        className="p-1 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {sequenceStatus === 'correct' && (
                <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs font-bold text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>शाबाश! सभी वाक्य सही कालक्रमानुसार (chronological order) व्यवस्थित हैं!</span>
                </div>
              )}

              {sequenceStatus === 'incorrect' && (
                <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-bold text-rose-800 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-rose-600" />
                  <span>कुछ वाक्य सही क्रम में नहीं हैं। यात्रा के पहले कदम से शुरुआत करें (e.g. ticket booking → packing → station).</span>
                </div>
              )}
            </section>

            {/* Task 3 & 4: Topics for Written and Situational Narration */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Task 3 */}
              <section className="rounded-3xl border border-student-border bg-white p-5 shadow-card">
                <div className="flex items-center justify-between border-b border-student-border pb-3 mb-3">
                  <h3 className="text-sm font-black text-student-ink">
                    {NARRATION_EXPERIENCES_DATA.section8Tasks.task3WriteExperience.titleEnglish}
                  </h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-800">
                    {NARRATION_EXPERIENCES_DATA.section8Tasks.task3WriteExperience.wordRange}
                  </span>
                </div>
                <ul className="space-y-2 text-xs text-slate-700">
                  {NARRATION_EXPERIENCES_DATA.section8Tasks.task3WriteExperience.topics.map((top, idx) => (
                    <li key={idx} className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="h-5 w-5 rounded-md bg-white border border-slate-200 flex items-center justify-center font-bold text-[10px] text-student-primary">
                        {idx + 1}
                      </span>
                      <span className="font-medium">{top}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Task 4 */}
              <section className="rounded-3xl border border-student-border bg-white p-5 shadow-card">
                <div className="flex items-center justify-between border-b border-student-border pb-3 mb-3">
                  <h3 className="text-sm font-black text-student-ink">
                    {NARRATION_EXPERIENCES_DATA.section8Tasks.task4Situational.titleEnglish}
                  </h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-student-soft text-student-primary">
                    {NARRATION_EXPERIENCES_DATA.section8Tasks.task4Situational.difficulty}
                  </span>
                </div>
                <ul className="space-y-2 text-xs text-slate-700">
                  {NARRATION_EXPERIENCES_DATA.section8Tasks.task4Situational.scenarios.map((sc, idx) => (
                    <li key={sc.id} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="flex items-center gap-2">
                        <span className="h-5 w-5 rounded-md bg-white border border-slate-200 flex items-center justify-center font-bold text-[10px] text-student-primary">
                          {idx + 1}
                        </span>
                        <span className="font-medium">{sc.prompt}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedRecordingTopic(sc.prompt);
                          setActiveTab('recorder');
                          const studioEl = document.getElementById('section-audio-recording-studio');
                          if (studioEl) studioEl.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="text-[10px] text-student-primary font-bold hover:underline shrink-0 ml-2"
                      >
                        Speak
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        )}

        {/* ── SECTION 9: INTERACTIVE PRACTICE TEST (10 MCQS) ── */}
        {(activeTab === 'all' || activeTab === 'quiz') && (
          <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-3 mb-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft font-black text-xs text-student-primary">
                  9
                </span>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-student-ink">
                    {NARRATION_EXPERIENCES_DATA.section9Quiz.title}
                  </h2>
                  <span className="text-xs font-medium text-student-muted">
                    {NARRATION_EXPERIENCES_DATA.section9Quiz.subtitle}
                  </span>
                </div>
              </div>

              {/* Progress counter */}
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                  {Object.keys(selectedAnswers).length} / {NARRATION_EXPERIENCES_DATA.section9Quiz.totalQuestions} Attempted
                </span>
              </div>
            </div>

            {/* Questions List */}
            <div className="space-y-5">
              {NARRATION_EXPERIENCES_DATA.section9Quiz.questions.map((q, qIdx) => {
                const userSelected = selectedAnswers[q.id];
                const isAnswered = userSelected !== undefined;

                return (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-student-border bg-white p-4 shadow-card"
                  >
                    <div className="flex items-start gap-2.5 mb-3">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-student-soft text-student-primary font-black text-xs">
                        {qIdx + 1}
                      </span>
                      <h4 className="text-sm font-black text-student-ink">{q.question}</h4>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, optIdx) => {
                        const isThisSelected = userSelected === optIdx;
                        const isCorrectOption = q.correctIndex === optIdx;

                        let btnStyle = 'border-slate-200 bg-white hover:bg-slate-50 text-slate-800';
                        if (isQuizSubmitted) {
                          if (isCorrectOption) {
                            btnStyle = 'border-emerald-300 bg-emerald-50 text-emerald-900 font-bold';
                          } else if (isThisSelected && !isCorrectOption) {
                            btnStyle = 'border-rose-300 bg-rose-50 text-rose-900 line-through';
                          }
                        } else if (isThisSelected) {
                          btnStyle = 'border-student-primary bg-student-soft/70 text-student-primary font-bold shadow-card';
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={isQuizSubmitted}
                            onClick={() => setSelectedAnswers({ ...selectedAnswers, [q.id]: optIdx })}
                            className={`flex items-center gap-2 rounded-xl border p-2.5 text-xs text-left transition-all ${btnStyle}`}
                          >
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-slate-100 text-[10px] font-black text-slate-600">
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {isQuizSubmitted && showExplanations && (
                      <div className="mt-3 rounded-xl border border-student-primary/25 bg-student-soft/40 p-2.5 text-xs text-slate-700">
                        <span className="font-bold text-student-primary">Explanation: </span>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Quiz Action Bar */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-student-border pt-4">
              <div className="text-xs text-student-muted">
                {quizScore !== null ? (
                  <span className="font-bold text-student-primary">
                    Result: {quizScore} / {NARRATION_EXPERIENCES_DATA.section9Quiz.totalQuestions} Marks (
                    {quizScore >= NARRATION_EXPERIENCES_DATA.section9Quiz.passingScore ? 'Passed ✓' : 'Practice More'}
                    )
                  </span>
                ) : (
                  <span>Answer all questions and submit to check your score.</span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {isQuizSubmitted && (
                  <button
                    type="button"
                    onClick={handleResetQuiz}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-card"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Retake Test</span>
                  </button>
                )}

                {!isQuizSubmitted ? (
                  <button
                    type="button"
                    onClick={handleSubmitQuiz}
                    className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-student-primary to-student-primary px-5 py-2 text-xs font-bold text-white shadow-xs hover:from-student-primary-hover hover:to-student-primary transition-all"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Submit Test</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowExplanations(!showExplanations)}
                    className="rounded-xl border border-student-primary/25 bg-student-soft px-4 py-2 text-xs font-bold text-student-primary hover:bg-student-soft transition-all"
                  >
                    {showExplanations ? 'Hide Explanations' : 'Show Explanations'}
                  </button>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ── SECTION 10: VOICE RECORDING LAB ("RECORD A NARRATION AND AN EXPERIENCE") ── */}
        {(activeTab === 'all' || activeTab === 'recorder') && (
          <section
            id="section-audio-recording-studio"
            className="rounded-3xl border-2 border-student-primary/25 bg-white p-5 sm:p-7 shadow-xs relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-student-primary via-student-primary to-student-primary" />

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-4 mb-5">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="rounded-full bg-student-soft text-student-primary text-[10px] font-black px-2.5 py-0.5 uppercase tracking-wider">
                    Audio Studio
                  </span>
                  <span className="text-xs font-bold text-slate-500">Speaking Practice</span>
                </div>
                <h2 className="text-lg sm:text-xl font-black text-student-ink">
                  Record a Narration & Experience
                </h2>
                <p className="text-xs font-medium text-student-muted">
                  अपने शब्दों में कहानी या अनुभव बोलकर रिकॉर्ड करें (Target: 1–2 minutes)
                </p>
              </div>

              {/* Live Recording Clock */}
              <div className="flex items-center gap-2 rounded-2xl border border-student-primary/25 bg-student-soft/50 px-4 py-2">
                <Timer className={`h-4 w-4 ${isRecording ? 'text-rose-600 animate-pulse' : 'text-student-primary'}`} />
                <div className="text-sm font-black font-mono text-student-ink">
                  {formatSecs(recordingDurationSeconds)}
                </div>
                {isRecording && (
                  <span className="flex h-2 w-2 rounded-full bg-rose-600 animate-ping" />
                )}
              </div>
            </div>

            {/* Topic Selection for Recording */}
            <div className="mb-5 rounded-2xl border border-student-primary/25 bg-gradient-to-br from-student-soft/40 via-white to-student-soft/20 p-4">
              <div className="flex items-center justify-between gap-2 mb-2">
                <label htmlFor="recording-topic-select" className="text-xs font-bold text-slate-700">
                  Select your Narration Topic:
                </label>
                {isRecording && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 text-rose-700 px-2.5 py-0.5 text-[10px] font-bold border border-rose-200">
                    <Lock className="h-3 w-3" />
                    <span>Locked while recording</span>
                  </span>
                )}
              </div>
              <select
                id="recording-topic-select"
                value={selectedRecordingTopic}
                disabled={isRecording}
                onChange={(e) => setSelectedRecordingTopic(e.target.value)}
                className={`w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold focus:border-student-primary focus:outline-hidden transition-all ${
                  isRecording
                    ? 'bg-slate-100 text-slate-500 cursor-not-allowed opacity-75'
                    : 'bg-white text-student-ink'
                }`}
              >
                {NARRATION_EXPERIENCES_DATA.section7SpeakingPractice.topics.map((t) => (
                  <option key={t.id} value={t.titleEnglish}>
                    {t.titleEnglish} ({t.titleHindi})
                  </option>
                ))}
              </select>

              {/* 5-step prompt reminder */}
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px] font-medium text-slate-600">
                <div className="p-2 rounded-lg bg-white border border-slate-200 text-center">
                  <span className="font-bold text-student-primary block">1. Intro</span>
                  When & Where
                </div>
                <div className="p-2 rounded-lg bg-white border border-slate-200 text-center">
                  <span className="font-bold text-student-primary block">2. Background</span>
                  Who was with you
                </div>
                <div className="p-2 rounded-lg bg-white border border-slate-200 text-center">
                  <span className="font-bold text-student-primary block">3. Event</span>
                  Step by step
                </div>
                <div className="p-2 rounded-lg bg-white border border-slate-200 text-center">
                  <span className="font-bold text-student-primary block">4. Feelings</span>
                  How you felt
                </div>
                <div className="p-2 rounded-lg bg-white border border-slate-200 text-center col-span-2 sm:col-span-1">
                  <span className="font-bold text-student-primary block">5. Conclusion</span>
                  Lesson learned
                </div>
              </div>
            </div>

            {/* Recording Controls Area */}
            <div className="flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 mb-5">
              {!isRecording ? (
                <div className="flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => startRecording(Boolean(recordedAudioUrl))}
                    className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-r from-rose-500 to-rose-600 text-white shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer"
                    title={recordedAudioUrl ? 'Click to continue recording' : 'Click to start recording'}
                  >
                    <Mic className="h-7 w-7" />
                  </button>
                  <span className="text-xs font-bold text-slate-700 mt-3">
                    {recordedAudioUrl
                      ? 'Click to Continue Recording Narration'
                      : 'Click to Start Recording Narration'}
                  </span>
                  <span className="text-[11px] text-student-muted">
                    Target: Speak for 1–2 minutes using Simple Past Tense
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  {/* Pulsing Audio Waveform Indicator */}
                  <div className="flex items-center gap-1.5 h-12 mb-3">
                    {[16, 28, 40, 24, 36, 48, 20, 32, 44, 28, 16].map((h, i) => (
                      <div
                        key={i}
                        className="w-1.5 rounded-full bg-rose-500 animate-pulse"
                        style={{
                          height: `${h}px`,
                          animationDelay: `${i * 120}ms`,
                        }}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={stopRecording}
                    className="flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition-all shadow-md"
                  >
                    <Square className="h-4 w-4 text-rose-400 fill-rose-400" />
                    <span>Stop Recording ({formatSecs(recordingDurationSeconds)})</span>
                  </button>
                </div>
              )}

              {/* Recorded Audio Player & Speech-to-Text Transcript */}
              {(isRecording || recordedAudioUrl || transcribedText) && (
                <div className="mt-4 w-full max-w-xl rounded-2xl border border-student-primary/25 bg-white p-4 shadow-card space-y-3">
                  {recordedAudioUrl && !isRecording && (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                          <Headphones className="h-3.5 w-3.5 text-student-primary" />
                          Recorded Narration ({formatSecs(recordingDurationSeconds)})
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setRecordedAudioUrl(null);
                            setRecordingFeedback(null);
                            setRecordingSavedToHistory(false);
                            setTranscribedText('');
                            setLiveTranscript('');
                            setTranscriptWarning(null);
                            accumulatedTranscriptRef.current = '';
                            latestInterimRef.current = '';
                            recordingAttemptIdRef.current = `b1_narration_voice_${Date.now()}`;
                          }}
                          className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                        >
                          Delete &amp; Re-record
                        </button>
                      </div>

                      {recordedAudioUrl !== 'simulated-voice-narration' ? (
                        <audio
                          ref={recordedAudioElementRef}
                          controls
                          src={recordedAudioUrl}
                          className="w-full"
                        />
                      ) : (
                        <div className="rounded-xl bg-student-soft/70 p-3 text-xs text-student-primary border border-student-primary/25 flex items-center justify-between">
                          <span>✓ Voice audio captured successfully ({formatSecs(recordingDurationSeconds)})</span>
                        </div>
                      )}
                    </>
                  )}

                  {/* Speech-to-Text Transcript Box */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <FileText className="h-3.5 w-3.5 text-student-primary" />
                        <span>Speech-to-Text Transcript</span>
                        {isRecording && (
                          <span className="text-[10px] font-bold text-rose-600 animate-pulse">
                            ● Listening...
                          </span>
                        )}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {((transcribedText || liveTranscript).trim()
                          ? (transcribedText || liveTranscript).trim().split(/\s+/).filter(Boolean).length
                          : 0)}{' '}
                        words
                      </span>
                    </div>

                    {isRecording ? (
                      <div className="min-h-[68px] rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-700 leading-relaxed">
                        {liveTranscript || transcribedText || (
                          <span className="text-slate-400 italic">
                            Speak your narration clearly in English... Your speech will appear here in real time.
                          </span>
                        )}
                      </div>
                    ) : (
                      <textarea
                        rows={4}
                        value={transcribedText}
                        onChange={(e) => {
                          setTranscribedText(e.target.value);
                          accumulatedTranscriptRef.current = e.target.value;
                          if (transcriptWarning) setTranscriptWarning(null);
                        }}
                        placeholder="Your spoken narration transcript appears here. You can also review or type/edit if your browser speech recognition was unavailable."
                        className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-800 focus:border-student-primary focus:outline-hidden leading-relaxed"
                      />
                    )}
                  </div>

                  {transcriptWarning && (
                    <div className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>{transcriptWarning}</span>
                    </div>
                  )}

                  {recordedAudioUrl && !isRecording && (
                    <button
                      type="button"
                      onClick={submitNarrationForAssessment}
                      className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-student-primary to-student-primary py-2.5 text-xs font-bold text-white hover:from-student-primary-hover hover:to-student-primary transition-all shadow-xs cursor-pointer"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>
                        {recordingSavedToHistory
                          ? 'Re-evaluate & Save to Attempt History'
                          : 'Evaluate Narration, Check Grammar & Score'}
                      </span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Assessment Feedback Report */}
            {recordingFeedback && (
              <div
                className={`rounded-2xl border p-5 shadow-card animate-in fade-in-50 space-y-4 ${
                  recordingFeedback.isNarration
                    ? 'border-emerald-200 bg-gradient-to-br from-emerald-50/40 via-white to-slate-50'
                    : 'border-amber-300 bg-gradient-to-br from-amber-50/40 via-white to-slate-50'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`flex h-11 w-14 items-center justify-center rounded-xl text-white font-black text-sm ${
                        recordingFeedback.isNarration ? 'bg-emerald-600' : 'bg-amber-600'
                      }`}
                    >
                      {recordingFeedback.fluencyScore}/20
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-slate-800">
                        Narration &amp; Grammar Evaluation: {recordingFeedback.grade}
                      </h4>
                      <p className="text-xs text-student-muted">
                        Topic: {selectedRecordingTopic} · Duration: {formatSecs(recordingDurationSeconds)} ·{' '}
                        {recordingFeedback.wordCount} words
                      </p>
                    </div>
                  </div>
                  <span
                    className={`rounded-md text-[10px] font-bold px-2.5 py-1 border ${
                      recordingFeedback.isNarration
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                        : 'bg-rose-100 text-rose-800 border-rose-200'
                    }`}
                  >
                    {recordingFeedback.isNarration ? '✓ Valid Narration' : '✗ Not a Narration'}
                  </span>
                </div>

                {/* Rubric Score Breakdown */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  <div className="rounded-xl bg-white border border-slate-200 p-3 flex items-center justify-between">
                    <span className="font-bold text-slate-600">Narration &amp; Structure</span>
                    <span className="font-black text-student-primary">{recordingFeedback.narrationScore} / 8</span>
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200 p-3 flex items-center justify-between">
                    <span className="font-bold text-slate-600">Grammar ({recordingFeedback.grammarAccuracy}%)</span>
                    <span className="font-black text-student-primary">{recordingFeedback.grammarScore} / 8</span>
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200 p-3 flex items-center justify-between">
                    <span className="font-bold text-slate-600">Fluency &amp; Timing</span>
                    <span className="font-black text-student-primary">{recordingFeedback.timingScore} / 4</span>
                  </div>
                </div>

                {/* Narration Detection Details */}
                <div
                  className={`rounded-xl border p-3.5 text-xs ${
                    recordingFeedback.isNarration
                      ? 'bg-emerald-50/60 border-emerald-200 text-emerald-950'
                      : 'bg-rose-50/70 border-rose-200 text-rose-950'
                  }`}
                >
                  <div className="font-bold flex items-center gap-1.5 mb-1">
                    {recordingFeedback.isNarration ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <XCircle className="h-4 w-4 text-rose-600" />
                    )}
                    <span>Narration Verification</span>
                  </div>
                  <p className="leading-relaxed">{recordingFeedback.narrationReason}</p>
                  {(recordingFeedback.detectedPastVerbs.length > 0 ||
                    recordingFeedback.detectedConnectors.length > 0) && (
                    <div className="mt-2 flex flex-wrap gap-2 text-[11px]">
                      {recordingFeedback.detectedPastVerbs.length > 0 && (
                        <span className="rounded-md bg-white/80 border border-slate-200 px-2 py-0.5 font-semibold text-slate-700">
                          Past Verbs: {recordingFeedback.detectedPastVerbs.slice(0, 6).join(', ')}
                        </span>
                      )}
                      {recordingFeedback.detectedConnectors.length > 0 && (
                        <span className="rounded-md bg-white/80 border border-slate-200 px-2 py-0.5 font-semibold text-slate-700">
                          Connectors: {recordingFeedback.detectedConnectors.slice(0, 5).join(', ')}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Grammatical Errors Check */}
                <div className="rounded-xl bg-white border border-slate-200 p-3.5 text-xs">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-slate-800">
                      Grammatical Error Check ({recordingFeedback.grammarIssues.length} issue
                      {recordingFeedback.grammarIssues.length === 1 ? '' : 's'})
                    </span>
                    <span className="font-bold text-student-primary">
                      Accuracy: {recordingFeedback.grammarAccuracy}%
                    </span>
                  </div>
                  {recordingFeedback.grammarIssues.length === 0 ? (
                    <p className="text-emerald-700 font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>No grammatical errors detected in your transcript.</span>
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {recordingFeedback.grammarIssues.slice(0, 6).map((issue) => (
                        <li
                          key={issue.id}
                          className="rounded-lg border border-amber-200 bg-amber-50/50 p-2.5 space-y-0.5"
                        >
                          <div className="font-bold text-slate-800">
                            {issue.type}: {issue.message}
                          </div>
                          <div className="text-[11px] text-slate-700">
                            Found: <span className="line-through text-rose-700 font-semibold">{issue.originalText}</span>{' '}
                            → Suggested: <span className="text-emerald-700 font-bold">{issue.suggestedReplacement}</span>
                          </div>
                          <p className="text-[11px] text-slate-600">{issue.hindiExplanation}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-white border border-emerald-100 p-3">
                    <span className="font-bold text-emerald-800 block mb-1">Key Strengths:</span>
                    <ul className="list-disc pl-4 text-slate-700 space-y-0.5">
                      {recordingFeedback.strengths.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl bg-white border border-amber-100 p-3">
                    <span className="font-bold text-amber-800 block mb-1">Improvement Tips:</span>
                    <ul className="list-disc pl-4 text-slate-700 space-y-0.5">
                      {recordingFeedback.tips.map((t, i) => (
                        <li key={i}>{t}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {recordingSavedToHistory && (
                  <div className="mt-3 pt-3 border-t border-emerald-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-emerald-700 flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4" />
                      Recorded voice narration saved to Attempt History
                    </span>
                    <button
                      type="button"
                      onClick={openGrammarAttemptHistory}
                      className="inline-flex items-center gap-1.5 font-bold text-student-primary hover:underline cursor-pointer"
                    >
                      <History className="h-3.5 w-3.5" />
                      <span>View in Attempt History</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* ── END OF PAGE ACTIONS (Shown after narration voice recording is submitted) ── */}
        {recordingSavedToHistory && (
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

type NarrationExperiencesLessonViewBlocks = NarrationExperiencesDataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function NarrationExperiencesLessonView(props: NarrationExperiencesLessonViewProps) {
  return (
    <LessonContentGate<NarrationExperiencesLessonViewBlocks> lessonKey="b1_u01_narration">
      {(content) => <NarrationExperiencesLessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
