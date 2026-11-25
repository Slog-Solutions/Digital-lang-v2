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
  Edit3,
  Mic,
  Square,
  Users,
  MessageSquare,
  HelpCircle,
  Headphones,
  ChevronRight,
  TrendingUp,
  Bookmark,
  CheckCheck,
  Eye,
  Sliders,
  Radio,
  FileText,
} from 'lucide-react';
import {
  PRESENTATION_B2_DATA,
  type UsefulPhrase,
  type PresentationQuizMCQ,
  type ArrangeSentenceItem,
  type TranslationPracticeItem,
  type PresentationTopicOption,
} from './presentationB2Data';
import { studentTelemetry } from '../../lib/student-telemetry';
import {
  recordExerciseAttempt,
  getActiveLessonDurationSeconds,
  formatDurationCompact,
  buildWrittenSubmissionDetails,
  type ExerciseAttemptError,
  type WrittenTaskSubmissionDetails,
} from './resultTracker';
import type { GrammarIssue } from './grammarCheckerEngine';

interface PresentationLessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  lessonTitle?: string;
  studentId?: string;
  studentName?: string;
}

export function PresentationLessonView({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  lessonTitle = 'Presentations',
  studentId,
  studentName,
}: PresentationLessonViewProps) {
  // ── Speech Synthesis State ──
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [currentAudioText, setCurrentAudioText] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<0.75 | 1 | 1.25>(1);

  // ── Video State ──
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);

  // ── Exercise 1: Fill in Blanks State ──
  const [ex1Answers, setEx1Answers] = useState<Record<number, 'A' | 'B' | 'C'>>({});
  const [ex1Submitted, setEx1Submitted] = useState<boolean>(false);

  // ── Exercise 2: Arrange Sentences State ──
  // Current user order: list of sentence IDs
  const [arrangedOrder, setArrangedOrder] = useState<number[]>([]);
  const [ex2Submitted, setEx2Submitted] = useState<boolean>(false);
  const [ex2IsCorrect, setEx2IsCorrect] = useState<boolean>(false);

  // ── Exercise 3: Translation Reveal State ──
  const [revealedTranslations, setRevealedTranslations] = useState<Record<number, boolean>>({});

  // ── Exercise 4: Presentation Studio State ──
  const [selectedTopicId, setSelectedTopicId] = useState<number>(4); // Importance of Education
  const [greetingText, setGreetingText] = useState<string>('');
  const [introText, setIntroText] = useState<string>('');
  const [mainPointsText, setMainPointsText] = useState<string>('');
  const [exampleText, setExampleText] = useState<string>('');
  const [conclusionText, setConclusionText] = useState<string>('');
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [hasSubmittedPresentation, setHasSubmittedPresentation] = useState<boolean>(false);
  const [ex4Evaluation, setEx4Evaluation] = useState<{
    totalScore: number;
    structureScore: number;
    relevanceScore: number;
    grammarScore: number;
    relevanceStatus: 'Relevant Presentation' | 'Partially Relevant' | 'Not Relevant to Presentation';
    grammarAccuracy: number;
    grammarIssues: GrammarIssue[];
    correctedText: string;
    mistakes: string[];
    writtenSubmission: WrittenTaskSubmissionDetails;
    errors: ExerciseAttemptError[];
  } | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const combinedRecordedRef = useRef<boolean>(false);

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

  const allFourExercisesCompleted =
    ex1Submitted &&
    ex2Submitted &&
    PRESENTATION_B2_DATA.exercise3Translations.every((item) =>
      Boolean(revealedTranslations[item.id])
    ) &&
    hasSubmittedPresentation;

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

  // ── Speech Synthesis Helper ──
  const stopAudio = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAudio(false);
    setCurrentAudioText(null);
  };

  const speakText = (text: string, rate: number = audioSpeed) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    if (isPlayingAudio && currentAudioText === text) {
      setIsPlayingAudio(false);
      setCurrentAudioText(null);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = rate;

    const voices = window.speechSynthesis.getVoices();
    const naturalVoice =
      voices.find(
        (v) =>
          (v.lang.startsWith('en-US') || v.lang.startsWith('en-GB') || v.lang.startsWith('en')) &&
          (v.name.includes('Natural') ||
            v.name.includes('Neural') ||
            v.name.includes('Google') ||
            v.name.includes('Samantha'))
      ) || voices.find((v) => v.lang.startsWith('en'));

    if (naturalVoice) {
      utterance.voice = naturalVoice;
    }

    utterance.onend = () => {
      setIsPlayingAudio(false);
      setCurrentAudioText(null);
    };
    utterance.onerror = () => {
      setIsPlayingAudio(false);
      setCurrentAudioText(null);
    };

    setCurrentAudioText(text);
    setIsPlayingAudio(true);
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    return () => {
      stopAudio();
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    };
  }, []);

  // ── Video Controls ──
  const toggleVideoPlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play().then(() => setIsVideoPlaying(true)).catch(() => {});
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
    videoRef.current.play().then(() => setIsVideoPlaying(true)).catch(() => {});
  };

  // ── Exercise 1 Handlers ──
  const handleSelectEx1 = (qId: number, key: 'A' | 'B' | 'C') => {
    if (ex1Submitted) return;
    setEx1Answers((prev) => ({ ...prev, [qId]: key }));
  };

  const handleSubmitEx1 = () => {
    setEx1Submitted(true);

    let score = 0;
    PRESENTATION_B2_DATA.exercise1MCQs.forEach((q) => {
      if (ex1Answers[q.id] === q.correctKey) score++;
    });

    try {
      studentTelemetry.log({
        kind: 'TEST_FINISH',
        title: 'Presentation Skills: Exercise 1 Fill in Blanks',
        category: 'Presentation Skills',
        score,
        total: PRESENTATION_B2_DATA.exercise1MCQs.length,
        percentage: Math.round((score / PRESENTATION_B2_DATA.exercise1MCQs.length) * 100),
        payload: {
          score,
          totalQuestions: PRESENTATION_B2_DATA.exercise1MCQs.length,
          studentId: studentId || 'anonymous',
          studentName: studentName || 'Student',
        },
      });
    } catch {
      // ignore
    }
  };

  const handleResetEx1 = () => {
    setEx1Answers({});
    setEx1Submitted(false);
    combinedRecordedRef.current = false;
  };

  const ex1Score = useMemo(() => {
    if (!ex1Submitted) return 0;
    return PRESENTATION_B2_DATA.exercise1MCQs.filter((q) => ex1Answers[q.id] === q.correctKey).length;
  }, [ex1Submitted, ex1Answers]);

  // ── Exercise 2 Handlers (Arrange sentences) ──
  const ex2TargetOrder = [2, 3, 4, 5, 1];

  const handleToggleSentenceInArrangement = (id: number) => {
    if (ex2Submitted) return;
    setArrangedOrder((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  const ex2Score = useMemo(() => {
    if (!ex2Submitted) return 0;
    return ex2TargetOrder.filter((targetId, idx) => arrangedOrder[idx] === targetId).length;
  }, [ex2Submitted, arrangedOrder]);

  const handleSubmitEx2 = () => {
    // Correct order: 2, 3, 4, 5, 1 (1 mark per correctly placed sentence, total 5)
    const matchedCount = ex2TargetOrder.filter((val, idx) => arrangedOrder[idx] === val).length;
    const isCorrect = matchedCount === ex2TargetOrder.length;

    setEx2IsCorrect(isCorrect);
    setEx2Submitted(true);

    try {
      studentTelemetry.log({
        kind: 'TEST_FINISH',
        title: 'Presentation Skills: Exercise 2 Sentence Sequencing',
        category: 'Presentation Skills',
        score: matchedCount,
        total: 5,
        percentage: Math.round((matchedCount / 5) * 100),
        payload: {
          isCorrect,
          score: matchedCount,
          userOrder: arrangedOrder,
          studentId: studentId || 'anonymous',
          studentName: studentName || 'Student',
        },
      });
    } catch {
      // ignore
    }
  };

  const handleResetEx2 = () => {
    setArrangedOrder([]);
    setEx2Submitted(false);
    setEx2IsCorrect(false);
    combinedRecordedRef.current = false;
  };

  // ── Exercise 3 Handlers (Translation reveal) ──
  const toggleRevealTranslation = (id: number) => {
    setRevealedTranslations((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // ── Exercise 4: Voice Recording & Studio Handlers ──
  const startRecording = async () => {
    if (isRecording) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);

      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch {
      alert('Microphone access unavailable or denied. You can still type your presentation delivery!');
    }
  };

  const stopRecording = () => {
    if (!isRecording) return;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach((t) => t.stop());
    }
    if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    setIsRecording(false);
  };

  const evaluatePresentationStudio = () => {
    const currentTopic =
      PRESENTATION_B2_DATA.exercise4Topics.find((t) => t.id === selectedTopicId) ||
      PRESENTATION_B2_DATA.exercise4Topics[0];

    const sections = [
      { label: '1. Greeting', text: greetingText.trim() },
      { label: '2. Self & Topic Introduction', text: introText.trim() },
      { label: '3. Main Points', text: mainPointsText.trim() },
      { label: '4. Real-life Example', text: exampleText.trim() },
      { label: '5. Conclusion & Thank You', text: conclusionText.trim() },
    ];

    const combinedText = sections
      .map((s) => s.text)
      .filter(Boolean)
      .join('\n');

    const words = combinedText
      .toLowerCase()
      .replace(/[^a-z0-9\s']/g, ' ')
      .split(/\s+/)
      .filter(Boolean);

    const hasGibberish =
      words.length > 0 &&
      (words.some((w) => /(.)\1{3,}/.test(w)) ||
        words.filter((w) => w.length >= 4 && !/[aeiouy]/i.test(w)).length > Math.max(1, words.length * 0.25));

    const mistakes: string[] = [];

    // 1. Structure & Stage Completeness (Max 3 marks)
    const countWords = (str: string) =>
      str
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;

    const greetingWords = countWords(greetingText);
    const introWords = countWords(introText);
    const mainWords = countWords(mainPointsText);
    const exampleWords = countWords(exampleText);
    const conclusionWords = countWords(conclusionText);

    let completedStages = 0;
    if (greetingWords >= 2) completedStages += 1;
    else mistakes.push('Greeting is missing or too short (expected an audience greeting like "Good morning, everyone.").');

    if (introWords >= 4) completedStages += 1;
    else mistakes.push('Self & Topic Introduction is missing or too brief (introduce yourself and your topic).');

    if (mainWords >= 10) completedStages += 1;
    else mistakes.push('Main Points section is too short (include at least 2-3 clear sentences explaining your topic).');

    if (exampleWords >= 4) completedStages += 1;
    else mistakes.push('Real-life Example is missing or too brief (add a concrete example).');

    if (conclusionWords >= 3) completedStages += 1;
    else mistakes.push('Conclusion & Thank You is missing or too brief (summarize and thank the audience).');

    const structureScore =
      words.length < 6 || hasGibberish
        ? 0
        : Number(((completedStages / 5) * 3).toFixed(1));

    // 2. Presentation & Topic Relevance (Max 4 marks)
    const topicKeywordMap: Record<number, string[]> = {
      1: ['daily', 'routine', 'morning', 'wake', 'study', 'college', 'school', 'exercise', 'evening', 'night', 'sleep', 'schedule', 'time', 'habit'],
      2: ['college', 'campus', 'teacher', 'professor', 'student', 'library', 'classroom', 'lab', 'friend', 'study', 'education', 'subject', 'exam', 'learn'],
      3: ['teacher', 'sir', 'madam', 'inspire', 'teach', 'explain', 'kind', 'knowledge', 'student', 'class', 'subject', 'help', 'respect', 'learn'],
      4: ['education', 'learn', 'knowledge', 'skill', 'career', 'school', 'college', 'future', 'society', 'success', 'literacy', 'grow', 'study'],
      5: ['social', 'media', 'platform', 'connect', 'share', 'information', 'news', 'privacy', 'addiction', 'distraction', 'online', 'internet', 'benefit', 'disadvantage'],
      6: ['communication', 'speak', 'listen', 'express', 'confidence', 'body', 'language', 'team', 'career', 'interview', 'clear', 'audience', 'skill'],
      7: ['artificial', 'intelligence', 'ai', 'machine', 'automation', 'data', 'technology', 'job', 'risk', 'privacy', 'benefit', 'future', 'smart'],
      8: ['technology', 'job', 'work', 'future', 'automation', 'digital', 'skill', 'remote', 'career', 'industry', 'software', 'computer', 'adapt'],
    };

    const titleKeywords = currentTopic.titleEnglish
      .toLowerCase()
      .replace(/[^a-z\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !['with', 'from', 'your', 'about', 'importance'].includes(w));
    const expectedTopicKeywords = Array.from(
      new Set([...(topicKeywordMap[currentTopic.id] || []), ...titleKeywords])
    );

    const lowerCombined = combinedText.toLowerCase();
    const greetingValid = /\b(good\s+(morning|afternoon|evening)|hello|hi|respected|everyone|friends|teachers|audience|ladies|gentlemen)\b/i.test(greetingText);
    const introValid = /\b(my name|i am|i'm|today|talk about|speak about|present|presentation|topic)\b/i.test(introText);
    const mainValid = mainWords >= 10 && /\b(first|second|third|another|next|moreover|important|point|because|also|helps|makes|gives|is|are)\b/i.test(mainPointsText);
    const exampleValid = exampleWords >= 4 && /\b(example|instance|such as|like|consider|real|imagine|suppose|student|person|people|daily|life)\b/i.test(exampleText);
    const conclusionValid = /\b(conclude|conclusion|summary|summarize|finally|thank|thanks|attention|listening|end)\b/i.test(conclusionText);

    const presentationStageMatches = [greetingValid, introValid, mainValid, exampleValid, conclusionValid].filter(Boolean).length;
    const topicHits = expectedTopicKeywords.filter((kw) => lowerCombined.includes(kw));

    if (greetingWords >= 2 && !greetingValid) {
      mistakes.push('Greeting does not sound like a formal/courteous presentation greeting (e.g., "Good morning, respected teachers and friends.").');
    }
    if (introWords >= 4 && !introValid) {
      mistakes.push('Introduction should clearly state your name and presentation topic (e.g., "My name is... Today I am going to talk about...").');
    }
    if (exampleWords >= 4 && !exampleValid) {
      mistakes.push('Example section should clearly introduce a real-life example (e.g., "For example, consider...").');
    }
    if (conclusionWords >= 3 && !conclusionValid) {
      mistakes.push('Conclusion should wrap up the presentation and thank the audience.');
    }
    if (words.length >= 10 && topicHits.length === 0) {
      mistakes.push(`Sentences do not appear relevant to the selected topic "${currentTopic.titleEnglish}".`);
    }

    let relevanceScore = 0;
    if (words.length >= 12 && !hasGibberish) {
      const stagePart = (presentationStageMatches / 5) * 2.5;
      const topicPart = topicHits.length >= 3 ? 1.5 : topicHits.length >= 1 ? 0.8 : 0;
      relevanceScore = Math.min(4, Number((stagePart + topicPart).toFixed(1)));
    } else if (hasGibberish) {
      mistakes.push('Submitted text appears to contain meaningless or non-sentence words.');
    }

    const relevanceStatus: 'Relevant Presentation' | 'Partially Relevant' | 'Not Relevant to Presentation' =
      relevanceScore >= 3
        ? 'Relevant Presentation'
        : relevanceScore >= 1.5
          ? 'Partially Relevant'
          : 'Not Relevant to Presentation';

    // 3. Grammar, Spelling & Mechanics (Max 3 marks)
    const writtenDetails = buildWrittenSubmissionDetails({
      taskType: 'B2 Presentation Studio',
      prompt: `Prepare a 5-part presentation on: ${currentTopic.titleEnglish}`,
      submittedText: combinedText || 'No presentation text provided.',
      rubricBreakdown: [
        { label: 'Structure & 5 Stages', score: Math.round(structureScore), maxScore: 3 },
        { label: 'Presentation & Topic Relevance', score: Math.round(relevanceScore), maxScore: 4 },
      ],
      extraImprovements: mistakes,
    });

    const grammarReport = writtenDetails.report;
    let grammarScore = 0;
    if (words.length >= 10 && !hasGibberish) {
      const rawGrammar = (grammarReport.accuracyPercentage / 100) * 3;
      const issuePenalty = Math.min(1.5, grammarReport.issues.length * 0.2);
      grammarScore = Math.max(0, Number(Math.max(0, rawGrammar - issuePenalty * 0.4).toFixed(1)));
    }

    const totalScore = Math.min(
      10,
      Math.max(0, Math.round(structureScore + relevanceScore + grammarScore))
    );

    return {
      totalScore,
      structureScore: Math.round(structureScore * 10) / 10,
      relevanceScore: Math.round(relevanceScore * 10) / 10,
      grammarScore: Math.round(grammarScore * 10) / 10,
      relevanceStatus,
      grammarAccuracy: words.length < 6 || hasGibberish ? 0 : grammarReport.accuracyPercentage,
      grammarIssues: grammarReport.issues,
      correctedText: grammarReport.correctedText,
      mistakes,
      writtenSubmission: writtenDetails.writtenSubmission,
      errors: writtenDetails.errors,
      totalWords: words.length,
      topicTitle: currentTopic.titleEnglish,
    };
  };

  const handleSubmitPresentation = () => {
    stopRecording();
    const evaluation = evaluatePresentationStudio();
    setEx4Evaluation(evaluation);
    setHasSubmittedPresentation(true);

    try {
      studentTelemetry.log({
        kind: 'TEST_FINISH',
        title: `Presentation Studio Delivery: ${evaluation.topicTitle}`,
        category: 'Presentation Skills',
        score: evaluation.totalScore,
        total: 10,
        percentage: Math.round((evaluation.totalScore / 10) * 100),
        payload: {
          score: evaluation.totalScore,
          totalWords: evaluation.totalWords,
          recordingSeconds,
          topicId: selectedTopicId,
          relevanceStatus: evaluation.relevanceStatus,
          grammarAccuracy: evaluation.grammarAccuracy,
          studentId: studentId || 'anonymous',
          studentName: studentName || 'Student',
        },
      });
    } catch {
      // ignore
    }
  };

  const handleResetPresentation = () => {
    stopRecording();
    setGreetingText('');
    setIntroText('');
    setMainPointsText('');
    setExampleText('');
    setConclusionText('');
    setRecordingSeconds(0);
    setHasSubmittedPresentation(false);
    setEx4Evaluation(null);
    combinedRecordedRef.current = false;
  };

  const handleSubmitAllExercises = () => {
    handleSubmitEx1();
    handleSubmitEx2();
    handleSubmitPresentation();
  };

  const handleResetAllExercises = () => {
    handleResetEx1();
    handleResetEx2();
    handleResetPresentation();
  };

  const ex1ReadyCount = Object.keys(ex1Answers).length;
  const ex1TotalCount = PRESENTATION_B2_DATA.exercise1MCQs.length;
  const ex2ReadyCount = arrangedOrder.length;
  const ex3RevealedCount = PRESENTATION_B2_DATA.exercise3Translations.filter((item) =>
    Boolean(revealedTranslations[item.id])
  ).length;
  const ex3TotalCount = PRESENTATION_B2_DATA.exercise3Translations.length;
  const canSubmitAllExercises =
    ex1ReadyCount === ex1TotalCount &&
    ex2ReadyCount === 5 &&
    ex3RevealedCount === ex3TotalCount;

  useEffect(() => {
    if (!ex1Submitted || !ex2Submitted || !hasSubmittedPresentation || !ex4Evaluation) return;
    if (combinedRecordedRef.current) return;
    combinedRecordedRef.current = true;

    const combinedScore = ex1Score + ex2Score + ex4Evaluation.totalScore;
    const combinedTotal = 20;
    const combinedPct = Math.round((combinedScore / combinedTotal) * 100);

    const ex1Errors: ExerciseAttemptError[] = PRESENTATION_B2_DATA.exercise1MCQs
      .filter((q) => ex1Answers[q.id] !== q.correctKey)
      .map((q) => ({
        prompt: `Ex 1 Q${q.questionNumber}: ${q.sentencePrompt}`,
        given: ex1Answers[q.id] || 'Not answered',
        correct: q.correctKey,
        section: 'Exercise 1: Fill in the Blanks',
        explanation: q.explanation,
      }));

    const ex2Errors: ExerciseAttemptError[] = ex2TargetOrder
      .map((targetId, idx) => {
        if (arrangedOrder[idx] === targetId) return null;
        const givenItem = PRESENTATION_B2_DATA.exercise2Sentences.find((s) => s.id === arrangedOrder[idx]);
        const expectedItem = PRESENTATION_B2_DATA.exercise2Sentences.find((s) => s.id === targetId);
        return {
          prompt: `Ex 2 Position #${idx + 1}`,
          given: givenItem?.text || 'Not placed',
          correct: expectedItem?.text || '',
          section: 'Exercise 2: Sequence Arrangement',
          explanation: `Position ${idx + 1} should be "${expectedItem?.text}".`,
        };
      })
      .filter(Boolean) as ExerciseAttemptError[];

    const ex4RelevanceErrors: ExerciseAttemptError[] = ex4Evaluation.mistakes.map((m, idx) => ({
      prompt: `Ex 4 Presentation Check #${idx + 1}`,
      given: 'Submitted presentation text',
      correct: 'Follow 5-part presentation structure & topic relevance',
      section: 'Exercise 4: Presentation Studio',
      explanation: m,
    }));

    recordExerciseAttempt({
      spaceId: '05_level_b2_upper_intermediate',
      spaceName: 'Level B2 Upper Intermediate',
      unitName: 'Presentations',
      topicName: 'Presentations (Combined: Ex 1 + Ex 2 + Ex 4)',
      category: 'Presentation Skills',
      score: combinedScore,
      total: combinedTotal,
      percentage: combinedPct,
      difficulty: 'B2 Upper-Intermediate',
      cefrLevel: 'B2',
      timeSpentSeconds: liveLessonSeconds,
      weakAreas: [
        ...(ex1Score < 5 ? [`Exercise 1 Fill in the Blanks (${ex1Score}/5)`] : []),
        ...(ex2Score < 5 ? [`Exercise 2 Sequencing (${ex2Score}/5)`] : []),
        ...ex4Evaluation.mistakes.slice(0, 4),
      ],
      recommendations:
        combinedPct >= 80
          ? 'Strong combined performance across presentation phrases, sequencing, and structured delivery.'
          : 'Review presentation transitions, logical sequencing, and grammar accuracy in your 5-part delivery.',
      teacherNotes: `Combined Presentations Result: ${combinedScore}/${combinedTotal} (${combinedPct}%) — Ex 1: ${ex1Score}/5, Ex 2: ${ex2Score}/5, Ex 4: ${ex4Evaluation.totalScore}/10 (${ex4Evaluation.relevanceStatus}, Grammar ${ex4Evaluation.grammarAccuracy}%).`,
      errors: [...ex1Errors, ...ex2Errors, ...ex4RelevanceErrors, ...ex4Evaluation.errors],
      writtenSubmission: ex4Evaluation.writtenSubmission,
    });
  }, [
    ex1Submitted,
    ex2Submitted,
    hasSubmittedPresentation,
    ex4Evaluation,
    ex1Score,
    ex2Score,
    ex1Answers,
    arrangedOrder,
    liveLessonSeconds,
  ]);

  const selectedTopic =
    PRESENTATION_B2_DATA.exercise4Topics.find((t) => t.id === selectedTopicId) ||
    PRESENTATION_B2_DATA.exercise4Topics[0];

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-[#f8f9fb] pb-24 text-[#202438]">
      {/* ── TOP STICKY BAR ── */}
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
                {PRESENTATION_B2_DATA.level}
              </span>
              <h1 className="text-sm font-bold text-[#202438]">
                {PRESENTATION_B2_DATA.title}
              </h1>
              <span className="text-xs text-[#73798b]">
                ({PRESENTATION_B2_DATA.hindiTitle})
              </span>
            </div>
          </div>
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-3">
          {/* Active lesson duration */}
          <div className="flex items-center gap-1.5 rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] px-3 py-1.5 text-xs font-bold text-[#202438]">
            <Clock3 className="h-3.5 w-3.5 text-[#5555d9]" />
            <span>Lesson Time: {formatDurationCompact(liveLessonSeconds)}</span>
          </div>

          {/* Audio speed toggle */}
          <div className="flex items-center gap-1 rounded-xl border border-[#e2e4ea] bg-[#f8f9fb] p-1 text-xs">
            <Volume2 className="h-3.5 w-3.5 text-[#73798b] ml-1" />
            <span className="text-[11px] font-medium text-[#73798b] mr-1">Speed:</span>
            {([0.75, 1, 1.25] as const).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => setAudioSpeed(spd)}
                className={`rounded-lg px-2 py-0.5 text-[11px] font-bold transition-all cursor-pointer ${
                  audioSpeed === spd
                    ? 'bg-[#5555d9] text-white shadow-xs'
                    : 'text-[#50576b] hover:text-[#202438]'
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
              className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-1 text-xs font-bold text-red-600 hover:bg-red-100 transition-all animate-pulse cursor-pointer"
            >
              <VolumeX className="h-3.5 w-3.5" />
              <span>Stop Audio</span>
            </button>
          )}

          <a
            href="#exercises-section"
            className="flex items-center gap-1.5 rounded-xl bg-[#5555d9] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#4343c4] transition-all cursor-pointer"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Practice Exercises (4 Parts)</span>
          </a>
        </div>
      </div>

      <div className="mx-auto max-w-6xl space-y-8 px-6 pt-6">
        {/* ── HERO BANNER ── */}
        <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#1a233d] via-[#242b54] to-[#393466] p-6 text-white shadow-xl">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur-md text-indigo-200">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                <span>B2 Upper Intermediate • Executive Public Speaking & Slide Delivery</span>
              </div>
              <h2 className="text-2xl font-black tracking-tight text-white md:text-3xl">
                {PRESENTATION_B2_DATA.title}{' '}
                <span className="text-lg font-bold text-indigo-200">
                  ({PRESENTATION_B2_DATA.hindiTitle})
                </span>
              </h2>
              <p className="text-sm font-medium text-indigo-100/90 leading-relaxed">
                {PRESENTATION_B2_DATA.subtitle}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-indigo-200/80">
                <span className="flex items-center gap-1.5">
                  <Sliders className="h-4 w-4 text-emerald-400" />
                  3-Part Layout & 21 Phrases
                </span>
                <span className="flex items-center gap-1.5">
                  <Eye className="h-4 w-4 text-amber-400" />
                  7 Core Stage Skills & Do's/Don'ts
                </span>
                <span className="flex items-center gap-1.5">
                  <Mic className="h-4 w-4 text-cyan-400" />
                  Presentation Studio & 4 Exercises
                </span>
              </div>
            </div>

            {/* Quick jump anchor card */}
            <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-md border border-white/10 text-center shrink-0">
              <div className="text-xs uppercase font-bold text-indigo-200 tracking-wider">
                Interactive Practice
              </div>
              <div className="text-3xl font-black text-amber-300 mt-1">4 Exercises</div>
              <div className="text-[11px] text-indigo-100/80 mt-0.5">MCQ • Sequence • Translate • Studio</div>
              <a
                href="#exercises-section"
                className="mt-3 block rounded-xl bg-white px-4 py-1.5 text-xs font-bold text-[#202438] hover:bg-indigo-50 transition-all cursor-pointer"
              >
                Go to Exercises
              </a>
            </div>
          </div>
        </div>

        {/* ── SECTION 0: VIDEO MASTERCLASS PLACEHOLDER ── */}
        <div className="overflow-hidden rounded-2xl border border-[#e2e4ea] bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-[#e2e4ea] px-5 py-3.5 bg-[#fafbfd]">
            <div className="flex items-center gap-2.5">
              <div className="rounded-lg bg-[#5555d9]/10 p-2 text-[#5555d9]">
                <VideoIcon className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#202438]">
                  {PRESENTATION_B2_DATA.video.title}
                </h3>
                <p className="text-xs text-[#73798b]">
                  {PRESENTATION_B2_DATA.video.description}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-[#5555d9] border border-indigo-100">
              Masterclass Video
            </span>
          </div>

          <div className="relative aspect-video w-full bg-[#12131a] overflow-hidden">
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              src={PRESENTATION_B2_DATA.video.primarySrc}
              onTimeUpdate={handleVideoTimeUpdate}
              onEnded={() => setIsVideoPlaying(false)}
            />

            {!isVideoPlaying && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 backdrop-blur-xs transition-all">
                <button
                  type="button"
                  onClick={toggleVideoPlay}
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-[#5555d9] text-white shadow-xl hover:scale-110 hover:bg-[#4343c4] transition-all cursor-pointer"
                >
                  <Play className="h-7 w-7 ml-1" />
                </button>
                <p className="mt-3 text-xs font-semibold text-white/90">
                  Click to Play Presentation Masterclass
                </p>
              </div>
            )}

            {/* Video Controls bar */}
            <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/80 via-black/40 to-transparent p-4 flex items-center gap-3 text-white">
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

        {/* ── SECTION 1 & 2: WHAT IS A PRESENTATION & PURPOSE ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Section 1: Definition */}
          <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-sm space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#f0f1f5]">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-[#5555d9]" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#5555d9]">
                    1. What is a Presentation? (प्रेजेंटेशन क्या है?)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => speakText(PRESENTATION_B2_DATA.definition.english)}
                  className="text-[#5555d9] hover:underline text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Listen
                </button>
              </div>

              <div className="rounded-xl border border-indigo-100 bg-[#fbfbff] p-3.5">
                <span className="text-[10px] font-bold uppercase text-[#5555d9] tracking-wider block">
                  English:
                </span>
                <p className="text-xs text-[#202438] font-semibold leading-relaxed mt-0.5">
                  {PRESENTATION_B2_DATA.definition.english}
                </p>
              </div>

              <div className="rounded-xl border border-amber-100 bg-[#fffdf8] p-3.5">
                <span className="text-[10px] font-bold uppercase text-amber-800 tracking-wider block">
                  हिंदी में समझें:
                </span>
                <p className="text-xs text-[#4a3b1a] font-medium leading-relaxed mt-0.5">
                  {PRESENTATION_B2_DATA.definition.hindi}
                </p>
              </div>

              {/* Examples */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[10px] font-black uppercase text-[#73798b] tracking-wider block">
                  Examples (उदाहरण):
                </span>
                {PRESENTATION_B2_DATA.definition.examples.map((ex, idx) => (
                  <div key={idx} className="rounded-lg bg-[#fafbfd] border border-[#f0f1f5] p-2 text-xs">
                    <p className="font-bold text-[#202438]">{ex.english}</p>
                    <p className="text-[11px] text-[#73798b] mt-0.5">{ex.hindi}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Section 2: Purpose */}
          <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-sm space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-[#f0f1f5]">
                <Sparkles className="h-4 w-4 text-[#5555d9]" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#5555d9]">
                  2. Purpose of a Presentation (प्रेजेंटेशन का उद्देश्य)
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {PRESENTATION_B2_DATA.purposes.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-xl border border-[#e2e4ea] bg-[#fafbfd] p-3 hover:border-[#5555d9] transition-all flex items-start gap-2.5"
                  >
                    <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#5555d9]/10 text-[10px] font-black text-[#5555d9] shrink-0 mt-0.5">
                      {p.id}
                    </span>
                    <div>
                      <p className="text-xs font-bold text-[#202438]">{p.english}</p>
                      <p className="text-[11px] text-[#73798b] mt-0.5">{p.hindi}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-purple-50/70 p-3 border border-purple-100">
              <p className="text-xs font-bold text-purple-900">
                Key Principle: A clear presentation always keeps the audience's benefit at its centre.
              </p>
              <p className="text-[11px] text-purple-700 mt-0.5">
                मुख्य सिद्धांत: एक प्रभावी प्रेजेंटेशन हमेशा श्रोताओं के फायदे और रुचि को केंद्र में रखता है।
              </p>
            </div>
          </div>
        </div>

        {/* ── SECTION 3: STRUCTURE OF A GOOD PRESENTATION ── */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sliders className="h-4 w-4 text-[#5555d9]" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#5555d9]">
                3. Structure of a Good Presentation (एक अच्छे प्रेजेंटेशन की संरचना)
              </h3>
            </div>
            <span className="text-xs text-[#73798b] font-medium">
              3 Pillars: Introduction • Main Body • Conclusion
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* A. Introduction */}
            <div className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-2 border-b border-indigo-100">
                  <span className="text-xs font-black uppercase text-[#5555d9] tracking-wider">
                    {PRESENTATION_B2_DATA.structure.intro.nameEnglish} ({PRESENTATION_B2_DATA.structure.intro.nameHindi})
                  </span>
                  <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-[#5555d9]">
                    7 Phrases
                  </span>
                </div>
                <p className="text-xs text-[#50576b] font-medium mt-2">
                  {PRESENTATION_B2_DATA.structure.intro.instructionsEnglish}
                </p>
                <p className="text-[11px] text-[#73798b]">
                  {PRESENTATION_B2_DATA.structure.intro.instructionsHindi}
                </p>

                <div className="space-y-2 mt-3">
                  {PRESENTATION_B2_DATA.structure.intro.phrases.map((ph) => (
                    <div
                      key={ph.id}
                      className="rounded-xl border border-indigo-50 bg-[#fafbff] p-2.5 flex items-start justify-between gap-1 hover:border-indigo-200 transition-all"
                    >
                      <div>
                        <p className="text-xs font-bold text-[#202438]">{ph.english}</p>
                        <p className="text-[11px] text-[#73798b]">{ph.hindi}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakText(ph.english)}
                        className="text-[#73798b] hover:text-[#5555d9] p-0.5 shrink-0 cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* B. Main Body */}
            <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-2 border-b border-amber-100">
                  <span className="text-xs font-black uppercase text-amber-900 tracking-wider">
                    {PRESENTATION_B2_DATA.structure.body.nameEnglish} ({PRESENTATION_B2_DATA.structure.body.nameHindi})
                  </span>
                  <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                    8 Phrases
                  </span>
                </div>
                <p className="text-xs text-[#50576b] font-medium mt-2">
                  {PRESENTATION_B2_DATA.structure.body.instructionsEnglish}
                </p>
                <p className="text-[11px] text-[#73798b]">
                  {PRESENTATION_B2_DATA.structure.body.instructionsHindi}
                </p>

                <div className="space-y-2 mt-3">
                  {PRESENTATION_B2_DATA.structure.body.phrases.map((ph) => (
                    <div
                      key={ph.id}
                      className="rounded-xl border border-amber-50 bg-[#fffdf8] p-2.5 flex items-start justify-between gap-1 hover:border-amber-200 transition-all"
                    >
                      <div>
                        <p className="text-xs font-bold text-[#202438]">{ph.english}</p>
                        <p className="text-[11px] text-[#73798b]">{ph.hindi}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakText(ph.english)}
                        className="text-[#73798b] hover:text-amber-800 p-0.5 shrink-0 cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* C. Conclusion */}
            <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-2 border-b border-emerald-100">
                  <span className="text-xs font-black uppercase text-emerald-900 tracking-wider">
                    {PRESENTATION_B2_DATA.structure.conclusion.nameEnglish} ({PRESENTATION_B2_DATA.structure.conclusion.nameHindi})
                  </span>
                  <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                    6 Phrases
                  </span>
                </div>
                <p className="text-xs text-[#50576b] font-medium mt-2">
                  {PRESENTATION_B2_DATA.structure.conclusion.instructionsEnglish}
                </p>
                <p className="text-[11px] text-[#73798b]">
                  {PRESENTATION_B2_DATA.structure.conclusion.instructionsHindi}
                </p>

                <div className="space-y-2 mt-3">
                  {PRESENTATION_B2_DATA.structure.conclusion.phrases.map((ph) => (
                    <div
                      key={ph.id}
                      className="rounded-xl border border-emerald-50 bg-[#f8fdfa] p-2.5 flex items-start justify-between gap-1 hover:border-emerald-200 transition-all"
                    >
                      <div>
                        <p className="text-xs font-bold text-[#202438]">{ph.english}</p>
                        <p className="text-[11px] text-[#73798b]">{ph.hindi}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakText(ph.english)}
                        className="text-[#73798b] hover:text-emerald-800 p-0.5 shrink-0 cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── SECTION 4 & 5: SKILLS AND DO'S & DON'TS ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Section 4: Important Skills */}
          <div className="rounded-2xl border border-[#e2e4ea] bg-white p-5 shadow-sm space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 pb-2 border-b border-[#f0f1f5]">
                <Eye className="h-4 w-4 text-[#5555d9]" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#5555d9]">
                  4. Important Presentation Skills (महत्वपूर्ण कौशल)
                </h3>
              </div>

              <div className="space-y-2.5 mt-3">
                {PRESENTATION_B2_DATA.skills.map((skill) => (
                  <div
                    key={skill.id}
                    className="rounded-xl border border-[#e2e4ea] bg-[#fafbfd] p-2.5 flex items-start justify-between gap-2"
                  >
                    <div>
                      <span className="text-xs font-black text-[#5555d9] block">
                        {skill.skillName}
                      </span>
                      <p className="text-xs text-[#202438] font-medium">{skill.englishExplanation}</p>
                    </div>
                    <span className="text-[11px] text-[#73798b] shrink-0 text-right">
                      {skill.hindiMeaning}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Section 5: Do's and Don'ts */}
          <div className="rounded-2xl border border-[#e2e4ea] bg-white p-5 shadow-sm space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 pb-2 border-b border-[#f0f1f5]">
                <CheckCheck className="h-4 w-4 text-[#5555d9]" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#5555d9]">
                  5. Do's and Don'ts of a Presentation (क्या करें और क्या न करें)
                </h3>
              </div>

              <div className="space-y-2 mt-3">
                {PRESENTATION_B2_DATA.dosAndDonts.map((item) => (
                  <div
                    key={item.id}
                    className="grid grid-cols-2 gap-2 text-xs"
                  >
                    {/* Do */}
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-2.5 space-y-0.5">
                      <div className="flex items-center gap-1 text-emerald-800 font-bold">
                        <Check className="h-3.5 w-3.5 shrink-0" />
                        <span>{item.doTextEnglish}</span>
                      </div>
                      <p className="text-[10px] text-[#50576b] ml-4">{item.doTextHindi}</p>
                    </div>

                    {/* Don't */}
                    <div className="rounded-xl border border-red-200 bg-red-50/50 p-2.5 space-y-0.5">
                      <div className="flex items-center gap-1 text-red-800 font-bold">
                        <XCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>{item.dontTextEnglish}</span>
                      </div>
                      <p className="text-[10px] text-[#50576b] ml-4">{item.dontTextHindi}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── SECTION 6: HANDLING QUESTIONS ── */}
        <div className="rounded-2xl border border-[#e2e4ea] bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f0f1f5] pb-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-[#5555d9]" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#5555d9]">
                6. Handling Questions (प्रश्नों के उत्तर देना)
              </h3>
            </div>
            <p className="text-xs text-[#73798b]">
              {PRESENTATION_B2_DATA.handlingQuestions.noteHindi}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {PRESENTATION_B2_DATA.handlingQuestions.phrases.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[#e2e4ea] bg-[#fafbfd] p-3 hover:border-[#5555d9] transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-[#202438]">{item.english}</span>
                    <button
                      type="button"
                      onClick={() => speakText(item.english)}
                      className="text-[#73798b] hover:text-[#5555d9] p-0.5 cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="text-[11px] text-[#73798b] mt-1">{item.hindi}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── SECTION 7: SAMPLE PRESENTATION ── */}
        <div className="rounded-3xl border border-[#e2e4ea] bg-white p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2e4ea] pb-4">
            <div>
              <span className="rounded-md bg-purple-100 px-2.5 py-0.5 text-[10px] font-black uppercase text-purple-900 tracking-wider">
                Full Model Presentation
              </span>
              <h3 className="text-lg font-black text-[#202438] mt-1">
                Topic: {PRESENTATION_B2_DATA.samplePresentation.topicEnglish}{' '}
                <span className="text-sm font-bold text-[#73798b]">
                  ({PRESENTATION_B2_DATA.samplePresentation.topicHindi})
                </span>
              </h3>
            </div>

            <button
              type="button"
              onClick={() => {
                const fullText = PRESENTATION_B2_DATA.samplePresentation.sections
                  .map((s) => s.sentences.map((sent) => sent.en).join(' '))
                  .join(' ');
                speakText(fullText);
              }}
              className="flex items-center gap-2 rounded-xl bg-[#5555d9] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#4343c4] transition-all cursor-pointer"
            >
              <Volume2 className="h-4 w-4" />
              <span>Listen to Entire Presentation</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PRESENTATION_B2_DATA.samplePresentation.sections.map((sec, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-indigo-100 bg-[#fbfbff] p-4 space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between pb-2 border-b border-indigo-100">
                    <span className="text-xs font-black uppercase text-[#5555d9] tracking-wider">
                      {sec.partName} ({sec.partNameHindi})
                    </span>
                    <button
                      type="button"
                      onClick={() => speakText(sec.sentences.map((s) => s.en).join(' '))}
                      className="text-[#73798b] hover:text-[#5555d9] cursor-pointer"
                      title="Listen to section"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="space-y-2 mt-2">
                    {sec.sentences.map((sent, sIdx) => (
                      <div key={sIdx} className="text-xs">
                        <p className="font-bold text-[#202438]">{sent.en}</p>
                        <p className="text-[11px] text-[#73798b] mt-0.5">{sent.hi}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── SECTION 8: 4-PART PRACTICE SUITE ── */}
        <div id="exercises-section" className="space-y-6 scroll-mt-20">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-[#5555d9]" />
            <h3 className="text-base font-black uppercase tracking-wider text-[#5555d9]">
              8. Practice Exercises (व्यावहारिक अभ्यास - 4 भाग)
            </h3>
          </div>

          {/* ── EXERCISE 1: FILL IN THE BLANKS ── */}
          <div className="rounded-3xl border border-[#e2e4ea] bg-white p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2e4ea] pb-3">
              <div>
                <span className="text-xs font-black uppercase text-[#5555d9] tracking-wider">
                  Exercise 1: Fill in the blanks (रिक्त स्थान भरें)
                </span>
                <p className="text-xs text-[#73798b]">
                  Choose the correct word to complete each standard presentation phrase.
                </p>
              </div>

              {ex1Submitted && (
                <div className="rounded-xl bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 border border-emerald-200">
                  Score: {ex1Score} / {PRESENTATION_B2_DATA.exercise1MCQs.length}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {PRESENTATION_B2_DATA.exercise1MCQs.map((q) => {
                const selected = ex1Answers[q.id];
                const isCorrect = selected === q.correctKey;

                return (
                  <div
                    key={q.id}
                    className={`rounded-2xl border p-4 transition-all ${
                      ex1Submitted
                        ? isCorrect
                          ? 'border-emerald-200 bg-emerald-50/40'
                          : 'border-red-200 bg-red-50/40'
                        : 'border-[#e2e4ea] bg-[#fafbfd]'
                    }`}
                  >
                    <p className="text-xs font-bold text-[#202438] mb-2.5">
                      {q.questionNumber}. {q.sentencePrompt}
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {q.options.map((opt) => {
                        const isThisSelected = selected === opt.key;
                        const isThisCorrect = q.correctKey === opt.key;

                        let btnStyle = 'border-[#e2e4ea] bg-white text-[#50576b] hover:border-[#5555d9]';
                        if (ex1Submitted) {
                          if (isThisCorrect) {
                            btnStyle = 'border-emerald-500 bg-emerald-100 text-emerald-900 font-bold ring-2 ring-emerald-400';
                          } else if (isThisSelected && !isThisCorrect) {
                            btnStyle = 'border-red-400 bg-red-100 text-red-900 line-through';
                          } else {
                            btnStyle = 'border-[#e2e4ea] bg-white/70 text-[#73798b] opacity-60';
                          }
                        } else if (isThisSelected) {
                          btnStyle = 'border-[#5555d9] bg-[#5555d9]/10 text-[#5555d9] font-bold ring-2 ring-[#5555d9]';
                        }

                        return (
                          <button
                            key={opt.key}
                            type="button"
                            disabled={ex1Submitted}
                            onClick={() => handleSelectEx1(q.id, opt.key)}
                            className={`rounded-xl border px-3.5 py-1.5 text-xs transition-all cursor-pointer ${btnStyle}`}
                          >
                            <span className="font-bold mr-1">{opt.key}.</span>
                            <span>{opt.text}</span>
                          </button>
                        );
                      })}
                    </div>

                    {ex1Submitted && (
                      <p className="text-[11px] text-[#50576b] mt-2 italic">
                        Explanation: {q.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#e2e4ea]">
              <span className="text-[11px] font-medium text-[#73798b]">
                {ex1Submitted
                  ? `Submitted (${ex1Score} / ${ex1TotalCount} marks)`
                  : `Answered ${ex1ReadyCount} / ${ex1TotalCount} — submit all 4 exercises together in Exercise 4.`}
              </span>
              {!ex1Submitted && ex1ReadyCount > 0 && (
                <button
                  type="button"
                  onClick={handleResetEx1}
                  className="rounded-xl border border-[#d3d6e0] bg-white px-3.5 py-1.5 text-xs font-bold text-[#50576b] hover:bg-[#f1f3f7] transition-all cursor-pointer"
                >
                  Clear Selection
                </button>
              )}
            </div>
          </div>

          {/* ── EXERCISE 2: ARRANGE THE SENTENCES ── */}
          <div className="rounded-3xl border border-[#e2e4ea] bg-white p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2e4ea] pb-3">
              <div>
                <span className="text-xs font-black uppercase text-[#5555d9] tracking-wider">
                  Exercise 2: Arrange the sentences (क्रम में व्यवस्थित करें)
                </span>
                <p className="text-xs text-[#73798b]">
                  Click the sentences in the natural sequence of delivering a presentation (1 to 5).
                </p>
              </div>

              {ex2Submitted && (
                <div
                  className={`rounded-xl px-3 py-1 text-xs font-bold border ${
                    ex2IsCorrect
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : ex2Score >= 3
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-red-50 text-red-800 border-red-200'
                  }`}
                >
                  Score: {ex2Score} / 5 {ex2IsCorrect ? '• Perfect Sequence!' : '• 1 mark per correct position'}
                </div>
              )}
            </div>

            {/* Selection Options */}
            <div className="space-y-2">
              <span className="text-[11px] font-black uppercase text-[#73798b] tracking-wider block">
                Available Sentences (Click to add in order):
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {PRESENTATION_B2_DATA.exercise2Sentences.map((item) => {
                  const isSelected = arrangedOrder.includes(item.id);
                  const orderIndex = arrangedOrder.indexOf(item.id) + 1;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={ex2Submitted}
                      onClick={() => handleToggleSentenceInArrangement(item.id)}
                      className={`rounded-xl border p-3 text-left transition-all cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? 'border-[#5555d9] bg-[#5555d9]/10 text-[#5555d9] font-bold'
                          : 'border-[#e2e4ea] bg-[#fafbfd] text-[#202438] hover:border-[#5555d9]'
                      }`}
                    >
                      <span className="text-xs">"{item.text}"</span>
                      {isSelected && (
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#5555d9] text-[10px] font-black text-white shrink-0">
                          #{orderIndex}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Sequence Preview */}
            <div className="rounded-2xl border border-indigo-100 bg-[#fbfbff] p-4 space-y-2">
              <span className="text-xs font-black uppercase text-[#5555d9] tracking-wider block">
                Your Presentation Flow ({arrangedOrder.length}/5 selected):
              </span>
              {arrangedOrder.length === 0 ? (
                <p className="text-xs text-[#73798b] italic">
                  Click the cards above to build the presentation chronological sequence.
                </p>
              ) : (
                <ol className="space-y-1.5 text-xs text-[#202438]">
                  {arrangedOrder.map((id, idx) => {
                    const item = PRESENTATION_B2_DATA.exercise2Sentences.find((s) => s.id === id);
                    const isPosCorrect = ex2Submitted && id === ex2TargetOrder[idx];
                    return (
                      <li key={id} className="flex flex-wrap items-center gap-2 font-medium">
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
                            ex2Submitted
                              ? isPosCorrect
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-red-100 text-red-700'
                              : 'bg-[#5555d9]/20 text-[#5555d9]'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span>"{item?.text}"</span>
                        <span className="text-[10px] text-[#73798b]">({item?.labelHindi})</span>
                        {ex2Submitted && (
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isPosCorrect
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-red-50 text-red-700'
                            }`}
                          >
                            {isPosCorrect ? '✓ +1 mark' : `✗ Expected #${item?.correctOrder}`}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#e2e4ea]">
              <span className="text-[11px] font-medium text-[#73798b]">
                {ex2Submitted
                  ? `Submitted (${ex2Score} / 5 marks)`
                  : `Selected ${ex2ReadyCount} / 5 — submit all 4 exercises together in Exercise 4.`}
              </span>
              {!ex2Submitted && ex2ReadyCount > 0 && (
                <button
                  type="button"
                  onClick={handleResetEx2}
                  className="rounded-xl border border-[#d3d6e0] bg-white px-3.5 py-1.5 text-xs font-bold text-[#50576b] hover:bg-[#f1f3f7] transition-all cursor-pointer"
                >
                  Clear Sequence
                </button>
              )}
            </div>
          </div>

          {/* ── EXERCISE 3: TRANSLATE INTO ENGLISH ── */}
          <div className="rounded-3xl border border-[#e2e4ea] bg-white p-6 shadow-sm space-y-5">
            <div className="border-b border-[#e2e4ea] pb-3">
              <span className="text-xs font-black uppercase text-[#5555d9] tracking-wider">
                Exercise 3: Translate into English (अंग्रेजी में अनुवाद करें)
              </span>
              <p className="text-xs text-[#73798b]">
                Try saying each sentence in English, then click 'Reveal Translation' to inspect model wording and listen.
              </p>
            </div>

            <div className="space-y-3">
              {PRESENTATION_B2_DATA.exercise3Translations.map((item) => {
                const isRevealed = Boolean(revealedTranslations[item.id]);

                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-[#e2e4ea] bg-[#fafbfd] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:border-[#5555d9]/40 transition-all"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#5555d9]/10 text-[10px] font-black text-[#5555d9]">
                          {item.id}
                        </span>
                        <p className="text-xs font-bold text-[#202438]">{item.hindi}</p>
                      </div>

                      {isRevealed && (
                        <div className="ml-7 pt-1 space-y-0.5">
                          <p className="text-xs font-black text-[#5555d9]">"{item.englishModel}"</p>
                          <p className="text-[11px] text-[#73798b] italic">• {item.usefulTip}</p>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 ml-7 md:ml-0 shrink-0">
                      {isRevealed && (
                        <button
                          type="button"
                          onClick={() => speakText(item.englishModel)}
                          className="rounded-xl border border-[#d3d6e0] p-1.5 text-[#50576b] hover:text-[#5555d9] hover:bg-white transition-all cursor-pointer"
                          title="Listen"
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleRevealTranslation(item.id)}
                        className="rounded-xl border border-[#5555d9] bg-white px-3 py-1.5 text-xs font-bold text-[#5555d9] hover:bg-indigo-50 transition-all cursor-pointer"
                      >
                        {isRevealed ? 'Hide' : 'Reveal Translation'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── EXERCISE 4: PREPARE YOUR OWN PRESENTATION (STUDIO) ── */}
          <div className="rounded-3xl border border-[#5555d9]/30 bg-white p-6 shadow-md space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2e4ea] pb-4">
              <div>
                <span className="rounded-md bg-red-500 px-2.5 py-0.5 text-xs font-black text-white uppercase tracking-wider">
                  Interactive Studio
                </span>
                <h4 className="text-lg font-black text-[#202438] mt-1">
                  Exercise 4: Prepare Your Own Presentation (अपना प्रेजेंटेशन तैयार करें)
                </h4>
                <p className="text-xs text-[#73798b]">
                  Choose a topic, structure your 5 sections, and deliver it via speech or text for assessment (Max 10 Marks).
                </p>
              </div>

              {/* Live recording timer */}
              <div className="flex items-center gap-2 rounded-2xl bg-indigo-50 px-4 py-2 border border-indigo-200">
                <Timer className="h-4 w-4 text-[#5555d9]" />
                <span className="text-xs font-black text-[#5555d9]">
                  Speech Timer: {Math.floor(recordingSeconds / 60)}:
                  {String(recordingSeconds % 60).padStart(2, '0')}
                </span>
              </div>
            </div>

            {/* Topic Selector Tabs */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-[#202438] block">
                Select Presentation Topic:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PRESENTATION_B2_DATA.exercise4Topics.map((top) => (
                  <button
                    key={top.id}
                    type="button"
                    onClick={() => setSelectedTopicId(top.id)}
                    className={`rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                      selectedTopicId === top.id
                        ? 'border-[#5555d9] bg-[#5555d9] text-white shadow-xs font-bold'
                        : 'border-[#e2e4ea] bg-[#fafbfd] text-[#50576b] hover:border-[#5555d9]'
                    }`}
                  >
                    <span className={`text-[10px] uppercase font-bold block ${
                      selectedTopicId === top.id ? 'text-white/80' : 'text-[#73798b]'
                    }`}>
                      {top.level}
                    </span>
                    <span className="text-xs truncate block">{top.titleEnglish}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 5 Structural Presentation Builder Inputs */}
            <div className="space-y-3.5">
              {/* 1. Greeting */}
              <div>
                <label className="text-xs font-bold text-[#202438] block mb-1">
                  1. Greeting (अभिवादन):
                </label>
                <input
                  type="text"
                  value={greetingText}
                  onChange={(e) => setGreetingText(e.target.value)}
                  disabled={hasSubmittedPresentation}
                  placeholder="e.g. Good morning, respected teachers and friends."
                  className="w-full rounded-xl border border-[#d3d6e0] p-2.5 text-xs text-[#202438] focus:border-[#5555d9] focus:outline-hidden"
                />
              </div>

              {/* 2. Intro */}
              <div>
                <label className="text-xs font-bold text-[#202438] block mb-1">
                  2. Self & Topic Introduction (अपना और विषय का परिचय):
                </label>
                <input
                  type="text"
                  value={introText}
                  onChange={(e) => setIntroText(e.target.value)}
                  disabled={hasSubmittedPresentation}
                  placeholder={`e.g. My name is Rahul. Today, I am going to talk about ${selectedTopic.titleEnglish}.`}
                  className="w-full rounded-xl border border-[#d3d6e0] p-2.5 text-xs text-[#202438] focus:border-[#5555d9] focus:outline-hidden"
                />
              </div>

              {/* 3. Main Points */}
              <div>
                <label className="text-xs font-bold text-[#202438] block mb-1">
                  3. Explain at least three main points (कम से कम 3 मुख्य बिंदु):
                </label>
                <textarea
                  rows={3}
                  value={mainPointsText}
                  onChange={(e) => setMainPointsText(e.target.value)}
                  disabled={hasSubmittedPresentation}
                  placeholder="First, let me explain... Another important point is... This brings us to..."
                  className="w-full rounded-xl border border-[#d3d6e0] p-2.5 text-xs text-[#202438] focus:border-[#5555d9] focus:outline-hidden"
                />
              </div>

              {/* 4. Real Life Example */}
              <div>
                <label className="text-xs font-bold text-[#202438] block mb-1">
                  4. Real-life Example (एक वास्तविक उदाहरण दें):
                </label>
                <input
                  type="text"
                  value={exampleText}
                  onChange={(e) => setExampleText(e.target.value)}
                  disabled={hasSubmittedPresentation}
                  placeholder="e.g. For example, consider a student preparing for competitive exams..."
                  className="w-full rounded-xl border border-[#d3d6e0] p-2.5 text-xs text-[#202438] focus:border-[#5555d9] focus:outline-hidden"
                />
              </div>

              {/* 5. Conclusion */}
              <div>
                <label className="text-xs font-bold text-[#202438] block mb-1">
                  5. Conclusion & Thank You (निष्कर्ष और धन्यवाद):
                </label>
                <input
                  type="text"
                  value={conclusionText}
                  onChange={(e) => setConclusionText(e.target.value)}
                  disabled={hasSubmittedPresentation}
                  placeholder="e.g. To conclude, practice is vital. Thank you for your time and attention."
                  className="w-full rounded-xl border border-[#d3d6e0] p-2.5 text-xs text-[#202438] focus:border-[#5555d9] focus:outline-hidden"
                />
              </div>
            </div>

            {/* Studio Action Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#e2e4ea]">
              {/* Mic buttons */}
              <div className="flex items-center gap-2">
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={startRecording}
                    className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-700 hover:bg-red-100 transition-all cursor-pointer"
                  >
                    <Mic className="h-4 w-4" />
                    <span>Deliver via Microphone</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="flex items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-700 transition-all cursor-pointer animate-pulse"
                  >
                    <Square className="h-4 w-4" />
                    <span>Stop Speaking</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {!hasSubmittedPresentation && (
                  <span className="text-[11px] font-medium text-[#73798b]">
                    Ex 1: {ex1ReadyCount}/{ex1TotalCount} • Ex 2: {ex2ReadyCount}/5 • Ex 3: {ex3RevealedCount}/{ex3TotalCount}
                  </span>
                )}
                {hasSubmittedPresentation ? (
                  <button
                    type="button"
                    onClick={handleResetAllExercises}
                    className="rounded-xl border border-[#d3d6e0] bg-white px-4 py-2 text-xs font-bold text-[#50576b] hover:bg-[#f1f3f7] transition-all cursor-pointer"
                  >
                    Retake All Exercises
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!canSubmitAllExercises}
                    onClick={handleSubmitAllExercises}
                    className="flex items-center gap-2 rounded-xl bg-[#5555d9] px-6 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#4343c4] disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    <span>Submit All 4 Exercises</span>
                  </button>
                )}
              </div>
            </div>

            {/* Submission Report Card */}
            {hasSubmittedPresentation && ex4Evaluation && (
              <div
                className={`rounded-2xl border p-5 space-y-4 ${
                  ex4Evaluation.totalScore >= 7
                    ? 'border-emerald-200 bg-emerald-50/50'
                    : ex4Evaluation.totalScore >= 4
                      ? 'border-amber-200 bg-amber-50/50'
                      : 'border-red-200 bg-red-50/50'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Award
                      className={`h-5 w-5 ${
                        ex4Evaluation.totalScore >= 7
                          ? 'text-emerald-600'
                          : ex4Evaluation.totalScore >= 4
                            ? 'text-amber-600'
                            : 'text-red-600'
                      }`}
                    />
                    <h5 className="text-sm font-bold text-[#202438]">
                      Presentation Evaluation: {ex4Evaluation.totalScore} / 10 Marks
                    </h5>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        ex4Evaluation.relevanceStatus === 'Relevant Presentation'
                          ? 'bg-emerald-100 text-emerald-800'
                          : ex4Evaluation.relevanceStatus === 'Partially Relevant'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {ex4Evaluation.relevanceStatus}
                    </span>
                    <span className="text-xs font-bold text-[#50576b]">
                      Topic: {selectedTopic.titleEnglish}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="rounded-xl border border-[#e2e4ea] bg-white p-3">
                    <span className="text-[11px] font-bold text-[#73798b] block">
                      5-Stage Structure
                    </span>
                    <span className="text-sm font-black text-[#202438]">
                      {ex4Evaluation.structureScore} / 3
                    </span>
                  </div>
                  <div className="rounded-xl border border-[#e2e4ea] bg-white p-3">
                    <span className="text-[11px] font-bold text-[#73798b] block">
                      Presentation & Topic Relevance
                    </span>
                    <span className="text-sm font-black text-[#202438]">
                      {ex4Evaluation.relevanceScore} / 4
                    </span>
                  </div>
                  <div className="rounded-xl border border-[#e2e4ea] bg-white p-3">
                    <span className="text-[11px] font-bold text-[#73798b] block">
                      Grammar & Accuracy ({ex4Evaluation.grammarAccuracy}%)
                    </span>
                    <span className="text-sm font-black text-[#202438]">
                      {ex4Evaluation.grammarScore} / 3
                    </span>
                  </div>
                </div>

                {ex4Evaluation.mistakes.length > 0 && (
                  <div className="rounded-xl border border-amber-200 bg-white p-3.5 space-y-1.5">
                    <h6 className="text-xs font-bold text-amber-900">
                      Presentation & Relevance Mistakes ({ex4Evaluation.mistakes.length})
                    </h6>
                    <ul className="list-disc pl-4 space-y-1 text-xs text-[#50576b]">
                      {ex4Evaluation.mistakes.map((m, idx) => (
                        <li key={idx}>{m}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="rounded-xl border border-[#e2e4ea] bg-white p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <h6 className="text-xs font-bold text-[#202438]">
                      Grammar & Spelling Check ({ex4Evaluation.grammarIssues.length} issue
                      {ex4Evaluation.grammarIssues.length === 1 ? '' : 's'})
                    </h6>
                    <span className="text-[11px] font-bold text-[#5555d9]">
                      Accuracy: {ex4Evaluation.grammarAccuracy}%
                    </span>
                  </div>
                  {ex4Evaluation.grammarIssues.length === 0 ? (
                    <p className="text-xs text-emerald-700 font-medium">
                      No grammar or spelling mistakes detected in your presentation.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                      {ex4Evaluation.grammarIssues.map((iss) => (
                        <div
                          key={iss.id}
                          className="rounded-lg border border-red-100 bg-red-50/40 p-2.5 text-xs space-y-1"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-red-900">{iss.title}</span>
                            <span className="rounded bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-red-700 border border-red-200">
                              {iss.type}
                            </span>
                          </div>
                          {iss.originalText && (
                            <p className="text-[11px] text-[#50576b]">
                              <span className="line-through text-red-700 mr-2">
                                {iss.originalText}
                              </span>
                              {iss.suggestedReplacement && (
                                <span className="font-bold text-emerald-700">
                                  → {iss.suggestedReplacement}
                                </span>
                              )}
                            </p>
                          )}
                          <p className="text-[11px] text-[#50576b]">{iss.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Combined Result Card (Ex 1 + Ex 2 + Ex 4 = 20 Marks) */}
            {ex1Submitted && ex2Submitted && hasSubmittedPresentation && ex4Evaluation && (
              <div className="rounded-2xl border border-[#5555d9]/30 bg-indigo-50/60 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-[#5555d9]" />
                    <h5 className="text-sm font-black text-[#202438]">
                      Combined Presentations Result (Saved to Score & Progress)
                    </h5>
                  </div>
                  <span className="rounded-xl bg-[#5555d9] px-3 py-1 text-xs font-black text-white">
                    Total: {ex1Score + ex2Score + ex4Evaluation.totalScore} / 20 (
                    {Math.round(((ex1Score + ex2Score + ex4Evaluation.totalScore) / 20) * 100)}%)
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  <div className="rounded-xl border border-indigo-100 bg-white px-3 py-2 flex items-center justify-between">
                    <span className="text-[#50576b] font-medium">Exercise 1 (MCQs)</span>
                    <span className="font-black text-[#202438]">{ex1Score} / 5</span>
                  </div>
                  <div className="rounded-xl border border-indigo-100 bg-white px-3 py-2 flex items-center justify-between">
                    <span className="text-[#50576b] font-medium">Exercise 2 (Sequence)</span>
                    <span className="font-black text-[#202438]">{ex2Score} / 5</span>
                  </div>
                  <div className="rounded-xl border border-indigo-100 bg-white px-3 py-2 flex items-center justify-between">
                    <span className="text-[#50576b] font-medium">Exercise 4 (Presentation)</span>
                    <span className="font-black text-[#202438]">{ex4Evaluation.totalScore} / 10</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {!allFourExercisesCompleted ? (
          <div className="mt-8 flex items-center justify-center border-t border-[#e2e4ea] pt-5 pb-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 py-1.5 text-xs font-bold text-amber-800 animate-pulse">
              <AlertCircle className="h-3.5 w-3.5 text-amber-600" />
              <span>Note: Complete all 4 exercises to proceed to the next lesson.</span>
            </div>
          </div>
        ) : (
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

