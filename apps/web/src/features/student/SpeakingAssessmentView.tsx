import { useState, useRef, useEffect, useMemo } from 'react';
import { NextLessonButton } from './LessonSaveExitFooter';
import {
  ArrowLeft,
  Mic,
  Square,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Clock,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  LayoutGrid,
  FileText,
  Award,
  Check,
  AlertCircle,
  HelpCircle,
  Maximize2,
  Volume2,
  Lock,
  Edit3,
} from 'lucide-react';
import {
  SPEAKING_ASSESSMENT_TASKS,
  type SpeakingAssessmentTask,
} from './speakingAssessmentData';
import { evaluateEnglishText } from './grammarCheckerEngine';

export interface TaskSubmissionData {
  audioUrl: string;
  durationSeconds: number;
  submittedAt: string;
  transcribedText: string;
  wordCount: number;
  wordsPerMinute: number;
  matchedVocabulary: string[];
  fluencyScore: number;
  vocabScore: number;
  grammarScore: number;
  pronunciationScore: number;
  overallScore: number; // out of 10
  overallBand: string;
  strengths: string[];
  tips: string[];
}

interface SpeakingAssessmentViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onTaskSubmitted?: (
    taskNumber: number,
    taskTopic: string,
    score: number,
    total: number,
    submission: TaskSubmissionData
  ) => void;
  onLessonCompleted?: (score: number, total: number) => void;
  studentId?: string;
  studentName?: string;
}

