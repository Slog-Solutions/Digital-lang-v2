import { useState, useRef, useEffect, useMemo } from 'react';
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
  RefreshCw,
  Search,
  ChevronRight,
  Eye,
  FileText,
  FileCheck,
  Edit3,
  Copy,
  Users,
  Zap,
  Volume1,
  Layers,
  ArrowRight,
  MessageSquare,
  ShieldCheck,
  Building,
  Calendar,
  MapPin,
  ClipboardList,
  Target,
  DollarSign,
  TrendingUp,
  HelpCircle,
  Bookmark,
  Share2,
  CheckCheck,
} from 'lucide-react';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/c1_u05_negotiation_debate).
// Original import, kept for reference:
// import {
//   NEGOTIATION_DEBATE_C1_DATA,
//   NegotiationType,
//   NegotiationStep,
//   NegotiationSkill,
//   NegotiationCaseStudy,
//   RolePlayScenario,
//   WritingTaskItem,
//   SituationQuestionItem,
//   QuizQuestionItem,
// } from './negotiationDebateC1Data';
import { recordExerciseAttempt } from './resultTracker';
import { LessonSaveExitFooter } from './LessonSaveExitFooter';
import { LessonContentGate } from './content/LessonContentGate';
import type { NegotiationType, NegotiationStep, NegotiationSkill, NegotiationCaseStudy, RolePlayScenario, WritingTaskItem, SituationQuestionItem, QuizQuestionItem, NegotiationDebateC1DataContent } from './content/types/negotiationDebateC1Data';

interface NegotiationDebateC1LessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  studentId?: string;
  studentName?: string;
}

