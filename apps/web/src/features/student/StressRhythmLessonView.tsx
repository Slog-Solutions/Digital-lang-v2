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
  Activity,
  Music,
  Zap,
  Layers,
  HelpCircle,
  RefreshCw,
  Send,
  Volume1,
  Mic,
  Compass,
} from 'lucide-react';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/b1_u07_stress_rhythm).
// Original import, kept for reference:
// import {
//   STRESS_RHYTHM_B1_DATA,
//   type WordStressItem,
//   type StressExerciseQuestion,
// } from './stressRhythmB1Data';
import { studentTelemetry } from '../../lib/student-telemetry';
import {
  recordExerciseAttempt,
  getActiveLessonDurationSeconds,
  formatDurationCompact,
} from './resultTracker';
import { LessonContentGate } from './content/LessonContentGate';
import type { WordStressItem, StressExerciseQuestion, StressRhythmB1DataContent } from './content/types/stressRhythmB1Data';

interface StressRhythmLessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
}

function StressRhythmLessonViewContent({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
  content,
}: StressRhythmLessonViewProps & { content: StressRhythmLessonViewBlocks }) {
  const { STRESS_RHYTHM_B1_DATA } = content;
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

  const handleSaveAndQuit = () => {
    stopAudio();
    if (onSaveAndExit) {
      onSaveAndExit();
    } else {
      onBackToDashboard();
    }
  };

  const handleNextLesson = () => {
    stopAudio();
    if (onNextLesson) {
      onNextLesson();
    } else if (onSaveAndExit) {
      onSaveAndExit();
    } else {
      onBackToDashboard();
    }
  };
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

  // ── Quiz State ──
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [hasSubmittedQuiz, setHasSubmittedQuiz] = useState<boolean>(false);

  // ── Speech Synthesis ──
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
    };
  }, []);

  // ── Video Handlers ──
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

  // ── Quiz Selection ──
  const handleSelectOption = (questionId: number, option: string) => {
    if (hasSubmittedQuiz) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: option,
    }));
  };

  const handleSubmitQuiz = () => {
    let score = 0;
    STRESS_RHYTHM_B1_DATA.quizQuestions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctAnswer) {
        score++;
      }
    });

    setHasSubmittedQuiz(true);

    const total = STRESS_RHYTHM_B1_DATA.quizQuestions.length;
    const pct = Math.round((score / total) * 100);
    recordExerciseAttempt({
      spaceId: '04_level_b1_intermediate',
      spaceName: 'Level B1 Intermediate',
      unitName: 'Stress and Rhythm',
      topicName: 'Stress and Rhythm Identification Quiz',
      category: 'Phonology & Rhythm',
      score,
      total,
      percentage: pct,
      difficulty: 'B1 Intermediate',
      cefrLevel: 'B1',
      timeSpentSeconds: 90,
      weakAreas: STRESS_RHYTHM_B1_DATA.quizQuestions
        .filter((q) => selectedAnswers[q.id] !== q.correctAnswer)
        .map((q) => q.sentenceEnglish),
      recommendations: pct >= 80 ? 'Mastery of content words and syllable stress verified.' : 'Focus on unstressed function words and rhythmic timing.',
      teacherNotes: `Quiz completed: ${score}/${total} (${pct}%).`,
      errors: STRESS_RHYTHM_B1_DATA.quizQuestions
        .filter((q) => selectedAnswers[q.id] !== q.correctAnswer)
        .map((q) => ({
          prompt: q.sentenceEnglish,
          given: selectedAnswers[q.id] || 'Not answered',
          correct: q.correctAnswer,
          explanation: q.explanationEnglish,
        })),
    });

    try {
      studentTelemetry.log({
        kind: 'TEST_FINISH',
        title: 'Stress and Rhythm 5-Question Identification Quiz',
        category: 'Stress and Rhythm',
        score,
        total: STRESS_RHYTHM_B1_DATA.quizQuestions.length,
        percentage: Math.round((score / STRESS_RHYTHM_B1_DATA.quizQuestions.length) * 100),
        payload: {
          score,
          totalQuestions: STRESS_RHYTHM_B1_DATA.quizQuestions.length,
          studentId: studentId || 'anonymous',
          studentName: studentName || 'Student',
        },
      });
    } catch {
      // ignore telemetry errors
    }
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setHasSubmittedQuiz(false);
  };

  const quizScore = useMemo(() => {
    if (!hasSubmittedQuiz) return 0;
    return STRESS_RHYTHM_B1_DATA.quizQuestions.filter(
      (q) => selectedAnswers[q.id] === q.correctAnswer
    ).length;
  }, [hasSubmittedQuiz, selectedAnswers]);

  const allQuestionsAnswered = STRESS_RHYTHM_B1_DATA.quizQuestions.every(
    (q) => selectedAnswers[q.id] !== undefined
  );

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-student-canvas pb-24 text-student-ink">
      {/* ── TOP STICKY BAR ── */}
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
                {STRESS_RHYTHM_B1_DATA.level}
              </span>
              <h1 className="text-sm font-bold text-student-ink">
                {STRESS_RHYTHM_B1_DATA.title}
              </h1>
              <span className="text-xs text-student-muted">
                ({STRESS_RHYTHM_B1_DATA.hindiTitle})
              </span>
            </div>
          </div>
        </div>

        {/* Right side controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Active Lesson Duration */}
          <div className="flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-3 py-1.5 text-xs font-bold text-student-primary shadow-card">
            <Clock3 className="h-3.5 w-3.5 text-student-primary" />
            <span>Lesson Time: {formatDurationCompact(liveLessonSeconds)}</span>
          </div>

          {/* Audio speed toggle */}
          <div className="flex items-center gap-1 rounded-xl border border-student-border bg-student-canvas p-1 text-xs">
            <Volume2 className="h-3.5 w-3.5 text-student-muted ml-1" />
            <span className="text-[11px] font-medium text-student-muted mr-1">Speed:</span>
            {([0.75, 1, 1.25] as const).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => setAudioSpeed(spd)}
                className={`rounded-lg px-2 py-0.5 text-[11px] font-bold transition-all cursor-pointer ${
                  audioSpeed === spd
                    ? 'bg-student-primary text-white shadow-xs'
                    : 'text-student-muted hover:text-student-ink'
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
            href="#quiz-section"
            className="flex items-center gap-1.5 rounded-xl bg-student-primary px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover transition-all cursor-pointer"
          >
            <Activity className="h-3.5 w-3.5" />
            <span>Practice Quiz (5 Qs)</span>
          </a>
        </div>
      </div>

      <div className="mx-auto max-w-6xl space-y-8 px-6 pt-6">
        {/* ── HERO BANNER ── */}
        <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#1b223c] via-[#242b52] to-[#393566] p-6 text-white shadow-xl">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur-md text-student-soft">
                <Music className="h-3.5 w-3.5 text-amber-300" />
                <span>B1 Intermediate • Natural Spoken English Cadence</span>
              </div>
              <h2 className="text-2xl font-black tracking-tight text-white md:text-3xl">
                {STRESS_RHYTHM_B1_DATA.title}{' '}
                <span className="text-lg font-bold text-student-soft">
                  ({STRESS_RHYTHM_B1_DATA.hindiTitle})
                </span>
              </h2>
              <p className="text-sm font-medium text-student-soft/90 leading-relaxed">
                {STRESS_RHYTHM_B1_DATA.subtitle}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-student-soft/80">
                <span className="flex items-center gap-1.5">
                  <Activity className="h-4 w-4 text-emerald-400" />
                  Word & Syllable Stress
                </span>
                <span className="flex items-center gap-1.5">
                  <Zap className="h-4 w-4 text-amber-400" />
                  Sentence Timing & Rhythm
                </span>
                <span className="flex items-center gap-1.5">
                  <Volume2 className="h-4 w-4 text-cyan-400" />
                  Text-to-Speech Pronunciation Audio
                </span>
              </div>
            </div>

            {/* Quick jump anchor card */}
            <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-md border border-white/10 text-center shrink-0">
              <div className="text-xs uppercase font-bold text-student-soft tracking-wider">
                Practical Exercises
              </div>
              <div className="text-3xl font-black text-amber-300 mt-1">5 Questions</div>
              <div className="text-[11px] text-student-soft/80 mt-0.5">Identify Stressed Word</div>
              <a
                href="#quiz-section"
                className="mt-3 block rounded-xl bg-white px-4 py-1.5 text-xs font-bold text-student-ink hover:bg-student-soft transition-all cursor-pointer"
              >
                Start Quiz
              </a>
            </div>
          </div>
        </div>

        {/* ── SECTION 0: VIDEO MASTERCLASS PLACEHOLDER ── */}
        <div className="overflow-hidden rounded-2xl border border-student-border bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-student-border px-5 py-3.5 bg-student-canvas">
            <div className="flex items-center gap-2.5">
              <div className="rounded-lg bg-student-primary/10 p-2 text-student-primary">
                <VideoIcon className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-student-ink">
                  {STRESS_RHYTHM_B1_DATA.video.title}
                </h3>
                <p className="text-xs text-student-muted">
                  {STRESS_RHYTHM_B1_DATA.video.description}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-student-soft px-2.5 py-1 text-[11px] font-bold text-student-primary border border-student-primary/25">
              Masterclass Video
            </span>
          </div>

          <div className="relative aspect-video w-full bg-[#12131a] overflow-hidden">
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              src={STRESS_RHYTHM_B1_DATA.video.primarySrc}
              onTimeUpdate={handleVideoTimeUpdate}
              onEnded={() => setIsVideoPlaying(false)}
            />

            {!isVideoPlaying && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 backdrop-blur-xs transition-all">
                <button
                  type="button"
                  onClick={toggleVideoPlay}
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-student-primary text-white shadow-xl hover:scale-110 hover:bg-student-primary-hover transition-all cursor-pointer"
                >
                  <Play className="h-7 w-7 ml-1" />
                </button>
                <p className="mt-3 text-xs font-semibold text-white/90">
                  Click to Play Stress and Rhythm Masterclass
                </p>
              </div>
            )}

            {/* Video Controls bar */}
            <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/80 via-black/40 to-transparent p-4 flex items-center gap-3 text-white">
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

        {/* ── SECTION 1: WHAT IS STRESS? ── */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-student-primary" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-student-primary">
              1. What is Stress? / स्ट्रेस क्या है?
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* English Explanation */}
            <div className="rounded-2xl border border-student-primary/25 bg-white p-5 shadow-sm space-y-2">
              <div className="flex items-center justify-between pb-2 border-b border-student-primary/25">
                <span className="text-xs font-bold uppercase text-student-primary tracking-wider">
                  English Explanation
                </span>
                <button
                  type="button"
                  onClick={() =>
                    speakText(
                      'Stress means giving extra emphasis to a particular word or part of a word while speaking. When we speak English, we do not pronounce every word with equal force. Some words are spoken more strongly, clearly, or loudly than others.'
                    )
                  }
                  className="text-student-primary hover:underline text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Listen
                </button>
              </div>
              <p className="text-xs text-student-ink leading-relaxed font-medium">
                Stress means giving extra emphasis to a particular word or part of a word while speaking.
              </p>
              <p className="text-xs text-student-muted leading-relaxed">
                When we speak English, we do not pronounce every word with equal force. Some words are spoken more strongly, clearly, or loudly than others.
              </p>
            </div>

            {/* Hindi Explanation */}
            <div className="rounded-2xl border border-amber-100 bg-[#fffdf8] p-5 shadow-sm space-y-2">
              <div className="flex items-center justify-between pb-2 border-b border-amber-50">
                <span className="text-xs font-bold uppercase text-amber-800 tracking-wider">
                  हिंदी में समझें
                </span>
                <span className="text-[11px] text-amber-700 font-medium">व्याख्या</span>
              </div>
              <p className="text-xs text-[#4a3b1a] leading-relaxed font-medium">
                Stress का अर्थ है बोलते समय किसी विशेष शब्द या शब्द के किसी हिस्से पर अधिक जोर देना।
              </p>
              <p className="text-xs text-student-muted leading-relaxed">
                जब हम अंग्रेज़ी बोलते हैं, तो हर शब्द पर समान जोर नहीं देते। कुछ शब्दों को दूसरे शब्दों की तुलना में अधिक स्पष्टता और जोर से बोलते हैं।
              </p>
            </div>
          </div>

          {/* Example 1: Word Stress Table */}
          <div className="rounded-2xl border border-student-border bg-white p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-student-ink">
                  Example 1: Word Stress / शब्दों में स्ट्रेस
                </h4>
                <p className="text-[11px] text-student-muted">
                  Look at these examples. The capital letters show where to give more stress.
                </p>
              </div>
              <span className="rounded-md bg-student-soft px-2 py-0.5 text-[10px] font-bold text-student-primary">
                8 Core Words
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {STRESS_RHYTHM_B1_DATA.wordStressExamples.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-student-border bg-student-canvas p-3 hover:border-student-primary/50 transition-all flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-black text-student-ink">
                      {item.word}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakText(item.word)}
                      className="text-student-muted hover:text-student-primary p-0.5 cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-2 text-xs">
                    <span className="text-[11px] text-student-primary font-bold block">
                      Pattern: {item.stressPattern}
                    </span>
                    <span className="text-student-muted block mt-0.5">
                      {item.hindiMeaning}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Important Rule */}
            <div className="rounded-xl border border-student-primary/25 bg-student-soft/60 p-3.5">
              <span className="text-xs font-black uppercase text-student-primary tracking-wider block mb-1">
                Important Rule / महत्वपूर्ण नियम:
              </span>
              <p className="text-xs text-student-ink leading-relaxed">
                In many English words, one part is more prominent than the others. Students should learn the natural pronunciation of each word by listening and repeating.
              </p>
              <p className="text-[11px] text-student-muted mt-1">
                अंग्रेज़ी के कई शब्दों में एक हिस्सा बाकी हिस्सों की तुलना में अधिक प्रमुख होता है। विद्यार्थियों को सुनकर और दोहराकर प्रत्येक शब्द का सही उच्चारण सीखना चाहिए।
              </p>
            </div>
          </div>

          {/* Practice 1: Identify the Stressed Part Table */}
          <div className="rounded-2xl border border-student-border bg-white p-5 shadow-xs space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-student-ink">
              Practice 1: Identify the stressed part / स्ट्रेस वाले हिस्से की पहचान करें
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {STRESS_RHYTHM_B1_DATA.practice1WordList.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-student-border bg-white p-3 hover:border-student-primary transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-student-ink">{item.word}</span>
                    <button
                      type="button"
                      onClick={() => speakText(item.word)}
                      className="text-student-muted hover:text-student-primary cursor-pointer"
                    >
                      <Volume2 className="h-3 w-3" />
                    </button>
                  </div>
                  <div className="mt-1.5 text-[11px]">
                    <span className="rounded bg-student-soft text-student-primary font-bold px-1.5 py-0.2">
                      Stressed: {item.stressedPart}
                    </span>
                    <span className="text-student-muted block mt-1">{item.hindiMeaning}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── SECTION 2: TYPES OF STRESS ── */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-student-primary" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-student-primary">
              2. Types of Stress / स्ट्रेस के प्रकार
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* A. Word Stress */}
            <div className="rounded-2xl border border-student-border bg-white p-5 shadow-xs space-y-3 flex flex-col justify-between">
              <div>
                <span className="text-xs font-black uppercase text-student-primary tracking-wider block">
                  A. Word Stress / शब्दों में स्ट्रेस
                </span>
                <p className="text-xs text-student-ink font-medium leading-relaxed mt-1">
                  Word stress means giving more emphasis to one part of a word than the other parts.
                </p>
                <p className="text-[11px] text-student-muted mt-0.5">
                  Word Stress का अर्थ है किसी शब्द के एक हिस्से पर बाकी हिस्सों की तुलना में अधिक जोर देना।
                </p>

                <div className="flex flex-wrap gap-2 mt-3">
                  {[
                    { en: 'TAble', hi: 'मेज' },
                    { en: 'HAPpy', hi: 'खुश' },
                    { en: 'DOCtor', hi: 'डॉक्टर' },
                    { en: 'aRRIVE', hi: 'पहुँचना' },
                    { en: 'imPORtant', hi: 'महत्वपूर्ण' },
                  ].map((w, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => speakText(w.en)}
                      className="rounded-xl border border-student-border bg-student-canvas px-3 py-1.5 text-xs font-bold text-student-ink hover:border-student-primary hover:bg-white transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Volume1 className="h-3 w-3 text-student-primary" />
                      <span>{w.en}</span>
                      <span className="text-[10px] text-student-muted">({w.hi})</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* B. Sentence Stress */}
            <div className="rounded-2xl border border-student-border bg-white p-5 shadow-xs space-y-3 flex flex-col justify-between">
              <div>
                <span className="text-xs font-black uppercase text-student-primary tracking-wider block">
                  B. Sentence Stress / वाक्य में स्ट्रेस
                </span>
                <p className="text-xs text-student-ink font-medium leading-relaxed mt-1">
                  Sentence stress means giving more emphasis to important words in a sentence that carry the main meaning.
                </p>
                <p className="text-[11px] text-student-muted mt-0.5">
                  Sentence Stress का अर्थ है वाक्य के महत्वपूर्ण शब्दों पर अधिक जोर देना जो मुख्य अर्थ बताते हैं।
                </p>

                <div className="space-y-2 mt-3">
                  {STRESS_RHYTHM_B1_DATA.sentenceStressExamples.map((ex) => (
                    <div
                      key={ex.id}
                      className="rounded-xl border border-student-primary/25 bg-student-canvas p-2.5 flex items-center justify-between"
                    >
                      <div>
                        <p className="text-xs font-bold text-student-ink">"{ex.sentenceEnglish}"</p>
                        <p className="text-[11px] text-student-muted">{ex.sentenceHindi}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakText(ex.sentenceEnglish)}
                        className="text-student-primary hover:bg-white p-1 rounded-lg transition-colors cursor-pointer"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── SECTION 3: CONTENT WORDS & FUNCTION WORDS ── */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-student-primary" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-student-primary">
              3. Content Words and Function Words / मुख्य शब्द और सहायक शब्द
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Content Words Table */}
            <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-emerald-100 pb-2">
                <span className="text-xs font-black uppercase text-emerald-800 tracking-wider">
                  A. Content Words / मुख्य अर्थ वाले शब्द
                </span>
                <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                  Receive MORE Stress
                </span>
              </div>
              <p className="text-xs text-student-muted">
                These words carry the core message of the sentence.
              </p>

              <div className="space-y-2">
                {STRESS_RHYTHM_B1_DATA.contentWords.map((cw, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-2.5 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-student-ink">{cw.typeEnglish}</span>
                      <p className="text-[11px] text-student-muted">{cw.hindiMeaning}</p>
                    </div>
                    <span className="font-mono font-bold text-emerald-800 bg-white px-2 py-1 rounded-lg border border-emerald-200 shadow-card">
                      {cw.examples}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Function Words Table */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                <span className="text-xs font-black uppercase text-student-muted tracking-wider">
                  B. Function Words / सहायक शब्द
                </span>
                <span className="rounded-md bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-student-muted">
                  Receive LESS Stress
                </span>
              </div>
              <p className="text-xs text-student-muted">
                These words connect the sentence grammatically and are spoken lightly.
              </p>

              <div className="space-y-2">
                {STRESS_RHYTHM_B1_DATA.functionWords.map((fw, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-student-border bg-student-canvas p-2.5 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-student-ink">{fw.typeEnglish}</span>
                      <p className="text-[11px] text-student-muted">{fw.hindiMeaning}</p>
                    </div>
                    <span className="font-mono font-bold text-student-muted bg-white px-2 py-1 rounded-lg border border-student-border">
                      {fw.examples}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Breakdown Example: The BOY is PLAYING in the PARK */}
          <div className="rounded-2xl border border-student-border bg-white p-5 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-student-border pb-2">
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-student-ink">
                  Sentence Analysis: "{STRESS_RHYTHM_B1_DATA.sentenceAnalysis.sentenceEnglish}"
                </h4>
                <p className="text-[11px] text-student-muted">
                  {STRESS_RHYTHM_B1_DATA.sentenceAnalysis.sentenceHindi}
                </p>
              </div>
              <button
                type="button"
                onClick={() => speakText(STRESS_RHYTHM_B1_DATA.sentenceAnalysis.sentenceEnglish)}
                className="flex items-center gap-1 text-xs font-bold text-student-primary hover:underline cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Hear Sentence</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
              {STRESS_RHYTHM_B1_DATA.sentenceAnalysis.breakdown.map((token, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl border p-2.5 text-center ${
                    token.stress === 'More'
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-950 font-black ring-1 ring-emerald-300'
                      : 'border-student-border bg-student-canvas text-student-muted'
                  }`}
                >
                  <span className="text-sm font-black block">{token.word}</span>
                  <span className={`text-[10px] font-bold block mt-1 uppercase ${
                    token.stress === 'More' ? 'text-emerald-700' : 'text-student-muted'
                  }`}>
                    {token.stress} Stress
                  </span>
                  <span className="text-[10px] text-student-muted block mt-0.5">
                    {token.hindiRole}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── SECTION 4: WHAT IS RHYTHM? ── */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Music className="h-4 w-4 text-student-primary" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-student-primary">
              4. What is Rhythm? / रिदम क्या है?
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-student-primary/25 bg-white p-5 shadow-sm space-y-2">
              <span className="text-xs font-black uppercase text-student-primary tracking-wider block">
                English Explanation
              </span>
              <p className="text-xs text-student-ink leading-relaxed font-medium">
                Rhythm means the regular flow or pattern of strong and weak sounds while speaking.
              </p>
              <p className="text-xs text-student-muted leading-relaxed">
                English speech has a natural rhythm. Important words receive more emphasis, while less important words are spoken more lightly.
              </p>
            </div>

            <div className="rounded-2xl border border-amber-100 bg-[#fffdf8] p-5 shadow-sm space-y-2">
              <span className="text-xs font-black uppercase text-amber-800 tracking-wider block">
                हिंदी में समझें
              </span>
              <p className="text-xs text-[#4a3b1a] leading-relaxed font-medium">
                Rhythm का अर्थ है बोलते समय तेज और हल्के शब्दों का एक नियमित प्रवाह या लय।
              </p>
              <p className="text-xs text-student-muted leading-relaxed">
                अंग्रेज़ी बोलने का एक प्राकृतिक तरीका होता है। महत्वपूर्ण शब्दों पर अधिक जोर दिया जाता है और कम महत्वपूर्ण शब्दों को हल्के तरीके से बोला जाता है।
              </p>
            </div>
          </div>

          {/* 3 Real-World Rhythm Examples */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {STRESS_RHYTHM_B1_DATA.rhythmExamples.map((ex) => (
              <div
                key={ex.id}
                className="rounded-2xl border border-student-border bg-white p-5 shadow-xs space-y-3 flex flex-col justify-between"
              >
                <div>
                  <h4 className="text-xs font-black uppercase tracking-wider text-student-primary">
                    {ex.title}
                  </h4>

                  {/* Without Rhythm */}
                  <div className="rounded-xl border border-red-200 bg-red-50/40 p-2.5 mt-2 space-y-1">
                    <span className="text-[10px] font-black uppercase text-red-800 tracking-wider block">
                      Without Natural Rhythm (रोबोटिक)
                    </span>
                    <p className="text-xs font-mono font-bold text-red-950">{ex.withoutRhythm}</p>
                    <p className="text-[11px] text-student-muted">{ex.withoutRhythmHindi}</p>
                  </div>

                  {/* With Rhythm */}
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-2.5 mt-2 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase text-emerald-800 tracking-wider">
                        With Natural Rhythm (स्वाभाविक लय)
                      </span>
                      <button
                        type="button"
                        onClick={() => speakText(ex.withRhythm)}
                        className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="text-xs font-bold text-emerald-950">{ex.withRhythm}</p>
                    <p className="text-[11px] text-student-muted">{ex.withRhythmHindi}</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-student-border text-[10px] text-student-muted space-y-0.5">
                  <p>• {ex.notes.strong}</p>
                  <p>• {ex.notes.weak}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── SECTION 5: DIFFERENCE BETWEEN STRESS AND RHYTHM ── */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-student-primary" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-student-primary">
              5. Difference Between Stress and Rhythm / स्ट्रेस और रिदम में अंतर
            </h3>
          </div>

          <div className="overflow-hidden rounded-2xl border border-student-border bg-white shadow-xs">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-student-canvas border-b border-student-border font-bold text-student-ink">
                  <th className="py-3 px-5 w-1/2">Stress / स्ट्रेस</th>
                  <th className="py-3 px-5 w-1/2">Rhythm / रिदम</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-student-border">
                {STRESS_RHYTHM_B1_DATA.stressVsRhythm.map((row, idx) => (
                  <tr key={idx} className="hover:bg-student-canvas transition-colors">
                    <td className="py-3 px-5 text-student-ink font-medium leading-relaxed">
                      {row.stressAspect}
                    </td>
                    <td className="py-3 px-5 text-student-primary font-medium leading-relaxed">
                      {row.rhythmAspect}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-2xl border border-student-primary/25 bg-student-soft/70 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-black uppercase text-student-primary tracking-wider block">
                Easy Way to Remember / आसानी से याद रखें:
              </span>
              <p className="text-xs text-student-ink font-bold mt-0.5">
                • Stress = Where to give emphasis. (कहाँ जोर देना है।)
              </p>
              <p className="text-xs text-student-ink font-bold">
                • Rhythm = How speech flows. (बोलने में लय कैसे बनी रहती है।)
              </p>
            </div>
          </div>
        </div>

        {/* ── SECTION 6: 6 RULES FOR NATURAL ENGLISH RHYTHM ── */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-student-primary" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-student-primary">
              6. Rules for Natural English Rhythm / प्राकृतिक अंग्रेज़ी रिदम के नियम
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {STRESS_RHYTHM_B1_DATA.rhythmRules.map((rule) => (
              <div
                key={rule.id}
                className="rounded-2xl border border-student-border bg-white p-4 shadow-xs hover:border-student-primary transition-all flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <span className="text-xs font-black text-student-primary block">
                    {rule.titleEnglish}
                  </span>
                  <span className="text-[11px] text-student-muted block">{rule.titleHindi}</span>
                  <p className="text-xs text-student-ink font-medium leading-relaxed pt-1">
                    {rule.explanationEnglish}
                  </p>
                  <p className="text-[11px] text-student-muted leading-relaxed">
                    {rule.explanationHindi}
                  </p>
                </div>

                {rule.exampleEnglish && (
                  <div className="mt-3 rounded-xl bg-student-canvas border border-student-border p-2 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-student-ink block">
                        "{rule.exampleEnglish}"
                      </span>
                      <span className="text-[10px] text-student-muted block">
                        "{rule.exampleHindi}"
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakText(rule.exampleEnglish!)}
                      className="text-student-muted hover:text-student-primary p-1 cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* ── SECTION 7: SENTENCE STRESS PRACTICE ── */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-student-primary" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-student-primary">
                7. Sentence Stress Practice / वाक्य स्ट्रेस अभ्यास
              </h3>
            </div>
            <span className="text-xs text-student-muted font-medium">
              10 Practice Sentences (Capital words receive stress)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {STRESS_RHYTHM_B1_DATA.sentencePracticeList.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-student-border bg-white p-4 shadow-xs hover:border-student-primary transition-all flex items-center justify-between"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-student-primary/10 text-[10px] font-black text-student-primary">
                      {item.id}
                    </span>
                    <p className="text-xs font-bold text-student-ink">{item.sentenceEnglish}</p>
                  </div>
                  <p className="text-[11px] text-student-muted ml-7">{item.sentenceHindi}</p>
                </div>

                <button
                  type="button"
                  onClick={() => speakText(item.sentenceEnglish)}
                  className="rounded-xl border border-student-border p-2 text-student-muted hover:text-student-primary hover:bg-student-canvas transition-colors cursor-pointer"
                  title="Listen"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* ── SECTION 8: PRACTICAL EXERCISES (QUIZ) ── */}
        <div id="quiz-section" className="space-y-6 scroll-mt-20">
          <div className="rounded-3xl border border-student-primary/30 bg-white p-6 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <HelpCircle className="h-4 w-4 text-student-primary" />
                  <h3 className="text-base font-bold text-student-ink">
                    8. Practical Exercises / व्यावहारिक अभ्यास: Identify the Stressed Word
                  </h3>
                </div>
                <p className="text-xs text-student-muted">
                  Choose the word that should receive more emphasis in each sentence.
                </p>
              </div>

              {hasSubmittedQuiz && (
                <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2 border border-emerald-200">
                  <Award className="h-5 w-5 text-emerald-600" />
                  <span className="text-xs font-bold text-emerald-900">
                    Your Score: {quizScore} / {STRESS_RHYTHM_B1_DATA.quizQuestions.length} (
                    {Math.round((quizScore / STRESS_RHYTHM_B1_DATA.quizQuestions.length) * 100)}%)
                  </span>
                </div>
              )}
            </div>

            {/* Questions List */}
            <div className="space-y-4">
              {STRESS_RHYTHM_B1_DATA.quizQuestions.map((q) => {
                const selected = selectedAnswers[q.id];
                const isCorrect = selected === q.correctAnswer;

                return (
                  <div
                    key={q.id}
                    className={`rounded-2xl border p-4 transition-all ${
                      hasSubmittedQuiz
                        ? isCorrect
                          ? 'border-emerald-200 bg-emerald-50/40'
                          : 'border-red-200 bg-red-50/40'
                        : 'border-student-border bg-student-canvas'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-start gap-2">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-student-primary text-[10px] font-black text-white shrink-0 mt-0.5">
                          {q.questionNumber}
                        </span>
                        <div>
                          <p className="text-xs font-bold text-student-ink">{q.sentenceEnglish}</p>
                          <p className="text-[11px] text-student-muted">{q.sentenceHindi}</p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => speakText(q.sentenceEnglish)}
                        className="text-student-muted hover:text-student-primary p-1 cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Options Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                      {q.options.map((opt, oIdx) => {
                        const isThisSelected = selected === opt;
                        const isThisCorrect = q.correctAnswer === opt;

                        let style = 'border-student-border bg-white text-student-muted hover:border-student-primary';
                        if (hasSubmittedQuiz) {
                          if (isThisCorrect) {
                            style = 'border-emerald-500 bg-emerald-100 text-emerald-900 font-bold ring-2 ring-emerald-400';
                          } else if (isThisSelected && !isThisCorrect) {
                            style = 'border-red-400 bg-red-100 text-red-900 line-through';
                          } else {
                            style = 'border-student-border bg-white/70 text-student-muted opacity-60';
                          }
                        } else if (isThisSelected) {
                          style = 'border-student-primary bg-student-primary/10 text-student-primary font-bold ring-2 ring-student-primary';
                        }

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={hasSubmittedQuiz}
                            onClick={() => handleSelectOption(q.id, opt)}
                            className={`rounded-xl border p-2.5 text-center text-xs font-bold transition-all cursor-pointer ${style}`}
                          >
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Explanation on Submit */}
                    {hasSubmittedQuiz && (
                      <div className={`mt-3 rounded-xl p-3 text-xs ${
                        isCorrect ? 'bg-emerald-100/70 border border-emerald-200 text-emerald-950' : 'bg-amber-100/70 border border-amber-200 text-amber-950'
                      }`}>
                        <div className="flex items-center gap-1.5 font-bold mb-1">
                          {isCorrect ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                              <span>Correct! (सही उत्तर)</span>
                            </>
                          ) : (
                            <>
                              <AlertCircle className="h-3.5 w-3.5 text-amber-700" />
                              <span>
                                Incorrect. Correct Stressed Word is "{q.correctAnswer}"
                              </span>
                            </>
                          )}
                        </div>
                        <p className="leading-relaxed">
                          <span className="font-semibold">Explanation:</span> {q.explanationEnglish}
                        </p>
                        <p className="text-[11px] text-student-muted mt-0.5">
                          {q.explanationHindi}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Quiz Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-student-border">
              <div>
                {hasSubmittedQuiz && (
                  <button
                    type="button"
                    onClick={handleResetQuiz}
                    className="flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-4 py-2 text-xs font-bold text-student-muted hover:bg-student-canvas transition-all cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Retake Quiz</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!hasSubmittedQuiz ? (
                  <button
                    type="button"
                    disabled={!allQuestionsAnswered}
                    onClick={handleSubmitQuiz}
                    className="flex items-center gap-2 rounded-xl bg-student-primary px-6 py-2.5 text-xs font-black text-white shadow-md hover:bg-student-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    <span>
                      {allQuestionsAnswered
                        ? 'Submit Quiz Answers'
                        : `Answer all 5 questions (${Object.keys(selectedAnswers).length}/5 answered)`}
                    </span>
                  </button>
                ) : (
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
          </div>
        </div>

        {/* ── END OF PAGE ACTIONS (Shown after quiz is submitted) ── */}
        {hasSubmittedQuiz && (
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
      </div>
    </div>
  );
}


type StressRhythmLessonViewBlocks = StressRhythmB1DataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function StressRhythmLessonView(props: StressRhythmLessonViewProps) {
  return (
    <LessonContentGate<StressRhythmLessonViewBlocks> lessonKey="b1_u07_stress_rhythm">
      {(content) => <StressRhythmLessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
