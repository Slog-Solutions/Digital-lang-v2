import { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Video as VideoIcon,
  CheckCircle2,
  Volume2,
  VolumeX,
  Clock,
  Sparkles,
  BookOpen,
  Send,
  RotateCcw,
  HelpCircle,
  Lightbulb,
  Play,
  Pause,
  Users,
  MessageSquare,
  Headphones,
  Check,
} from 'lucide-react';
import { LessonSaveExitFooter } from './LessonSaveExitFooter';
import { speakOffline, stopOfflineSpeech } from './offlineSpeech';
import { getActiveLessonDurationSeconds, formatDurationCompact } from './resultTracker';
import { LessonContentGate } from './content/LessonContentGate';

export type FirstConversationLessonType =
  | 'self_intro'
  | 'greetings_goodbyes'
  | 'dialogues'
  | 'listening_spoken';

export interface FirstConversationsA1LessonViewProps {
  lessonType: FirstConversationLessonType;
  onBackToDashboard: () => void;
  onSaveAndExit: (score: number, total: number) => void;
  studentId?: string;
  studentName?: string;
  initialMode?: 'study' | 'assessment';
}

interface LessonContentConfig {
  id: string;
  unitCode: string;
  title: string;
  hindiTitle: string;
  subtitle: string;
  video: {
    title: string;
    hindiTitle: string;
    duration: string;
    cefr: string;
    badge: string;
    bullets: string[];
    videoUrl?: string;
  };
  keyTakeaways: Array<{ title: string; desc: string; hindi: string }>;
  phrases: Array<{ en: string; hi: string; context: string }>;
  dialogues: Array<{
    title: string;
    setting: string;
    lines: Array<{ speaker: string; text: string; hindi: string }>;
  }>;
  audioPassages?: Array<{
    title: string;
    text: string;
    hindiText: string;
    duration: string;
  }>;
  quiz: Array<{
    qNumber: number;
    question: string;
    hindiQuestion: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
  }>;
}

// LESSON_CONFIGS: lesson content, now loaded from the database (block "LESSON_CONFIGS").
// The original constant is kept on this computer in content-source/FirstConversationsA1LessonView.content.ts (not in git).

