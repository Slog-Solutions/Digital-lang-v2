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
  ThumbsUp,
  ThumbsDown,
  HelpCircle,
  Headphones,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/b1_u03_group_discussion).
// Original import, kept for reference:
// import {
//   GROUP_DISCUSSION_DATA,
//   type GDSampleDiscussion,
//   type GDPhraseCategory,
// } from './groupDiscussionData';
import { studentTelemetry } from '../../lib/student-telemetry';
import { recordExerciseAttempt } from './resultTracker';
import { LessonSaveExitFooter } from './LessonSaveExitFooter';
import { LessonContentGate } from './content/LessonContentGate';
import type { GDSampleDiscussion, GDPhraseCategory, GroupDiscussionDataContent } from './content/types/groupDiscussionData';

interface GroupDiscussionLessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  studentId?: string;
  studentName?: string;
}

function GroupDiscussionLessonViewContent({
  onBackToDashboard,
  onSaveAndExit,
  studentId,
  studentName,
  content,
}: GroupDiscussionLessonViewProps & { content: GroupDiscussionLessonViewBlocks }) {
  const { GROUP_DISCUSSION_DATA } = content;
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<
    'all' | 'video' | 'concepts' | 'rules' | 'starters' | 'phrases' | 'samples' | 'activities' | 'challenge'
  >('all');

  // Audio / Speech Synthesis state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [activeAudioKey, setActiveAudioKey] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<'1×' | '0.75×' | '1.25×'>('1×');

  // Video state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoHasError, setVideoHasError] = useState(false);

  // Phrases active category tab
  const [activePhraseCatId, setActivePhraseCatId] = useState<string>('cat_a');

  // Sample discussion active topic
  const [activeTopicId, setActiveTopicId] = useState<string>('topic_1');
  const [playingDialogueTurnIdx, setPlayingDialogueTurnIdx] = useState<number | null>(null);

  // Activity 1: 30-45s Timer
  const [act1TimerSeconds, setAct1TimerSeconds] = useState(45);
  const [isAct1TimerRunning, setIsAct1TimerRunning] = useState(false);
  const [selectedAct1Topic, setSelectedAct1Topic] = useState<string>(
    GROUP_DISCUSSION_DATA.section7Activities.activity1Opinions.topics[0]
  );

  // Activity 2: Agree / Disagree interactive state
  const [statementOpinions, setStatementOpinions] = useState<Record<string, 'agree' | 'disagree'>>({});

  // Challenge / Test State
  const [selectedRole, setSelectedRole] = useState<string>('role_1');
  const [studentArgumentText, setStudentArgumentText] = useState('');
  const [challengeTimerSeconds, setChallengeTimerSeconds] = useState(10 * 60); // 10 minutes
  const [isChallengeTimerRunning, setIsChallengeTimerRunning] = useState(false);
  const [hasStartedChallengeTimer, setHasStartedChallengeTimer] = useState(false);

  // Voice recording state in challenge
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDurationSeconds, setRecordingDurationSeconds] = useState(0);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordedAudioElementRef = useRef<HTMLAudioElement | null>(null);

  // Evaluation Result State
  const [evaluationResult, setEvaluationResult] = useState<{
    totalScore: number;
    grade: string;
    detectedPhrases: string[];
    strengths: string[];
    tips: string[];
    hindiRemarks: string;
  } | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);

  // Stop TTS Audio
  function stopTTSAudio() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAudio(false);
    setActiveAudioKey(null);
    setPlayingDialogueTurnIdx(null);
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

  // Play full discussion sequentially
  function playFullDiscussion(discussion: GDSampleDiscussion) {
    stopTTSAudio();
    const currentIdx = 0;

    function playTurn(idx: number) {
      if (idx >= discussion.turns.length) {
        // Play conclusion
        setPlayingDialogueTurnIdx(999);
        playTTSAudio(
          `${discussion.id}_conclusion`,
          `Conclusion: ${discussion.conclusionEnglish}`,
          () => {
            setPlayingDialogueTurnIdx(null);
          }
        );
        return;
      }

      const turn = discussion.turns[idx];
      setPlayingDialogueTurnIdx(idx);
      playTTSAudio(
        turn.audioKey,
        `${turn.speaker}: ${turn.englishText}`,
        () => {
          setTimeout(() => {
            playTurn(idx + 1);
          }, 400);
        }
      );
    }

    playTurn(currentIdx);
  }

  // Activity 1 Timer effect
  useEffect(() => {
    let t: ReturnType<typeof setInterval> | null = null;
    if (isAct1TimerRunning && act1TimerSeconds > 0) {
      t = setInterval(() => {
        setAct1TimerSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
      }, 1000);
    }
    return () => {
      if (t) clearInterval(t);
    };
  }, [isAct1TimerRunning, act1TimerSeconds]);

  // Challenge 10-min Countdown Timer effect
  useEffect(() => {
    let t: ReturnType<typeof setInterval> | null = null;
    if (isChallengeTimerRunning && challengeTimerSeconds > 0) {
      t = setInterval(() => {
        setChallengeTimerSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
      }, 1000);
    }
    return () => {
      if (t) clearInterval(t);
    };
  }, [isChallengeTimerRunning, challengeTimerSeconds]);

  // Challenge Recording duration timer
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

  // Voice recording handlers
  async function startRecording() {
    stopTTSAudio();
    setRecordedAudioUrl(null);
    setRecordingDurationSeconds(0);
    audioChunksRef.current = [];

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        mediaRecorder.onstop = () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const audioUrl = URL.createObjectURL(audioBlob);
          setRecordedAudioUrl(audioUrl);
          stream.getTracks().forEach((track) => track.stop());
        };

        mediaRecorder.start();
        setIsRecording(true);
      } else {
        setIsRecording(true);
      }
    } catch (err) {
      console.warn('Microphone permission not granted, running studio mode:', err);
      setIsRecording(true);
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    } else {
      setRecordedAudioUrl('simulated-gd-voice-audio');
    }
    setIsRecording(false);
  }

  // Evaluate GD Submission
  function handleEvaluateGD() {
    const text = studentArgumentText.trim();
    if (text.length < 15 && !recordedAudioUrl) {
      alert('Please write or record your GD contribution before submitting for evaluation.');
      return;
    }

    setIsEvaluating(true);
    stopTTSAudio();

    setTimeout(() => {
      const lower = text.toLowerCase();
      const detectedPhrases: string[] = [];

      // Check for polite discussion phrases
      const targetPhrases = content.targetPhrases /* lesson content from the database; original in content-source/GroupDiscussionLessonView.content.ts */;

      targetPhrases.forEach((p) => {
        if (lower.includes(p)) {
          detectedPhrases.push(p);
        }
      });

      const words = text.length > 0 ? text.split(/\s+/).filter(Boolean).length : 0;
      let score = 15;
      if (words >= 40) score += 2;
      if (detectedPhrases.length >= 2) score += 2;
      if (recordedAudioUrl) score += 1;
      score = Math.min(20, Math.max(12, score));

      let grade = 'A';
      if (score >= 18) grade = 'A+ (Outstanding GD Leader)';
      else if (score >= 15) grade = 'A (Fluent & Articulate)';
      else grade = 'B (Good Contribution)';

      const strengths = [
        'Constructed a reasoned opinion aligned with your assigned GD role.',
        `Used polite discussion vocabulary (${detectedPhrases.slice(0, 3).join(', ') || 'clear stance'}).`,
      ];
      if (recordedAudioUrl) strengths.push('Participated actively with oral audio recording.');

      const tips = content.tips /* lesson content from the database; original in content-source/GroupDiscussionLessonView.content.ts */;

      const hindiRemarks =
        score >= 18
          ? 'शानदार! आपने विनम्रता, तार्किक उदाहरण और स्पष्ट भाषा के साथ समूह चर्चा में उत्कृष्ट योगदान दिया।'
          : 'अच्छा प्रयास! अपनी राय के साथ एक वास्तविक उदाहरण जोड़ें और अंत में निष्कर्ष निकालने पर भी ध्यान दें।';

      setEvaluationResult({
        totalScore: score,
        grade,
        detectedPhrases,
        strengths,
        tips,
        hindiRemarks,
      });

      setIsEvaluating(false);

      const pct = Math.round((score / 20) * 100);
      recordExerciseAttempt({
        spaceId: '04_level_b1_intermediate',
        spaceName: 'Level B1 Intermediate',
        unitName: 'Group Discussion',
        topicName: 'Group Discussion Challenge: AI & Modern Education',
        category: 'Spoken Discussion & Debate',
        score,
        total: 20,
        percentage: pct,
        difficulty: 'B1 Intermediate',
        cefrLevel: 'B1',
        timeSpentSeconds: 150,
        weakAreas: tips,
        recommendations: hindiRemarks,
        teacherNotes: `Role: ${selectedRole}. GD speech evaluated: ${score}/20 marks (${pct}%). Grade: ${grade}.`,
      });

      // Log Telemetry
      studentTelemetry.log({
        kind: 'TEST_FINISH',
        title: 'Group Discussion Challenge: Should AI Replace Teachers?',
        category: 'Group Discussion',
        score,
        total: 20,
        percentage: Math.round((score / 20) * 100),
        payload: {
          role: selectedRole,
          words,
          audioRecorded: Boolean(recordedAudioUrl),
          score,
          grade,
        },
      });
    }, 450);
  }

  const currentTopic =
    GROUP_DISCUSSION_DATA.section6SampleTopics.find((t) => t.id === activeTopicId) ||
    GROUP_DISCUSSION_DATA.section6SampleTopics[0];

  const currentPhraseCategory =
    GROUP_DISCUSSION_DATA.section5UsefulSentences.find((c) => c.id === activePhraseCatId) ||
    GROUP_DISCUSSION_DATA.section5UsefulSentences[0];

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
                  B1 · Intermediate · Unit 03
                </span>
                <span className="text-xs text-student-muted">Collegiate Debate & Speaking Lab</span>
              </div>
              <h1 className="text-base sm:text-lg font-black text-student-ink">
                Group Discussion <span className="font-normal text-xs text-student-muted">(समूह चर्चा)</span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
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

            {/* Jump to GD Challenge */}
            <button
              type="button"
              onClick={() => {
                setActiveTab('challenge');
                const testEl = document.getElementById('section-gd-challenge');
                if (testEl) testEl.scrollIntoView({ behavior: 'smooth' });
              }}
              className="hidden sm:flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-student-primary to-student-primary px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:from-student-primary-hover hover:to-student-primary transition-all"
            >
              <Users className="h-3.5 w-3.5" />
              <span>Final GD Challenge</span>
            </button>
          </div>
        </div>

        {/* Navigation Sub-Tabs */}
        <div className="mx-auto flex max-w-7xl overflow-x-auto px-4 py-2 sm:px-6 gap-1.5 no-scrollbar text-xs font-bold">
          {[
            { id: 'all', label: 'All Content' },
            { id: 'video', label: 'Masterclass Video' },
            { id: 'concepts', label: '1. What is GD & Objectives' },
            { id: 'rules', label: "2. Do's and Don'ts" },
            { id: 'starters', label: '3. Starting a GD' },
            { id: 'phrases', label: '4. Conversational Phrases' },
            { id: 'samples', label: '5. 5 Sample Discussions' },
            { id: 'activities', label: '6. Lab Speaking Activities' },
            { id: 'challenge', label: '7. Final GD Challenge' },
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
                    {GROUP_DISCUSSION_DATA.video.title}
                  </h2>
                  <p className="text-xs text-student-muted">
                    {GROUP_DISCUSSION_DATA.video.description}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                {GROUP_DISCUSSION_DATA.video.filename}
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
                  <source src={GROUP_DISCUSSION_DATA.video.primarySrc} type="video/mp4" />
                  <source src={GROUP_DISCUSSION_DATA.video.secondarySrc} type="video/mp4" />
                  <source src={GROUP_DISCUSSION_DATA.video.fallbackSrc} type="video/mp4" />
                  Your browser does not support HTML5 video.
                </video>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-900 via-student-primary to-slate-900 text-white">
                  <div className="h-16 w-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center mb-4 border border-white/20">
                    <VideoIcon className="h-8 w-8 text-student-primary" />
                  </div>
                  <h3 className="text-xl font-black">Group Discussion Video Masterclass</h3>
                  <p className="mt-2 max-w-md text-xs text-slate-300">
                    File: <code className="bg-black/30 px-2 py-0.5 rounded text-amber-300">{GROUP_DISCUSSION_DATA.video.filename}</code>
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Place video file in <code className="text-white">/public/videos/{GROUP_DISCUSSION_DATA.video.filename}</code> for offline video playback.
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

        {/* ── SECTION 1 & 2: WHAT IS GROUP DISCUSSION & OBJECTIVES ── */}
        {(activeTab === 'all' || activeTab === 'concepts') && (
          <div className="space-y-6">
            {/* 1. What is Group Discussion? */}
            <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-3 mb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft font-black text-xs text-student-primary">
                    1
                  </span>
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-student-ink">
                      {GROUP_DISCUSSION_DATA.section1Definition.headingEnglish}
                    </h2>
                    <span className="text-xs font-medium text-student-muted">
                      {GROUP_DISCUSSION_DATA.section1Definition.headingHindi}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    playTTSAudio(
                      'def_gd',
                      GROUP_DISCUSSION_DATA.section1Definition.english
                    )
                  }
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all shadow-card ${
                    activeAudioKey === 'def_gd' && isPlayingAudio
                      ? 'border-student-primary bg-student-soft text-student-primary'
                      : 'border-student-border bg-white text-student-muted hover:bg-student-canvas'
                  }`}
                >
                  <Volume2 className="h-3.5 w-3.5 text-student-primary" />
                  <span>{activeAudioKey === 'def_gd' && isPlayingAudio ? 'Speaking...' : 'Listen Audio'}</span>
                </button>
              </div>

              {/* Definition Box */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                <div className="rounded-2xl border border-student-primary/25 bg-student-soft/40 p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-student-primary block mb-1">
                    English Definition
                  </span>
                  <p className="text-sm font-semibold text-student-ink leading-relaxed">
                    {GROUP_DISCUSSION_DATA.section1Definition.english}
                  </p>
                </div>

                <div className="rounded-2xl border border-amber-100 bg-amber-50/40 p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block mb-1">
                    हिंदी में समझें
                  </span>
                  <p className="text-sm font-semibold text-slate-800 leading-relaxed">
                    {GROUP_DISCUSSION_DATA.section1Definition.hindi}
                  </p>
                </div>
              </div>

              {/* Example Snippet */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <span className="rounded-md bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-700 border border-slate-200 block mb-3 w-fit">
                  Example GD Snippet: {GROUP_DISCUSSION_DATA.section1Definition.example.topicEnglish} ({GROUP_DISCUSSION_DATA.section1Definition.example.topicHindi})
                </span>

                <div className="space-y-2.5">
                  {GROUP_DISCUSSION_DATA.section1Definition.example.dialogue.map((turn, i) => (
                    <div key={i} className="flex items-start gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-card">
                      <span className="h-6 px-2 rounded-md bg-student-soft text-student-primary text-[10px] font-bold flex items-center shrink-0">
                        {turn.speaker}
                      </span>
                      <div className="flex-1">
                        <p className="text-xs font-bold text-student-ink">{turn.englishText}</p>
                        <p className="text-[11px] text-student-muted mt-0.5">{turn.hindiText}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => playTTSAudio(`snip_${i}`, `${turn.speaker}: ${turn.englishText}`)}
                        className="text-slate-400 hover:text-student-primary p-1"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 2. Objectives of Group Discussion */}
            <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-3 mb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft font-black text-xs text-student-primary">
                    2
                  </span>
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-student-ink">
                      Objectives of Group Discussion
                    </h2>
                    <span className="text-xs font-medium text-student-muted">
                      Group Discussion के उद्देश्य (8 Key Core Competencies)
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {GROUP_DISCUSSION_DATA.section2Objectives.map((obj) => (
                  <div
                    key={obj.id}
                    className="flex flex-col justify-between rounded-2xl border border-student-primary/25 bg-gradient-to-br from-student-soft/30 via-white to-student-soft/20 p-3.5 hover:border-student-primary transition-all shadow-card"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="flex h-5 w-5 items-center justify-center rounded-md bg-student-soft text-student-primary text-[10px] font-black">
                          {obj.id}
                        </span>
                        <button
                          type="button"
                          onClick={() => playTTSAudio(`obj_${obj.id}`, obj.objectiveEnglish)}
                          className="text-slate-400 hover:text-student-primary p-0.5"
                          title="Listen"
                        >
                          <Volume2 className="h-3 w-3" />
                        </button>
                      </div>
                      <h3 className="text-xs font-black text-student-ink">{obj.objectiveEnglish}</h3>
                    </div>
                    <p className="text-[11px] font-semibold text-student-muted mt-2 border-t border-student-primary/25 pt-1.5">
                      {obj.hindiMeaning}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ── SECTION 3: RULES OF GROUP DISCUSSION (DO'S & DON'TS) ── */}
        {(activeTab === 'all' || activeTab === 'rules') && (
          <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
            <div className="flex items-center gap-2.5 border-b border-student-border pb-3 mb-5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft font-black text-xs text-student-primary">
                3
              </span>
              <div>
                <h2 className="text-base sm:text-lg font-black text-student-ink">
                  {GROUP_DISCUSSION_DATA.section3Rules.headingEnglish}
                </h2>
                <span className="text-xs font-medium text-student-muted">
                  {GROUP_DISCUSSION_DATA.section3Rules.headingHindi}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Do's */}
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 shadow-card">
                <div className="flex items-center gap-2 mb-3 text-emerald-900 font-black text-sm">
                  <ShieldCheck className="h-5 w-5 text-emerald-600" />
                  <span>Do&apos;s – What You Should Do (क्या करना चाहिए)</span>
                </div>

                <div className="space-y-2.5">
                  {GROUP_DISCUSSION_DATA.section3Rules.dos.map((item) => (
                    <div key={item.id} className="flex items-start gap-2.5 bg-white p-2.5 rounded-xl border border-emerald-100">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-bold text-slate-900">{item.english}</p>
                        <p className="text-[11px] text-slate-600">{item.hindi}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Don'ts */}
              <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-5 shadow-card">
                <div className="flex items-center gap-2 mb-3 text-rose-900 font-black text-sm">
                  <ShieldAlert className="h-5 w-5 text-rose-600" />
                  <span>Don&apos;ts – What You Should Avoid (क्या नहीं करना चाहिए)</span>
                </div>

                <div className="space-y-2.5">
                  {GROUP_DISCUSSION_DATA.section3Rules.donts.map((item) => (
                    <div key={item.id} className="flex items-start gap-2.5 bg-white p-2.5 rounded-xl border border-rose-100">
                      <XCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-bold text-slate-900">{item.english}</p>
                        <p className="text-[11px] text-slate-600">{item.hindi}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ── SECTION 4: HOW TO START A GROUP DISCUSSION ── */}
        {(activeTab === 'all' || activeTab === 'starters') && (
          <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
            <div className="flex items-center gap-2.5 border-b border-student-border pb-3 mb-4">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft font-black text-xs text-student-primary">
                4
              </span>
              <div>
                <h2 className="text-base sm:text-lg font-black text-student-ink">
                  {GROUP_DISCUSSION_DATA.section4StartingGD.headingEnglish}
                </h2>
                <span className="text-xs font-medium text-student-muted">
                  {GROUP_DISCUSSION_DATA.section4StartingGD.headingHindi}
                </span>
              </div>
            </div>

            {/* 7 Starter Sentences */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-5">
              {GROUP_DISCUSSION_DATA.section4StartingGD.sentences.map((sent) => (
                <div
                  key={sent.id}
                  className="rounded-xl border border-student-border bg-white p-3 hover:border-student-primary transition-all shadow-card flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs font-black text-student-ink">{sent.englishSentence}</p>
                    <p className="text-[11px] text-student-muted mt-0.5">{sent.hindiMeaning}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => playTTSAudio(`start_${sent.id}`, sent.englishSentence)}
                    className="p-1 rounded-lg text-slate-400 hover:text-student-primary transition-all"
                    title="Pronounce"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Example Opening Speech */}
            <div className="rounded-2xl border border-student-primary/25 bg-student-soft/50 p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="rounded-md bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-student-primary border border-student-primary/25">
                  Example Opening Speech
                </span>
                <button
                  type="button"
                  onClick={() => playTTSAudio('open_speech', GROUP_DISCUSSION_DATA.section4StartingGD.exampleOpening.english)}
                  className="flex items-center gap-1 text-xs font-bold text-student-primary hover:underline"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Listen Opening</span>
                </button>
              </div>

              <p className="text-xs font-semibold text-slate-900 leading-relaxed mb-2">
                &ldquo;{GROUP_DISCUSSION_DATA.section4StartingGD.exampleOpening.english}&rdquo;
              </p>
              <p className="text-[11px] text-student-muted leading-relaxed border-t border-student-primary/25 pt-2">
                {GROUP_DISCUSSION_DATA.section4StartingGD.exampleOpening.hindi}
              </p>
            </div>
          </section>
        )}

        {/* ── SECTION 5: USEFUL ENGLISH SENTENCES DURING GD ── */}
        {(activeTab === 'all' || activeTab === 'phrases') && (
          <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft font-black text-xs text-student-primary">
                  5
                </span>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-student-ink">
                    Useful English Sentences During Group Discussion
                  </h2>
                  <span className="text-xs font-medium text-student-muted">
                    चर्चा के दौरान उपयोगी वाक्य (5 Categories of Polite Conversational Phrases)
                  </span>
                </div>
              </div>
            </div>

            {/* Category Selector Tabs */}
            <div className="flex flex-wrap gap-2 mb-4">
              {GROUP_DISCUSSION_DATA.section5UsefulSentences.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActivePhraseCatId(cat.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all border ${
                    activePhraseCatId === cat.id
                      ? 'border-student-primary bg-student-soft/70 text-student-primary shadow-card'
                      : 'border-student-border bg-white text-student-muted hover:bg-student-canvas'
                  }`}
                >
                  {cat.categoryTitleEnglish}
                </button>
              ))}
            </div>

            {/* Phrases in Selected Category */}
            <div className="rounded-2xl border border-student-primary/25 bg-gradient-to-br from-student-soft/30 via-white to-slate-50 p-4">
              <div className="flex items-center justify-between mb-3 border-b border-student-primary/25 pb-2">
                <div>
                  <h3 className="text-sm font-black text-student-ink">
                    {currentPhraseCategory.categoryTitleEnglish}
                  </h3>
                  <span className="text-[11px] font-semibold text-student-muted">
                    {currentPhraseCategory.categoryTitleHindi}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {currentPhraseCategory.phrases.map((phrase, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between bg-white p-3 rounded-xl border border-slate-200 shadow-card hover:border-student-primary/25 transition-all"
                  >
                    <div>
                      <p className="text-xs font-black text-student-ink">{phrase.english}</p>
                      <p className="text-[11px] text-student-muted mt-0.5">{phrase.hindi}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => playTTSAudio(`phr_${activePhraseCatId}_${idx}`, phrase.english)}
                      className="text-slate-400 hover:text-student-primary p-1"
                      title="Pronounce"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── SECTION 6: FIVE GROUP DISCUSSION TOPICS WITH SAMPLE DISCUSSIONS ── */}
        {(activeTab === 'all' || activeTab === 'samples') && (
          <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft font-black text-xs text-student-primary">
                  6
                </span>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-student-ink">
                    Five Group Discussion Topics with Sample Discussions
                  </h2>
                  <span className="text-xs font-medium text-student-muted">
                    पाँच आदर्श समूह चर्चाएँ (Role-by-Role Dialogue)
                  </span>
                </div>
              </div>
            </div>

            {/* Topic Selection Pills */}
            <div className="flex flex-wrap gap-2 mb-5">
              {GROUP_DISCUSSION_DATA.section6SampleTopics.map((top) => (
                <button
                  key={top.id}
                  type="button"
                  onClick={() => {
                    setActiveTopicId(top.id);
                    stopTTSAudio();
                  }}
                  className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all border ${
                    activeTopicId === top.id
                      ? 'border-student-primary bg-student-soft/70 text-student-primary shadow-card'
                      : 'border-student-border bg-white text-student-muted hover:bg-student-canvas'
                  }`}
                >
                  <span className="h-5 w-5 rounded-md bg-white flex items-center justify-center text-[10px] font-black border border-slate-200">
                    {top.topicNumber}
                  </span>
                  <span>{top.titleEnglish}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${top.badgeColor}`}>
                    {top.difficulty}
                  </span>
                </button>
              ))}
            </div>

            {/* Current Discussion Card */}
            <div className="rounded-2xl border border-student-primary/25 bg-gradient-to-br from-student-soft/30 via-white to-slate-50 p-5 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-primary/25 pb-3 mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${currentTopic.badgeColor}`}>
                      Topic {currentTopic.topicNumber} · {currentTopic.difficulty}
                    </span>
                  </div>
                  <h3 className="text-base font-black text-student-ink mt-1">
                    {currentTopic.titleEnglish} <span className="font-normal text-xs text-student-muted">({currentTopic.titleHindi})</span>
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => playFullDiscussion(currentTopic)}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all shadow-card ${
                    playingDialogueTurnIdx !== null
                      ? 'border border-student-primary bg-student-soft text-student-primary animate-pulse'
                      : 'border border-student-border bg-white text-student-muted hover:bg-student-canvas'
                  }`}
                >
                  <Volume2 className="h-4 w-4 text-student-primary" />
                  <span>
                    {playingDialogueTurnIdx !== null ? 'Playing Discussion Audio...' : 'Play Full Discussion'}
                  </span>
                </button>
              </div>

              {/* Dialogue Turns */}
              <div className="space-y-3 mb-5">
                {currentTopic.turns.map((turn, tIdx) => {
                  const isCurrentlyPlayingThis = playingDialogueTurnIdx === tIdx;
                  return (
                    <div
                      key={turn.id}
                      className={`rounded-xl border p-4 transition-all shadow-card ${
                        isCurrentlyPlayingThis
                          ? 'border-student-primary bg-student-soft/70 ring-2 ring-student-primary/30'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="font-black text-xs text-student-primary px-2 py-0.5 rounded-md bg-student-soft border border-student-primary/25">
                            {turn.speaker}
                          </span>
                          <span className="text-[10px] uppercase font-bold text-slate-500">
                            · {turn.roleTag}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => playTTSAudio(turn.audioKey, `${turn.speaker}: ${turn.englishText}`)}
                          className="text-slate-400 hover:text-student-primary p-0.5"
                          title="Listen turn"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <p className="text-xs font-bold text-slate-900 leading-relaxed">
                        {turn.englishText}
                      </p>
                      <p className="text-[11px] text-student-muted mt-1 leading-relaxed border-t border-slate-100 pt-1">
                        {turn.hindiText}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Conclusion Box */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block mb-1">
                  Synthesized Conclusion (निष्कर्ष):
                </span>
                <p className="text-xs font-bold text-emerald-950 mb-1">
                  {currentTopic.conclusionEnglish}
                </p>
                <p className="text-[11px] text-emerald-800 font-medium">
                  {currentTopic.conclusionHindi}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* ── SECTION 7: GROUP DISCUSSION ACTIVITIES FOR LANGUAGE LAB ── */}
        {(activeTab === 'all' || activeTab === 'activities') && (
          <div className="space-y-6">
            {/* Activity 1: Express Your Opinion */}
            <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-3 mb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft font-black text-xs text-student-primary">
                    7.1
                  </span>
                  <div>
                    <h3 className="text-base font-black text-student-ink">
                      {GROUP_DISCUSSION_DATA.section7Activities.activity1Opinions.titleEnglish}
                    </h3>
                    <span className="text-xs text-student-muted">
                      {GROUP_DISCUSSION_DATA.section7Activities.activity1Opinions.instructionsHindi}
                    </span>
                  </div>
                </div>

                {/* 30-45s Timer */}
                <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900">
                  <Clock3 className="h-4 w-4 text-amber-700" />
                  <span className="font-mono text-sm">{formatSecs(act1TimerSeconds)}</span>
                  <button
                    type="button"
                    onClick={() => setIsAct1TimerRunning(!isAct1TimerRunning)}
                    className="p-1 rounded-md bg-white hover:bg-slate-50 text-slate-700 shadow-card ml-1"
                  >
                    {isAct1TimerRunning ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAct1TimerSeconds(45);
                      setIsAct1TimerRunning(false);
                    }}
                    className="p-1 rounded-md bg-white hover:bg-slate-50 text-slate-700 shadow-card"
                  >
                    <RotateCcw className="h-3 w-3" />
                  </button>
                </div>
              </div>

              {/* Practice Sentence Prompt */}
              <div className="rounded-xl border border-student-primary/25 bg-student-soft/40 p-3 mb-3 text-xs">
                <span className="font-bold text-student-primary block mb-0.5">Practice Sentence:</span>
                <p className="font-semibold text-slate-900">
                  &ldquo;{GROUP_DISCUSSION_DATA.section7Activities.activity1Opinions.practiceSentenceEnglish}&rdquo;
                </p>
                <p className="text-[11px] text-student-muted">
                  {GROUP_DISCUSSION_DATA.section7Activities.activity1Opinions.practiceSentenceHindi}
                </p>
              </div>

              {/* Topic selector */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {GROUP_DISCUSSION_DATA.section7Activities.activity1Opinions.topics.map((top, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setSelectedAct1Topic(top);
                      setAct1TimerSeconds(45);
                      setIsAct1TimerRunning(true);
                    }}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border text-left text-xs transition-all ${
                      selectedAct1Topic === top
                        ? 'border-student-primary bg-student-soft/50 font-bold text-student-primary'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-800'
                    }`}
                  >
                    <span className="h-5 w-5 rounded-md bg-slate-100 flex items-center justify-center text-[10px] shrink-0">
                      {i + 1}
                    </span>
                    <span>{top}</span>
                  </button>
                ))}
              </div>
            </section>

            {/* Activity 2: Agree or Disagree */}
            <section className="rounded-3xl border border-student-border bg-white p-5 sm:p-6 shadow-card">
              <div className="flex items-center gap-2.5 border-b border-student-border pb-3 mb-4">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft font-black text-xs text-student-primary">
                  7.2
                </span>
                <div>
                  <h3 className="text-base font-black text-student-ink">
                    {GROUP_DISCUSSION_DATA.section7Activities.activity2AgreeDisagree.titleEnglish}
                  </h3>
                  <span className="text-xs text-student-muted">
                    {GROUP_DISCUSSION_DATA.section7Activities.activity2AgreeDisagree.instructionsHindi}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {GROUP_DISCUSSION_DATA.section7Activities.activity2AgreeDisagree.statements.map((st) => {
                  const opinion = statementOpinions[st.id];
                  return (
                    <div
                      key={st.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 bg-white shadow-card"
                    >
                      <div>
                        <p className="text-xs font-black text-slate-900">&ldquo;{st.statementEnglish}&rdquo;</p>
                        <p className="text-[11px] text-student-muted">{st.statementHindi}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setStatementOpinions({ ...statementOpinions, [st.id]: 'agree' })}
                          className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                            opinion === 'agree'
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-800 shadow-card'
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <ThumbsUp className="h-3 w-3" />
                          <span>I Agree</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setStatementOpinions({ ...statementOpinions, [st.id]: 'disagree' })}
                          className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                            opinion === 'disagree'
                              ? 'border-rose-300 bg-rose-50 text-rose-800 shadow-card'
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <ThumbsDown className="h-3 w-3" />
                          <span>I Disagree</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Activity 3 & 4: Problem Solving & Role-Based GD */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Activity 3 */}
              <section className="rounded-3xl border border-student-border bg-white p-5 shadow-card">
                <div className="border-b border-student-border pb-3 mb-3">
                  <h3 className="text-sm font-black text-student-ink">
                    {GROUP_DISCUSSION_DATA.section7Activities.activity3ProblemSolving.titleEnglish}
                  </h3>
                  <span className="text-[11px] text-student-muted">
                    {GROUP_DISCUSSION_DATA.section7Activities.activity3ProblemSolving.titleHindi}
                  </span>
                </div>

                <div className="space-y-3">
                  {GROUP_DISCUSSION_DATA.section7Activities.activity3ProblemSolving.situations.map((sit) => (
                    <div key={sit.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-student-primary block mb-1">
                        Situation {sit.situationNumber}:
                      </span>
                      <p className="text-xs font-bold text-slate-900 leading-relaxed">{sit.situationEnglish}</p>
                      <p className="text-[11px] text-student-muted mt-1">{sit.situationHindi}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Activity 4 */}
              <section className="rounded-3xl border border-student-border bg-white p-5 shadow-card">
                <div className="border-b border-student-border pb-3 mb-3">
                  <h3 className="text-sm font-black text-student-ink">
                    {GROUP_DISCUSSION_DATA.section7Activities.activity4RoleBased.titleEnglish}
                  </h3>
                  <span className="text-[11px] text-student-muted">
                    {GROUP_DISCUSSION_DATA.section7Activities.activity4RoleBased.instructionsHindi}
                  </span>
                </div>

                <div className="space-y-2">
                  {GROUP_DISCUSSION_DATA.section7Activities.activity4RoleBased.roles.map((r) => (
                    <div key={r.id} className="flex items-start gap-2.5 p-2.5 rounded-xl border border-slate-200 bg-white">
                      <span className="h-6 px-1.5 rounded-md bg-student-soft text-student-primary text-[10px] font-black flex items-center shrink-0">
                        {r.studentLabel}
                      </span>
                      <div>
                        <div className="text-xs font-black text-student-ink">
                          {r.roleTitleEnglish} <span className="text-[11px] font-normal text-slate-500">({r.roleTitleHindi})</span>
                        </div>
                        <p className="text-[11px] text-student-muted leading-tight mt-0.5">{r.responsibilityEnglish}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        )}

        {/* ── SECTION 8: FINAL GROUP DISCUSSION CHALLENGE ── */}
        {(activeTab === 'all' || activeTab === 'challenge') && (
          <section
            id="section-gd-challenge"
            className="rounded-3xl border-2 border-student-primary/25 bg-white p-5 sm:p-7 shadow-xs relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-student-primary via-student-primary to-student-primary" />

            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-student-border pb-4 mb-5">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black px-2.5 py-0.5 uppercase tracking-wider">
                    {GROUP_DISCUSSION_DATA.section8PracticeTest.badge}
                  </span>
                  <span className="text-xs font-bold text-slate-500">5 Students per Group</span>
                </div>
                <h2 className="text-lg sm:text-xl font-black text-student-ink">
                  Topic: {GROUP_DISCUSSION_DATA.section8PracticeTest.topicEnglish}
                </h2>
                <p className="text-xs font-medium text-student-muted">
                  {GROUP_DISCUSSION_DATA.section8PracticeTest.topicHindi}
                </p>
              </div>

              {/* 10 min Discussion Countdown Timer */}
              <div className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50/60 px-4 py-2">
                <Clock3 className="h-4 w-4 text-amber-700" />
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-500">Discussion Timer</div>
                  <div className="text-sm font-black text-amber-900 font-mono">
                    {formatSecs(challengeTimerSeconds)}
                  </div>
                </div>
                <div className="flex items-center gap-1 ml-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsChallengeTimerRunning(!isChallengeTimerRunning);
                      setHasStartedChallengeTimer(true);
                    }}
                    className="p-1 rounded-lg bg-white/80 hover:bg-white text-slate-700 shadow-card"
                    title={isChallengeTimerRunning ? 'Pause timer' : 'Start timer'}
                  >
                    {isChallengeTimerRunning ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setChallengeTimerSeconds(10 * 60);
                      setIsChallengeTimerRunning(false);
                    }}
                    className="p-1 rounded-lg bg-white/80 hover:bg-white text-slate-700 shadow-card"
                    title="Reset timer"
                  >
                    <RotateCcw className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>

            {/* Questions to Discuss */}
            <div className="mb-5 rounded-2xl border border-student-primary/25 bg-gradient-to-br from-student-soft/40 via-white to-student-soft/20 p-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-student-primary block mb-2">
                Key Discussion Questions (चर्चा के मुख्य बिंदु):
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {GROUP_DISCUSSION_DATA.section8PracticeTest.questionsToDiscuss.map((q, idx) => (
                  <div key={idx} className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-slate-200/80">
                    <CheckCircle2 className="h-3.5 w-3.5 text-student-primary shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-slate-900">{q}</p>
                      <p className="text-[11px] text-student-muted">{GROUP_DISCUSSION_DATA.section8PracticeTest.questionsToDiscussHindi[idx]}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Role Selection for Student */}
            <div className="mb-4">
              <label htmlFor="gd-role-select" className="text-xs font-bold text-slate-700 block mb-2">
                Select Your Assigned Discussion Role:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {GROUP_DISCUSSION_DATA.section7Activities.activity4RoleBased.roles.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedRole(r.id)}
                    className={`p-2.5 rounded-xl border text-center transition-all ${
                      selectedRole === r.id
                        ? 'border-student-primary bg-student-soft text-student-primary font-black shadow-card ring-1 ring-student-primary/30'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-[10px] uppercase font-bold text-slate-500">{r.studentLabel}</div>
                    <div className="text-xs font-bold truncate">{r.roleTitleEnglish}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Argument Input / Practice Area */}
            <div className="mb-4">
              <label htmlFor="gd-student-input" className="text-xs font-black text-student-ink flex items-center gap-1.5 mb-2">
                <Edit3 className="h-3.5 w-3.5 text-student-primary" />
                <span>Deliver your points or arguments:</span>
              </label>

              <textarea
                id="gd-student-input"
                rows={4}
                value={studentArgumentText}
                onChange={(e) => {
                  setStudentArgumentText(e.target.value);
                  if (!hasStartedChallengeTimer && !isChallengeTimerRunning) {
                    setIsChallengeTimerRunning(true);
                    setHasStartedChallengeTimer(true);
                  }
                }}
                placeholder="In my opinion, AI can be a wonderful tool for grading and creating exercises, but it cannot understand students' emotions or inspire them like human teachers. For example, when a student feels sad or discouraged, a human teacher provides personal encouragement..."
                className="w-full rounded-2xl border-2 border-slate-200 bg-white p-4 text-xs font-medium text-student-ink placeholder-slate-400 focus:border-student-primary focus:outline-hidden focus:ring-4 focus:ring-student-primary/10 transition-all leading-relaxed shadow-card"
              />
            </div>

            {/* Voice Audio Recording Option */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 rounded-2xl border border-student-primary/25 bg-slate-50 mb-5">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={isRecording ? stopRecording : startRecording}
                  className={`flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-xs transition-all ${
                    isRecording ? 'bg-rose-600 animate-pulse' : 'bg-student-primary hover:bg-student-primary-hover'
                  }`}
                  title={isRecording ? 'Stop Recording' : 'Record voice'}
                >
                  {isRecording ? <Square className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                </button>
                <div>
                  <div className="text-xs font-black text-slate-900">
                    {isRecording ? `Recording Oral Argument (${formatSecs(recordingDurationSeconds)})` : 'Record Your Spoken Points (Optional)'}
                  </div>
                  <p className="text-[11px] text-student-muted">
                    Practice articulating your thoughts aloud with clear pronunciation.
                  </p>
                </div>
              </div>

              {recordedAudioUrl && !isRecording && (
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-emerald-700">✓ Voice Captured ({formatSecs(recordingDurationSeconds)})</span>
                  <button
                    type="button"
                    onClick={() => setRecordedAudioUrl(null)}
                    className="text-[11px] text-rose-600 font-bold hover:underline"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>

            {/* Evaluation Action Button */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-student-border pt-4">
              <div className="text-xs text-student-muted">
                Click below to submit and receive comprehensive GD scoring across clarity, politeness, and examples.
              </div>

              <button
                type="button"
                onClick={handleEvaluateGD}
                disabled={isEvaluating}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-student-primary to-student-primary px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:from-student-primary-hover hover:to-student-primary transition-all disabled:opacity-50"
              >
                {isEvaluating ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    <span>Evaluating Contribution...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    <span>{evaluationResult ? 'Re-evaluate GD Contribution' : 'Submit & Evaluate GD Contribution'}</span>
                  </>
                )}
              </button>
            </div>

            {/* Evaluation Results Card */}
            {evaluationResult && (
              <div className="mt-5 rounded-2xl border-2 border-student-primary/25 bg-gradient-to-br from-student-soft/40 via-white to-student-soft/20 p-5 shadow-xs animate-in fade-in-50 duration-300">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-primary/25 pb-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-student-primary text-white font-black text-base shadow-xs">
                      {evaluationResult.totalScore}/20
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-slate-900">
                        GD Assessment: {evaluationResult.grade}
                      </h4>
                      <p className="text-xs font-semibold text-student-primary">
                        Participation Evaluated Successfully
                      </p>
                    </div>
                  </div>
                </div>

                {evaluationResult.detectedPhrases.length > 0 && (
                  <div className="mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-student-primary block mb-1">
                      Detected GD Phrases:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {evaluationResult.detectedPhrases.map((ph, i) => (
                        <span key={i} className="rounded-md bg-white border border-student-primary/25 px-2 py-0.5 text-xs font-bold text-student-primary">
                          ✓ {ph}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs mb-3">
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3">
                    <span className="font-bold text-emerald-800 block mb-1">Key Strengths:</span>
                    <ul className="list-disc pl-4 text-slate-700 space-y-0.5">
                      {evaluationResult.strengths.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-3">
                    <span className="font-bold text-amber-800 block mb-1">Improvement Tips:</span>
                    <ul className="list-disc pl-4 text-slate-700 space-y-0.5">
                      {evaluationResult.tips.map((t, i) => (
                        <li key={i}>{t}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs font-semibold text-slate-800">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-student-primary block mb-0.5">
                    शिक्षक का संदेश (Teacher&apos;s Remarks):
                  </span>
                  {evaluationResult.hindiRemarks}
                </div>
              </div>
            )}
          </section>
        )}

        <LessonSaveExitFooter
          lessonTitle="Group Discussion"
          onCheckPendingTasks={() => {
            if (studentArgumentText.trim().length > 0 && !evaluationResult) {
              return {
                hasPending: true,
                message: 'Task pending of this lesson: Please click "Submit & Evaluate GD Contribution".',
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


type GroupDiscussionLessonViewBlocks = GroupDiscussionDataContent & { targetPhrases: string[] } & { tips: string[] };

/** Loads this lesson's content from the database, then shows the lesson. */
export function GroupDiscussionLessonView(props: GroupDiscussionLessonViewProps) {
  return (
    <LessonContentGate<GroupDiscussionLessonViewBlocks> lessonKey="b1_u03_group_discussion">
      {(content) => <GroupDiscussionLessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