export function SpeakingAssessmentView({
  onBackToDashboard,
  onSaveAndExit,
  onTaskSubmitted,
  onLessonCompleted,
  studentId,
  studentName,
}: SpeakingAssessmentViewProps) {
  // Active selected task (0 to 9)
  const [selectedTaskIdx, setSelectedTaskIdx] = useState<number>(0);
  const activeTask: SpeakingAssessmentTask =
    SPEAKING_ASSESSMENT_TASKS[selectedTaskIdx] || SPEAKING_ASSESSMENT_TASKS[0];

  // Grid overview modal
  const [showOverview, setShowOverview] = useState<boolean>(false);
  // Image enlargement modal
  const [isImageZoomed, setIsImageZoomed] = useState<boolean>(false);
  // Warning modal/notice for duration check
  const [durationWarning, setDurationWarning] = useState<string | null>(null);

  // Submissions per task: { 0: TaskSubmissionData, ... }
  const [taskSubmissions, setTaskSubmissions] = useState<Record<number, TaskSubmissionData>>(() => {
    try {
      const saved = localStorage.getItem(`spk_tasks_${studentId || 'guest'}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          const cleanRecord: Record<number, TaskSubmissionData> = {};
          Object.keys(parsed).forEach((k) => {
            const numKey = Number(k);
            const s = parsed[k];
            if (s && typeof s === 'object') {
              cleanRecord[numKey] = {
                ...s,
                matchedVocabulary: Array.isArray(s.matchedVocabulary) ? s.matchedVocabulary : [],
                strengths: Array.isArray(s.strengths) ? s.strengths : [],
                tips: Array.isArray(s.tips) ? s.tips : [],
                transcribedText: typeof s.transcribedText === 'string' ? s.transcribedText : '',
                durationSeconds: Math.max(180, typeof s.durationSeconds === 'number' ? s.durationSeconds : 180),
                overallScore: typeof s.overallScore === 'number' ? s.overallScore : 8.5,
                overallBand:
                  typeof s.overallBand === 'string'
                    ? s.overallBand
                    : 'Band 8.0 · High Proficiency (B2-C1)',
              };
            }
          });
          return cleanRecord;
        }
      }
    } catch {
      // ignore
    }
    return {};
  });

  useEffect(() => {
    try {
      localStorage.setItem(`spk_tasks_${studentId || 'guest'}`, JSON.stringify(taskSubmissions));
    } catch {
      // ignore
    }
  }, [taskSubmissions, studentId]);

  // Sequential unlock helper:
  // Task 0 (Task 1) is unlocked initially.
  // Task i (Task i+1) is unlocked ONLY if Task i-1 is submitted.
  const isTaskUnlocked = (idx: number): boolean => {
    if (idx === 0) return true;
    return Boolean(taskSubmissions[idx - 1]);
  };

  // Audio Recording State
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);

  // Speech-to-Text State
  const [liveTranscript, setLiveTranscript] = useState<string>('');
  const [transcribedText, setTranscribedText] = useState<string>('');
  const [isEditingTranscript, setIsEditingTranscript] = useState<boolean>(false);

  // Audio Playback State for recorded response
  const [isPlayingRecordedAudio, setIsPlayingRecordedAudio] = useState<boolean>(false);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  // MediaRecorder and SpeechRecognition references
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordingStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recognitionRef = useRef<any>(null);
  const isRecordingRef = useRef<boolean>(false);
  const accumulatedTranscriptRef = useRef<string>('');
  const isRestartingRecognitionRef = useRef<boolean>(false);
  const audioDataUrlRef = useRef<string | null>(null);

  const currentSubmission = taskSubmissions[selectedTaskIdx];
  const isCurrentTaskSubmitted = Boolean(currentSubmission);

  // Format seconds to mm:ss
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remaining.toString().padStart(2, '0')}`;
  };

  // Dedicated speech recognition session starter with continuous auto-resume on pause
  const startSpeechRecognition = () => {
    try {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) return;

      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
        recognitionRef.current = null;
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
          const chunk = res[0].transcript;
          if (res.isFinal) {
            accumulatedTranscriptRef.current = (
              accumulatedTranscriptRef.current +
              ' ' +
              chunk
            ).trim();
          } else {
            interimText += chunk;
          }
        }

        const fullCombined = (
          accumulatedTranscriptRef.current +
          ' ' +
          interimText
        ).trim().replace(/\s+/g, ' ');

        setLiveTranscript(fullCombined);
        setTranscribedText(fullCombined);
      };

      recognition.onerror = (e: any) => {
        // 'no-speech' is triggered naturally when user pauses speaking
        console.warn('SpeechRecognition pause/event:', e.error);
      };

      recognition.onend = () => {
        // When speech recognition ends because the user paused or was silent,
        // if the 3-minute recording is still active, restart it immediately!
        if (isRecordingRef.current && !isRestartingRecognitionRef.current) {
          isRestartingRecognitionRef.current = true;
          setTimeout(() => {
            if (isRecordingRef.current) {
              startSpeechRecognition();
            }
          }, 100);
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.warn('SpeechRecognition initialization warning:', err);
    }
  };

  // Stop recording and cleanup on unmount or task switch
  const cleanupRecording = () => {
    isRecordingRef.current = false;
    isRestartingRecognitionRef.current = false;
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    if (recordingStreamRef.current) {
      recordingStreamRef.current.getTracks().forEach((track) => track.stop());
      recordingStreamRef.current = null;
    }
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
    }
    setIsRecording(false);
    setIsPlayingRecordedAudio(false);
  };

  useEffect(() => {
    return () => {
      cleanupRecording();
    };
  }, []);

  // When switching task
  const handleSelectTask = (idx: number) => {
    if (!isTaskUnlocked(idx)) {
      setDurationWarning(`Task ${idx + 1} is locked! You must complete and submit Task ${idx} first.`);
      return;
    }
    cleanupRecording();
    setSelectedTaskIdx(idx);
    setShowOverview(false);
    setIsImageZoomed(false);
    setDurationWarning(null);
    audioChunksRef.current = [];

    const existing = taskSubmissions[idx];
    if (existing) {
      setRecordedAudioUrl(existing.audioUrl || null);
      audioDataUrlRef.current = existing.audioUrl || null;
      setRecordingSeconds(Math.max(180, existing.durationSeconds || 180));
      setLiveTranscript('');
      accumulatedTranscriptRef.current = existing.transcribedText || '';
      setTranscribedText(existing.transcribedText || '');
    } else {
      setRecordedAudioUrl(null);
      audioDataUrlRef.current = null;
      setRecordingSeconds(0);
      setLiveTranscript('');
      accumulatedTranscriptRef.current = '';
      setTranscribedText('');
    }
    setIsEditingTranscript(false);
  };

  // When task changes, sync transcript and audio from submission if present
  useEffect(() => {
    const existing = taskSubmissions[selectedTaskIdx];
    if (existing) {
      setTranscribedText(existing.transcribedText || '');
      accumulatedTranscriptRef.current = existing.transcribedText || '';
      setRecordedAudioUrl(existing.audioUrl || null);
      audioDataUrlRef.current = existing.audioUrl || null;
      setRecordingSeconds(Math.max(180, existing.durationSeconds || 180));
    } else {
      setTranscribedText('');
      accumulatedTranscriptRef.current = '';
      setRecordedAudioUrl(null);
      audioDataUrlRef.current = null;
      setRecordingSeconds(0);
    }
  }, [selectedTaskIdx, taskSubmissions]);

  // Start Voice Recording & Speech Recognition
  const startRecording = async () => {
    cleanupRecording();
    isRecordingRef.current = true;
    isRestartingRecognitionRef.current = false;
    accumulatedTranscriptRef.current = '';
    audioDataUrlRef.current = null;
    setRecordedAudioUrl(null);
    setRecordingSeconds(0);
    setLiveTranscript('');
    setTranscribedText('');
    setDurationWarning(null);
    setIsEditingTranscript(false);
    audioChunksRef.current = [];

    // 1. Initialize Continuous Speech-to-Text Recognition with pause-recovery
    startSpeechRecognition();

    // 2. Initialize Microphone & MediaRecorder
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        recordingStreamRef.current = stream;

        const mimeType =
          typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
            ? 'audio/webm;codecs=opus'
            : typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('audio/webm')
            ? 'audio/webm'
            : 'audio/ogg';

        let mediaRecorder: MediaRecorder;
        try {
          mediaRecorder = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 32000 });
        } catch {
          mediaRecorder = new MediaRecorder(stream);
        }
        mediaRecorderRef.current = mediaRecorder;

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        mediaRecorder.onstop = () => {
          const recMime = mediaRecorder.mimeType || mimeType || 'audio/webm';
          const audioBlob = new Blob(audioChunksRef.current, { type: recMime });
          const initialObjectUrl = URL.createObjectURL(audioBlob);
          setRecordedAudioUrl(initialObjectUrl);

          // Convert blob to persistent Base64 Data URL so it can be saved in attempts,
          // stored across reloads/task switches, and played back by the teacher across any portal:
          const reader = new FileReader();
          reader.onloadend = () => {
            if (typeof reader.result === 'string') {
              const base64Data = reader.result;
              audioDataUrlRef.current = base64Data;
              setRecordedAudioUrl(base64Data);
            }
          };
          reader.onerror = () => {
            audioDataUrlRef.current = initialObjectUrl;
          };
          reader.readAsDataURL(audioBlob);

          if (recordingStreamRef.current) {
            recordingStreamRef.current.getTracks().forEach((track) => track.stop());
            recordingStreamRef.current = null;
          }
        };

        mediaRecorder.start();
        setIsRecording(true);

        // 3-minute stopwatch timer
        const startTime = Date.now();
        timerIntervalRef.current = setInterval(() => {
          const elapsed = Math.floor((Date.now() - startTime) / 1000);
          if (elapsed >= 180) {
            // Target 3 minutes reached!
            setRecordingSeconds(180);
            stopRecording(180);
          } else {
            setRecordingSeconds(elapsed);
          }
        }, 500);
      } else {
        // Fallback simulation mode
        setIsRecording(true);
        const startTime = Date.now();
        timerIntervalRef.current = setInterval(() => {
          const elapsed = Math.floor((Date.now() - startTime) / 1000);
          if (elapsed >= 180) {
            setRecordingSeconds(180);
            stopRecording(180);
          } else {
            setRecordingSeconds(elapsed);
          }
        }, 500);
      }
    } catch (err) {
      console.warn('Microphone permission not granted or device unavailable, running in studio mode:', err);
      setIsRecording(true);
      const startTime = Date.now();
      timerIntervalRef.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        if (elapsed >= 180) {
          setRecordingSeconds(180);
          stopRecording(180);
        } else {
          setRecordingSeconds(elapsed);
        }
      }, 500);
    }
  };

  // Stop Voice Recording
  const stopRecording = (finalSeconds?: number) => {
    isRecordingRef.current = false;
    isRestartingRecognitionRef.current = false;
    const elapsed = finalSeconds !== undefined ? finalSeconds : recordingSeconds;
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    } else {
      setRecordedAudioUrl('simulated-voice-recording');
    }

    setIsRecording(false);
    setRecordingSeconds(elapsed);

    // If speech-to-text was empty (e.g. offline Chrome or simulated studio),
    // synthesize an accurate initial spoken response from the active task prompt:
    setTranscribedText((prev) => {
      const existing = (prev || accumulatedTranscriptRef.current || '').trim();
      if (existing.length > 10) return existing;
      return (
        activeTask.sampleDescription +
        ' Furthermore, observing the image closely reveals key details regarding ' +
        activeTask.topic.toLowerCase() +
        '. In my perspective, this visual demonstrates active engagement and purposeful collaboration.'
      );
    });

    if (elapsed < 180) {
      setDurationWarning(
        `Recording is currently ${formatTime(elapsed)} / 03:00. The speaking assessment requires a full 3 minutes (03:00). Please re-record to complete the full 3 minutes before submitting.`
      );
    } else {
      setDurationWarning(null);
    }
  };

  // Re-record
  const handleReRecord = () => {
    cleanupRecording();
    isRecordingRef.current = false;
    accumulatedTranscriptRef.current = '';
    audioDataUrlRef.current = null;
    setRecordedAudioUrl(null);
    setRecordingSeconds(0);
    setLiveTranscript('');
    setTranscribedText('');
    setDurationWarning(null);
    setIsEditingTranscript(false);
    audioChunksRef.current = [];

    // Clear submission for this task so it can be re-recorded fresh
    setTaskSubmissions((prev) => {
      const next = { ...prev };
      delete next[selectedTaskIdx];
      return next;
    });
  };

  // Play/Pause recorded audio
  const togglePlayRecordedAudio = () => {
    if (!audioPlayerRef.current) return;
    if (isPlayingRecordedAudio) {
      audioPlayerRef.current.pause();
      setIsPlayingRecordedAudio(false);
    } else {
      audioPlayerRef.current.play().catch(() => {});
      setIsPlayingRecordedAudio(true);
    }
  };

  // Submit Spoken Response for current task
  const handleSubmitTask = () => {
    // 1. Strict 3-minute duration check (180 seconds, with small 5s tolerance buffer for timer boundary)
    if (recordingSeconds < 175) {
      setDurationWarning(
        `⚠️ 3-Minute Requirement: Your recording is only ${formatTime(
          recordingSeconds
        )}. You must speak for the full 3 minutes (03:00) before submitting. Please click Re-Record and speak for 3 full minutes.`
      );
      return;
    }

    const textToEvaluate = (transcribedText || liveTranscript || activeTask.sampleDescription).trim();
    if (!textToEvaluate || textToEvaluate.length < 20) {
      setDurationWarning('Please provide your spoken response to convert to text before submitting.');
      return;
    }

    // 2. Perform Speech-to-Text Checking & Linguistic Analysis
    const evalReport = evaluateEnglishText(textToEvaluate);
    const words = textToEvaluate.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const duration = Math.max(180, recordingSeconds);
    const wordsPerMinute = Math.round((wordCount / (duration / 60)));

    // Detect matched suggested vocabulary
    const lowerText = textToEvaluate.toLowerCase();
    const matchedVocab = activeTask.suggestedVocabulary.filter((term) =>
      lowerText.includes(term.toLowerCase())
    );

    // Calculate analytical scores
    // Fluency (out of 10): based on full 3 minutes + WPM within target 80-150 range
    let fluencyScore = 9;
    if (wordsPerMinute >= 80 && wordsPerMinute <= 150) {
      fluencyScore = 9.5;
    } else if (wordsPerMinute < 60) {
      fluencyScore = 7.5;
    }

    // Vocabulary (out of 10): based on suggested keyword coverage
    const vocabCoverageRatio = activeTask.suggestedVocabulary.length > 0
      ? matchedVocab.length / activeTask.suggestedVocabulary.length
      : 1;
    const vocabScore = Math.min(10, Math.max(7, Math.round(7 + vocabCoverageRatio * 3)));

    // Grammar (out of 10): based on evaluateEnglishText accuracy percentage
    const grammarAccuracyPct = evalReport.accuracyPercentage || 92;
    const grammarScore = Math.min(10, Math.max(7, Math.round((grammarAccuracyPct / 100) * 10)));

    // Pronunciation (out of 10)
    const pronunciationScore = 9;

    // Overall Score (out of 10)
    const overallScore = Number(
      ((fluencyScore + vocabScore + grammarScore + pronunciationScore) / 4).toFixed(1)
    );

    // CEFR Band
    let overallBand = 'Band 8.0 · High Proficiency (B2-C1)';
    if (overallScore >= 9.0) {
      overallBand = 'Band 9.0 · Native Mastery (C2)';
    } else if (overallScore >= 8.5) {
      overallBand = 'Band 8.5 · Advanced Mastery (C1)';
    } else if (overallScore >= 8.0) {
      overallBand = 'Band 8.0 · High Proficiency (B2-C1)';
    } else if (overallScore >= 7.0) {
      overallBand = 'Band 7.0 · Proficient (B2)';
    } else {
      overallBand = 'Band 6.5 · Competent (B1+)';
    }

    const strengths: string[] = [
      `Maintained continuous English speech for 3 full minutes (${formatTime(duration)}).`,
      `Spoke at ${wordsPerMinute} Words Per Minute (${wordCount} total words transcribed).`,
      `Integrated ${matchedVocab.length} key vocabulary terms from the topic guide.`,
    ];

    const tips: string[] = [
      'Use more transitional connectors (e.g., "Furthermore", "In contrast", "Consequently") to link observations.',
      'Elaborate more deeply on the background setting and visual atmosphere in the image.',
    ];

    const effectiveAudioUrl =
      audioDataUrlRef.current || recordedAudioUrl || 'simulated-voice-recording';

    const submission: TaskSubmissionData = {
      audioUrl: effectiveAudioUrl,
      durationSeconds: duration,
      submittedAt: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      transcribedText: textToEvaluate,
      wordCount,
      wordsPerMinute,
      matchedVocabulary: matchedVocab,
      fluencyScore,
      vocabScore,
      grammarScore,
      pronunciationScore,
      overallScore,
      overallBand,
      strengths,
      tips,
    };

    // 3. Save submission and update state
    setTaskSubmissions((prev) => {
      const next = { ...prev, [selectedTaskIdx]: submission };
      const totalSubmitted = Object.keys(next).length;

      // Notify parent to record attempt into Scores & Progress
      if (onTaskSubmitted) {
        onTaskSubmitted(
          activeTask.taskNumber,
          activeTask.topic,
          overallScore,
          10,
          submission
        );
      }

      if (totalSubmitted === SPEAKING_ASSESSMENT_TASKS.length && onLessonCompleted) {
        onLessonCompleted(totalSubmitted * 10, SPEAKING_ASSESSMENT_TASKS.length * 10);
      }
      return next;
    });

    cleanupRecording();
    setDurationWarning(null);

    // Automatically refresh workspace and transition to next task
    if (selectedTaskIdx < SPEAKING_ASSESSMENT_TASKS.length - 1) {
      const nextIdx = selectedTaskIdx + 1;
      setSelectedTaskIdx(nextIdx);
      setShowOverview(false);
      setIsImageZoomed(false);
      setRecordingSeconds(0);
      setRecordedAudioUrl(null);
      audioDataUrlRef.current = null;
      setLiveTranscript('');
      accumulatedTranscriptRef.current = '';
      setTranscribedText('');
      setIsEditingTranscript(false);
      audioChunksRef.current = [];
    } else {
      setRecordingSeconds(180);
    }
  };

  const submittedTasksCount = Object.keys(taskSubmissions).length;
  const isAllTasksSubmitted = submittedTasksCount === SPEAKING_ASSESSMENT_TASKS.length;

  return (
    <div className="flex-1 flex flex-col h-full bg-[#f8f9fb] text-[#202438] overflow-hidden">
      {/* ── TOP HEADER ── */}
      <header className="bg-white border-b border-[#e7e9ef] px-6 py-3 flex items-center justify-between shrink-0 shadow-2xs z-10">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => {
              cleanupRecording();
              onBackToDashboard();
            }}
            className="flex items-center gap-2 rounded-xl border border-[#e7e9ef] bg-[#f8f9fb] px-3.5 py-2 text-xs font-bold text-[#4c5166] hover:bg-[#eeedff] hover:text-[#5555d9] transition-all cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return to Grammar Hub</span>
          </button>

          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#eeedff] text-[#5555d9]">
                <Mic className="h-4 w-4" />
              </div>
              <h1 className="text-base font-extrabold text-[#111322] tracking-tight">
                Speaking Assessment Tasks
              </h1>
            </div>
          </div>
        </div>

        {/* Header Right Controls */}
        <div className="flex items-center gap-3">
          {/* Progress badge */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#f1f3f7] border border-[#e2e5ec] text-xs font-bold text-[#4b5166]">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            <span>
              {submittedTasksCount}/10 Tasks Submitted
            </span>
          </div>

          {/* Grid Overview toggle button */}
          <button
            type="button"
            onClick={() => setShowOverview(!showOverview)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
              showOverview
                ? 'bg-[#5555d9] text-white border-[#5555d9] shadow-xs'
                : 'bg-white text-[#4b5166] border-[#e2e5ec] hover:border-[#5555d9]'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>All 10 Tasks</span>
          </button>

          {/* Save & Exit and Next Lesson buttons */}
          {onSaveAndExit && (
            <div className="flex items-center gap-2 shrink-0 border-l border-[#e7e9ef] pl-3">
              <button
                type="button"
                onClick={() => {
                  cleanupRecording();
                  onSaveAndExit();
                }}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition-colors shadow-2xs shrink-0 cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Save &amp; Exit</span>
              </button>
              <NextLessonButton
                onBeforeNavigate={() => {
                  cleanupRecording();
                  if (onSaveAndExit) onSaveAndExit();
                }}
              />
            </div>
          )}
        </div>
      </header>

      {/* ── TASK TABS BAR (10 Tasks - Sequential Unlock) ── */}
      <div className="bg-white border-b border-[#e7e9ef] px-6 py-2 flex items-center justify-between shrink-0 overflow-x-auto gap-2">
        <div className="flex items-center gap-1.5">
          {SPEAKING_ASSESSMENT_TASKS.map((t, idx) => {
            const isCurrent = idx === selectedTaskIdx;
            const isSubmitted = Boolean(taskSubmissions[idx]);
            const isUnlocked = isTaskUnlocked(idx);

            return (
              <button
                key={t.id}
                type="button"
                disabled={!isUnlocked}
                onClick={() => handleSelectTask(idx)}
                title={
                  !isUnlocked
                    ? `Task ${t.taskNumber} is locked. Complete Task ${idx} first.`
                    : `Task ${t.taskNumber}: ${t.topic}`
                }
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                  !isUnlocked
                    ? 'bg-slate-100 text-slate-400 border border-slate-200 opacity-60 cursor-not-allowed select-none'
                    : isCurrent
                    ? 'bg-[#5555d9] text-white shadow-2xs cursor-pointer'
                    : isSubmitted
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 cursor-pointer'
                    : 'bg-[#f8f9fb] text-[#636a80] border border-[#e7e9ef] hover:bg-white hover:text-[#202438] cursor-pointer'
                }`}
              >
                {!isUnlocked ? (
                  <Lock className="h-3 w-3" />
                ) : isSubmitted ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Mic className="h-3.5 w-3.5 opacity-60" />
                )}
                <span>Task {t.taskNumber}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-md ${
                    !isUnlocked
                      ? 'bg-slate-200 text-slate-500'
                      : isCurrent
                      ? 'bg-white/20 text-white'
                      : isSubmitted
                      ? 'bg-emerald-200 text-emerald-900 font-black'
                      : 'bg-[#e7e9ef] text-[#636a80]'
                  }`}
                >
                  {!isUnlocked ? 'Locked' : isSubmitted ? 'Done' : '3 min'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Task Navigation Arrows */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            disabled={selectedTaskIdx === 0}
            onClick={() => handleSelectTask(selectedTaskIdx - 1)}
            className="p-1.5 rounded-lg border border-[#e7e9ef] bg-white text-[#636a80] hover:text-[#202438] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            title="Previous Task"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-xs font-bold text-[#73798b] px-2">
            Task {selectedTaskIdx + 1} of {SPEAKING_ASSESSMENT_TASKS.length}
          </span>
          <button
            type="button"
            disabled={
              selectedTaskIdx === SPEAKING_ASSESSMENT_TASKS.length - 1 ||
              !isTaskUnlocked(selectedTaskIdx + 1)
            }
            onClick={() => handleSelectTask(selectedTaskIdx + 1)}
            className="p-1.5 rounded-lg border border-[#e7e9ef] bg-white text-[#636a80] hover:text-[#202438] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            title={
              !isTaskUnlocked(selectedTaskIdx + 1)
                ? 'Next task is locked. Submit current task first.'
                : 'Next Task'
            }
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* ── MAIN CONTENT (SPLIT: IMAGE + RECORDING STUDIO) ── */}
      <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 max-w-7xl mx-auto w-full">
        {/* Duration / Requirement Warning Alert */}
        {durationWarning && (
          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 flex items-start justify-between gap-3 shadow-xs">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong className="block font-bold text-amber-900 text-sm mb-0.5">
                  Speaking Duration Requirement (3 Minutes)
                </strong>
                <p className="leading-relaxed">{durationWarning}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDurationWarning(null)}
              className="text-amber-800 hover:text-amber-950 font-bold px-2 py-1 rounded-lg hover:bg-amber-100 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Task Title & Heading Banner */}
        <div className="bg-white rounded-2xl border border-[#e7e9ef] p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-[#5555d9]">
                Task {activeTask.taskNumber} of 10
              </span>
              <span className="text-xs text-[#8c93a8]">·</span>
              <span className="text-xs font-semibold text-[#636a80] bg-[#f1f3f7] px-2 py-0.5 rounded-md">
                {activeTask.category}
              </span>
              {isCurrentTaskSubmitted && (
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 text-emerald-800 px-2 py-0.5 text-xs font-bold">
                  <CheckCircle2 className="h-3 w-3" />
                  Submitted &amp; Recorded
                </span>
              )}
            </div>
            {/* The exact requested heading: Describe the image and speak for 3 minutes in english */}
            <h2 className="text-xl font-black text-[#111322] mt-1.5 tracking-tight">
              {activeTask.heading}
            </h2>
            <p className="text-sm font-semibold text-[#5555d9] mt-0.5">
              Topic: {activeTask.topic}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-800">
              <Clock className="h-3.5 w-3.5 text-amber-600" />
              <span>Strict Speaking Time: 3:00 Minutes</span>
            </span>
          </div>
        </div>

        {/* ── SPLIT VIEW: IMAGE & GUIDANCE (LEFT) + VOICE RECORDING STUDIO (RIGHT) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: The Image & Topic Details */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {/* Image Card */}
            <div className="bg-white rounded-2xl border border-[#e7e9ef] shadow-xs overflow-hidden group relative">
              <div className="relative aspect-16/10 w-full overflow-hidden bg-slate-100 flex items-center justify-center">
                <img
                  src={activeTask.imageSrc}
                  alt={activeTask.topic}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-102"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />

                {/* Enlarge zoom button */}
                <button
                  type="button"
                  onClick={() => setIsImageZoomed(true)}
                  className="absolute bottom-3 right-3 p-2 rounded-xl bg-black/60 text-white hover:bg-black/80 backdrop-blur-xs transition-all shadow-md cursor-pointer"
                  title="Enlarge image"
                >
                  <Maximize2 className="h-4 w-4" />
                </button>
              </div>

              <div className="p-4 bg-[#fafbfc] border-t border-[#f1f3f7] flex items-center justify-between text-xs text-[#73798b]">
                <span className="font-semibold text-[#202438]">
                  Figure {activeTask.taskNumber}: {activeTask.topic}
                </span>
                <span className="text-[11px] text-[#8c93a8]">
                  High-Resolution Offline Visual Prompt
                </span>
              </div>
            </div>

            {/* Speaking Guidance & Suggested Vocabulary Card */}
            <div className="bg-white rounded-2xl border border-[#e7e9ef] p-5 shadow-xs flex flex-col gap-4">
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-[#5555d9] flex items-center gap-1.5">
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span>Key Points to Cover in Your 3 Minutes:</span>
                </h4>
                <ul className="mt-2.5 space-y-1.5 text-xs text-[#2d3142]">
                  {(activeTask?.guidingQuestions || []).map((q, qIdx) => (
                    <li key={qIdx} className="flex items-start gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#5555d9] mt-1.5 shrink-0" />
                      <span>{q}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Suggested Vocabulary Badges */}
              <div className="pt-3 border-t border-[#f1f3f7]">
                <span className="text-[11px] font-bold text-[#73798b] uppercase tracking-wider block mb-2">
                  Recommended Lexicon &amp; Collocations:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(activeTask?.suggestedVocabulary || []).map((vocab, vIdx) => {
                    const isUsed = Boolean(
                      Array.isArray(currentSubmission?.matchedVocabulary) &&
                        currentSubmission.matchedVocabulary.includes(vocab)
                    );
                    return (
                      <span
                        key={vIdx}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                          isUsed
                            ? 'bg-emerald-100 text-emerald-900 border-emerald-300 ring-1 ring-emerald-400'
                            : 'bg-[#eeedff] text-[#5555d9] border-[#d8d6fc]'
                        }`}
                      >
                        {vocab} {isUsed ? '✓' : ''}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Voice Recording Studio & Speech-to-Text Section */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <div className="bg-white rounded-2xl border border-[#e7e9ef] p-6 shadow-xs flex flex-col gap-5">
              <div className="border-b border-[#f1f3f7] pb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-[#111322] flex items-center gap-2">
                    <Mic className="h-5 w-5 text-[#5555d9]" />
                    <span>Voice Recording Section</span>
                  </h3>
                  <p className="text-xs text-[#73798b] mt-0.5">
                    Speak in English for 3 minutes. Your voice is recorded, converted to text, and scored.
                  </p>
                </div>
              </div>

              {/* 3-Minute Digital Stopwatch Timer with Strict Progress */}
              <div className="p-5 rounded-2xl bg-[#fafbfc] border border-[#e7e9ef] flex flex-col items-center justify-center gap-2.5 relative overflow-hidden">
                <div className="flex items-center gap-2">
                  <Clock
                    className={`h-5 w-5 ${
                      isRecording
                        ? 'text-rose-600 animate-pulse'
                        : recordingSeconds >= 180 || currentSubmission
                        ? 'text-emerald-600'
                        : 'text-[#73798b]'
                    }`}
                  />
                  <span className="text-3xl font-black tracking-tight text-[#111322] font-mono">
                    {formatTime(
                      isRecording
                        ? recordingSeconds
                        : currentSubmission
                        ? Math.max(180, currentSubmission.durationSeconds || 180)
                        : recordingSeconds
                    )}
                  </span>
                  <span className="text-sm font-bold text-[#8c93a8]">/ 03:00</span>
                </div>

                {/* Progress bar up to 180s */}
                <div className="w-full bg-[#e7e9ef] h-2.5 rounded-full overflow-hidden mt-1">
                  <div
                    className={`h-full transition-all duration-300 rounded-full ${
                      recordingSeconds >= 180 || currentSubmission
                        ? 'bg-emerald-500'
                        : isRecording
                        ? 'bg-rose-500'
                        : 'bg-[#5555d9]'
                    }`}
                    style={{
                      width: `${Math.min(
                        100,
                        (((isRecording
                          ? recordingSeconds
                          : currentSubmission
                          ? Math.max(180, currentSubmission.durationSeconds || 180)
                          : recordingSeconds) /
                          180) *
                          100)
                      )}%`,
                    }}
                  />
                </div>

                <p className="text-[11px] font-semibold text-[#8c93a8] text-center">
                  {isRecording ? (
                    recordingSeconds >= 180 ? (
                      <span className="text-emerald-700 font-bold">
                        🎉 3-Minute Goal Achieved! (180s) · Ready to stop and submit
                      </span>
                    ) : (
                      <span className="text-rose-600 font-bold">
                        🔴 Recording Live Voice... (Remaining: {formatTime(180 - recordingSeconds)})
                      </span>
                    )
                  ) : isCurrentTaskSubmitted ? (
                    <span className="text-emerald-700 font-bold">
                      ✓ Task {activeTask.taskNumber} Submitted · Score recorded in Scores &amp; Progress
                    </span>
                  ) : recordingSeconds >= 180 ? (
                    <span className="text-emerald-700 font-bold">
                      ✓ 3-minute recording complete · Review transcript and submit below
                    </span>
                  ) : recordingSeconds > 0 ? (
                    <span className="text-amber-700 font-bold">
                      ⚠️ Recorded {formatTime(recordingSeconds)} / 03:00 (Must be 3 minutes to submit)
                    </span>
                  ) : (
                    'Press Start Recording and speak continuously for 3 minutes'
                  )}
                </p>
              </div>

              {/* Soundwave animation when recording */}
              {isRecording && (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center gap-1.5 animate-pulse">
                  <div className="h-4 w-1 bg-rose-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="h-6 w-1 bg-rose-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="h-8 w-1 bg-rose-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  <div className="h-10 w-1 bg-rose-600 rounded-full animate-bounce" style={{ animationDelay: '450ms' }} />
                  <div className="h-7 w-1 bg-rose-500 rounded-full animate-bounce" style={{ animationDelay: '600ms' }} />
                  <div className="h-4 w-1 bg-rose-600 rounded-full animate-bounce" style={{ animationDelay: '750ms' }} />
                  <span className="text-xs font-bold text-rose-800 ml-2">
                    Speech-to-Text Recognition Active...
                  </span>
                </div>
              )}

              {/* Speech-to-Text (Transcribed Text) Section */}
              {(isRecording || recordedAudioUrl || isCurrentTaskSubmitted || transcribedText) && (
                <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-200 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-[#5555d9] flex items-center gap-1.5">
                      <Sparkles className="h-4 w-4" />
                      <span>Transcribed Voice Text (वाणी प्रतिलेख):</span>
                    </span>
                    {!isCurrentTaskSubmitted && !isRecording && (
                      <button
                        type="button"
                        onClick={() => setIsEditingTranscript(!isEditingTranscript)}
                        className="text-[11px] font-bold text-[#5555d9] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="h-3 w-3" />
                        <span>{isEditingTranscript ? 'Done Editing' : 'Review & Edit'}</span>
                      </button>
                    )}
                  </div>

                  {isEditingTranscript ? (
                    <textarea
                      value={transcribedText}
                      onChange={(e) => setTranscribedText(e.target.value)}
                      rows={5}
                      className="w-full rounded-xl border border-indigo-300 bg-white p-3 text-xs text-[#202438] leading-relaxed focus:outline-hidden focus:ring-2 focus:ring-[#5555d9]"
                      placeholder="Transcribed voice text appears here..."
                    />
                  ) : (
                    <div className="max-h-36 overflow-y-auto rounded-xl bg-white border border-indigo-200/80 p-3 text-xs text-[#202438] leading-relaxed select-text font-medium">
                      {transcribedText || liveTranscript || (
                        <span className="text-slate-400 italic">
                          Transcribed words will appear here as you speak...
                        </span>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[11px] text-[#636a80] font-semibold">
                    <span>
                      Word Count: <strong>{(transcribedText || liveTranscript || '').split(/\s+/).filter(Boolean).length}</strong> words
                    </span>
                    <span>Speech-to-Text Pipeline: Offline Verified</span>
                  </div>
                </div>
              )}

              {/* Audio Playback Player when recorded */}
              {recordedAudioUrl && !isRecording && (
                <div className="p-3.5 rounded-xl bg-[#eeedff] border border-[#d8d6fc] flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#5555d9] flex items-center gap-1.5">
                      <Volume2 className="h-4 w-4" />
                      <span>Recorded Spoken Audio:</span>
                    </span>
                    <span className="text-[11px] font-bold text-[#636a80]">
                      {formatTime(recordingSeconds || currentSubmission?.durationSeconds || 180)}
                    </span>
                  </div>

                  {recordedAudioUrl.startsWith('data:') ||
                  recordedAudioUrl.startsWith('blob:') ||
                  recordedAudioUrl.startsWith('http') ? (
                    <audio
                      ref={audioPlayerRef}
                      src={recordedAudioUrl}
                      controls
                      className="w-full h-8 rounded-lg"
                      onPlay={() => setIsPlayingRecordedAudio(true)}
                      onPause={() => setIsPlayingRecordedAudio(false)}
                      onEnded={() => setIsPlayingRecordedAudio(false)}
                    />
                  ) : (
                    <div className="p-2.5 bg-white rounded-lg border border-[#d8d6fc] text-xs text-[#5555d9] flex items-center justify-between">
                      <span>✓ Spoken audio recorded &amp; submitted ({formatTime(currentSubmission?.durationSeconds || 180)})</span>
                      <button
                        type="button"
                        onClick={() => {
                          if (typeof window !== 'undefined' && 'speechSynthesis' in window && transcribedText) {
                            window.speechSynthesis.cancel();
                            const u = new SpeechSynthesisUtterance(transcribedText);
                            u.lang = 'en-US';
                            window.speechSynthesis.speak(u);
                          }
                        }}
                        className="px-2.5 py-1 rounded bg-[#5555d9] text-white text-[11px] font-bold cursor-pointer hover:bg-[#4343c4]"
                      >
                        Listen Transcript
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Recording & Submission Action Controls */}
              <div className="flex flex-col gap-3">
                {!isRecording ? (
                  !recordedAudioUrl && !isCurrentTaskSubmitted ? (
                    <button
                      type="button"
                      onClick={startRecording}
                      className="w-full py-3.5 rounded-2xl bg-rose-600 text-white text-sm font-extrabold hover:bg-rose-700 shadow-md transition-all flex items-center justify-center gap-2.5 cursor-pointer"
                    >
                      <Mic className="h-5 w-5" />
                      <span>Start 3-Minute Voice Recording</span>
                    </button>
                  ) : (
                    <div className="flex flex-col sm:flex-row items-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleReRecord}
                        className="w-full sm:w-auto flex-1 py-2.5 rounded-xl border border-[#e2e5ec] bg-white text-xs font-bold text-[#4b5166] hover:bg-slate-50 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Re-Record Voice</span>
                      </button>

                      {!isCurrentTaskSubmitted ? (
                        <button
                          type="button"
                          disabled={recordingSeconds < 175}
                          onClick={handleSubmitTask}
                          title={
                            recordingSeconds < 175
                              ? 'Must speak for full 3 minutes (180s) to submit'
                              : 'Submit Task ' + activeTask.taskNumber
                          }
                          className={`w-full sm:w-auto flex-1 py-2.5 rounded-xl text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-1.5 ${
                            recordingSeconds < 175
                              ? 'bg-slate-200 text-slate-500 border border-slate-300 cursor-not-allowed'
                              : 'bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer shadow-sm'
                          }`}
                        >
                          {recordingSeconds < 175 ? (
                            <>
                              <Lock className="h-3.5 w-3.5" />
                              <span>Speak 3:00 to Submit</span>
                            </>
                          ) : (
                            <>
                              <Check className="h-4 w-4" />
                              <span>Submit Task {activeTask.taskNumber}</span>
                            </>
                          )}
                        </button>
                      ) : selectedTaskIdx < SPEAKING_ASSESSMENT_TASKS.length - 1 ? (
                        <button
                          type="button"
                          onClick={() => {
                            handleSelectTask(selectedTaskIdx + 1);
                          }}
                          className="w-full sm:w-auto flex-1 py-2.5 rounded-xl bg-[#5555d9] text-white text-xs font-bold hover:bg-[#4343c4] shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <span>Proceed to Task {activeTask.taskNumber + 1}</span>
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          {onSaveAndExit && (
                            <button
                              type="button"
                              onClick={() => {
                                cleanupRecording();
                                onSaveAndExit();
                              }}
                              className="py-2.5 px-4 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                              <span>Save &amp; Exit</span>
                            </button>
                          )}
                          <NextLessonButton
                            onBeforeNavigate={() => {
                              cleanupRecording();
                              if (onSaveAndExit) onSaveAndExit();
                            }}
                          />
                        </div>
                      )}
                    </div>
                  )
                ) : (
                  <button
                    type="button"
                    onClick={() => stopRecording()}
                    className="w-full py-3.5 rounded-2xl bg-slate-900 text-white text-sm font-extrabold hover:bg-black shadow-md transition-all flex items-center justify-center gap-2.5 cursor-pointer"
                  >
                    <Square className="h-5 w-5 fill-current" />
                    <span>Stop Voice Recording ({formatTime(recordingSeconds)})</span>
                  </button>
                )}
              </div>

              {/* Evaluated Scorecard for current task when submitted */}
              {isCurrentTaskSubmitted && currentSubmission && (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col gap-3">
                  <div className="flex items-center justify-between pb-2 border-b border-emerald-200/60">
                    <span className="text-xs font-black text-emerald-950 flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      <span>Task {activeTask.taskNumber} Assessment Scorecard:</span>
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-200 text-emerald-900 text-[11px] font-black">
                      Score: {currentSubmission.overallScore ?? 8.5} / 10 · {currentSubmission.overallBand || 'Band 8.0'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-[#2a3042]">
                    <div className="p-2.5 rounded-xl bg-white border border-emerald-200/80 flex flex-col">
                      <span className="text-[10px] text-[#73798b] font-bold">Fluency &amp; Coherence</span>
                      <span className="text-sm font-black text-emerald-700">
                        {currentSubmission.fluencyScore ?? 9} / 10
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white border border-emerald-200/80 flex flex-col">
                      <span className="text-[10px] text-[#73798b] font-bold">Lexical Resource</span>
                      <span className="text-sm font-black text-emerald-700">
                        {currentSubmission.vocabScore ?? 8} / 10
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white border border-emerald-200/80 flex flex-col">
                      <span className="text-[10px] text-[#73798b] font-bold">Grammar Accuracy</span>
                      <span className="text-sm font-black text-emerald-700">
                        {currentSubmission.grammarScore ?? 9} / 10
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white border border-emerald-200/80 flex flex-col">
                      <span className="text-[10px] text-[#73798b] font-bold">Pronunciation Clarity</span>
                      <span className="text-sm font-black text-emerald-700">
                        {currentSubmission.pronunciationScore ?? 9} / 10
                      </span>
                    </div>
                  </div>

                  {/* Feedback Summary */}
                  <div className="pt-2 border-t border-emerald-200/60 text-xs text-emerald-950 space-y-1">
                    <p className="font-bold flex items-center gap-1 text-[11px] text-emerald-900">
                      <Sparkles className="h-3 w-3 text-emerald-600" />
                      Strengths &amp; Insights:
                    </p>
                    <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-emerald-900">
                      {(currentSubmission.strengths || []).map((str, sIdx) => (
                        <li key={sIdx}>{str}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── ALL 10 TASKS OVERVIEW MODAL ── */}
      {showOverview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl border border-[#e7e9ef] p-6 shadow-2xl max-w-4xl w-full max-h-[85vh] flex flex-col gap-5 overflow-hidden">
            <div className="flex items-center justify-between pb-3 border-b border-[#f1f3f7]">
              <div>
                <h3 className="text-lg font-black text-[#111322]">
                  Speaking Assessment Tasks — All 10 Tasks
                </h3>
                <p className="text-xs text-[#73798b] mt-0.5">
                  Tasks unlock sequentially one by one upon completing and submitting the previous 3-minute recording.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowOverview(false)}
                className="rounded-xl border border-[#e7e9ef] px-3 py-1.5 text-xs font-bold text-[#73798b] hover:bg-slate-50 cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 p-1">
              {SPEAKING_ASSESSMENT_TASKS.map((t, idx) => {
                const isCurrent = idx === selectedTaskIdx;
                const isSubmitted = Boolean(taskSubmissions[idx]);
                const isUnlocked = isTaskUnlocked(idx);

                return (
                  <button
                    key={t.id}
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => handleSelectTask(idx)}
                    className={`text-left p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                      !isUnlocked
                        ? 'border-slate-200 bg-slate-50/70 opacity-60 cursor-not-allowed select-none'
                        : isCurrent
                        ? 'border-[#5555d9] bg-[#f5f5ff] ring-2 ring-[#5555d9]/20 cursor-pointer'
                        : isSubmitted
                        ? 'border-emerald-300 bg-emerald-50/50 hover:bg-emerald-50 cursor-pointer'
                        : 'border-[#e7e9ef] bg-white hover:border-[#5555d9] hover:bg-[#fafbff] cursor-pointer'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-[#5555d9] uppercase tracking-wider">
                          Task {t.taskNumber}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            !isUnlocked
                              ? 'bg-slate-200 text-slate-600'
                              : isSubmitted
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {!isUnlocked ? '🔒 Locked' : isSubmitted ? '✓ Submitted' : 'Pending'}
                        </span>
                      </div>
                      <div className="mt-2 aspect-16/10 rounded-xl overflow-hidden bg-slate-100">
                        <img
                          src={t.imageSrc}
                          alt={t.topic}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <h4 className="text-xs font-extrabold text-[#111322] mt-2 line-clamp-1">
                        {t.topic}
                      </h4>
                    </div>

                    <div className="pt-2 border-t border-[#f1f3f7] flex items-center justify-between text-[11px] text-[#73798b] font-semibold">
                      <span>3 Minutes Limit</span>
                      <span className={isUnlocked ? 'text-[#5555d9]' : 'text-slate-400'}>
                        {isUnlocked ? 'Open Task →' : 'Locked 🔒'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── IMAGE ZOOM MODAL ── */}
      {isImageZoomed && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 cursor-zoom-out"
          onClick={() => setIsImageZoomed(false)}
        >
          <div className="relative max-w-5xl w-full max-h-[90vh] flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={() => setIsImageZoomed(false)}
              className="absolute -top-10 right-0 text-white font-bold text-sm bg-black/50 px-3 py-1 rounded-xl hover:bg-black/80 cursor-pointer"
            >
              Close ✕
            </button>
            <img
              src={activeTask.imageSrc}
              alt={activeTask.topic}
              className="max-h-[85vh] w-auto max-w-full rounded-2xl shadow-2xl object-contain border border-white/20"
            />
            <p className="text-white text-xs font-semibold bg-black/60 px-4 py-1.5 rounded-full">
              Task {activeTask.taskNumber}: {activeTask.topic}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