function NegotiationDebateC1LessonViewContent({
  onBackToDashboard,
  onSaveAndExit,
  studentId,
  studentName,
  content,
}: NegotiationDebateC1LessonViewProps & { content: NegotiationDebateC1LessonViewBlocks }) {
  const { NEGOTIATION_DEBATE_C1_DATA } = content;
  // ── Video State ──
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [isVideoMuted, setIsVideoMuted] = useState<boolean>(false);
  const [videoProgress, setVideoProgress] = useState<number>(0);
  const [videoDuration, setVideoDuration] = useState<number>(0);
  const [videoCurrentTime, setVideoCurrentTime] = useState<number>(0);
  const [videoError, setVideoError] = useState<boolean>(false);

  // ── Speech Synthesis State ──
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [activeSpeechText, setActiveSpeechText] = useState<string | null>(null);

  // ── Main Tab Navigation ──
  // Tab 1: Core Concepts (1 to 5)
  // Tab 2: Useful Sentences Bank (Part 6)
  // Tab 3: Case Studies & Tips (Part 7 & 8)
  // Tab 4: Practice & Assessment (Part 9 & 10)
  const [activeMainTab, setActiveMainTab] = useState<'concepts' | 'phrases' | 'cases' | 'practice_test'>('concepts');

  // Sub-tabs for Core Concepts
  const [conceptSubTab, setConceptSubTab] = useState<'def_importance' | 'types' | 'steps_skills'>('def_importance');

  // Selected Category for Useful Phrases
  const [activePhraseCat, setActivePhraseCat] = useState<'all' | 'starting' | 'making_offer' | 'disagreeing' | 'reaching_agreement' | 'ending'>('all');

  // Selected Case Study
  const [activeCaseStudyId, setActiveCaseStudyId] = useState<string>('case_price');

  // ── Practice Tasks Inputs ──
  const [activePracticeSubTab, setActivePracticeSubTab] = useState<'roleplay' | 'writing' | 'situations' | 'quiz'>('quiz');
  const [writingDrafts, setWritingDrafts] = useState<Record<number, string>>({});
  const [situationAnswers, setSituationAnswers] = useState<Record<number, string>>({});
  const [revealedModelAnswers, setRevealedModelAnswers] = useState<Record<number, boolean>>({});

  // ── Part 10: Quiz Test State ──
  const [quizSelectedOptions, setQuizSelectedOptions] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number>(0);

  // Notification Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // ── Speech Synthesis Helpers ──
  const stopAudio = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setActiveSpeechText(null);
  };

  const speakText = (text: string, rateMultiplier = 1.0) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = speechRate * rateMultiplier;
    utterance.pitch = 1.0;
    utterance.lang = 'en-US';

    utterance.onstart = () => {
      setIsSpeaking(true);
      setActiveSpeechText(text);
    };
    utterance.onend = () => {
      setIsSpeaking(false);
      setActiveSpeechText(null);
    };
    utterance.onerror = () => {
      setIsSpeaking(false);
      setActiveSpeechText(null);
    };

    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  // ── Video Controls ──
  const handleTogglePlayVideo = () => {
    if (!videoRef.current) return;
    if (isVideoPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play().catch(() => setVideoError(true));
    }
    setIsVideoPlaying(!isVideoPlaying);
  };

  const handleToggleMuteVideo = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isVideoMuted;
    setIsVideoMuted(!isVideoMuted);
  };

  const handleSeekVideo = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!videoRef.current || !videoDuration) return;
    const seekPercent = parseFloat(e.target.value);
    const newTime = (seekPercent / 100) * videoDuration;
    videoRef.current.currentTime = newTime;
    setVideoCurrentTime(newTime);
    setVideoProgress(seekPercent);
  };

  const formatVideoTime = (seconds: number) => {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleCopy = (content: string, label: string) => {
    navigator.clipboard.writeText(content);
    setToastMessage(`Copied: ${label}`);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // ── Case Study Active Item ──
  const currentCaseStudy = useMemo(() => {
    return (
      NEGOTIATION_DEBATE_C1_DATA.caseStudies.find((c) => c.id === activeCaseStudyId) ||
      NEGOTIATION_DEBATE_C1_DATA.caseStudies[0]
    );
  }, [activeCaseStudyId]);

  // ── Quiz Submission ──
  const handleSelectQuizOption = (qId: number, optIndex: number) => {
    if (quizSubmitted) return;
    setQuizSelectedOptions((prev) => ({ ...prev, [qId]: optIndex }));
  };

  const handleSubmitQuiz = () => {
    let score = 0;
    NEGOTIATION_DEBATE_C1_DATA.quizQuestions.forEach((q) => {
      if (quizSelectedOptions[q.id] === q.correctIndex) {
        score++;
      }
    });
    setQuizScore(score);
    setQuizSubmitted(true);

    const total = NEGOTIATION_DEBATE_C1_DATA.quizQuestions.length;
    const pct = Math.round((score / total) * 100);
    recordExerciseAttempt({
      spaceId: '06_level_c1_advanced',
      spaceName: 'Level C1 Advanced',
      unitName: 'Negotiation And Debate',
      topicName: 'Workplace Negotiation & Debate Mastery Quiz',
      category: 'Negotiation & Diplomacy',
      score,
      total,
      percentage: pct,
      difficulty: 'C1 Advanced',
      cefrLevel: 'C1',
      timeSpentSeconds: 150,
      weakAreas: NEGOTIATION_DEBATE_C1_DATA.quizQuestions
        .filter((q) => quizSelectedOptions[q.id] !== q.correctIndex)
        .map((q) => q.questionEn),
      recommendations: pct >= 80 ? 'Mastery of C1 negotiation tactics demonstrated.' : 'Review counter-proposals and non-confrontational reframing.',
      teacherNotes: `Negotiation assessment completed with ${score}/${total} (${pct}%).`,
      errors: NEGOTIATION_DEBATE_C1_DATA.quizQuestions
        .filter((q) => quizSelectedOptions[q.id] !== q.correctIndex)
        .map((q) => ({
          prompt: q.questionEn,
          given: q.options[quizSelectedOptions[q.id]] || 'Not answered',
          correct: q.options[q.correctIndex],
          explanation: q.explanation,
        })),
    });

    // Save telemetry to portfolio
    try {
      const entry = {
        studentId: studentId || 'GUEST',
        studentName: studentName || 'Student',
        module: 'C1_Negotiation_Skills',
        score,
        total: NEGOTIATION_DEBATE_C1_DATA.quizQuestions.length,
        timestamp: new Date().toISOString(),
      };
      const existing = JSON.parse(localStorage.getItem('student_quiz_portfolio') || '[]');
      existing.push(entry);
      localStorage.setItem('student_quiz_portfolio', JSON.stringify(existing));
    } catch {
      // ignore
    }
  };

  const handleResetQuiz = () => {
    setQuizSelectedOptions({});
    setQuizSubmitted(false);
    setQuizScore(0);
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-student-canvas pb-24 text-student-ink">
      {/* ── STICKY TOP HEADER ── */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-student-sidebar-border dark-nav-bar bg-student-sidebar text-student-sidebar-ink px-6 py-3.5 backdrop-blur-md shadow-card">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              stopAudio();
              onBackToDashboard();
            }}
            className="flex items-center gap-1.5 rounded-lg border border-student-border bg-white px-3 py-1.5 text-xs font-semibold text-student-muted transition-colors hover:bg-student-canvas hover:text-student-ink cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Dashboard</span>
          </button>
          <div className="h-4 w-[1px] bg-student-border" />
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center rounded-md bg-student-soft px-2 py-0.5 text-[11px] font-bold text-student-primary">
                Level C1 · Advanced Oratory
              </span>
              <h1 className="text-sm font-bold text-student-ink sm:text-base">
                Negotiation Skills (बातचीत द्वारा समझौता करने का कौशल)
              </h1>
            </div>
            <p className="text-[11px] text-student-muted">
              Win-win agreements, diplomacy, counteroffers, conflict resolution, role-play dialogues & assessment
            </p>
          </div>
        </div>

        {/* Audio Speech Controls */}
        <div className="flex items-center gap-2">
          {isSpeaking && (
            <div className="flex items-center gap-1.5 rounded-md bg-[#e0f2fe] px-2.5 py-1 text-xs font-medium text-[#0369a1] animate-pulse">
              <Volume2 className="h-3.5 w-3.5" />
              <span>Voice Read-Aloud Active</span>
            </div>
          )}
          <div className="flex items-center gap-1 rounded-lg border border-student-border bg-student-canvas p-1 text-xs font-medium text-student-muted">
            <span className="px-1 text-[11px] text-student-muted">Voice Speed:</span>
            {[0.8, 1.0, 1.2].map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => setSpeechRate(rate)}
                className={`rounded px-1.5 py-0.5 text-[11px] font-bold transition-colors ${
                  speechRate === rate ? 'bg-white text-student-ink shadow-xs' : 'text-student-muted hover:text-student-ink'
                }`}
              >
                {rate}x
              </button>
            ))}
          </div>
          {isSpeaking && (
            <button
              type="button"
              onClick={stopAudio}
              className="flex items-center gap-1 rounded-lg bg-[#fee4e2] px-2.5 py-1 text-xs font-semibold text-[#d92d20] hover:bg-[#fecdca]"
            >
              <VolumeX className="h-3.5 w-3.5" />
              <span>Stop Audio</span>
            </button>
          )}
        </div>
      </header>

      {/* ── MAIN CONTENT CONTAINER ── */}
      <div className="mx-auto max-w-7xl px-4 py-6 space-y-6 sm:px-6">
        {/* Toast Notification */}
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-student-ink px-4 py-2.5 text-xs font-medium text-white shadow-xl animate-in fade-in slide-in-from-bottom-3">
            <CheckCircle2 className="h-4 w-4 text-[#12b76a]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* ── MASTERCLASS VIDEO PLACEHOLDER ── */}
        <section className="overflow-hidden rounded-2xl border border-student-border bg-white shadow-sm">
          <div className="border-b border-student-border bg-gradient-to-r from-student-canvas to-white p-5 sm:p-6">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-student-primary text-white shadow-md shadow-student-primary/20">
                  <VideoIcon className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-[#eff8ff] px-2 py-0.5 text-[11px] font-bold text-[#175cd3]">
                      Masterclass Video
                    </span>
                    <span className="text-[11px] font-medium text-student-muted">
                      • {NEGOTIATION_DEBATE_C1_DATA.video.durationText}
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-student-ink sm:text-lg">
                    {NEGOTIATION_DEBATE_C1_DATA.video.title}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlayVideo}
                  className="flex items-center gap-2 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-student-primary-hover transition-colors cursor-pointer"
                >
                  {isVideoPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-white" />}
                  <span>{isVideoPlaying ? 'Pause Video' : 'Play Masterclass'}</span>
                </button>
              </div>
            </div>

            <p className="mt-2 text-xs text-student-muted leading-relaxed">
              {NEGOTIATION_DEBATE_C1_DATA.video.description}
            </p>
          </div>

          {/* Video Player Display */}
          <div className="relative aspect-video w-full bg-[#0e121b]">
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              src={NEGOTIATION_DEBATE_C1_DATA.video.primarySrc}
              onTimeUpdate={() => {
                if (videoRef.current) {
                  setVideoCurrentTime(videoRef.current.currentTime);
                  setVideoProgress(
                    (videoRef.current.currentTime / (videoRef.current.duration || 1)) * 100
                  );
                }
              }}
              onLoadedMetadata={() => {
                if (videoRef.current) {
                  setVideoDuration(videoRef.current.duration);
                }
              }}
              onPlay={() => setIsVideoPlaying(true)}
              onPause={() => setIsVideoPlaying(false)}
              onError={() => {
                if (videoRef.current && videoRef.current.src !== NEGOTIATION_DEBATE_C1_DATA.video.secondarySrc) {
                  videoRef.current.src = NEGOTIATION_DEBATE_C1_DATA.video.secondarySrc;
                } else {
                  setVideoError(true);
                }
              }}
            />

            {/* Video Overlay when paused */}
            {!isVideoPlaying && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-[1px] p-4 text-center">
                <button
                  type="button"
                  onClick={handleTogglePlayVideo}
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-student-primary shadow-2xl transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <Play className="h-7 w-7 fill-student-primary translate-x-0.5" />
                </button>
                <p className="mt-3 text-xs font-semibold text-white drop-shadow">
                  Click to start Negotiation & Debate Masterclass
                </p>
                {videoError && (
                  <p className="mt-1 text-[11px] text-[#fca5a5]">
                    Note: Running in demonstration mode.
                  </p>
                )}
              </div>
            )}

            {/* Scrub & Control Bar */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3 text-white">
              <input
                type="range"
                min="0"
                max="100"
                value={videoProgress || 0}
                onChange={handleSeekVideo}
                className="h-1.5 w-full appearance-none rounded-lg bg-white/30 accent-student-primary cursor-pointer"
              />
              <div className="mt-2 flex items-center justify-between text-[11px] font-medium">
                <div className="flex items-center gap-3">
                  <button type="button" onClick={handleTogglePlayVideo} className="hover:text-blue-300">
                    {isVideoPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </button>
                  <button type="button" onClick={handleToggleMuteVideo} className="hover:text-blue-300">
                    {isVideoMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </button>
                  <span>
                    {formatVideoTime(videoCurrentTime)} / {formatVideoTime(videoDuration || 1155)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-white/20 px-1.5 py-0.5 text-[10px]">C1 Masterclass</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── MAJOR TABS NAVIGATION ── */}
        <nav className="flex flex-wrap items-center gap-2 border-b border-student-border pb-2">
          {[
            { id: 'concepts' as const, label: '1–5. Core Concepts & Skills', icon: BookOpen, badge: '5 Sections' },
            { id: 'phrases' as const, label: 'Part 6. Useful Sentences Bank', icon: MessageSquare, badge: '25 Phrases' },
            { id: 'cases' as const, label: 'Part 7 & 8. Dialogues & Tips', icon: Users, badge: '3 Dialogues' },
            { id: 'practice_test' as const, label: 'Part 9 & 10. Practice & Test', icon: Award, badge: '10 Marks' },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeMainTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  stopAudio();
                  setActiveMainTab(tab.id);
                }}
                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-student-primary text-white shadow-sm shadow-student-primary/20'
                    : 'bg-white text-student-muted border border-student-border hover:bg-student-canvas hover:text-student-ink'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-student-muted'}`} />
                <span>{tab.label}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                    isActive ? 'bg-white/20 text-white' : 'bg-student-canvas text-student-muted'
                  }`}
                >
                  {tab.badge}
                </span>
              </button>
            );
          })}
        </nav>

        {/* ══════════════════════════════════════════════════════════
            TAB 1: CORE CONCEPTS & SKILLS (SECTIONS 1 TO 5)
        ══════════════════════════════════════════════════════════ */}
        {activeMainTab === 'concepts' && (
          <div className="space-y-6">
            {/* Sub-tab Switcher */}
            <div className="flex items-center gap-2">
              {[
                { id: 'def_importance' as const, label: '1 & 2. Definition & Importance' },
                { id: 'types' as const, label: '3. Types of Negotiation (5 Types)' },
                { id: 'steps_skills' as const, label: '4 & 5. 7 Steps & 10 Core Skills' },
              ].map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setConceptSubTab(sub.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    conceptSubTab === sub.id
                      ? 'bg-student-ink text-white'
                      : 'bg-white text-student-muted border border-student-border hover:bg-student-canvas'
                  }`}
                >
                  {sub.label}
                </button>
              ))}
            </div>

            {/* Subtab 1: Definition & Importance */}
            {conceptSubTab === 'def_importance' && (
              <div className="space-y-6">
                {/* 1. What is Negotiation? */}
                <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between border-b border-student-border pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary">
                        <BookOpen className="h-4 w-4" />
                      </div>
                      <h3 className="text-base font-bold text-student-ink">
                        1. What is Negotiation? (नेगोशिएशन क्या है?)
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        speakText(NEGOTIATION_DEBATE_C1_DATA.whatIsNegotiation.definitionEn)
                      }
                      className="flex items-center gap-1.5 rounded-lg border border-student-border bg-white px-3 py-1 text-xs font-semibold text-student-primary hover:bg-student-soft"
                    >
                      <Volume1 className="h-3.5 w-3.5" />
                      <span>Listen Definition</span>
                    </button>
                  </div>

                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-[#b2ddff] bg-[#f0f8ff] p-4">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#026aa2]">
                        English Explanation
                      </span>
                      <p className="mt-2 text-xs font-medium text-student-ink leading-relaxed">
                        {NEGOTIATION_DEBATE_C1_DATA.whatIsNegotiation.definitionEn}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#fedf89] bg-[#fffbeb] p-4">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#b54708]">
                        Hindi Explanation (हिंदी व्याख्या)
                      </span>
                      <p className="mt-2 text-xs font-medium text-student-ink leading-relaxed">
                        {NEGOTIATION_DEBATE_C1_DATA.whatIsNegotiation.definitionHi}
                      </p>
                    </div>
                  </div>

                  {/* 5 Simple Examples */}
                  <div className="mt-5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-student-muted">
                      Simple Examples (आसान उदाहरण):
                    </h4>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {NEGOTIATION_DEBATE_C1_DATA.whatIsNegotiation.simpleExamples.map((ex) => (
                        <div
                          key={ex.id}
                          className="flex items-start gap-3 rounded-xl border border-student-border bg-student-canvas p-3.5 hover:border-student-primary/40 transition-colors"
                        >
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-student-soft text-student-primary text-xs font-bold">
                            {ex.id}
                          </div>
                          <div>
                            <span className="inline-block rounded bg-[#e0e2ec] px-1.5 py-0.5 text-[10px] font-bold text-student-muted mb-1">
                              {ex.category}
                            </span>
                            <p className="text-xs font-bold text-student-ink">{ex.en}</p>
                            <p className="text-[11px] text-student-muted mt-0.5">{ex.hi}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 2. Why is Negotiation Important? */}
                <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-2.5 border-b border-student-border pb-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#ecfdf3] text-[#027a48]">
                      <Target className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-student-ink">
                        2. Why is Negotiation Important? (नेगोशिएशन क्यों महत्वपूर्ण है?)
                      </h3>
                      <p className="text-xs text-student-muted">
                        6 core reasons why negotiation is indispensable in modern life & business
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {NEGOTIATION_DEBATE_C1_DATA.importanceList.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-student-border bg-student-canvas p-4 transition-all hover:border-[#027a48]/50 hover:bg-white"
                      >
                        <div className="flex items-center gap-2">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#027a48] text-white text-[11px] font-bold">
                            {item.id}
                          </span>
                          <span className="text-xs font-bold text-student-ink">
                            {item.titleEn}
                          </span>
                        </div>
                        <p className="text-[11px] font-semibold text-[#027a48] pl-8 mt-0.5">
                          {item.titleHi}
                        </p>
                        <p className="mt-2 text-xs text-student-muted leading-relaxed">
                          {item.descEn}
                        </p>
                        <p className="mt-1 text-[11px] text-student-muted leading-tight">
                          {item.descHi}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Subtab 2: Types of Negotiation */}
            {conceptSubTab === 'types' && (
              <div className="space-y-6">
                <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-2.5 border-b border-student-border pb-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f0f9ff] text-[#0284c7]">
                      <Layers className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-student-ink">
                        3. Types of Negotiation (नेगोशिएशन के 5 प्रमुख प्रकार)
                      </h3>
                      <p className="text-xs text-student-muted">
                        Real-world scenarios with illustrative dialogue exchanges
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 space-y-4">
                    {NEGOTIATION_DEBATE_C1_DATA.negotiationTypes.map((t) => (
                      <div
                        key={t.id}
                        className="rounded-xl border border-student-border bg-student-canvas p-4 transition-all hover:border-student-primary/40"
                      >
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <span className="text-[10px] font-bold uppercase text-student-primary">
                              Type {t.id}
                            </span>
                            <h4 className="text-sm font-bold text-student-ink">{t.title}</h4>
                            <p className="text-xs font-medium text-student-muted">{t.hindiTitle}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              speakText(
                                `${t.dialogue.speaker1}: ${t.dialogue.speaker1En}. ${t.dialogue.speaker2}: ${t.dialogue.speaker2En}`
                              )
                            }
                            className="flex items-center gap-1.5 self-start rounded-lg border border-student-border bg-white px-3 py-1.5 text-xs font-semibold text-student-primary hover:bg-student-soft"
                          >
                            <Volume1 className="h-3.5 w-3.5" />
                            <span>Listen Dialogue</span>
                          </button>
                        </div>

                        {/* Bilingual Explanation */}
                        <div className="mt-3 grid gap-2 sm:grid-cols-2 text-xs">
                          <p className="text-student-muted">{t.englishExplanation}</p>
                          <p className="text-student-muted">{t.hindiExplanation}</p>
                        </div>

                        {/* Dialogue Box */}
                        <div className="mt-3 rounded-lg border border-student-border bg-white p-3 space-y-2">
                          <div className="flex items-start gap-2 text-xs">
                            <span className="rounded bg-[#eff8ff] px-2 py-0.5 text-[10px] font-bold text-[#175cd3] shrink-0">
                              {t.dialogue.speaker1} ({t.dialogue.speaker1Role})
                            </span>
                            <div>
                              <p className="font-semibold text-student-ink">{t.dialogue.speaker1En}</p>
                              <p className="text-[11px] text-student-muted">{t.dialogue.speaker1Hi}</p>
                            </div>
                          </div>
                          <div className="flex items-start gap-2 text-xs border-t border-student-border pt-2">
                            <span className="rounded bg-[#f0fdf4] px-2 py-0.5 text-[10px] font-bold text-[#16a34a] shrink-0">
                              {t.dialogue.speaker2} ({t.dialogue.speaker2Role})
                            </span>
                            <div>
                              <p className="font-semibold text-student-ink">{t.dialogue.speaker2En}</p>
                              <p className="text-[11px] text-student-muted">{t.dialogue.speaker2Hi}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Subtab 3: 7 Steps & 10 Skills */}
            {conceptSubTab === 'steps_skills' && (
              <div className="space-y-6">
                {/* 4. Important Steps of Negotiation */}
                <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-2.5 border-b border-student-border pb-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary">
                      <ClipboardList className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-student-ink">
                        4. Important Steps of Negotiation (नेगोशिएशन के 7 महत्वपूर्ण चरण)
                      </h3>
                      <p className="text-xs text-student-muted">
                        Sequential phases from preparation to final formal closing
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3">
                    {NEGOTIATION_DEBATE_C1_DATA.negotiationSteps.map((s) => (
                      <div
                        key={s.stepNumber}
                        className="flex flex-col gap-3 rounded-xl border border-student-border bg-student-canvas p-4 sm:flex-row sm:items-start"
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-student-primary text-white text-xs font-bold">
                          {s.stepNumber}
                        </div>
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-xs font-bold text-student-ink">{s.title}</h4>
                            <span className="text-xs text-student-muted">({s.hindiTitle})</span>
                          </div>
                          <p className="mt-1 text-xs text-student-muted">{s.englishExplanation}</p>
                          <p className="text-[11px] text-student-muted">{s.hindiExplanation}</p>
                          <div className="mt-2 rounded-lg border border-student-border bg-white p-2 text-xs">
                            <span className="font-semibold text-[#026aa2]">Example: </span>
                            <span className="text-student-ink font-medium">{s.exampleEn}</span>
                            <p className="text-[11px] text-student-muted mt-0.5">{s.exampleHi}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 5. Important Negotiation Skills */}
                <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-2.5 border-b border-student-border pb-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#ecfdf3] text-[#027a48]">
                      <ShieldCheck className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-student-ink">
                        5. Important Negotiation Skills (नेगोशिएशन के 10 महत्वपूर्ण कौशल)
                      </h3>
                      <p className="text-xs text-student-muted">
                        Behavioral and psychological competencies required for high-stakes agreements
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 overflow-x-auto rounded-xl border border-student-border">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-student-canvas text-student-muted border-b border-student-border">
                        <tr>
                          <th className="px-4 py-3 font-bold">#</th>
                          <th className="px-4 py-3 font-bold">Skill (कौशल)</th>
                          <th className="px-4 py-3 font-bold">English Explanation</th>
                          <th className="px-4 py-3 font-bold">हिंदी में अर्थ</th>
                          <th className="px-4 py-3 font-bold">Key Executive Behavior</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-student-border">
                        {NEGOTIATION_DEBATE_C1_DATA.negotiationSkills.map((sk) => (
                          <tr key={sk.id} className="hover:bg-student-canvas/60 transition-colors">
                            <td className="px-4 py-3 font-bold text-[#027a48]">{sk.id}</td>
                            <td className="px-4 py-3 font-bold text-student-ink">{sk.skill}</td>
                            <td className="px-4 py-3 text-student-muted">{sk.englishExplanation}</td>
                            <td className="px-4 py-3 font-medium text-student-muted">{sk.hindiMeaning}</td>
                            <td className="px-4 py-3 text-[#026aa2]">{sk.keyBehavior}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════
            TAB 2: PART 6 - USEFUL ENGLISH SENTENCES BANK
        ══════════════════════════════════════════════════════════ */}
        {activeMainTab === 'phrases' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-3 border-b border-student-border pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-student-soft px-2 py-0.5 text-[11px] font-bold text-student-primary">
                      Part 6 · Useful English Sentences
                    </span>
                    <span className="text-xs text-student-muted">25 High-Impact Phrases</span>
                  </div>
                  <h3 className="text-base font-bold text-student-ink mt-1">
                    Sentences for Interviews, Offices, Shops, and Everyday Negotiations
                  </h3>
                </div>

                {/* Filter Pills */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { id: 'all' as const, label: 'All (25)' },
                    { id: 'starting' as const, label: 'Starting' },
                    { id: 'making_offer' as const, label: 'Making Offer' },
                    { id: 'disagreeing' as const, label: 'Disagreeing' },
                    { id: 'reaching_agreement' as const, label: 'Agreement' },
                    { id: 'ending' as const, label: 'Ending' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setActivePhraseCat(p.id)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all cursor-pointer ${
                        activePhraseCat === p.id
                          ? 'bg-student-primary text-white shadow-xs'
                          : 'bg-student-canvas text-student-muted border border-student-border hover:bg-white'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Phrase Categories Display */}
              <div className="mt-6 space-y-6">
                {NEGOTIATION_DEBATE_C1_DATA.usefulPhrases
                  .filter((cat) => activePhraseCat === 'all' || activePhraseCat === cat.categoryKey)
                  .map((cat) => (
                    <div key={cat.categoryKey} className="rounded-xl border border-student-border bg-student-canvas p-5">
                      <div className="flex items-center justify-between border-b border-student-border pb-2.5">
                        <div className="flex items-center gap-2">
                          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-student-primary text-white text-xs font-bold">
                            {cat.title.slice(0, 1)}
                          </span>
                          <h4 className="text-xs font-bold text-student-ink">{cat.title}</h4>
                          <span className="text-xs text-student-muted">({cat.hindiTitle})</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const fullText = cat.phrases.map((p) => p.english).join('. ');
                            speakText(fullText);
                          }}
                          className="flex items-center gap-1 text-xs font-semibold text-student-primary hover:text-student-primary-hover"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          <span>Listen Category</span>
                        </button>
                      </div>

                      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {cat.phrases.map((phrase) => (
                          <div
                            key={phrase.id}
                            className="flex flex-col justify-between rounded-xl border border-student-border bg-white p-3.5 transition-all hover:border-student-primary/40 shadow-card"
                          >
                            <div>
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold text-student-muted">
                                  Phrase #{phrase.id}
                                </span>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => speakText(phrase.english)}
                                    className="text-student-primary hover:text-student-primary-hover"
                                    title="Listen audio"
                                  >
                                    <Volume1 className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleCopy(phrase.english, phrase.english)}
                                    className="text-student-muted hover:text-student-ink"
                                    title="Copy text"
                                  >
                                    <Copy className="h-3 w-3" />
                                  </button>
                                </div>
                              </div>
                              <p className="mt-2 text-xs font-bold text-student-ink leading-snug">
                                {phrase.english}
                              </p>
                            </div>
                            <p className="mt-2 text-[11px] text-student-muted border-t border-student-border pt-1.5 leading-tight">
                              {phrase.hindi}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════
            TAB 3: PART 7 & 8 - CASE STUDIES & DIALOGUES & TIPS
        ══════════════════════════════════════════════════════════ */}
        {activeMainTab === 'cases' && (
          <div className="space-y-6">
            {/* Case Study Selector */}
            <div className="flex flex-wrap items-center gap-2">
              {NEGOTIATION_DEBATE_C1_DATA.caseStudies.map((cs) => (
                <button
                  key={cs.id}
                  type="button"
                  onClick={() => {
                    stopAudio();
                    setActiveCaseStudyId(cs.id);
                  }}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                    activeCaseStudyId === cs.id
                      ? 'bg-student-primary text-white shadow-sm'
                      : 'bg-white text-student-muted border border-student-border hover:bg-student-canvas'
                  }`}
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  <span>{cs.title}</span>
                </button>
              ))}
            </div>

            {/* Selected Case Study Card */}
            <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-2 border-b border-student-border pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="rounded-md bg-student-soft px-2 py-0.5 text-[11px] font-bold text-student-primary">
                    Full Dialogue Transcript
                  </span>
                  <h3 className="text-base font-bold text-student-ink mt-1">
                    {currentCaseStudy.title}
                  </h3>
                  <p className="text-xs text-student-muted">{currentCaseStudy.hindiTitle}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const fullConversation = currentCaseStudy.dialogue
                        .map((d) => `${d.speaker}: ${d.english}`)
                        .join('. ');
                      speakText(fullConversation);
                    }}
                    className="flex items-center gap-1.5 rounded-lg border border-student-border bg-student-canvas px-3 py-1.5 text-xs font-semibold text-student-primary hover:bg-student-soft"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Play Full Dialogue</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const formatted = currentCaseStudy.dialogue
                        .map((d) => `${d.speaker} (${d.role}): ${d.english}\n[Hindi: ${d.hindi}]`)
                        .join('\n\n');
                      handleCopy(formatted, currentCaseStudy.title);
                    }}
                    className="flex items-center gap-1.5 rounded-lg border border-student-border bg-white px-3 py-1.5 text-xs font-semibold text-student-muted hover:bg-student-canvas"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Dialogue</span>
                  </button>
                </div>
              </div>

              {/* Situation Banner */}
              <div className="mt-4 rounded-xl border border-[#b2ddff] bg-[#f0f8ff] p-3 text-xs">
                <span className="font-bold text-[#026aa2]">Situation Context: </span>
                <span className="font-medium text-student-ink">{currentCaseStudy.situationEn}</span>
                <p className="text-[11px] text-student-muted mt-0.5">{currentCaseStudy.situationHi}</p>
              </div>

              {/* Dialogue Conversation Exchanges */}
              <div className="mt-5 space-y-3">
                {currentCaseStudy.dialogue.map((line, idx) => {
                  const isFirstSpeaker = line.speaker === currentCaseStudy.dialogue[0].speaker;
                  return (
                    <div
                      key={idx}
                      className={`flex flex-col rounded-xl p-3.5 border transition-all ${
                        isFirstSpeaker
                          ? 'border-student-border bg-student-canvas'
                          : 'border-[#c7d7fe] bg-[#f8faff]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                            isFirstSpeaker
                              ? 'bg-student-soft text-student-primary'
                              : 'bg-[#ecfdf3] text-[#027a48]'
                          }`}
                        >
                          {line.speaker} ({line.role})
                        </span>
                        <button
                          type="button"
                          onClick={() => speakText(line.english)}
                          className="text-student-primary hover:text-student-primary-hover"
                          title="Listen this turn"
                        >
                          <Volume1 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="mt-2 text-xs font-bold text-student-ink">{line.english}</p>
                      <p className="mt-1 text-[11px] text-student-muted border-t border-student-border/50 pt-1">
                        {line.hindi}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Part 8: 7 Important Negotiation Tips */}
            <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2.5 border-b border-student-border pb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#ecfdf3] text-[#027a48]">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-student-ink">
                    Part 8. Important Negotiation Tips (नेगोशिएशन के 7 महत्वपूर्ण सुझाव)
                  </h3>
                  <p className="text-xs text-student-muted">
                    Practical psychological and strategic rules to keep in mind
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {NEGOTIATION_DEBATE_C1_DATA.negotiationTips.map((tip) => (
                  <div
                    key={tip.id}
                    className="flex items-start gap-3 rounded-xl border border-student-border bg-student-canvas p-3.5 hover:border-[#027a48]/40 transition-colors"
                  >
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#027a48] text-white text-[11px] font-bold">
                      {tip.id}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-student-ink">{tip.tipEn}</p>
                      <p className="text-[11px] text-student-muted mt-0.5">{tip.tipHi}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════
            TAB 4: PART 9 & 10 - PRACTICE TASKS & 10-MARK TEST
        ══════════════════════════════════════════════════════════ */}
        {activeMainTab === 'practice_test' && (
          <div className="space-y-6">
            {/* Sub-tab Navigation */}
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'quiz' as const, label: 'Part 10. Negotiation Skills Test (10 MCQs)', icon: Award },
                { id: 'roleplay' as const, label: 'A. Role-Play Scenarios (7 Pairs)', icon: Users },
                { id: 'writing' as const, label: 'B. Conversation Writing (5 Tasks)', icon: Edit3 },
                { id: 'situations' as const, label: 'C. Situation Questions (5 Prompts)', icon: HelpCircle },
              ].map((sub) => {
                const Icon = sub.icon;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setActivePracticeSubTab(sub.id)}
                    className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                      activePracticeSubTab === sub.id
                        ? 'bg-student-primary text-white shadow-xs'
                        : 'bg-white text-student-muted border border-student-border hover:bg-student-canvas'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{sub.label}</span>
                  </button>
                );
              })}
            </div>

            {/* ── PART 10: QUIZ TEST (10 MCQS) ── */}
            {activePracticeSubTab === 'quiz' && (
              <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
                <div className="flex flex-col gap-3 border-b border-student-border pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-student-soft px-2 py-0.5 text-[11px] font-bold text-student-primary">
                        Part 10 · Skills Assessment
                      </span>
                      <span className="text-xs font-semibold text-student-muted">10 Marks Standard</span>
                    </div>
                    <h3 className="text-base font-bold text-student-ink mt-1">
                      Negotiation Skills Test (नेगोशिएशन कौशल परीक्षा)
                    </h3>
                    <p className="text-xs text-student-muted">
                      Choose one correct answer for each question (प्रत्येक प्रश्न का एक सही उत्तर चुनें)
                    </p>
                  </div>

                  {quizSubmitted ? (
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl border border-[#d1fadf] bg-[#f6fef9] px-4 py-1.5 text-center">
                        <span className="text-[10px] font-bold text-[#027a48] uppercase">Final Score</span>
                        <p className="text-sm font-bold text-[#027a48]">
                          {quizScore} / {NEGOTIATION_DEBATE_C1_DATA.quizQuestions.length} Marks
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleResetQuiz}
                        className="flex items-center gap-1 rounded-lg border border-student-border bg-white px-3 py-1.5 text-xs font-bold text-student-muted hover:bg-student-canvas"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Retake</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSubmitQuiz}
                      disabled={
                        Object.keys(quizSelectedOptions).length <
                        NEGOTIATION_DEBATE_C1_DATA.quizQuestions.length
                      }
                      className="flex items-center gap-2 rounded-xl bg-student-primary px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-student-primary-hover disabled:opacity-50 cursor-pointer"
                    >
                      <CheckCheck className="h-4 w-4" />
                      <span>
                        Submit Test ({Object.keys(quizSelectedOptions).length}/
                        {NEGOTIATION_DEBATE_C1_DATA.quizQuestions.length})
                      </span>
                    </button>
                  )}
                </div>

                {/* Questions List */}
                <div className="mt-6 space-y-5">
                  {NEGOTIATION_DEBATE_C1_DATA.quizQuestions.map((q) => {
                    const isSelected = quizSelectedOptions[q.id] !== undefined;
                    const selectedIdx = quizSelectedOptions[q.id];
                    const isCorrect = selectedIdx === q.correctIndex;

                    return (
                      <div
                        key={q.id}
                        className={`rounded-xl border p-4 transition-all ${
                          quizSubmitted
                            ? isCorrect
                              ? 'border-[#d1fadf] bg-[#f6fef9]'
                              : 'border-[#fed4c7] bg-[#fff6ed]'
                            : 'border-student-border bg-student-canvas'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="text-[11px] font-bold text-student-primary">
                              Question {q.id}
                            </span>
                            <h4 className="text-xs font-bold text-student-ink mt-0.5">
                              {q.questionEn}
                            </h4>
                            <p className="text-[11px] text-student-muted">{q.questionHi}</p>
                          </div>
                          {quizSubmitted && (
                            <span
                              className={`flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold ${
                                isCorrect
                                  ? 'bg-[#ecfdf3] text-[#027a48]'
                                  : 'bg-[#fee4e2] text-[#d92d20]'
                              }`}
                            >
                              {isCorrect ? (
                                <>
                                  <CheckCircle2 className="h-3 w-3" /> Correct (+1)
                                </>
                              ) : (
                                <>
                                  <XCircle className="h-3 w-3" /> Incorrect (0)
                                </>
                              )}
                            </span>
                          )}
                        </div>

                        {/* Options */}
                        <div className="mt-3 grid gap-2 sm:grid-cols-2">
                          {q.options.map((opt, oi) => {
                            const isThisOptionChosen = selectedIdx === oi;
                            const isThisOptionCorrect = q.correctIndex === oi;

                            let optionClasses =
                              'border-student-border bg-white text-student-ink hover:bg-student-canvas';

                            if (quizSubmitted) {
                              if (isThisOptionCorrect) {
                                optionClasses =
                                  'border-[#12b76a] bg-[#ecfdf3] text-[#027a48] font-bold';
                              } else if (isThisOptionChosen && !isThisOptionCorrect) {
                                optionClasses =
                                  'border-[#f04438] bg-[#fee4e2] text-[#b42318] line-through';
                              } else {
                                optionClasses = 'border-student-border bg-white opacity-60';
                              }
                            } else if (isThisOptionChosen) {
                              optionClasses =
                                'border-student-primary bg-student-soft text-student-primary font-bold';
                            }

                            return (
                              <button
                                key={oi}
                                type="button"
                                disabled={quizSubmitted}
                                onClick={() => handleSelectQuizOption(q.id, oi)}
                                className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-xs transition-all cursor-pointer ${optionClasses}`}
                              >
                                <span
                                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                                    isThisOptionChosen
                                      ? 'bg-student-primary text-white'
                                      : 'bg-student-canvas text-student-muted'
                                  }`}
                                >
                                  {String.fromCharCode(65 + oi)}
                                </span>
                                <span>{opt}</span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Explanation when submitted */}
                        {quizSubmitted && (
                          <div className="mt-3 rounded-lg border border-student-border bg-white p-2.5 text-xs text-student-muted">
                            <span className="font-bold text-student-ink">Explanation: </span>
                            <span>{q.explanation}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Bottom Submit Button */}
                {!quizSubmitted && (
                  <div className="mt-6 flex justify-end">
                    <button
                      type="button"
                      onClick={handleSubmitQuiz}
                      disabled={
                        Object.keys(quizSelectedOptions).length <
                        NEGOTIATION_DEBATE_C1_DATA.quizQuestions.length
                      }
                      className="flex items-center gap-2 rounded-xl bg-student-primary px-6 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-student-primary-hover disabled:opacity-50 cursor-pointer"
                    >
                      <CheckCheck className="h-4 w-4" />
                      <span>Submit Test (टेस्ट जमा करें)</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ── PART 9A: ROLE-PLAY SCENARIOS ── */}
            {activePracticeSubTab === 'roleplay' && (
              <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2.5 border-b border-student-border pb-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary">
                    <Users className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-student-ink">
                      A. Role-Play Activities (भूमिका अभिनय - 7 Situations)
                    </h3>
                    <p className="text-xs text-student-muted">
                      Work in pairs: Student 1 assumes the first role, Student 2 assumes the counter role
                    </p>
                  </div>
                </div>

                <div className="mt-4 overflow-x-auto rounded-xl border border-student-border">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-student-canvas text-student-muted border-b border-student-border">
                      <tr>
                        <th className="px-4 py-3 font-bold">#</th>
                        <th className="px-4 py-3 font-bold">Situation (परिस्थिति)</th>
                        <th className="px-4 py-3 font-bold text-student-primary">Student 1 Role</th>
                        <th className="px-4 py-3 font-bold text-[#027a48]">Student 2 Role</th>
                        <th className="px-4 py-3 font-bold">Target Negotiation Goal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-student-border">
                      {NEGOTIATION_DEBATE_C1_DATA.practiceTasks.rolePlayScenarios.map((sc) => (
                        <tr key={sc.id} className="hover:bg-student-canvas/60 transition-colors">
                          <td className="px-4 py-3.5 font-bold text-student-primary">{sc.id}</td>
                          <td className="px-4 py-3.5">
                            <p className="font-bold text-student-ink">{sc.situation}</p>
                            <p className="text-[11px] text-student-muted">{sc.hindiSituation}</p>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="rounded bg-[#eff8ff] px-2 py-0.5 text-[11px] font-bold text-[#175cd3]">
                              {sc.student1} ({sc.student1Hindi})
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="rounded bg-[#f0fdf4] px-2 py-0.5 text-[11px] font-bold text-[#16a34a]">
                              {sc.student2} ({sc.student2Hindi})
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-student-muted">{sc.contextHint}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ── PART 9B: CONVERSATION WRITING ── */}
            {activePracticeSubTab === 'writing' && (
              <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2.5 border-b border-student-border pb-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary">
                    <Edit3 className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-student-ink">
                      B. Conversation Writing Tasks (संवाद लेखन - 5 Tasks)
                    </h3>
                    <p className="text-xs text-student-muted">
                      Write complete dialogue exchanges containing at least 10–12 turns
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-4">
                  {NEGOTIATION_DEBATE_C1_DATA.practiceTasks.conversationWritingTasks.map((task) => {
                    const text = writingDrafts[task.id] || '';
                    const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

                    return (
                      <div
                        key={task.id}
                        className="rounded-xl border border-student-border bg-student-canvas p-4 transition-all"
                      >
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <span className="text-[10px] font-bold uppercase text-student-primary">
                              Task {task.id} · {task.targetExchanges}
                            </span>
                            <h4 className="text-sm font-bold text-student-ink">{task.title}</h4>
                            <p className="text-xs text-student-muted">{task.hindiTitle}</p>
                          </div>
                          <span className="text-xs font-semibold text-[#027a48] self-start sm:self-auto">
                            {wordCount} words written
                          </span>
                        </div>

                        <p className="mt-2 text-xs text-student-muted">{task.instructionEn}</p>
                        <p className="text-[11px] text-student-muted">{task.instructionHi}</p>

                        <div className="mt-2 text-[11px] text-[#026aa2] italic">
                          Suggested Opening: {task.starterHint}
                        </div>

                        <textarea
                          rows={5}
                          value={text}
                          onChange={(e) =>
                            setWritingDrafts((prev) => ({ ...prev, [task.id]: e.target.value }))
                          }
                          placeholder={`Write your 10–12 exchanges dialogue between the two speakers here...`}
                          className="mt-3 w-full rounded-xl border border-student-border bg-white p-3 text-xs text-student-ink focus:border-student-primary focus:outline-none"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ── PART 9C: SITUATION-BASED QUESTIONS ── */}
            {activePracticeSubTab === 'situations' && (
              <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2.5 border-b border-student-border pb-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary">
                    <HelpCircle className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-student-ink">
                      C. Situation-Based Questions (परिस्थिति आधारित प्रश्न)
                    </h3>
                    <p className="text-xs text-student-muted">
                      Answer each question in 3–5 sentences in English (3–5 वाक्यों में उत्तर दें)
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-4">
                  {NEGOTIATION_DEBATE_C1_DATA.practiceTasks.situationQuestions.map((q) => {
                    const isRevealed = Boolean(revealedModelAnswers[q.id]);
                    const text = situationAnswers[q.id] || '';

                    return (
                      <div
                        key={q.id}
                        className="rounded-xl border border-student-border bg-student-canvas p-4 transition-all"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="text-[11px] font-bold text-student-primary">
                              Question {q.id}
                            </span>
                            <h4 className="text-xs font-bold text-student-ink mt-0.5">
                              {q.questionEn}
                            </h4>
                            <p className="text-[11px] text-student-muted">{q.questionHi}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedModelAnswers((prev) => ({
                                ...prev,
                                [q.id]: !prev[q.id],
                              }))
                            }
                            className="flex items-center gap-1 text-xs font-semibold text-student-primary hover:text-student-primary-hover"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>{isRevealed ? 'Hide Model Answer' : 'Show Model Answer'}</span>
                          </button>
                        </div>

                        <textarea
                          rows={3}
                          value={text}
                          onChange={(e) =>
                            setSituationAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                          }
                          placeholder="Type your 3–5 sentences response here..."
                          className="mt-3 w-full rounded-xl border border-student-border bg-white p-3 text-xs text-student-ink focus:border-student-primary focus:outline-none"
                        />

                        {isRevealed && (
                          <div className="mt-3 rounded-lg border border-[#b2ddff] bg-[#f0f8ff] p-3 text-xs">
                            <span className="font-bold text-[#026aa2]">Model Answer (आदर्श उत्तर): </span>
                            <p className="mt-1 text-student-ink">{q.modelAnswerEn}</p>
                            <p className="mt-1 text-[11px] text-student-muted border-t border-[#b2ddff]/50 pt-1">
                              {q.modelAnswerHi}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        <LessonSaveExitFooter
          lessonTitle="Negotiation and Debate"
          onCheckPendingTasks={() => {
            if (!quizSubmitted) {
              return {
                hasPending: true,
                message: 'Task pending of this lesson: Please complete the test and click "Submit Test".',
              };
            }
            return null;
          }}
          onSaveAndExit={() => {
            stopAudio();
            (onSaveAndExit || onBackToDashboard)();
          }}
        />
      </div>
    </div>
  );
}


type NegotiationDebateC1LessonViewBlocks = NegotiationDebateC1DataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function NegotiationDebateC1LessonView(props: NegotiationDebateC1LessonViewProps) {
  return (
    <LessonContentGate<NegotiationDebateC1LessonViewBlocks> lessonKey="c1_u05_negotiation_debate">
      {(content) => <NegotiationDebateC1LessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