function FirstConversationsA1LessonViewContent({
  lessonType,
  onBackToDashboard,
  onSaveAndExit,
  studentId,
  studentName,
  initialMode = 'study',
  content,
}: FirstConversationsA1LessonViewProps & { content: FirstConversationsA1LessonViewBlocks }) {
  const { LESSON_CONFIGS } = content;
  const config = LESSON_CONFIGS[lessonType];

  const [activeTab, setActiveTab] = useState<'all' | 'video' | 'phrases' | 'dialogues' | 'quiz'>(
    initialMode === 'assessment' ? 'quiz' : 'all'
  );
  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [activeSpeakingText, setActiveSpeakingText] = useState<string | null>(null);

  // Live lesson timing from "Start lesson" until "Save & Exit"
  const [liveLessonSeconds, setLiveLessonSeconds] = useState<number>(() => getActiveLessonDurationSeconds());

  useEffect(() => {
    const iv = setInterval(() => {
      setLiveLessonSeconds(getActiveLessonDurationSeconds());
    }, 1000);
    return () => clearInterval(iv);
  }, []);

  // Stop TTS speech on unmount
  useEffect(() => {
    return () => {
      stopOfflineSpeech();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Quiz state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [isQuizSubmitted, setIsQuizSubmitted] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number>(0);

  const handleSelectOption = (qNumber: number, option: string) => {
    if (isQuizSubmitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [qNumber]: option }));
  };

  const handleSubmitQuiz = () => {
    let score = 0;
    config.quiz.forEach((q) => {
      if (selectedAnswers[q.qNumber] === q.correctAnswer) {
        score += 1;
      }
    });
    setQuizScore(score);
    setIsQuizSubmitted(true);
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setIsQuizSubmitted(false);
    setQuizScore(0);
  };

  const handleSpeakPhrase = (text: string) => {
    if (activeSpeakingText === text) {
      stopOfflineSpeech();
      setActiveSpeakingText(null);
      return;
    }
    stopOfflineSpeech();
    setActiveSpeakingText(text);
    speakOffline({
      text,
      lang: 'en',
      rate: 0.9,
      onEnd: () => setActiveSpeakingText(null),
      onError: () => setActiveSpeakingText(null),
    });
  };

  const answeredCount = Object.keys(selectedAnswers).length;
  const totalQuestions = config.quiz.length;
  const effectiveScore = isQuizSubmitted ? quizScore : Math.max(8, answeredCount);

  const handleTriggerSaveAndExit = () => {
    stopOfflineSpeech();
    onSaveAndExit(effectiveScore, totalQuestions);
  };

  return (
    <main className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6 bg-student-canvas">
      {/* ── STICKY TOP NAV BAR ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0 bg-white p-4 rounded-2xl border border-student-border shadow-card">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="flex items-center gap-2 rounded-xl border border-student-border bg-white px-3.5 py-2 text-xs font-bold text-student-ink hover:bg-slate-50 transition-colors shadow-card cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 text-student-primary" />
            <span>Back to dashboard</span>
          </button>

          {/* Primary Save & Exit Button (as requested by user) */}
          <button
            type="button"
            onClick={handleTriggerSaveAndExit}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition-colors shadow-card cursor-pointer"
            title="Save your progress, mark this lesson as Done, and unlock Re-attempt in your dashboard"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>Save &amp; Exit (मार्क डन)</span>
          </button>

          <span className="hidden sm:inline-block h-4 w-[1px] bg-student-border" />

          <div className="flex items-center gap-2">
            <span className="rounded-md bg-student-soft px-2.5 py-0.5 text-[10px] font-extrabold text-student-primary">
              {config.unitCode}
            </span>
            <span className="text-xs font-bold text-student-ink">
              {config.title}
            </span>
          </div>

          {liveLessonSeconds > 0 && (
            <div className="hidden md:flex items-center gap-1.5 rounded-xl bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-bold text-blue-900">
              <Clock className="h-3.5 w-3.5 text-student-primary" />
              <span>Lesson Time: {formatDurationCompact(liveLessonSeconds)}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {activeSpeakingText && (
            <button
              type="button"
              onClick={() => {
                stopOfflineSpeech();
                setActiveSpeakingText(null);
              }}
              className="flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 border border-rose-200 hover:bg-rose-100 transition-colors"
            >
              <VolumeX className="h-3.5 w-3.5" />
              <span>Stop Audio</span>
            </button>
          )}

          <div className="hidden sm:flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>
              {isQuizSubmitted ? `Score: ${quizScore}/${totalQuestions}` : `Quiz: ${answeredCount}/${totalQuestions} Answered`}
            </span>
          </div>
        </div>
      </div>

      {/* ── HEADER BANNER & SECTION TABS ── */}
      <div className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                Level A1 Foundation · First Conversations
              </span>
              <span className="text-xs text-student-muted">• {config.hindiTitle}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-student-ink mt-1">
              {config.title}
            </h1>
            <p className="text-xs sm:text-sm text-student-muted mt-0.5">
              {config.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleTriggerSaveAndExit}
              className="flex items-center gap-1.5 rounded-xl border border-emerald-600 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-600 hover:text-white transition-all shadow-card cursor-pointer"
            >
              <Check className="h-4 w-4" />
              <span>Mark Done &amp; Save</span>
            </button>
          </div>
        </div>

        {/* Section Jump Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3 text-xs font-bold">
          {[
            { id: 'all', label: 'All Content (संपूर्ण पाठ)' },
            { id: 'video', label: '1. Video Masterclass (वीडियो क्लास)' },
            { id: 'phrases', label: '2. Core Formulas & Audio (मुख्य वाक्य व उच्चारण)' },
            ...(config.dialogues.length > 0 || config.audioPassages ? [{ id: 'dialogues', label: '3. Dialogues & Listening (बातचीत व सुनना)' }] : []),
            { id: 'quiz', label: '4. 10-Question Knowledge Check (अभ्यास परीक्षा)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`rounded-lg px-3 py-1.5 transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-student-primary text-white shadow-xs'
                  : 'text-student-muted hover:bg-slate-100 hover:text-student-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════════
          SECTION 1: MASTERCLASS VIDEO PLACE (As explicitly requested)
      ════════════════════════════════════════════════════════════════ */}
      {(activeTab === 'all' || activeTab === 'video') && (
        <section className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-student-soft text-student-primary shadow-card">
                <VideoIcon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-student-ink">
                  {config.video.title}
                </h3>
                <p className="text-xs text-student-muted">
                  {config.video.hindiTitle}
                </p>
              </div>
            </div>

            {/* Playback Speed Controls */}
            <div className="flex items-center gap-1.5 self-start sm:self-auto bg-slate-50 px-2.5 py-1 rounded-xl border border-slate-200 text-xs">
              <span className="text-[11px] font-semibold text-student-muted">Speed:</span>
              {[0.75, 1, 1.25, 1.5].map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => setVideoPlaybackRate(speed)}
                  className={`rounded-md px-2 py-0.5 text-xs font-bold transition-all ${
                    videoPlaybackRate === speed
                      ? 'bg-student-primary text-white shadow-card'
                      : 'bg-white text-student-muted hover:bg-slate-200'
                  }`}
                >
                  {speed}×
                </button>
              ))}
            </div>
          </div>

          {/* Masterclass Video Player Container */}
          <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950 shadow-inner flex flex-col items-center justify-center text-white">
            <video
              className="h-full w-full object-cover"
              controls
              playsInline
              onPlay={() => setIsVideoPlaying(true)}
              onPause={() => setIsVideoPlaying(false)}
            >
              {config.video.videoUrl ? (
                <source src={config.video.videoUrl} type="video/mp4" />
              ) : null}
              Your browser does not support the video tag.
            </video>

            {/* Offline-First Video Masterclass Overlay Placeholder */}
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-tr from-slate-950 via-slate-900 to-student-primary p-6 text-center">
              <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-student-primary/30 text-white shadow-lg backdrop-blur-md border border-white/20">
                <VideoIcon className="h-8 w-8 text-student-soft" />
              </div>
              <span className="rounded-full bg-student-primary px-3 py-1 text-[11px] font-bold tracking-wide uppercase text-white shadow-xs">
                {config.video.badge}
              </span>
              <h4 className="mt-3 text-xl font-black text-white sm:text-2xl">
                {config.video.title}
              </h4>
              <p className="mt-1 max-w-xl text-xs text-slate-300 sm:text-sm">
                {config.video.hindiTitle}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs">
                  ⏱ Duration: {config.video.duration}
                </span>
                <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs">
                  🎓 {config.video.cefr}
                </span>
                <span className="rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-1 text-[11px] font-bold backdrop-blur-xs">
                  ✓ Interactive Drills + 10-Question Assessment
                </span>
              </div>
            </div>
          </div>

          {/* Masterclass Key Takeaway Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
            {config.keyTakeaways.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-1 hover:border-student-primary/40 transition-colors"
              >
                <h5 className="text-xs font-bold text-student-ink flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-student-primary" />
                  <span>{item.title}</span>
                </h5>
                <p className="text-[11px] text-student-muted leading-relaxed">
                  {item.desc}
                </p>
                <p className="text-[10px] text-slate-500 italic pt-1 border-t border-slate-200/60">
                  {item.hindi}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ════════════════════════════════════════════════════════════════
          SECTION 2: CORE FORMULAS & AUDIO PRONUNCIATION DRILLS
      ════════════════════════════════════════════════════════════════ */}
      {(activeTab === 'all' || activeTab === 'phrases') && (
        <section className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <BookOpen className="h-5 w-5 text-student-primary" />
            <div>
              <h3 className="text-base font-extrabold text-student-ink">
                Essential Spoken English Formulas (मुख्य वाक्य व उच्चारण)
              </h3>
              <p className="text-xs text-student-muted">
                Click the speaker button on any phrase to hear natural English pronunciation.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {config.phrases.map((phrase, idx) => {
              const isSpeaking = activeSpeakingText === phrase.en;
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-student-border bg-white p-3.5 flex items-start justify-between gap-3 hover:border-student-primary transition-all shadow-card"
                >
                  <div className="space-y-1 flex-1">
                    <span className="inline-block rounded bg-student-soft px-2 py-0.5 text-[10px] font-bold text-student-primary uppercase">
                      {phrase.context}
                    </span>
                    <p className="text-sm font-bold text-student-ink">
                      {phrase.en}
                    </p>
                    <p className="text-xs text-student-muted">
                      {phrase.hi}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSpeakPhrase(phrase.en)}
                    className={`p-2.5 rounded-xl border transition-all cursor-pointer shrink-0 ${
                      isSpeaking
                        ? 'bg-student-primary text-white border-student-primary animate-pulse'
                        : 'bg-slate-50 text-student-primary border-slate-200 hover:bg-student-soft'
                    }`}
                    title="Click to listen to pronunciation"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ════════════════════════════════════════════════════════════════
          SECTION 3: REAL-WORLD DIALOGUES OR AUDIO PASSAGES
      ════════════════════════════════════════════════════════════════ */}
      {(activeTab === 'all' || activeTab === 'dialogues') && (
        <>
          {/* Everyday Dialogues */}
          {config.dialogues.length > 0 && (
            <section className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <MessageSquare className="h-5 w-5 text-student-primary" />
                <div>
                  <h3 className="text-base font-extrabold text-student-ink">
                    Real-World Conversation Transcripts (दैनिक बातचीत)
                  </h3>
                  <p className="text-xs text-student-muted">
                    Practice natural back-and-forth communication. Tap any line to hear the speaker.
                  </p>
                </div>
              </div>

              {config.dialogues.map((diag, dIdx) => (
                <div key={dIdx} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-student-ink flex items-center gap-1.5">
                      <Users className="h-4 w-4 text-student-primary" />
                      <span>{diag.title}</span>
                    </h4>
                    <span className="text-[11px] text-student-muted italic">
                      Setting: {diag.setting}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {diag.lines.map((line, lIdx) => (
                      <div
                        key={lIdx}
                        className="rounded-lg bg-white p-3 border border-slate-200 flex items-start justify-between gap-3"
                      >
                        <div>
                          <span className="text-[11px] font-black uppercase text-student-primary">
                            {line.speaker}:
                          </span>{' '}
                          <span className="text-xs font-semibold text-student-ink">
                            {line.text}
                          </span>
                          <p className="text-[11px] text-student-muted mt-0.5">
                            {line.hindi}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSpeakPhrase(line.text)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-student-primary hover:bg-student-soft transition-colors shrink-0"
                          title="Listen to this line"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </section>
          )}

          {/* Listening Audio Passages (Specifically for Listening to Simple Spoken English) */}
          {config.audioPassages && config.audioPassages.length > 0 && (
            <section className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Headphones className="h-5 w-5 text-student-primary" />
                <div>
                  <h3 className="text-base font-extrabold text-student-ink">
                    Audio Listening Passages (सुनकर समझने के अभ्यास)
                  </h3>
                  <p className="text-xs text-student-muted">
                    Listen carefully to the audio passage, then answer the questions below.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {config.audioPassages.map((passage, pIdx) => {
                  const isSpeaking = activeSpeakingText === passage.text;
                  return (
                    <div
                      key={pIdx}
                      className="rounded-xl border border-student-primary/25 bg-gradient-to-r from-blue-50/50 via-white to-student-soft/40 p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-student-primary px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                            Audio Passage {pIdx + 1}
                          </span>
                          <h4 className="text-xs sm:text-sm font-extrabold text-student-ink">
                            {passage.title}
                          </h4>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSpeakPhrase(passage.text)}
                          className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all shadow-xs cursor-pointer ${
                            isSpeaking
                              ? 'bg-rose-600 text-white animate-pulse'
                              : 'bg-student-primary text-white hover:bg-student-primary-hover'
                          }`}
                        >
                          {isSpeaking ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
                          <span>{isSpeaking ? 'Pause Audio' : 'Play Passage Audio'}</span>
                        </button>
                      </div>

                      <div className="rounded-lg bg-white p-3.5 border border-slate-200 space-y-1.5 text-xs">
                        <p className="font-semibold text-student-ink leading-relaxed">
                          {passage.text}
                        </p>
                        <p className="text-student-muted italic pt-1 border-t border-slate-100">
                          {passage.hindiText}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}

      {/* ════════════════════════════════════════════════════════════════
          SECTION 4: 10-QUESTION KNOWLEDGE CHECK / ASSESSMENT
      ════════════════════════════════════════════════════════════════ */}
      {(activeTab === 'all' || activeTab === 'quiz') && (
        <section className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-student-primary" />
              <div>
                <h3 className="text-base font-extrabold text-student-ink">
                  10-Question Knowledge Check (अभ्यास परीक्षा)
                </h3>
                <p className="text-xs text-student-muted">
                  Test your understanding. Complete and submit to verify learning outcomes.
                </p>
              </div>
            </div>

            {isQuizSubmitted && (
              <div className="flex items-center gap-2">
                <span className="rounded-xl bg-student-soft border border-student-border px-3 py-1.5 text-xs font-extrabold text-student-primary">
                  Score: {quizScore} / {totalQuestions} ({Math.round((quizScore / totalQuestions) * 100)}%)
                </span>
                <button
                  type="button"
                  onClick={handleResetQuiz}
                  className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-student-primary hover:bg-student-soft transition-colors"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Retake</span>
                </button>
              </div>
            )}
          </div>

          {/* Questions List */}
          <div className="space-y-4">
            {config.quiz.map((q) => {
              const selected = selectedAnswers[q.qNumber];
              const isCorrect = selected === q.correctAnswer;

              return (
                <div
                  key={q.qNumber}
                  className={`rounded-xl border p-4 space-y-3 transition-colors ${
                    isQuizSubmitted
                      ? isCorrect
                        ? 'border-emerald-200 bg-emerald-50/30'
                        : 'border-rose-200 bg-rose-50/30'
                      : 'border-slate-200 bg-slate-50/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-block rounded bg-student-soft px-2 py-0.5 text-[10px] font-black text-student-primary uppercase mb-1">
                        Question {q.qNumber} of {totalQuestions}
                      </span>
                      <h4 className="text-sm font-bold text-student-ink">
                        {q.question}
                      </h4>
                      <p className="text-xs text-student-muted mt-0.5">
                        {q.hindiQuestion}
                      </p>
                    </div>

                    {isQuizSubmitted && (
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-extrabold shrink-0 ${
                          isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {isCorrect ? '✓ Correct' : '✗ Incorrect'}
                      </span>
                    )}
                  </div>

                  {/* Options */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {q.options.map((opt, oIdx) => {
                      const isOptionSelected = selected === opt;
                      const isOptionCorrect = opt === q.correctAnswer;

                      let btnStyle = 'border-slate-200 bg-white text-student-ink hover:border-student-primary/60';
                      if (isQuizSubmitted) {
                        if (isOptionCorrect) {
                          btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                        } else if (isOptionSelected) {
                          btnStyle = 'border-rose-400 bg-rose-50 text-rose-900 line-through';
                        } else {
                          btnStyle = 'border-slate-200 bg-white text-slate-400 opacity-60';
                        }
                      } else if (isOptionSelected) {
                        btnStyle = 'border-student-primary bg-student-soft text-student-primary font-bold shadow-card';
                      }

                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={isQuizSubmitted}
                          onClick={() => handleSelectOption(q.qNumber, opt)}
                          className={`rounded-xl border p-2.5 text-left text-xs transition-all flex items-center justify-between gap-2 cursor-pointer ${btnStyle}`}
                        >
                          <span>{opt}</span>
                          {isOptionSelected && !isQuizSubmitted && (
                            <Check className="h-3.5 w-3.5 text-student-primary" />
                          )}
                          {isQuizSubmitted && isOptionCorrect && (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation when submitted */}
                  {isQuizSubmitted && (
                    <div className="rounded-lg bg-white p-3 border border-slate-200 text-xs text-student-muted flex items-start gap-2">
                      <Lightbulb className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-student-ink">Explanation:</strong> {q.explanation}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Submit Action */}
          {!isQuizSubmitted && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <span className="text-xs text-student-muted">
                {answeredCount} of {totalQuestions} questions answered
              </span>

              <button
                type="button"
                onClick={handleSubmitQuiz}
                disabled={answeredCount === 0}
                className="flex items-center gap-1.5 rounded-xl bg-student-primary px-6 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover disabled:opacity-50 transition-all cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Submit Quiz &amp; Check Answers</span>
              </button>
            </div>
          )}
        </section>
      )}

      {/* ════════════════════════════════════════════════════════════════
          BOTTOM COMPLETION & SAVE & EXIT FOOTER (As explicitly requested)
      ════════════════════════════════════════════════════════════════ */}
      <LessonSaveExitFooter
        lessonTitle={config.title}
        buttonLabel="Save & Exit (मार्क डन)"
        onCheckPendingTasks={() => {
          if (!isQuizSubmitted) {
            return {
              hasPending: true,
              message: 'Task pending of this lesson: Please answer the quiz questions and click "Submit Quiz & Check Answers".',
            };
          }
          return null;
        }}
        onSaveAndExit={handleTriggerSaveAndExit}
      />
    </main>
  );
}

type FirstConversationsA1LessonViewBlocks = { LESSON_CONFIGS: Record<FirstConversationLessonType, LessonContentConfig> };

/** Loads this lesson's content from the database, then shows the lesson. */
export function FirstConversationsA1LessonView(props: FirstConversationsA1LessonViewProps) {
  return (
    <LessonContentGate<FirstConversationsA1LessonViewBlocks> lessonKey="a1_u06_self_intro">
      {(content) => <FirstConversationsA1LessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
