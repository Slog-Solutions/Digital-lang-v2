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
} from 'lucide-react';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/c1_u04_reports_proposals).
// Original import, kept for reference:
// import {
//   REPORTS_PROPOSALS_C1_DATA,
//   ModelReport,
//   ModelProposal,
//   VocabularyItem,
//   WritingTask,
// } from './reportsProposalsC1Data';
import {
  buildWrittenSubmissionDetails,
  recordExerciseAttempt,
} from './resultTracker';
import { LessonSaveExitFooter } from './LessonSaveExitFooter';
import { LessonContentGate } from './content/LessonContentGate';
import type { ModelReport, ModelProposal, VocabularyItem, WritingTask, ReportsProposalsC1DataContent } from './content/types/reportsProposalsC1Data';

interface ReportsProposalsC1LessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  studentId?: string;
  studentName?: string;
}

function ReportsProposalsC1LessonViewContent({
  onBackToDashboard,
  onSaveAndExit,
  studentId,
  studentName,
  content,
}: ReportsProposalsC1LessonViewProps & { content: ReportsProposalsC1LessonViewBlocks }) {
  const { REPORTS_PROPOSALS_C1_DATA } = content;
  // ── Master Video State ──
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [isVideoMuted, setIsVideoMuted] = useState<boolean>(false);
  const [videoProgress, setVideoProgress] = useState<number>(0);
  const [videoDuration, setVideoDuration] = useState<number>(0);
  const [videoCurrentTime, setVideoCurrentTime] = useState<number>(0);
  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1);
  const [videoError, setVideoError] = useState<boolean>(false);

  // ── Audio Speech Synthesis State ──
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [activeSpeechText, setActiveSpeechText] = useState<string | null>(null);

  // ── Main Module Tabs ──
  // Tab 1: Part 1 - Report Writing
  // Tab 2: Part 2 - Proposal Writing
  // Tab 3: Part 3 & 4 - Difference & Vocabulary
  // Tab 4: Part 5 & 6 - Tasks & Evaluation Studio
  const [activeMainTab, setActiveMainTab] = useState<'part1' | 'part2' | 'part3_4' | 'part5_6'>('part1');

  // ── Sub-tabs for Part 1 ──
  const [part1SubTab, setPart1SubTab] = useState<'def_purpose' | 'structure_rules' | 'model_reports'>('def_purpose');
  const [selectedReportId, setSelectedReportId] = useState<string>('report_ex1');

  // ── Sub-tabs for Part 2 ──
  const [part2SubTab, setPart2SubTab] = useState<'def_scenario' | 'types_structure' | 'model_proposals'>('def_scenario');
  const [selectedProposalId, setSelectedProposalId] = useState<string>('prop_ex1');

  // ── Vocabulary Search & Filter ──
  const [vocabSearch, setVocabSearch] = useState<string>('');

  // ── Part 5 & 6 Studio State ──
  const [studioMode, setStudioMode] = useState<'prompts' | 'evaluator'>('evaluator');
  const [chosenWritingType, setChosenWritingType] = useState<'report' | 'proposal'>('report');
  const [chosenTopic, setChosenTopic] = useState<string>('College Sports Day');
  const [chosenWordLimit, setChosenWordLimit] = useState<150 | 200 | 300>(200);
  const [studentText, setStudentText] = useState<string>('');
  const [copiedNotification, setCopiedNotification] = useState<string | null>(null);

  // Evaluator Result
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [evaluationResult, setEvaluationResult] = useState<{
    totalScore: number;
    formatScore: number;
    introScore: number;
    contentScore: number;
    grammarScore: number;
    orgScore: number;
    conclusionScore: number;
    wordCount: number;
    feedbackMessage: string;
    strengths: string[];
    improvements: string[];
  } | null>(null);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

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

  // ── Filtered Vocabulary ──
  const filteredVocabulary = useMemo(() => {
    const q = vocabSearch.trim().toLowerCase();
    if (!q) return REPORTS_PROPOSALS_C1_DATA.part4Vocabulary;
    return REPORTS_PROPOSALS_C1_DATA.part4Vocabulary.filter(
      (v) =>
        v.word.toLowerCase().includes(q) ||
        v.hindiMeaning.toLowerCase().includes(q) ||
        v.exampleSentence.toLowerCase().includes(q)
    );
  }, [vocabSearch]);

  // ── Current Model Report / Proposal ──
  const currentModelReport = useMemo(() => {
    return (
      REPORTS_PROPOSALS_C1_DATA.part1Report.modelReports.find((r) => r.id === selectedReportId) ||
      REPORTS_PROPOSALS_C1_DATA.part1Report.modelReports[0]
    );
  }, [selectedReportId]);

  const currentModelProposal = useMemo(() => {
    return (
      REPORTS_PROPOSALS_C1_DATA.part2Proposal.modelProposals.find((p) => p.id === selectedProposalId) ||
      REPORTS_PROPOSALS_C1_DATA.part2Proposal.modelProposals[0]
    );
  }, [selectedProposalId]);

  // ── Live Word Count for Studio ──
  const studentWordCount = useMemo(() => {
    const clean = studentText.trim();
    if (!clean) return 0;
    return clean.split(/\s+/).filter(Boolean).length;
  }, [studentText]);

  // ── Template Inserter ──
  const handleInsertTemplate = (snippet: string) => {
    setStudentText((prev) => (prev ? prev + '\n\n' + snippet : snippet));
  };

  // ── Quick Load Task into Studio ──
  const handleLoadTaskIntoStudio = (task: WritingTask) => {
    setChosenWritingType(task.type);
    setChosenTopic(task.title.replace('Report on a ', '').replace('Proposal for ', ''));
    setActiveMainTab('part5_6');
    setStudioMode('evaluator');

    let starterTemplate = '';
    if (task.type === 'report') {
      starterTemplate = `TITLE: ${task.title.toUpperCase()}
DATE & VENUE: 15 November 2026, Main Campus Auditorium

1. INTRODUCTION:
This report documents the proceedings, key milestones, and outcomes of the ${task.title.toLowerCase()} organised by our institution.

2. OBJECTIVES & HIGHLIGHTS:
The primary objective was to provide practical exposure and foster collaboration among students.
Key activities included:
- Opening ceremony and keynote briefing
- Structured breakout tracks and demonstrations
- Active participation of over 120 registered students

3. FINDINGS & OBSERVATIONS:
Observations and feedback indicated a 94% positive reception. Participants particularly appreciated the interactive sessions and real-world case studies.

4. CONCLUSION & RECOMMENDATIONS:
Overall, the event concluded with remarkable success. For subsequent editions, it is recommended to expand session duration and provide pre-event workshop kits.

SUBMITTED BY:
${studentName || 'Rahul Sharma'}, Student Representative`;
    } else {
      starterTemplate = `TITLE: ${task.title.toUpperCase()}
SUBMITTED TO: The Principal / Head of Department, ABC Institute

1. INTRODUCTION:
I respectfully submit this formal proposal requesting official approval and resource sanction for ${task.title.toLowerCase()}.

2. PROBLEM STATEMENT:
At present, students face substantial challenges due to inadequate infrastructure and limited access to dedicated learning facilities.

3. OBJECTIVES:
- To enhance practical technical fluency and professional confidence.
- To bridge industry requirements through regular interactive sessions.
- To improve student placement outcomes and institutional standing.

4. PROPOSED SOLUTION & METHODOLOGY:
We propose establishing a comprehensive, scheduled initiative consisting of weekly guided modules, faculty mentorship, and hands-on exercises.

5. RESOURCES & ESTIMATED BUDGET:
- Dedicated facility with projector and computing workstations
- Required study materials and software licences
- Estimated expenditure: INR 45,000 (well within departmental allocations)

6. EXPECTED OUTCOMES & CONCLUSION:
Upon implementation, this project will significantly elevate student competencies and placement readiness. I kindly request the administration to approve this proposal and sanction the necessary support.

SUBMITTED BY:
${studentName || 'Rahul Sharma'}, Student Committee Coordinator`;
    }

    setStudentText(starterTemplate);
    setEvaluationResult(null);
    setIsSubmitted(false);
  };

  // ── Writing Evaluation Logic (Rubric: 20 marks) ──
  const handleEvaluateWriting = () => {
    if (studentWordCount < 20) {
      alert('Please write at least 20-30 words before requesting an evaluation.');
      return;
    }

    setIsEvaluating(true);
    setTimeout(() => {
      const textLower = studentText.toLowerCase();

      // Format (0 - 4 marks)
      let formatScore = 2.0;
      if (textLower.includes('title') || textLower.includes('report on') || textLower.includes('proposal for')) formatScore += 0.8;
      if (textLower.includes('submitted by') || textLower.includes('submitted to')) formatScore += 0.7;
      if (textLower.includes('introduction') || textLower.includes('conclusion')) formatScore += 0.5;
      formatScore = Math.min(4, Math.max(1, Math.round(formatScore * 10) / 10));

      // Introduction (0 - 3 marks)
      let introScore = 1.5;
      if (textLower.includes('purpose') || textLower.includes('organised') || textLower.includes('propose') || textLower.includes('aim')) {
        introScore += 1.0;
      }
      if (studentWordCount >= 60) introScore += 0.5;
      introScore = Math.min(3, Math.max(1, Math.round(introScore * 10) / 10));

      // Content & Details (0 - 5 marks)
      let contentScore = 2.5;
      if (textLower.includes('objective') || textLower.includes('details') || textLower.includes('activities') || textLower.includes('solution')) contentScore += 1.0;
      if (textLower.includes('students') || textLower.includes('participants') || textLower.includes('college') || textLower.includes('resources')) contentScore += 0.8;
      if (studentWordCount >= chosenWordLimit * 0.75) contentScore += 0.7;
      contentScore = Math.min(5, Math.max(1, Math.round(contentScore * 10) / 10));

      // Grammar & Vocabulary (0 - 4 marks)
      let grammarScore = 2.0;
      const c1VocabWords = content.c1VocabWords /* lesson content from the database; original in content-source/ReportsProposalsC1LessonView.content.ts */;
      let vocabHits = 0;
      c1VocabWords.forEach((word) => {
        if (textLower.includes(word)) vocabHits++;
      });
      grammarScore += Math.min(1.5, vocabHits * 0.3);
      if (studentWordCount >= 100) grammarScore += 0.5;
      grammarScore = Math.min(4, Math.max(1, Math.round(grammarScore * 10) / 10));

      // Organisation & Clarity (0 - 2 marks)
      let orgScore = 1.0;
      if (studentText.includes('\n\n') || studentText.split('\n').length >= 4) orgScore += 0.5;
      if (textLower.includes('furthermore') || textLower.includes('in addition') || textLower.includes('overall') || textLower.includes('therefore') || textLower.includes('in summary')) orgScore += 0.5;
      orgScore = Math.min(2, Math.max(0.5, Math.round(orgScore * 10) / 10));

      // Conclusion (0 - 2 marks)
      let conclusionScore = 1.0;
      if (textLower.includes('conclusion') || textLower.includes('recommend') || textLower.includes('request') || textLower.includes('in summary')) {
        conclusionScore += 0.8;
      }
      if (textLower.includes('successful') || textLower.includes('approve') || textLower.includes('benefits')) conclusionScore += 0.2;
      conclusionScore = Math.min(2, Math.max(0.5, Math.round(conclusionScore * 10) / 10));

      const totalScore = Math.round((formatScore + introScore + contentScore + grammarScore + orgScore + conclusionScore) * 10) / 10;

      const strengths: string[] = [];
      const improvements: string[] = [];

      if (formatScore >= 3.2) {
        strengths.push('Excellent adherence to executive format with clear headings and standard formal layout.');
      } else {
        improvements.push('Strengthen formal structure: ensure clear Title, section headings, and a designated "Submitted By" sign-off.');
      }

      if (contentScore >= 3.8) {
        strengths.push('Strong, factual depth covering operational timelines, milestones, and relevant stakeholder impacts.');
      } else {
        improvements.push('Add more granular details (e.g. quantitative participant numbers, specific dates, or concrete budget lines).');
      }

      if (grammarScore >= 3.0) {
        strengths.push('Effective use of professional vocabulary and consistent formal register.');
      } else {
        improvements.push('Incorporate more high-level C1 vocabulary (such as "implementation", "recommendation", "feasible", "beneficial").');
      }

      if (chosenWritingType === 'report' && !textLower.includes('was') && !textLower.includes('were') && !textLower.includes('ed')) {
        improvements.push('Maintain Past Tense consistency when describing past activities in reports.');
      }

      if (chosenWritingType === 'proposal' && !textLower.includes('will') && !textLower.includes('should') && !textLower.includes('would')) {
        improvements.push('Use modal auxiliary verbs (will, should, would) to articulate forward-looking proposals convincingly.');
      }

      setEvaluationResult({
        totalScore,
        formatScore,
        introScore,
        contentScore,
        grammarScore,
        orgScore,
        conclusionScore,
        wordCount: studentWordCount,
        feedbackMessage:
          totalScore >= 16
            ? 'Outstanding work! Your writing demonstrates high-calibre executive structure, formal vocabulary, and decisive clarity.'
            : totalScore >= 12
              ? 'Competent submission! You have captured the main formal components well, with scope for richer details and tighter formatting.'
              : 'Good effort. Review the blueprint rules and model examples to elevate your formatting, vocabulary, and paragraph transitions.',
        strengths,
        improvements,
      });

      setIsEvaluating(false);
    }, 700);
  };

  const handleCopyText = (content: string, label: string) => {
    navigator.clipboard.writeText(content);
    setCopiedNotification(label);
    setTimeout(() => setCopiedNotification(null), 2500);
  };

  const handleSubmitToPortfolio = () => {
    setIsSubmitted(true);
    const scoreVal = evaluationResult ? evaluationResult.totalScore : 16;
    const totalVal = 20;
    const pct = Math.round((scoreVal / totalVal) * 100);
    const trimmedText = studentText.trim();
    const grammarDetails = trimmedText
      ? buildWrittenSubmissionDetails({
          taskType: `C1 ${chosenWritingType === 'report' ? 'Formal Report' : 'Executive Proposal'}`,
          prompt: `Topic: ${chosenTopic} (Target: ${chosenWordLimit} words)`,
          submittedText: trimmedText,
          extraStrengths: evaluationResult?.strengths,
          extraImprovements: evaluationResult?.improvements,
        })
      : null;

    recordExerciseAttempt({
      spaceId: '06_level_c1_advanced',
      spaceName: 'Level C1 Advanced',
      unitName: 'Reports And Proposals',
      topicName: `${chosenWritingType === 'report' ? 'Formal Report' : 'Executive Proposal'}: ${chosenTopic}`,
      category: trimmedText ? 'Writing Task' : 'Professional Writing & Proposals',
      score: scoreVal,
      total: totalVal,
      percentage: pct,
      grade: grammarDetails?.report.grade,
      difficulty: 'C1 Advanced',
      cefrLevel: 'C1',
      timeSpentSeconds: 180,
      paperType: 'comprehension',
      errors: grammarDetails?.errors,
      weakAreas: grammarDetails?.writtenSubmission.improvements?.slice(0, 5) || evaluationResult?.improvements || [],
      recommendations: evaluationResult?.feedbackMessage || 'Keep drafting formal reports and proposals with rigorous sections.',
      teacherNotes: `Submitted ${chosenWritingType} (${studentWordCount} words) with score ${scoreVal}/${totalVal} (${pct}%).`,
      writtenSubmission: grammarDetails?.writtenSubmission,
    });

    // Log telemetry to localStorage or console
    try {
      const entry = {
        studentId: studentId || 'GUEST',
        studentName: studentName || 'Student',
        module: 'C1_Reports_And_Proposals',
        type: chosenWritingType,
        topic: chosenTopic,
        wordCount: studentWordCount,
        score: evaluationResult ? evaluationResult.totalScore : null,
        timestamp: new Date().toISOString(),
      };
      const existing = JSON.parse(localStorage.getItem('student_writing_portfolio') || '[]');
      existing.push(entry);
      localStorage.setItem('student_writing_portfolio', JSON.stringify(existing));
    } catch {
      // ignore
    }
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
                Level C1 · Advanced Writing
              </span>
              <h1 className="text-sm font-bold text-student-ink sm:text-base">
                Reports and Proposal Writing (रिपोर्ट एवं प्रस्ताव लेखन)
              </h1>
            </div>
            <p className="text-[11px] text-student-muted">
              Formal executive structures, problem framing, feasibility analysis, model archives & interactive evaluation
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
                className={`rounded px-1.5 py-0.5 text-[11px] font-bold transition-colors ${speechRate === rate ? 'bg-white text-student-ink shadow-xs' : 'text-student-muted hover:text-student-ink'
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
        {/* Module Banner Notification */}
        {copiedNotification && (
          <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-student-ink px-4 py-2.5 text-xs font-medium text-white shadow-xl animate-in fade-in slide-in-from-bottom-3">
            <CheckCircle2 className="h-4 w-4 text-[#12b76a]" />
            <span>{copiedNotification}</span>
          </div>
        )}

        {/* ── TOP VIDEO MASTERCLASS CARD ── */}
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
                    <span className="text-[11px] font-medium text-student-muted">• {REPORTS_PROPOSALS_C1_DATA.video.durationText}</span>
                  </div>
                  <h2 className="text-base font-bold text-student-ink sm:text-lg">
                    {REPORTS_PROPOSALS_C1_DATA.video.title}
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
              {REPORTS_PROPOSALS_C1_DATA.video.description}
            </p>
          </div>

          {/* Video Player Display */}
          <div className="relative aspect-video w-full bg-[#0e121b]">
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              src={REPORTS_PROPOSALS_C1_DATA.video.primarySrc}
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
                // Try secondary source or show fallback
                if (videoRef.current && videoRef.current.src !== REPORTS_PROPOSALS_C1_DATA.video.secondarySrc) {
                  videoRef.current.src = REPORTS_PROPOSALS_C1_DATA.video.secondarySrc;
                } else {
                  setVideoError(true);
                }
              }}
            />

            {/* Video Overlay when paused or video error */}
            {!isVideoPlaying && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-[1px] p-4 text-center">
                <button
                  type="button"
                  onClick={handleTogglePlayVideo}
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-student-primary shadow-2xl transition-transform hover:scale-105 active:scale-95"
                >
                  <Play className="h-7 w-7 fill-student-primary translate-x-0.5" />
                </button>
                <p className="mt-3 text-xs font-semibold text-white drop-shadow">
                  Click to start Reports & Proposals Masterclass
                </p>
                {videoError && (
                  <p className="mt-1 text-[11px] text-[#fca5a5]">
                    Note: Local video file not found in `/videos/`. Masterclass is running in demonstration mode.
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
                    {formatVideoTime(videoCurrentTime)} / {formatVideoTime(videoDuration || 1125)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-white/20 px-1.5 py-0.5 text-[10px]">C1 Masterclass</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── MAJOR SECTION NAVIGATION TABS ── */}
        <nav className="flex flex-wrap items-center gap-2 border-b border-student-border pb-2">
          {[
            {
              id: 'part1' as const,
              label: 'Part 1: Report Writing (रिपोर्ट लेखन)',
              icon: FileText,
              badge: '3 Models',
            },
            {
              id: 'part2' as const,
              label: 'Part 2: Proposal Writing (प्रस्ताव लेखन)',
              icon: Target,
              badge: '3 Models',
            },
            {
              id: 'part3_4' as const,
              label: 'Part 3 & 4: Contrast & Vocabulary',
              icon: Layers,
              badge: '20 Terms',
            },
            {
              id: 'part5_6' as const,
              label: 'Part 5 & 6: Tasks & Studio Evaluator',
              icon: Edit3,
              badge: '20 Marks',
            },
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
                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all cursor-pointer ${isActive
                    ? 'bg-student-primary text-white shadow-sm shadow-student-primary/20'
                    : 'bg-white text-student-muted border border-student-border hover:bg-student-canvas hover:text-student-ink'
                  }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-student-muted'}`} />
                <span>{tab.label}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${isActive ? 'bg-white/20 text-white' : 'bg-student-canvas text-student-muted'
                    }`}
                >
                  {tab.badge}
                </span>
              </button>
            );
          })}
        </nav>

        {/* ══════════════════════════════════════════════════════════
            TAB 1: PART 1 - REPORT WRITING
        ══════════════════════════════════════════════════════════ */}
        {activeMainTab === 'part1' && (
          <div className="space-y-6">
            {/* Sub-tab Switcher for Part 1 */}
            <div className="flex items-center gap-2">
              {[
                { id: 'def_purpose' as const, label: '1 & 2. Definition & Purpose' },
                { id: 'structure_rules' as const, label: '3 & 4. Blueprint Structure & 8 Rules' },
                { id: 'model_reports' as const, label: '5. Model Reports Gallery' },
              ].map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setPart1SubTab(sub.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${part1SubTab === sub.id
                      ? 'bg-student-ink text-white'
                      : 'bg-white text-student-muted border border-student-border hover:bg-student-canvas'
                    }`}
                >
                  {sub.label}
                </button>
              ))}
            </div>

            {/* Subtab 1: Definition & Purpose */}
            {part1SubTab === 'def_purpose' && (
              <div className="space-y-6">
                {/* 1. What is Report Writing? */}
                <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between border-b border-student-border pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary">
                        <BookOpen className="h-4 w-4" />
                      </div>
                      <h3 className="text-base font-bold text-student-ink">
                        1. What is Report Writing? (रिपोर्ट लेखन क्या है?)
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        speakText(REPORTS_PROPOSALS_C1_DATA.part1Report.definition.english)
                      }
                      className="flex items-center gap-1.5 rounded-lg border border-student-border bg-white px-3 py-1 text-xs font-semibold text-student-primary hover:bg-student-soft"
                    >
                      <Volume1 className="h-3.5 w-3.5" />
                      <span>Listen Definition</span>
                    </button>
                  </div>

                  {/* Bilingual Definition Grid */}
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-[#b2ddff] bg-[#f0f8ff] p-4">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#026aa2]">
                        English Definition
                      </span>
                      <p className="mt-2 text-xs font-medium text-student-ink leading-relaxed">
                        {REPORTS_PROPOSALS_C1_DATA.part1Report.definition.english}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#fedf89] bg-[#fffbeb] p-4">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#b54708]">
                        Hindi Definition (हिंदी व्याख्या)
                      </span>
                      <p className="mt-2 text-xs font-medium text-student-ink leading-relaxed">
                        {REPORTS_PROPOSALS_C1_DATA.part1Report.definition.hindi}
                      </p>
                    </div>
                  </div>

                  {/* Core 5 Questions Every Report Must Answer */}
                  <div className="mt-5 rounded-xl border border-student-border bg-student-canvas p-4">
                    <h4 className="text-xs font-bold text-student-ink uppercase tracking-wider">
                      The 5 Fundamental Reporting Questions (5 मुख्य प्रश्न):
                    </h4>
                    <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
                      {REPORTS_PROPOSALS_C1_DATA.part1Report.definition.coreQuestions.map((cq, i) => (
                        <div
                          key={i}
                          className="rounded-lg border border-student-border bg-white p-3 text-center shadow-card"
                        >
                          <span className="text-[11px] font-bold text-student-primary">
                            {cq.q}
                          </span>
                          <p className="text-[11px] text-student-muted mt-0.5">{cq.hi}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Examples of Reports */}
                  <div className="mt-5">
                    <h4 className="text-xs font-bold text-student-muted uppercase tracking-wider">
                      Common Professional Report Examples (उदाहरण):
                    </h4>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {REPORTS_PROPOSALS_C1_DATA.part1Report.definition.examples.map((ex) => (
                        <div
                          key={ex.id}
                          className="flex items-start gap-3 rounded-xl border border-student-border bg-white p-3.5 hover:border-student-primary/40 transition-colors"
                        >
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-student-soft text-student-primary text-xs font-bold">
                            {ex.id}
                          </div>
                          <div>
                            <span className="text-xs font-bold text-student-ink">
                              {ex.english}
                            </span>
                            <p className="text-[11px] text-student-muted">{ex.hindi}</p>
                            <span className="mt-1 inline-block rounded bg-student-canvas px-1.5 py-0.5 text-[10px] font-medium text-student-muted">
                              {ex.context}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 2. Purpose of Report Writing */}
                <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-2.5 border-b border-student-border pb-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#ecfdf3] text-[#027a48]">
                      <Target className="h-4 w-4" />
                    </div>
                    <h3 className="text-base font-bold text-student-ink">
                      2. Purpose of Report Writing (रिपोर्ट लिखने का उद्देश्य)
                    </h3>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {REPORTS_PROPOSALS_C1_DATA.part1Report.purposes.map((p) => (
                      <div
                        key={p.id}
                        className="rounded-xl border border-student-border bg-student-canvas p-4 transition-all hover:border-[#027a48]/50 hover:bg-white"
                      >
                        <div className="flex items-center gap-2">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#027a48] text-white text-[11px] font-bold">
                            {p.id}
                          </span>
                          <span className="text-xs font-bold text-student-ink">
                            {p.english}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[11px] text-student-muted pl-8">
                          {p.hindi}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Subtab 2: Blueprint Structure & 8 Rules */}
            {part1SubTab === 'structure_rules' && (
              <div className="space-y-6">
                {/* 3. Structure of a Report */}
                <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between border-b border-student-border pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary">
                        <ClipboardList className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-student-ink">
                          3. Structure of a Report (रिपोर्ट का प्रारूप)
                        </h3>
                        <p className="text-xs text-student-muted">
                          A professional report strictly adheres to this standard executive architecture
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Structural Table */}
                  <div className="mt-4 overflow-x-auto rounded-xl border border-student-border">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-student-canvas text-student-muted border-b border-student-border">
                        <tr>
                          <th className="px-4 py-3 font-bold">#</th>
                          <th className="px-4 py-3 font-bold">Section</th>
                          <th className="px-4 py-3 font-bold">Explanation</th>
                          <th className="px-4 py-3 font-bold">हिंदी अर्थ</th>
                          <th className="px-4 py-3 font-bold">Model Key Phrases</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-student-border">
                        {REPORTS_PROPOSALS_C1_DATA.part1Report.structure.map((item) => (
                          <tr key={item.id} className="hover:bg-student-canvas/60 transition-colors">
                            <td className="px-4 py-3 font-bold text-student-primary">{item.id}</td>
                            <td className="px-4 py-3 font-bold text-student-ink">{item.section}</td>
                            <td className="px-4 py-3 text-student-muted">{item.explanation}</td>
                            <td className="px-4 py-3 font-medium text-student-muted">{item.hindiMeaning}</td>
                            <td className="px-4 py-3">
                              <div className="flex flex-wrap gap-1">
                                {item.keyPhrases.map((phrase, pi) => (
                                  <span
                                    key={pi}
                                    className="rounded bg-[#eff8ff] px-2 py-0.5 text-[10px] font-medium text-[#175cd3]"
                                  >
                                    "{phrase}"
                                  </span>
                                ))}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 4. Important Rules of Report Writing */}
                <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-2.5 border-b border-student-border pb-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#fef3f2] text-[#d92d20]">
                      <ShieldCheck className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-student-ink">
                        4. Important Rules of Report Writing (रिपोर्ट लिखने के महत्वपूर्ण नियम)
                      </h3>
                      <p className="text-xs text-student-muted">
                        Follow these 8 mandatory rules to maintain executive quality
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {REPORTS_PROPOSALS_C1_DATA.part1Report.rules.map((rule) => (
                      <div
                        key={rule.id}
                        className="flex items-start gap-3 rounded-xl border border-student-border bg-student-canvas p-3.5"
                      >
                        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-student-ink text-white text-[11px] font-bold">
                          {rule.id}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-student-ink">{rule.rule}</p>
                          <p className="text-[11px] text-student-muted mt-0.5">{rule.hindi}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Subtab 3: Model Reports Gallery */}
            {part1SubTab === 'model_reports' && (
              <div className="space-y-6">
                {/* Selector for 3 Model Reports */}
                <div className="flex flex-wrap items-center gap-2">
                  {REPORTS_PROPOSALS_C1_DATA.part1Report.modelReports.map((report) => (
                    <button
                      key={report.id}
                      type="button"
                      onClick={() => {
                        stopAudio();
                        setSelectedReportId(report.id);
                      }}
                      className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${selectedReportId === report.id
                          ? 'bg-student-primary text-white shadow-sm'
                          : 'bg-white text-student-muted border border-student-border hover:bg-student-canvas'
                        }`}
                    >
                      <FileCheck className="h-3.5 w-3.5" />
                      <span>{report.title}</span>
                    </button>
                  ))}
                </div>

                {/* Selected Model Report Card */}
                <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
                  <div className="flex flex-col gap-2 border-b border-student-border pb-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-student-soft px-2 py-0.5 text-[11px] font-bold text-student-primary">
                          {currentModelReport.category}
                        </span>
                        <span className="text-xs text-student-muted">
                          {currentModelReport.hindiTitle}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-student-ink mt-1">
                        {currentModelReport.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          speakText(
                            `${currentModelReport.title}. Introduction: ${currentModelReport.introduction.english}. Details: ${currentModelReport.details.english}. Conclusion: ${currentModelReport.conclusion.english}.`
                          )
                        }
                        className="flex items-center gap-1.5 rounded-lg border border-student-border bg-student-canvas px-3 py-1.5 text-xs font-semibold text-student-primary hover:bg-student-soft"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>Read Full Report</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(
                            `${currentModelReport.title}\n\nINTRODUCTION:\n${currentModelReport.introduction.english}\n\nDETAILS:\n${currentModelReport.details.english}\n\nCONCLUSION:\n${currentModelReport.conclusion.english}\n\n${currentModelReport.submittedBy?.english}`,
                            `Copied ${currentModelReport.title} to clipboard`
                          )
                        }
                        className="flex items-center gap-1.5 rounded-lg border border-student-border bg-white px-3 py-1.5 text-xs font-semibold text-student-muted hover:bg-student-canvas"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy Model</span>
                      </button>
                    </div>
                  </div>

                  {/* Structured Model Sections */}
                  <div className="mt-6 space-y-4">
                    {/* Introduction */}
                    <div className="rounded-xl border border-student-border bg-student-canvas p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-student-primary">
                          Introduction (उद्देश्य एवं परिचय)
                        </span>
                        <button
                          type="button"
                          onClick={() => speakText(currentModelReport.introduction.english)}
                          className="text-student-primary hover:text-student-primary-hover"
                        >
                          <Volume1 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="mt-2 text-xs font-medium text-student-ink leading-relaxed">
                        {currentModelReport.introduction.english}
                      </p>
                      <p className="mt-1.5 text-xs text-student-muted leading-relaxed border-t border-student-border/50 pt-1.5">
                        {currentModelReport.introduction.hindi}
                      </p>
                    </div>

                    {/* Details */}
                    <div className="rounded-xl border border-student-border bg-student-canvas p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-student-primary">
                          Details (कार्यक्रम का पूरा विवरण)
                        </span>
                        <button
                          type="button"
                          onClick={() => speakText(currentModelReport.details.english)}
                          className="text-student-primary hover:text-student-primary-hover"
                        >
                          <Volume1 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="mt-2 text-xs font-medium text-student-ink leading-relaxed">
                        {currentModelReport.details.english}
                      </p>
                      <p className="mt-1.5 text-xs text-student-muted leading-relaxed border-t border-student-border/50 pt-1.5">
                        {currentModelReport.details.hindi}
                      </p>
                    </div>

                    {/* Conclusion */}
                    <div className="rounded-xl border border-student-border bg-student-canvas p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#027a48]">
                          Conclusion (अंतिम निष्कर्ष)
                        </span>
                        <button
                          type="button"
                          onClick={() => speakText(currentModelReport.conclusion.english)}
                          className="text-[#027a48] hover:text-[#05603a]"
                        >
                          <Volume1 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="mt-2 text-xs font-medium text-student-ink leading-relaxed">
                        {currentModelReport.conclusion.english}
                      </p>
                      <p className="mt-1.5 text-xs text-student-muted leading-relaxed border-t border-student-border/50 pt-1.5">
                        {currentModelReport.conclusion.hindi}
                      </p>
                    </div>

                    {/* Submitted By */}
                    {currentModelReport.submittedBy && (
                      <div className="flex items-center justify-between rounded-xl border border-[#fedf89] bg-[#fffcf5] p-3 text-xs">
                        <span className="font-bold text-[#b54708]">
                          {currentModelReport.submittedBy.english}
                        </span>
                        <span className="text-student-muted">
                          {currentModelReport.submittedBy.hindi}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════
            TAB 2: PART 2 - PROPOSAL WRITING
        ══════════════════════════════════════════════════════════ */}
        {activeMainTab === 'part2' && (
          <div className="space-y-6">
            {/* Sub-tab Switcher for Part 2 */}
            <div className="flex items-center gap-2">
              {[
                { id: 'def_scenario' as const, label: '1 & 2. Definition & Speaking Workshop Case' },
                { id: 'types_structure' as const, label: '3, 4 & 5. 7 Types, 10 Sections & Rules' },
                { id: 'model_proposals' as const, label: '6. Model Proposals Gallery' },
              ].map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setPart2SubTab(sub.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${part2SubTab === sub.id
                      ? 'bg-student-ink text-white'
                      : 'bg-white text-student-muted border border-student-border hover:bg-student-canvas'
                    }`}
                >
                  {sub.label}
                </button>
              ))}
            </div>

            {/* Subtab 1: Definition & Workshop Scenario */}
            {part2SubTab === 'def_scenario' && (
              <div className="space-y-6">
                {/* 1. What is Proposal Writing? */}
                <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between border-b border-student-border pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#fdf2fa] text-[#c11574]">
                        <Target className="h-4 w-4" />
                      </div>
                      <h3 className="text-base font-bold text-student-ink">
                        1. What is Proposal Writing? (प्रस्ताव लेखन क्या है?)
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        speakText(REPORTS_PROPOSALS_C1_DATA.part2Proposal.definition.english)
                      }
                      className="flex items-center gap-1.5 rounded-lg border border-student-border bg-white px-3 py-1 text-xs font-semibold text-[#c11574] hover:bg-[#fdf2fa]"
                    >
                      <Volume1 className="h-3.5 w-3.5" />
                      <span>Listen Definition</span>
                    </button>
                  </div>

                  {/* Bilingual Definition Grid */}
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-[#fbcfe8] bg-[#fdf2fa] p-4">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#9e165f]">
                        English Definition
                      </span>
                      <p className="mt-2 text-xs font-medium text-student-ink leading-relaxed">
                        {REPORTS_PROPOSALS_C1_DATA.part2Proposal.definition.english}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#fedf89] bg-[#fffbeb] p-4">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#b54708]">
                        Hindi Definition (हिंदी व्याख्या)
                      </span>
                      <p className="mt-2 text-xs font-medium text-student-ink leading-relaxed">
                        {REPORTS_PROPOSALS_C1_DATA.part2Proposal.definition.hindi}
                      </p>
                    </div>
                  </div>

                  {/* Simple Example: The English Speaking Workshop Blueprint */}
                  <div className="mt-5 rounded-xl border border-student-border bg-student-canvas p-5">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-[#c11574]" />
                      <h4 className="text-xs font-bold text-student-ink uppercase tracking-wider">
                        Practical Case Scenario (आसान उदाहरण): English Speaking Workshop
                      </h4>
                    </div>
                    <p className="mt-1 text-xs text-student-muted">
                      {REPORTS_PROPOSALS_C1_DATA.part2Proposal.definition.simpleExample.scenarioEnglish}
                    </p>
                    <p className="text-[11px] text-student-muted">
                      {REPORTS_PROPOSALS_C1_DATA.part2Proposal.definition.simpleExample.scenarioHindi}
                    </p>

                    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                      {REPORTS_PROPOSALS_C1_DATA.part2Proposal.definition.simpleExample.pillars.map(
                        (pillar, i) => (
                          <div
                            key={i}
                            className="rounded-xl border border-student-border bg-white p-3.5 shadow-card hover:border-[#c11574]/40 transition-colors"
                          >
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#fdf2fa] text-[#c11574] text-[10px] font-bold">
                              {i + 1}
                            </span>
                            <h5 className="mt-2 text-xs font-bold text-student-ink">
                              {pillar.point}
                            </h5>
                            <p className="text-[11px] font-medium text-[#c11574]">{pillar.hindi}</p>
                            <p className="mt-1.5 text-[11px] text-student-muted leading-tight">
                              {pillar.explanation}
                            </p>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                </div>

                {/* 2. Purpose of Proposal Writing */}
                <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-2.5 border-b border-student-border pb-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#eff8ff] text-[#175cd3]">
                      <Lightbulb className="h-4 w-4" />
                    </div>
                    <h3 className="text-base font-bold text-student-ink">
                      2. Purpose of Proposal Writing (प्रस्ताव लिखने का उद्देश्य)
                    </h3>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {REPORTS_PROPOSALS_C1_DATA.part2Proposal.purposes.map((p) => (
                      <div
                        key={p.id}
                        className="rounded-xl border border-student-border bg-student-canvas p-4 transition-all hover:border-[#175cd3]/50 hover:bg-white"
                      >
                        <div className="flex items-center gap-2">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#175cd3] text-white text-[11px] font-bold">
                            {p.id}
                          </span>
                          <span className="text-xs font-bold text-student-ink">
                            {p.english}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[11px] text-student-muted pl-8">
                          {p.hindi}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Subtab 2: Types, Structure & Rules */}
            {part2SubTab === 'types_structure' && (
              <div className="space-y-6">
                {/* 3. Types of Proposals */}
                <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-2.5 border-b border-student-border pb-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f0f9ff] text-[#0284c7]">
                      <Layers className="h-4 w-4" />
                    </div>
                    <h3 className="text-base font-bold text-student-ink">
                      3. Types of Proposals (प्रस्ताव के प्रकार)
                    </h3>
                  </div>

                  <div className="mt-4 overflow-x-auto rounded-xl border border-student-border">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-student-canvas text-student-muted border-b border-student-border">
                        <tr>
                          <th className="px-4 py-3 font-bold">#</th>
                          <th className="px-4 py-3 font-bold">Proposal Type</th>
                          <th className="px-4 py-3 font-bold">Explanation</th>
                          <th className="px-4 py-3 font-bold">हिंदी अर्थ</th>
                          <th className="px-4 py-3 font-bold">Real-World Topic</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-student-border">
                        {REPORTS_PROPOSALS_C1_DATA.part2Proposal.types.map((t) => (
                          <tr key={t.id} className="hover:bg-student-canvas/60 transition-colors">
                            <td className="px-4 py-3 font-bold text-[#0284c7]">{t.id}</td>
                            <td className="px-4 py-3 font-bold text-student-ink">{t.type}</td>
                            <td className="px-4 py-3 text-student-muted">{t.explanation}</td>
                            <td className="px-4 py-3 font-medium text-student-muted">{t.hindiMeaning}</td>
                            <td className="px-4 py-3">
                              <span className="rounded bg-[#f0f9ff] px-2 py-0.5 text-[11px] font-medium text-[#0284c7]">
                                {t.exampleTopic}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 4. Structure of a Proposal (10 Sections) */}
                <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-2.5 border-b border-student-border pb-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#fdf2fa] text-[#c11574]">
                      <ClipboardList className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-student-ink">
                        4. Structure of a Proposal (प्रस्ताव का प्रारूप - 10 Sections)
                      </h3>
                      <p className="text-xs text-student-muted">
                        Every winning executive proposal follows this chronological 10-step sequence
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 overflow-x-auto rounded-xl border border-student-border">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-student-canvas text-student-muted border-b border-student-border">
                        <tr>
                          <th className="px-4 py-3 font-bold">#</th>
                          <th className="px-4 py-3 font-bold">Section</th>
                          <th className="px-4 py-3 font-bold">Explanation</th>
                          <th className="px-4 py-3 font-bold">हिंदी अर्थ</th>
                          <th className="px-4 py-3 font-bold">Guidance & Essential Content</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-student-border">
                        {REPORTS_PROPOSALS_C1_DATA.part2Proposal.structure.map((s) => (
                          <tr key={s.id} className="hover:bg-student-canvas/60 transition-colors">
                            <td className="px-4 py-3 font-bold text-[#c11574]">{s.id}</td>
                            <td className="px-4 py-3 font-bold text-student-ink">{s.section}</td>
                            <td className="px-4 py-3 text-student-muted">{s.explanation}</td>
                            <td className="px-4 py-3 font-medium text-student-muted">{s.hindiMeaning}</td>
                            <td className="px-4 py-3 text-[#026aa2] font-medium">{s.essentialContent}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 5. Important Rules of Proposal Writing */}
                <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-2.5 border-b border-student-border pb-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#ecfdf3] text-[#027a48]">
                      <CheckCircle2 className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-student-ink">
                        5. Important Rules of Proposal Writing (प्रस्ताव लिखने के नियम)
                      </h3>
                      <p className="text-xs text-student-muted">
                        Follow these 8 golden rules for convincing executive proposals
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {REPORTS_PROPOSALS_C1_DATA.part2Proposal.rules.map((rule) => (
                      <div
                        key={rule.id}
                        className="flex items-start gap-3 rounded-xl border border-student-border bg-student-canvas p-3.5"
                      >
                        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#027a48] text-white text-[11px] font-bold">
                          {rule.id}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-student-ink">{rule.rule}</p>
                          <p className="text-[11px] text-student-muted mt-0.5">{rule.hindi}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Subtab 3: Model Proposals Gallery */}
            {part2SubTab === 'model_proposals' && (
              <div className="space-y-6">
                {/* Selector for 3 Model Proposals */}
                <div className="flex flex-wrap items-center gap-2">
                  {REPORTS_PROPOSALS_C1_DATA.part2Proposal.modelProposals.map((prop) => (
                    <button
                      key={prop.id}
                      type="button"
                      onClick={() => {
                        stopAudio();
                        setSelectedProposalId(prop.id);
                      }}
                      className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${selectedProposalId === prop.id
                          ? 'bg-[#c11574] text-white shadow-sm'
                          : 'bg-white text-student-muted border border-student-border hover:bg-student-canvas'
                        }`}
                    >
                      <Target className="h-3.5 w-3.5" />
                      <span>{prop.title}</span>
                    </button>
                  ))}
                </div>

                {/* Selected Model Proposal Card */}
                <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
                  <div className="flex flex-col gap-2 border-b border-student-border pb-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-[#fdf2fa] px-2 py-0.5 text-[11px] font-bold text-[#c11574]">
                          Model Proposal
                        </span>
                        <span className="text-xs text-student-muted">
                          {currentModelProposal.hindiTitle}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-student-ink mt-1">
                        {currentModelProposal.title}
                      </h3>
                      {currentModelProposal.submittedTo && (
                        <p className="text-xs font-semibold text-student-muted mt-0.5">
                          {currentModelProposal.submittedTo.english}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          speakText(
                            `${currentModelProposal.title}. Introduction: ${currentModelProposal.introduction.english}. Conclusion: ${currentModelProposal.conclusion.english}.`
                          )
                        }
                        className="flex items-center gap-1.5 rounded-lg border border-student-border bg-student-canvas px-3 py-1.5 text-xs font-semibold text-[#c11574] hover:bg-[#fdf2fa]"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>Read Proposal</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(
                            `${currentModelProposal.title}\n\nINTRODUCTION:\n${currentModelProposal.introduction.english}\n\nCONCLUSION:\n${currentModelProposal.conclusion.english}`,
                            `Copied ${currentModelProposal.title} to clipboard`
                          )
                        }
                        className="flex items-center gap-1.5 rounded-lg border border-student-border bg-white px-3 py-1.5 text-xs font-semibold text-student-muted hover:bg-student-canvas"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy Proposal</span>
                      </button>
                    </div>
                  </div>

                  {/* Proposal Sections */}
                  <div className="mt-6 space-y-4">
                    {/* Introduction */}
                    <div className="rounded-xl border border-student-border bg-student-canvas p-4">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#c11574]">
                        Introduction (परिचय)
                      </span>
                      <p className="mt-2 text-xs font-medium text-student-ink leading-relaxed">
                        {currentModelProposal.introduction.english}
                      </p>
                      <p className="mt-1.5 text-xs text-student-muted leading-relaxed border-t border-student-border/50 pt-1.5">
                        {currentModelProposal.introduction.hindi}
                      </p>
                    </div>

                    {/* Problem Statement if available */}
                    {currentModelProposal.problemStatement && (
                      <div className="rounded-xl border border-[#fed4c7] bg-[#fff6ed] p-4">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#c4320a]">
                          Problem Statement (समस्या का विवरण)
                        </span>
                        <p className="mt-2 text-xs font-medium text-student-ink leading-relaxed">
                          {currentModelProposal.problemStatement.english}
                        </p>
                        <p className="mt-1.5 text-xs text-student-muted leading-relaxed border-t border-[#fed4c7]/50 pt-1.5">
                          {currentModelProposal.problemStatement.hindi}
                        </p>
                      </div>
                    )}

                    {/* Objectives if available */}
                    {currentModelProposal.objectives && (
                      <div className="rounded-xl border border-student-border bg-student-canvas p-4">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#027a48]">
                          Objectives (उद्देश्य)
                        </span>
                        <div className="mt-2 space-y-2">
                          {currentModelProposal.objectives.english.map((obj, oi) => (
                            <div key={oi} className="flex items-start gap-2">
                              <span className="mt-1 flex h-2 w-2 shrink-0 rounded-full bg-[#027a48]" />
                              <div>
                                <p className="text-xs font-semibold text-student-ink">{obj}</p>
                                <p className="text-[11px] text-student-muted">
                                  {currentModelProposal.objectives?.hindi[oi]}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Proposed Activities / Solution */}
                    {currentModelProposal.proposedActivities && (
                      <div className="rounded-xl border border-student-border bg-student-canvas p-4">
                        <span className="text-xs font-bold uppercase tracking-wider text-student-primary">
                          Proposed Activities (प्रस्तावित गतिविधियाँ)
                        </span>
                        <p className="mt-2 text-xs font-medium text-student-ink">
                          {currentModelProposal.proposedActivities.english}
                        </p>
                        <p className="mt-1.5 text-xs text-student-muted border-t border-student-border/50 pt-1.5">
                          {currentModelProposal.proposedActivities.hindi}
                        </p>
                      </div>
                    )}

                    {currentModelProposal.proposedSolution && (
                      <div className="rounded-xl border border-[#b2ddff] bg-[#f0f8ff] p-4">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#026aa2]">
                          Proposed Solution (प्रस्तावित समाधान)
                        </span>
                        <p className="mt-2 text-xs font-medium text-student-ink">
                          {currentModelProposal.proposedSolution.english}
                        </p>
                        <p className="mt-1.5 text-xs text-student-muted border-t border-[#b2ddff]/50 pt-1.5">
                          {currentModelProposal.proposedSolution.hindi}
                        </p>
                      </div>
                    )}

                    {/* Resources Required */}
                    {currentModelProposal.resourcesRequired && (
                      <div className="rounded-xl border border-student-border bg-student-canvas p-4">
                        <span className="text-xs font-bold uppercase tracking-wider text-student-muted">
                          Resources Required (आवश्यक संसाधन)
                        </span>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {currentModelProposal.resourcesRequired.english.map((res, ri) => (
                            <span
                              key={ri}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-student-border bg-white px-2.5 py-1 text-xs font-medium text-student-ink"
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-student-primary" />
                              <span>{res}</span>
                              <span className="text-[10px] text-student-muted">
                                ({currentModelProposal.resourcesRequired?.hindi[ri]})
                              </span>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Expected Benefits / Outcomes */}
                    {currentModelProposal.expectedBenefits && (
                      <div className="rounded-xl border border-[#ecfdf3] bg-[#f6fef9] p-4">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#027a48]">
                          Expected Benefits (संभावित लाभ)
                        </span>
                        <div className="mt-2 grid gap-2 sm:grid-cols-2">
                          {currentModelProposal.expectedBenefits.english.map((ben, bi) => (
                            <div key={bi} className="flex items-center gap-2 rounded-lg bg-white p-2.5 border border-[#d1fadf]">
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#12b76a]" />
                              <div>
                                <p className="text-xs font-semibold text-student-ink">{ben}</p>
                                <p className="text-[11px] text-student-muted">
                                  {currentModelProposal.expectedBenefits?.hindi[bi]}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {currentModelProposal.expectedOutcomes && (
                      <div className="rounded-xl border border-[#ecfdf3] bg-[#f6fef9] p-4">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#027a48]">
                          Expected Outcomes (अपेक्षित परिणाम)
                        </span>
                        <p className="mt-2 text-xs font-medium text-student-ink">
                          {currentModelProposal.expectedOutcomes.english}
                        </p>
                        <p className="mt-1.5 text-xs text-student-muted border-t border-[#d1fadf] pt-1.5">
                          {currentModelProposal.expectedOutcomes.hindi}
                        </p>
                      </div>
                    )}

                    {/* Conclusion */}
                    <div className="rounded-xl border border-student-border bg-student-canvas p-4">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#c11574]">
                        Conclusion & Request (निष्कर्ष एवं स्वीकृति निवेदन)
                      </span>
                      <p className="mt-2 text-xs font-medium text-student-ink leading-relaxed">
                        {currentModelProposal.conclusion.english}
                      </p>
                      <p className="mt-1.5 text-xs text-student-muted leading-relaxed border-t border-student-border/50 pt-1.5">
                        {currentModelProposal.conclusion.hindi}
                      </p>
                    </div>

                    {/* Submitted By */}
                    {currentModelProposal.submittedBy && (
                      <div className="flex items-center justify-between rounded-xl border border-[#fedf89] bg-[#fffcf5] p-3 text-xs">
                        <span className="font-bold text-[#b54708]">
                          {currentModelProposal.submittedBy.english}
                        </span>
                        <span className="text-student-muted">
                          {currentModelProposal.submittedBy.hindi}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════
            TAB 3: CONTRAST MATRIX & VOCABULARY BANK
        ══════════════════════════════════════════════════════════ */}
        {activeMainTab === 'part3_4' && (
          <div className="space-y-6">
            {/* Memory Mnemonic Card */}
            <div className="rounded-2xl border border-[#c7d7fe] bg-gradient-to-r from-student-soft to-student-canvas p-6 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="rounded-md bg-student-primary px-2 py-0.5 text-[11px] font-bold text-white">
                    Golden Executive Rule · त्वरित स्मरण सूत्र
                  </span>
                  <h3 className="text-base font-bold text-student-ink mt-1.5 sm:text-lg">
                    {REPORTS_PROPOSALS_C1_DATA.part3Differences.title}
                  </h3>
                </div>

                {/* Mnemonic Badges */}
                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="rounded-xl border border-[#b2ddff] bg-white px-4 py-2.5 shadow-xs">
                    <span className="text-[10px] font-bold uppercase text-[#026aa2]">Report Mnemonic</span>
                    <p className="text-xs font-bold text-student-ink">
                      {REPORTS_PROPOSALS_C1_DATA.part3Differences.mnemonic.reportMnemonic}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#fbcfe8] bg-white px-4 py-2.5 shadow-xs">
                    <span className="text-[10px] font-bold uppercase text-[#c11574]">Proposal Mnemonic</span>
                    <p className="text-xs font-bold text-student-ink">
                      {REPORTS_PROPOSALS_C1_DATA.part3Differences.mnemonic.proposalMnemonic}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Side-by-Side Comparison Matrix */}
            <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
              <h4 className="text-xs font-bold uppercase tracking-wider text-student-muted">
                Comprehensive Distinction Table (तुलनात्मक तालिका):
              </h4>

              <div className="mt-4 overflow-x-auto rounded-xl border border-student-border">
                <table className="w-full text-left text-xs">
                  <thead className="bg-student-canvas text-student-muted border-b border-student-border">
                    <tr>
                      <th className="px-4 py-3 font-bold w-1/4">Criterion (मूल आधार)</th>
                      <th className="px-4 py-3 font-bold w-3/8 text-[#026aa2]">
                        Report Writing (रिपोर्ट लेखन)
                      </th>
                      <th className="px-4 py-3 font-bold w-3/8 text-[#c11574]">
                        Proposal Writing (प्रस्ताव लेखन)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-student-border">
                    {REPORTS_PROPOSALS_C1_DATA.part3Differences.comparisons.map((c) => (
                      <tr key={c.id} className="hover:bg-student-canvas/60 transition-colors">
                        <td className="px-4 py-3.5 font-bold text-student-ink">{c.criterion}</td>
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-student-ink">{c.reportWriting.english}</p>
                          <p className="text-[11px] text-student-muted mt-0.5">{c.reportWriting.hindi}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-student-ink">{c.proposalWriting.english}</p>
                          <p className="text-[11px] text-student-muted mt-0.5">{c.proposalWriting.hindi}</p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Part 4: 20 Essential Vocabulary Bank */}
            <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-3 border-b border-student-border pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-student-soft px-2 py-0.5 text-[11px] font-bold text-student-primary">
                      Part 4 · Lexicon
                    </span>
                    <span className="text-xs font-semibold text-student-muted">
                      20 Core Professional Terms
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-student-ink mt-1">
                    Important Vocabulary for Report and Proposal Writing
                  </h3>
                </div>

                {/* Search Bar */}
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-student-muted" />
                  <input
                    type="text"
                    value={vocabSearch}
                    onChange={(e) => setVocabSearch(e.target.value)}
                    placeholder="Search word or meaning..."
                    className="w-full rounded-xl border border-student-border bg-student-canvas pl-9 pr-3 py-1.5 text-xs text-student-ink focus:border-student-primary focus:outline-none"
                  />
                </div>
              </div>

              {/* Vocabulary Grid */}
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {filteredVocabulary.map((v) => (
                  <div
                    key={v.id}
                    className="flex flex-col justify-between rounded-xl border border-student-border bg-student-canvas p-3.5 transition-all hover:border-student-primary/40 hover:bg-white shadow-card"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase text-student-muted">
                          {v.partOfSpeech}
                        </span>
                        <button
                          type="button"
                          onClick={() => speakText(`${v.word}. ${v.exampleSentence}`)}
                          className="text-student-primary hover:text-student-primary-hover"
                          title="Pronounce Word & Example"
                        >
                          <Volume1 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <h4 className="text-sm font-bold text-student-ink mt-1">{v.word}</h4>
                      <p className="text-xs font-semibold text-student-primary">{v.hindiMeaning}</p>
                    </div>

                    <div className="mt-3 border-t border-student-border pt-2">
                      <p className="text-[11px] text-student-muted italic leading-tight">
                        "{v.exampleSentence}"
                      </p>
                      <p className="text-[10px] text-student-muted mt-1">{v.hindiSentence}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════
            TAB 4: PART 5 & 6 - GUIDED TASKS & WRITING STUDIO
        ══════════════════════════════════════════════════════════ */}
        {activeMainTab === 'part5_6' && (
          <div className="space-y-6">
            {/* Switcher: Prompts Library vs Interactive Studio */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setStudioMode('evaluator')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${studioMode === 'evaluator'
                    ? 'bg-student-primary text-white shadow-xs'
                    : 'bg-white text-student-muted border border-student-border hover:bg-student-canvas'
                  }`}
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>Interactive Writing Studio & Rubric Evaluator</span>
              </button>
              <button
                type="button"
                onClick={() => setStudioMode('prompts')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${studioMode === 'prompts'
                    ? 'bg-student-primary text-white shadow-xs'
                    : 'bg-white text-student-muted border border-student-border hover:bg-student-canvas'
                  }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>10 Writing Practice Prompts (5 Reports + 5 Proposals)</span>
              </button>
            </div>

            {/* ── MODE 1: PROMPTS LIBRARY ── */}
            {studioMode === 'prompts' && (
              <div className="space-y-6">
                {/* 5 Report Tasks */}
                <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-2.5 border-b border-student-border pb-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-student-ink">
                        A. Report Writing Tasks (रिपोर्ट लेखन अभ्यास - 5 Tasks)
                      </h3>
                      <p className="text-xs text-student-muted">
                        Complete these reports using the standard 9-part blueprint
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-4">
                    {REPORTS_PROPOSALS_C1_DATA.part5WritingTasks.reportTasks.map((task) => (
                      <div
                        key={task.id}
                        className="rounded-xl border border-student-border bg-student-canvas p-4 transition-all hover:border-student-primary/40"
                      >
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <span className="text-[11px] font-bold text-student-primary">
                              Task {task.taskNumber} · Report
                            </span>
                            <h4 className="text-sm font-bold text-student-ink">{task.title}</h4>
                            <p className="text-xs text-student-muted">{task.hindiTitle}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleLoadTaskIntoStudio(task)}
                            className="flex items-center gap-1.5 self-start rounded-lg bg-student-primary px-3 py-1.5 text-xs font-bold text-white hover:bg-student-primary-hover transition-colors cursor-pointer"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            <span>Load into Writing Studio</span>
                          </button>
                        </div>

                        <p className="mt-2 text-xs font-medium text-student-ink">
                          {task.promptEnglish}
                        </p>
                        <p className="text-[11px] text-student-muted">{task.promptHindi}</p>

                        <div className="mt-3 rounded-lg border border-student-border bg-white p-3">
                          <span className="text-[10px] font-bold uppercase text-student-muted">
                            Mandatory Elements to Include (शामिल करें):
                          </span>
                          <div className="mt-1.5 flex flex-wrap gap-2">
                            {task.mandatoryPoints.map((pt, pi) => (
                              <span
                                key={pi}
                                className="rounded-md bg-student-canvas px-2 py-0.5 text-[11px] font-medium text-student-ink"
                              >
                                {pt.english} ({pt.hindi})
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 5 Proposal Tasks */}
                <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-2.5 border-b border-student-border pb-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#fdf2fa] text-[#c11574]">
                      <Target className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-student-ink">
                        B. Proposal Writing Tasks (प्रस्ताव लेखन अभ्यास - 5 Tasks)
                      </h3>
                      <p className="text-xs text-student-muted">
                        Complete these proposals using the 10-part structural framework
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-4">
                    {REPORTS_PROPOSALS_C1_DATA.part5WritingTasks.proposalTasks.map((task) => (
                      <div
                        key={task.id}
                        className="rounded-xl border border-student-border bg-student-canvas p-4 transition-all hover:border-[#c11574]/40"
                      >
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <span className="text-[11px] font-bold text-[#c11574]">
                              Task {task.taskNumber} · Proposal
                            </span>
                            <h4 className="text-sm font-bold text-student-ink">{task.title}</h4>
                            <p className="text-xs text-student-muted">{task.hindiTitle}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleLoadTaskIntoStudio(task)}
                            className="flex items-center gap-1.5 self-start rounded-lg bg-[#c11574] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#a61363] transition-colors cursor-pointer"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            <span>Load into Writing Studio</span>
                          </button>
                        </div>

                        <p className="mt-2 text-xs font-medium text-student-ink">
                          {task.promptEnglish}
                        </p>
                        <p className="text-[11px] text-student-muted">{task.promptHindi}</p>

                        <div className="mt-3 rounded-lg border border-student-border bg-white p-3">
                          <span className="text-[10px] font-bold uppercase text-student-muted">
                            Mandatory Elements to Include (शामिल करें):
                          </span>
                          <div className="mt-1.5 flex flex-wrap gap-2">
                            {task.mandatoryPoints.map((pt, pi) => (
                              <span
                                key={pi}
                                className="rounded-md bg-student-canvas px-2 py-0.5 text-[11px] font-medium text-student-ink"
                              >
                                {pt.english} ({pt.hindi})
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── MODE 2: INTERACTIVE WRITING STUDIO & EVALUATOR ── */}
            {studioMode === 'evaluator' && (
              <div className="space-y-6">
                {/* Assessment Rubric Table Preview */}
                <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between border-b border-student-border pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#ecfdf3] text-[#027a48]">
                        <Award className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-student-ink">
                          Part 6: Writing Assessment Scheme (लेखन मूल्यांकन - Total: 20 Marks)
                        </h3>
                        <p className="text-xs text-student-muted">
                          Every student submission is rigorously evaluated across these 6 criteria
                        </p>
                      </div>
                    </div>
                    <span className="rounded-lg bg-[#ecfdf3] px-3 py-1 text-xs font-bold text-[#027a48]">
                      20 Marks Standard
                    </span>
                  </div>

                  <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {REPORTS_PROPOSALS_C1_DATA.part6AssessmentRubric.criteria.map((crit) => (
                      <div
                        key={crit.id}
                        className="rounded-xl border border-student-border bg-student-canvas p-3.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-student-ink">{crit.name}</span>
                          <span className="rounded bg-student-ink px-1.5 py-0.5 text-[10px] font-bold text-white">
                            {crit.maxMarks} Marks
                          </span>
                        </div>
                        <p className="text-[11px] text-student-muted mt-0.5">{crit.hindiName}</p>
                        <p className="mt-2 text-[10px] text-student-muted leading-relaxed">
                          {crit.descriptors.excellent}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* The Interactive Writing Studio */}
                <div className="rounded-2xl border border-student-border bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-2.5 border-b border-student-border pb-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary">
                      <Edit3 className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-student-ink">
                        Student's Final Writing Practice (विद्यार्थी का अंतिम लेखन अभ्यास)
                      </h3>
                      <p className="text-xs text-student-muted">
                        Compose, format, and receive instant rubric evaluation with score breakdown
                      </p>
                    </div>
                  </div>

                  {/* Configuration Controls */}
                  <div className="mt-5 grid gap-4 md:grid-cols-3">
                    {/* 1. Choose Writing Type */}
                    <div className="rounded-xl border border-student-border bg-student-canvas p-3.5">
                      <label className="text-xs font-bold text-student-ink block mb-2">
                        1. Choose Writing Type (प्रकार):
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setChosenWritingType('report')}
                          className={`rounded-lg py-2 px-3 text-xs font-bold text-center transition-all cursor-pointer ${chosenWritingType === 'report'
                              ? 'bg-student-primary text-white shadow-xs'
                              : 'bg-white text-student-muted border border-student-border hover:bg-student-canvas'
                            }`}
                        >
                          Report Writing (रिपोर्ट)
                        </button>
                        <button
                          type="button"
                          onClick={() => setChosenWritingType('proposal')}
                          className={`rounded-lg py-2 px-3 text-xs font-bold text-center transition-all cursor-pointer ${chosenWritingType === 'proposal'
                              ? 'bg-[#c11574] text-white shadow-xs'
                              : 'bg-white text-student-muted border border-student-border hover:bg-student-canvas'
                            }`}
                        >
                          Proposal Writing (प्रस्ताव)
                        </button>
                      </div>
                    </div>

                    {/* 2. Select Topic */}
                    <div className="rounded-xl border border-student-border bg-student-canvas p-3.5">
                      <label className="text-xs font-bold text-student-ink block mb-2">
                        2. Select Topic (विषय चुनें):
                      </label>
                      <select
                        value={chosenTopic}
                        onChange={(e) => setChosenTopic(e.target.value)}
                        className="w-full rounded-lg border border-student-border bg-white px-3 py-2 text-xs font-medium text-student-ink focus:border-student-primary focus:outline-none"
                      >
                        <option value="College Sports Day">College Sports Day</option>
                        <option value="Technical Workshop on AI">Technical Workshop on AI</option>
                        <option value="Educational Trip">Educational Trip</option>
                        <option value="Blood Donation Camp">Blood Donation Camp</option>
                        <option value="Cyber Security Awareness Programme">Cyber Security Awareness Programme</option>
                        <option value="Starting a Language Lab">Starting a Language Lab</option>
                        <option value="Starting a Coding Club">Starting a Coding Club</option>
                        <option value="Organising a Job Fair">Organising a Job Fair</option>
                        <option value="Installing Modern Computer Lab">Installing Modern Computer Lab</option>
                        <option value="Environmental Awareness Campaign">Environmental Awareness Campaign</option>
                      </select>
                    </div>

                    {/* 3. Word Limit */}
                    <div className="rounded-xl border border-student-border bg-student-canvas p-3.5">
                      <label className="text-xs font-bold text-student-ink block mb-2">
                        3. Word Limit (शब्द सीमा):
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {([150, 200, 300] as const).map((limit) => (
                          <button
                            key={limit}
                            type="button"
                            onClick={() => setChosenWordLimit(limit)}
                            className={`rounded-lg py-2 text-xs font-bold text-center transition-all cursor-pointer ${chosenWordLimit === limit
                                ? 'bg-student-ink text-white shadow-xs'
                                : 'bg-white text-student-muted border border-student-border hover:bg-student-canvas'
                              }`}
                          >
                            {limit} words
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Formatting Toolbar */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-b border-student-border pb-2">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="text-[11px] font-semibold text-student-muted">Quick Inserts:</span>
                      <button
                        type="button"
                        onClick={() => handleInsertTemplate('TITLE: ')}
                        className="rounded border border-student-border bg-student-canvas px-2 py-0.5 text-[11px] font-semibold text-student-muted hover:bg-white"
                      >
                        + Title
                      </button>
                      <button
                        type="button"
                        onClick={() => handleInsertTemplate('INTRODUCTION:\n')}
                        className="rounded border border-student-border bg-student-canvas px-2 py-0.5 text-[11px] font-semibold text-student-muted hover:bg-white"
                      >
                        + Intro
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleInsertTemplate(
                            chosenWritingType === 'report' ? 'DETAILS:\n' : 'PROPOSED SOLUTION & OBJECTIVES:\n'
                          )
                        }
                        className="rounded border border-student-border bg-student-canvas px-2 py-0.5 text-[11px] font-semibold text-student-muted hover:bg-white"
                      >
                        {chosenWritingType === 'report' ? '+ Details' : '+ Objectives'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleInsertTemplate('CONCLUSION:\n')}
                        className="rounded border border-student-border bg-student-canvas px-2 py-0.5 text-[11px] font-semibold text-student-muted hover:bg-white"
                      >
                        + Conclusion
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleInsertTemplate(
                            `SUBMITTED BY: ${studentName || 'Student Name'}, Designation`
                          )
                        }
                        className="rounded border border-student-border bg-student-canvas px-2 py-0.5 text-[11px] font-semibold text-student-muted hover:bg-white"
                      >
                        + Sign-off
                      </button>
                    </div>

                    {/* Word Counter */}
                    <div className="flex items-center gap-2 text-xs">
                      <span
                        className={`font-bold ${studentWordCount >= chosenWordLimit * 0.9 &&
                            studentWordCount <= chosenWordLimit * 1.15
                            ? 'text-[#027a48]'
                            : studentWordCount > chosenWordLimit * 1.2
                              ? 'text-[#d92d20]'
                              : 'text-student-primary'
                          }`}
                      >
                        {studentWordCount} words
                      </span>
                      <span className="text-student-muted">/ target: {chosenWordLimit}</span>
                    </div>
                  </div>

                  {/* Textarea */}
                  <div className="mt-3">
                    <textarea
                      rows={12}
                      value={studentText}
                      onChange={(e) => setStudentText(e.target.value)}
                      placeholder={`Write your formal ${chosenWritingType === 'report' ? 'report' : 'proposal'
                        } on "${chosenTopic}" here...\n\nStructure guide:\n- Clear Title\n- Introduction & Objective\n- Detailed chronological facts / Proposed methodology\n- Findings & Outcomes\n- Formal Conclusion & Recommendation\n- Submitted By`}
                      className="w-full rounded-xl border border-student-border bg-student-canvas p-4 text-xs font-mono text-student-ink leading-relaxed focus:border-student-primary focus:bg-white focus:outline-none"
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2 text-xs text-student-muted">
                      <span>Character count: {studentText.length}</span>
                      <span>•</span>
                      <span>Lines: {studentText.split('\n').length}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setStudentText('')}
                        disabled={!studentText}
                        className="rounded-xl border border-student-border bg-white px-3 py-2 text-xs font-bold text-student-muted hover:bg-student-canvas disabled:opacity-40"
                      >
                        Clear Text
                      </button>
                      <button
                        type="button"
                        onClick={handleEvaluateWriting}
                        disabled={isEvaluating || studentWordCount < 15}
                        className="flex items-center gap-2 rounded-xl bg-student-primary px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-student-primary-hover disabled:opacity-50 cursor-pointer"
                      >
                        <Award className="h-4 w-4" />
                        <span>
                          {isEvaluating ? 'Evaluating...' : 'Evaluate My Writing / मेरा लेख जाँचें'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Evaluator Output Display */}
                  {evaluationResult && (
                    <div className="mt-6 rounded-2xl border border-[#c7d7fe] bg-[#f8faff] p-6 shadow-sm animate-in fade-in">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-student-border pb-4">
                        <div>
                          <span className="rounded-md bg-student-soft px-2 py-0.5 text-[11px] font-bold text-student-primary">
                            Evaluation Report Card
                          </span>
                          <h4 className="text-base font-bold text-student-ink mt-1">
                            Overall Score: {evaluationResult.totalScore} / 20 Marks
                          </h4>
                          <p className="text-xs text-student-muted">
                            Word Count: {evaluationResult.wordCount} words (Target: {chosenWordLimit})
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-xl px-3 py-1.5 text-xs font-bold ${evaluationResult.totalScore >= 16
                                ? 'bg-[#ecfdf3] text-[#027a48]'
                                : evaluationResult.totalScore >= 12
                                  ? 'bg-[#eff8ff] text-[#175cd3]'
                                  : 'bg-[#fff4ed] text-[#b54708]'
                              }`}
                          >
                            {evaluationResult.totalScore >= 16
                              ? 'Grade: Outstanding (A)'
                              : evaluationResult.totalScore >= 12
                                ? 'Grade: Competent (B)'
                                : 'Grade: Developing (C)'}
                          </span>
                          {!isSubmitted ? (
                            <button
                              type="button"
                              onClick={handleSubmitToPortfolio}
                              className="flex items-center gap-1.5 rounded-xl bg-[#027a48] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#05603a] cursor-pointer"
                            >
                              <Send className="h-3.5 w-3.5" />
                              <span>Submit to Portfolio</span>
                            </button>
                          ) : (
                            <span className="flex items-center gap-1 text-xs font-bold text-[#027a48]">
                              <CheckCircle2 className="h-4 w-4" />
                              <span>Saved to Portfolio</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Score Breakdown across 6 Rubric Criteria */}
                      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
                        <div className="rounded-xl border border-student-border bg-white p-3 text-center">
                          <span className="text-[10px] font-bold text-student-muted uppercase">Format</span>
                          <p className="text-sm font-bold text-student-ink mt-0.5">
                            {evaluationResult.formatScore} / 4
                          </p>
                        </div>
                        <div className="rounded-xl border border-student-border bg-white p-3 text-center">
                          <span className="text-[10px] font-bold text-student-muted uppercase">Intro</span>
                          <p className="text-sm font-bold text-student-ink mt-0.5">
                            {evaluationResult.introScore} / 3
                          </p>
                        </div>
                        <div className="rounded-xl border border-student-border bg-white p-3 text-center">
                          <span className="text-[10px] font-bold text-student-muted uppercase">Content</span>
                          <p className="text-sm font-bold text-student-ink mt-0.5">
                            {evaluationResult.contentScore} / 5
                          </p>
                        </div>
                        <div className="rounded-xl border border-student-border bg-white p-3 text-center">
                          <span className="text-[10px] font-bold text-student-muted uppercase">Grammar & Vocab</span>
                          <p className="text-sm font-bold text-student-ink mt-0.5">
                            {evaluationResult.grammarScore} / 4
                          </p>
                        </div>
                        <div className="rounded-xl border border-student-border bg-white p-3 text-center">
                          <span className="text-[10px] font-bold text-student-muted uppercase">Organisation</span>
                          <p className="text-sm font-bold text-student-ink mt-0.5">
                            {evaluationResult.orgScore} / 2
                          </p>
                        </div>
                        <div className="rounded-xl border border-student-border bg-white p-3 text-center">
                          <span className="text-[10px] font-bold text-student-muted uppercase">Conclusion</span>
                          <p className="text-sm font-bold text-student-ink mt-0.5">
                            {evaluationResult.conclusionScore} / 2
                          </p>
                        </div>
                      </div>

                      <p className="mt-4 text-xs font-medium text-student-ink bg-white p-3 rounded-xl border border-student-border">
                        {evaluationResult.feedbackMessage}
                      </p>

                      {/* Strengths & Improvements */}
                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <div className="rounded-xl border border-[#d1fadf] bg-[#f6fef9] p-3.5">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-[#027a48]">
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Key Strengths Observed:</span>
                          </div>
                          <ul className="mt-2 space-y-1 text-xs text-student-ink">
                            {evaluationResult.strengths.map((s, si) => (
                              <li key={si} className="flex items-start gap-1.5">
                                <span className="mt-1 h-1 w-1 rounded-full bg-[#027a48]" />
                                <span>{s}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="rounded-xl border border-[#fed4c7] bg-[#fff6ed] p-3.5">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-[#c4320a]">
                            <Lightbulb className="h-4 w-4" />
                            <span>Actionable Improvements:</span>
                          </div>
                          <ul className="mt-2 space-y-1 text-xs text-student-ink">
                            {evaluationResult.improvements.map((imp, ii) => (
                              <li key={ii} className="flex items-start gap-1.5">
                                <span className="mt-1 h-1 w-1 rounded-full bg-[#c4320a]" />
                                <span>{imp}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        <LessonSaveExitFooter
          lessonTitle="Reports and Proposals"
          onCheckPendingTasks={() => {
            if (!isSubmitted) {
              return {
                hasPending: true,
                message: 'Task pending of this lesson: Please draft your report/proposal and click "Submit to Portfolio".',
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


type ReportsProposalsC1LessonViewBlocks = ReportsProposalsC1DataContent & { c1VocabWords: string[] };

/** Loads this lesson's content from the database, then shows the lesson. */
export function ReportsProposalsC1LessonView(props: ReportsProposalsC1LessonViewProps) {
  return (
    <LessonContentGate<ReportsProposalsC1LessonViewBlocks> lessonKey="c1_u04_reports_proposals">
      {(content) => <ReportsProposalsC1LessonViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}
