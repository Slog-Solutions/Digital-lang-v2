import { useState, useEffect, useMemo, useRef, Fragment } from 'react';
import { studentTelemetry } from '../../lib/student-telemetry';
import {
  Languages,
  LayoutDashboard,
  Route,
  Check,
  BookOpen,
  BookCheck,
  Lock,
  AudioLines,
  Music2,
  Headphones,
  NotebookPen,
  ChartNoAxesCombined,
  Sparkles,
  CircleHelp,
  ChevronRight,
  ChevronDown,
  Flame,
  Bell,
  ArrowLeft,
  ArrowRight,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Lightbulb,
  Plus,
  Target,
  Clock3,
  GraduationCap,
  MoreHorizontal,
  CheckCircle2,
  XCircle,
  Menu,
  FolderOpen,
  Eye,
  EyeOff,
  Award,
  BookMarked,
  HelpCircle,
  User,
  LogOut,
  RotateCcw,
  AlertCircle,
  Flag,
  RefreshCw,
  Timer,
  Gauge,
  Video,
  FileText,
  CheckCheck,
} from 'lucide-react';
import type { StudentSessionUser } from '../../stores/student-session-store';
import weekendPlansImg from '../../assets/weekend_plans.png';
import {
  generateProceduralTenseExam,
  evaluateTenseExam,
  buildTenseErrors,
} from './proceduralTenseEngine';
import {
  DATABASE_SYLLABUS_SPACES,
  STUDENT_SCORE_RECORDS,
  SENTENCE_READING_DATA,
  PRE_A1_STORIES,
  TENSE_WISE_QUIZZES_DATA,
  TENSES_DATABASE,
  getStudentOverallSummary,
  type SyllabusSpace,
  type ReadingSentence,
  type ReadingLevel,
  type ParagraphStory,
  type TenseQuizQuestion,
  type TenseQuizSection,
  type TenseReference,
} from './syllabus-data';
import {
  READ_UP_SPEED_UP_DATA,
  ACTIVE_LISTENING_LAB_DATA,
  type SpeedReadingExercise,
  type SpeedReadingQuestion,
  type ActiveListeningMCQQuestion,
  type ActiveListeningClozeQuestion,
} from './reading-listening-data';

interface LingoWorkspaceProps {
  student: StudentSessionUser;
  /** This seat's station token — what authenticates the report-card telemetry. */
  stationToken?: string | null;
  seatText?: string | null;
  onOpenDrawer?: () => void;
  onExit?: () => void;
  onSignOut?: () => void;
  onOpenDictionary?: () => void;
}

export interface StudentAttemptSection {
  name: string;
  score: number;
  total: number;
  percentage: number;
}

/** One question the student got wrong (or skipped) — shown on the teacher's report card. */
export interface StudentAttemptError {
  prompt: string;
  given: string | null;
  correct: string | null;
  section?: string | null;
  explanation?: string | null;
}

export interface StudentAttemptRecord {
  attemptId: string;
  errors?: StudentAttemptError[];
  studentId: string;
  timestamp: string;
  formattedDate: string;
  spaceId: string;
  spaceName: string;
  unitName: string;
  topicName: string;
  category: string;
  score: number;
  total: number;
  percentage: number;
  grade: string;
  difficulty?: string;
  cefrLevel?: string;
  timeSpentSeconds: number;
  formattedDuration: string;
  paperType?: 'standard' | 'procedural' | 'comprehension' | 'drill';
  attemptNumber?: number;
  sectionBreakdown?: StudentAttemptSection[];
  weakAreas?: string[];
  recommendations?: string;
  teacherNotes?: string;
}

function getSpaceIcon(type: string) {
  switch (type) {
    case 'sparkles':
      return Sparkles;
    case 'book':
      return BookOpen;
    case 'audio':
      return AudioLines;
    case 'music':
      return Music2;
    case 'headphones':
      return Headphones;
    case 'notebook':
      return NotebookPen;
    case 'chart':
      return ChartNoAxesCombined;
    default:
      return BookOpen;
  }
}

// Question templates for different syllabus domains
interface LessonQuestion {
  prompt: string;
  subPrompt: string;
  sentenceTemplate: string;
  options: { key: string; text: string; correct?: boolean }[];
  hint: string;
  listeningTip: string;
}

function getQuestionForSpace(spaceId: string): LessonQuestion {
  switch (spaceId) {
    case '02_level_a1_foundation':
      return {
        prompt: 'Which pair correctly matches English capital and small letters?',
        subPrompt: 'Unit 01 · Alphabet & Basic Sounds: Listen and identify letter recognition.',
        sentenceTemplate: 'The English alphabet begins with the letter pair “',
        options: [
          { key: 'A', text: 'A and a', correct: true },
          { key: 'B', text: 'B and d' },
          { key: 'C', text: 'M and w' },
          { key: 'D', text: 'P and q' },
        ],
        hint: 'Uppercase letters are used at the start of sentences and names (e.g. Apple).',
        listeningTip: 'Focus on clean phonemic articulation of /eɪ/ vs /æ/ when reading aloud.',
      };
    case '03_level_a2_elementary':
      return {
        prompt: 'Choose the correct irregular past participle (V3) form:',
        subPrompt: 'Unit 02 · Verb Forms & Conjugation: Master fundamental 5-form patterns.',
        sentenceTemplate: 'The vase was completely “',
        options: [
          { key: 'A', text: 'broke' },
          { key: 'B', text: 'broken', correct: true },
          { key: 'C', text: 'breaking' },
          { key: 'D', text: 'breaks' },
        ],
        hint: 'Base form (V1) is break, past simple (V2) is broke, past participle (V3) is broken.',
        listeningTip: 'Notice how the suffix “-en” is pronounced with a syllabic consonant /ən/.',
      };
    case '07_pronunciation_lab':
      return {
        prompt: 'Identify the word containing the short vowel sound /ɪ/:',
        subPrompt: 'Module 02 · Minimal Pairs: Distinguish between /i:/ and /ɪ/.',
        sentenceTemplate: 'The captain ordered all hands onto the “',
        options: [
          { key: 'A', text: 'sheep' },
          { key: 'B', text: 'ship', correct: true },
          { key: 'C', text: 'sheet' },
          { key: 'D', text: 'shape' },
        ],
        hint: 'Short /ɪ/ as in bit, fit, ship vs. long /i:/ as in beat, feet, sheep.',
        listeningTip: 'The vocal tract is more relaxed for /ɪ/ compared to the tense smile for /i:/.',
      };
    case '10_grammar_and_test_bank':
      return {
        prompt: 'Choose the correct Future Aspect expressing planned intention:',
        subPrompt: 'Module 03 · Tense-Wise Diagnostics: 12-Tense Aspect Sequences.',
        sentenceTemplate: 'Next weekend, our engineering cohort is “',
        options: [
          { key: 'A', text: 'will to submit the lab report' },
          { key: 'B', text: 'going to submit the lab report', correct: true },
          { key: 'C', text: 'going submit the lab report' },
          { key: 'D', text: 'are submitted the lab report' },
        ],
        hint: 'Use “be + going to + base verb” for predetermined future plans and decisions.',
        listeningTip: 'In fast spoken English, “going to” assimilates naturally to /ɡənə/.',
      };
    default:
      return {
        prompt: 'What are their weekend plans?',
        subPrompt: 'Listen to the dialogue and select the words that complete the sentence.',
        sentenceTemplate: 'Mia and Ben are going to “',
        options: [
          { key: 'A', text: 'have dinner' },
          { key: 'B', text: 'eat dinner', correct: true },
          { key: 'C', text: 'cook dinner' },
          { key: 'D', text: 'order dinner' },
        ],
        hint: 'Listen closely to Mia’s reply when asked about their reservation at the restaurant.',
        listeningTip: 'Notice how “going to” often sounds like “gonna” in casual conversation.',
      };
  }
}

export function LingoWorkspace({
  student,
  stationToken,
  seatText,
  onOpenDrawer,
  onExit,
  onSignOut,
  onOpenDictionary,
}: LingoWorkspaceProps) {
  // Student ID used during login (e.g. STU-001)
  const displayStudentId =
    student.serviceNumber?.trim() ||
    (student.id && student.id.startsWith('STU') ? student.id : null) ||
    'STU-001';

  // System number (from seatText or sessionStorage or default)
  const displaySystemNo =
    seatText ||
    (typeof window !== 'undefined' && sessionStorage.getItem('lab-system-number')
      ? `System ${String(sessionStorage.getItem('lab-system-number')).padStart(2, '0')}`
      : 'System 01');

  const studentName = student.fullName || displayStudentId;

  // Student Attempt History (live per student, persisted in localStorage, 0 dummy default entries)
  const [studentAttempts, setStudentAttempts] = useState<StudentAttemptRecord[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem(`lab_student_attempts_${displayStudentId}`);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch (e) {
        console.error('Failed to load student attempts:', e);
      }
    }
    return [];
  });

  // ── Teacher report-card telemetry ─────────────────────────────────────────
  // Attempts used to live only in this browser's localStorage, so a teacher
  // could never see them. Every attempt is now also queued for upload to the
  // server (keyed by attemptId, so a replay is a no-op), together with the
  // questions the student got wrong.
  const uploadAttempt = (a: StudentAttemptRecord) => {
    const errors = a.errors ?? [];
    studentTelemetry.log({
      clientId: a.attemptId,
      kind: 'TEST_ATTEMPT',
      title: a.topicName,
      category: a.category,
      score: a.score,
      total: a.total,
      percentage: a.percentage,
      durationSec: a.timeSpentSeconds,
      occurredAt: a.timestamp,
      payload: {
        grade: a.grade,
        difficulty: a.difficulty,
        attemptNumber: a.attemptNumber,
        spaceId: a.spaceId,
        spaceName: a.spaceName,
        unitName: a.unitName,
        paperType: a.paperType,
        sections: a.sectionBreakdown,
        weakAreas: a.weakAreas,
        recommendations: a.recommendations,
        teacherNotes: a.teacherNotes,
        errorCount: errors.length,
        errors,
      },
    });
  };

  // Point the telemetry at this seat + student, then replay the local history
  // (the server skips attempts it already has).
  useEffect(() => {
    studentTelemetry.configure({ token: stationToken ?? null, serviceNumber: displayStudentId });
  }, [stationToken, displayStudentId]);
  const backlogSentRef = useRef<string | null>(null);
  useEffect(() => {
    if (!stationToken || backlogSentRef.current === displayStudentId) return;
    backlogSentRef.current = displayStudentId;
    try {
      const raw = localStorage.getItem(`lab_student_attempts_${displayStudentId}`);
      const stored: unknown = raw ? JSON.parse(raw) : [];
      if (Array.isArray(stored)) for (const a of stored as StudentAttemptRecord[]) if (a?.attemptId) uploadAttempt(a);
    } catch {
      /* unreadable local history — nothing to replay */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stationToken, displayStudentId]);

  // Track expanded attempt row in the Verified Assessments table
  const [expandedAttemptId, setExpandedAttemptId] = useState<string | null>(null);

  // Helper to record a new attempt
  const recordStudentAttempt = (attempt: StudentAttemptRecord) => {
    uploadAttempt(attempt);
    setStudentAttempts((prev) => {
      const filtered = prev.filter((a) => a.attemptId !== attempt.attemptId);
      const updated = [attempt, ...filtered];
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(`lab_student_attempts_${displayStudentId}`, JSON.stringify(updated));
        } catch (e) {
          console.error('Failed to save student attempt:', e);
        }
      }
      return updated;
    });
  };

  // Expose central resultTrackingManager on window for standalone lab modules
  useEffect(() => {
    if (typeof window === 'undefined') return;
    (window as any).resultTrackingManager = {
      recordAttempt: (data: any) => {
        const total = data.total || 5;
        const score = data.score || 0;
        const pct = Math.round((score / total) * 100);
        const sec = data.timeSpentSeconds || 60;
        recordStudentAttempt({
          attemptId: `att_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          studentId: displayStudentId,
          timestamp: new Date().toISOString(),
          formattedDate:
            new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
            ' ' +
            new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          spaceId: '09_reading_and_listening_lab',
          spaceName: 'Reading & Listening Lab',
          unitName: 'Read Up Speed Up',
          topicName: data.testName || 'Timed Reading Comprehension',
          category: data.testCategory || 'Reading Comprehension',
          score,
          total,
          percentage: pct,
          difficulty: 'Mixed',
          cefrLevel: 'B1',
          timeSpentSeconds: sec,
          formattedDuration: `${Math.floor(sec / 60)}m ${sec % 60}s`,
          grade: pct >= 85 ? 'A (Mastery)' : pct >= 70 ? 'B (Proficient)' : pct >= 50 ? 'C (Developing)' : 'D (Needs Practice)',
          weakAreas: data.weakAreas || [],
          recommendations: pct >= 75 ? 'Strong performance in timed comprehension.' : 'Focus on passage scanning and reviewing explanations.',
          teacherNotes: `Completed in ${sec}s with ${pct}% score.`
        });
      }
    };
  }, [displayStudentId]);

  // Dynamic statistics calculated from live student attempts (zero dummy data)
  const overallStats = useMemo(() => {
    const count = studentAttempts.length;
    if (count === 0) {
      return {
        totalAttempts: 0,
        averageScore: 0,
        totalTimeMinutes: 0,
        timeString: '0m',
        streakDays: 1,
        completedSpacesCount: 0,
      };
    }
    const avg = Math.round(studentAttempts.reduce((sum, a) => sum + a.percentage, 0) / count);
    const totalSecs = studentAttempts.reduce((sum, a) => sum + (a.timeSpentSeconds || 0), 0);
    const totalMins = Math.round(totalSecs / 60);
    const hours = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    const timeString = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
    const distinctSpaces = new Set(studentAttempts.map((a) => a.spaceId)).size;
    return {
      totalAttempts: count,
      averageScore: avg,
      totalTimeMinutes: totalMins,
      timeString,
      streakDays: 1,
      completedSpacesCount: distinctSpaces,
    };
  }, [studentAttempts]);

  // Navigation tabs: 'dashboard' | 'lesson'
  const [activeTab, setActiveTab] = useState<'dashboard' | 'lesson'>('dashboard');

  // Selected syllabus module - default to first syllabus space ('pre_a1')
  const [selectedSpaceId, setSelectedSpaceId] = useState<string>(DATABASE_SYLLABUS_SPACES[0].id);

  // Active lesson details if user clicks a specific unit child
  const [activeLessonTitle, setActiveLessonTitle] = useState<string | null>(null);
  const [activeUnitTitle, setActiveUnitTitle] = useState<string | null>(null);

  const currentSpace: SyllabusSpace =
    DATABASE_SYLLABUS_SPACES.find((s) => s.id === selectedSpaceId || s.sidebarLabel === selectedSpaceId) ??
    DATABASE_SYLLABUS_SPACES[0];

  // Active question for general spaces
  const currentQuestion = getQuestionForSpace(currentSpace.id);

  // Report-card telemetry: which module the student actually opened.
  const openedModuleRef = useRef<string | null>(null);
  useEffect(() => {
    if (activeTab !== 'lesson' || openedModuleRef.current === currentSpace.id) return;
    openedModuleRef.current = currentSpace.id;
    studentTelemetry.log({ kind: 'MODULE_OPEN', title: currentSpace.displayName, category: currentSpace.tag });
  }, [activeTab, currentSpace.id, currentSpace.displayName, currentSpace.tag]);

  // General lesson state
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>('B');
  const [answerChecked, setAnswerChecked] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioSpeed, setAudioSpeed] = useState<'1×' | '0.75×' | '1.25×'>('1×');
  const [isMuted, setIsMuted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [notes, setNotes] = useState<string[]>([
    'Pre-A1: The Tortoise and the Hare (कछुआ और खरगोश)',
    'Moral: Slow and steady wins the race. (धीमे और लगातार चलने वाला ही दौड़ जीतता है।)',
  ]);
  const [newNote, setNewNote] = useState('');
  const [isAddingNote, setIsAddingNote] = useState(false);

  // Expanded units accordion state in Dashboard
  const [expandedUnitId, setExpandedUnitId] = useState<string | null>(null);

  // ── Pre-A1 State: Mode ('story' vs 'sentences') ──────────────────────────
  const [preA1Mode, setPreA1Mode] = useState<'story' | 'sentences'>('story');
  const [selectedStoryIdx, setSelectedStoryIdx] = useState<number>(0); // 0 = The Tortoise and the Hare
  const [showHindi, setShowHindi] = useState<boolean>(true);
  const [playingParagraphIdx, setPlayingParagraphIdx] = useState<number | null>(null);

  // Pre-A1 Story Quiz State
  const [storyQuizIdx, setStoryQuizIdx] = useState<number>(0);
  const [storyQuizSelected, setStoryQuizSelected] = useState<number | null>(null);
  const [storyQuizChecked, setStoryQuizChecked] = useState<boolean>(false);
  const [storyQuizScores, setStoryQuizScores] = useState<Record<number, boolean>>({});
  // What was actually picked per question (state above only keeps right/wrong) — for the report card.
  const storyQuizGivenRef = useRef<Record<string, string>>({});

  const activeStory: ParagraphStory =
    PRE_A1_STORIES[selectedStoryIdx] ?? PRE_A1_STORIES[0];
  const activeQuizQuestion = activeStory?.quiz[storyQuizIdx] ?? activeStory?.quiz[0];

  const handleCheckStoryAnswer = () => {
    if (storyQuizSelected === null) return;
    const isCorrect = storyQuizSelected === activeQuizQuestion.correctIndex;
    storyQuizGivenRef.current[`${activeStory.id}:${storyQuizIdx}`] = activeQuizQuestion.options[storyQuizSelected] ?? '';
    setStoryQuizChecked(true);
    const updated = { ...storyQuizScores, [storyQuizIdx]: isCorrect };
    setStoryQuizScores(updated);

    if (Object.keys(updated).length >= activeStory.quiz.length) {
      const correctCount = Object.values(updated).filter(Boolean).length;
      const total = activeStory.quiz.length;
      const pct = Math.round((correctCount / total) * 100);
      const now = new Date();
      const newRec: StudentAttemptRecord = {
        attemptId: `story_${activeStory.id}_${Date.now()}`,
        studentId: displayStudentId,
        timestamp: now.toISOString(),
        formattedDate:
          now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
          ' ' +
          now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        spaceId: 'pre_a1',
        spaceName: 'Pre-A1 Absolute Beginner',
        unitName: 'Unit 03 · Moral Stories with Bilingual Context',
        topicName: `${activeStory.title} — Comprehension Quiz`,
        category: 'Story Comprehension',
        score: correctCount,
        total,
        percentage: pct,
        grade: pct >= 80 ? 'A' : pct >= 60 ? 'B' : 'Needs Practice',
        difficulty: 'Pre-A1 Elementary',
        timeSpentSeconds: 120,
        formattedDuration: '2m 00s',
        paperType: 'comprehension',
        attemptNumber: 1,
        errors: activeStory.quiz.flatMap((q, qi) =>
          updated[qi] === false
            ? [
              {
                prompt: q.question,
                given: storyQuizGivenRef.current[`${activeStory.id}:${qi}`] || null,
                correct: q.options[q.correctIndex] ?? null,
                section: activeStory.title,
                explanation: q.explanation,
              },
            ]
            : [],
        ),
        weakAreas: pct < 100 ? ['Story Detail Recall', 'Moral Interpretation'] : [],
        recommendations:
          pct >= 80
            ? 'Excellent narrative comprehension. Proceed to the next bilingual story.'
            : 'Re-read the story paragraphs to solidify key narrative vocabulary.',
        teacherNotes: `Comprehension verified on bilingual story "${activeStory.title}".`,
      };
      recordStudentAttempt(newRec);
    }
  };

  // ── Pre-A1 Sentence Reading State (for sentences mode) ────────────────────
  const [preA1LevelIdx, setPreA1LevelIdx] = useState<number>(0);
  const [preA1SentenceIdx, setPreA1SentenceIdx] = useState<number>(0);
  const [preA1SelectedOption, setPreA1SelectedOption] = useState<number | null>(null);
  const [preA1Checked, setPreA1Checked] = useState<boolean>(false);

  const activeReadingLevel: ReadingLevel =
    SENTENCE_READING_DATA.SENTENCE_READING_LEVELS[preA1LevelIdx] ??
    SENTENCE_READING_DATA.SENTENCE_READING_LEVELS[0];

  const activeSentence: ReadingSentence =
    activeReadingLevel?.sentences[preA1SentenceIdx] ??
    activeReadingLevel?.sentences[0];

  // Pre-A1 Comprehension Drill Options (for sentences mode)
  const preA1Options = useMemo(() => {
    if (!activeSentence || !activeReadingLevel) return [];
    const others = activeReadingLevel.sentences.filter((s) => s.id !== activeSentence.id);
    const distractors = others.slice(0, 3);
    const items = [
      { id: activeSentence.id, text: activeSentence.hi, correct: true },
      ...distractors.map((d) => ({ id: d.id, text: d.hi, correct: false })),
    ];
    return items.sort((a, b) => ((a.id * 17) % 7) - ((b.id * 17) % 7));
  }, [activeSentence, activeReadingLevel]);

  // ── Tense-Wise Quizzes: Stateful Test Lifecycle & Procedural Engine ────────
  const [tenseMode, setTenseMode] = useState<'quiz' | 'guide' | 'summary'>('quiz');
  const [tenseCurrentQIdx, setTenseCurrentQIdx] = useState<number>(0);
  const [tenseSelectedAnswers, setTenseSelectedAnswers] = useState<Record<number, string>>({});
  const [isTestSubmitted, setIsTestSubmitted] = useState<boolean>(false);
  const [tenseSectionFilter, setTenseSectionFilter] = useState<'all' | 'section_a' | 'section_b' | 'section_c' | 'section_d'>('all');
  const [tenseAttemptCount, setTenseAttemptCount] = useState<number>(1);
  const [currentPaperType, setCurrentPaperType] = useState<'standard' | 'procedural'>('standard');
  const [showFinishConfirmModal, setShowFinishConfirmModal] = useState<boolean>(false);

  // 50 Questions paper (Standard Baseline vs Procedural)
  const [tenseQuestions, setTenseQuestions] = useState<TenseQuizQuestion[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem('tq_active_exam_session');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.questions && Array.isArray(parsed.questions) && parsed.questions.length === 50) {
            return parsed.questions;
          }
        }
      } catch (e) { }
    }
    return TENSE_WISE_QUIZZES_DATA.questions;
  });

  // Wall-Clock Target End Time (timestamp in ms)
  const [targetEndTime, setTargetEndTime] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem('tq_active_exam_session');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.targetEndTime && typeof parsed.targetEndTime === 'number') {
            return parsed.targetEndTime;
          }
        }
      } catch (e) { }
    }
    return Date.now() + 1500 * 1000;
  });

  const [tenseTimerSeconds, setTenseTimerSeconds] = useState<number>(1500);
  const [tenseTimerActive, setTenseTimerActive] = useState<boolean>(true);

  // 12 Tenses Masterclass State
  const [selectedTenseGuideId, setSelectedTenseGuideId] = useState<string>('simple_present');
  const [tenseGuideSubTab, setTenseGuideSubTab] = useState<'rules' | 'quiz'>('rules');
  const [guideQuizAnswers, setGuideQuizAnswers] = useState<Record<string, string>>({});
  const [guideQuizChecked, setGuideQuizChecked] = useState<Record<string, boolean>>({});

  // ── Reading & Listening Lab State (Ser 3 Comprehension Studio) ──────────────
  const [rlLabMode, setRlLabMode] = useState<'read_up_speed_up' | 'active_listening'>('read_up_speed_up');

  // Read Up Speed Up State
  const [speedLevelIdx, setSpeedLevelIdx] = useState<number>(0); // 0=Easy, 1=Medium, 2=Advanced, 3=Custom
  const [speedReadingPhase, setSpeedReadingPhase] = useState<'reading' | 'quiz' | 'results'>('reading');
  const [speedReadingSeconds, setSpeedReadingSeconds] = useState<number>(0);
  const [isReadingTimerActive, setIsReadingTimerActive] = useState<boolean>(true);
  const [speedQuizAnswers, setSpeedQuizAnswers] = useState<Record<number, number>>({});
  const [speedQuizCurrentQ, setSpeedQuizCurrentQ] = useState<number>(0);
  const [calculatedWpm, setCalculatedWpm] = useState<number | null>(null);

  // Custom Speedometer Level State
  const [customText, setCustomText] = useState<string>(READ_UP_SPEED_UP_DATA.customLevel.defaultSampleText);
  const [customStopwatchSeconds, setCustomStopwatchSeconds] = useState<number>(0);
  const [isCustomStopwatchRunning, setIsCustomStopwatchRunning] = useState<boolean>(false);
  const [customWpmResult, setCustomWpmResult] = useState<number | null>(null);

  // Active Listening Studio State
  const [activeListeningSubTab, setActiveListeningSubTab] = useState<'ex1_choose' | 'ex2_fill' | 'ex3_retell' | 'video'>('ex1_choose');
  const [showListeningTranscript, setShowListeningTranscript] = useState<boolean>(false);
  const [ex1SelectedAnswers, setEx1SelectedAnswers] = useState<Record<number, number>>({});
  const [ex2InputAnswers, setEx2InputAnswers] = useState<Record<number, string>>({});
  const [ex2Checked, setEx2Checked] = useState<boolean>(false);
  const [ex3RetellText, setEx3RetellText] = useState<string>('');
  const [ex3CheckedPoints, setEx3CheckedPoints] = useState<Record<number, boolean>>({});
  const [ex3ShowKeyPoints, setEx3ShowKeyPoints] = useState<boolean>(true);
  const [ex3ShowSample, setEx3ShowSample] = useState<boolean>(false);

  // Stopwatch for Read Up Speed Up (Levels 1-3)
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (
      activeTab === 'lesson' &&
      (currentSpace.id === '09_reading_and_listening_lab' || currentSpace.sidebarLabel === 'Reading_Listening_Lab') &&
      rlLabMode === 'read_up_speed_up' &&
      speedReadingPhase === 'reading' &&
      isReadingTimerActive &&
      speedLevelIdx < 3
    ) {
      interval = setInterval(() => {
        setSpeedReadingSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeTab, currentSpace.id, currentSpace.sidebarLabel, rlLabMode, speedReadingPhase, isReadingTimerActive, speedLevelIdx]);

  // Stopwatch for Custom Level (Level 4)
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (
      activeTab === 'lesson' &&
      (currentSpace.id === '09_reading_and_listening_lab' || currentSpace.sidebarLabel === 'Reading_Listening_Lab') &&
      rlLabMode === 'read_up_speed_up' &&
      speedLevelIdx === 3 &&
      isCustomStopwatchRunning
    ) {
      interval = setInterval(() => {
        setCustomStopwatchSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeTab, currentSpace.id, currentSpace.sidebarLabel, rlLabMode, speedLevelIdx, isCustomStopwatchRunning]);

  function handleSelectSpeedLevel(idx: number) {
    stopAudio();
    setSpeedLevelIdx(idx);
    setSpeedReadingPhase('reading');
    setSpeedReadingSeconds(0);
    setIsReadingTimerActive(true);
    setSpeedQuizAnswers({});
    setSpeedQuizCurrentQ(0);
    setCalculatedWpm(null);
    setIsCustomStopwatchRunning(false);
    setCustomStopwatchSeconds(0);
    setCustomWpmResult(null);
  }

  function handleFinishReadingPassage(exercise: SpeedReadingExercise) {
    stopAudio();
    setIsReadingTimerActive(false);
    const words = exercise.passage.trim().split(/\s+/).length;
    const minutes = Math.max(speedReadingSeconds, 1) / 60;
    const wpm = Math.round(words / minutes);
    setCalculatedWpm(wpm);
    setSpeedReadingPhase('quiz');
    setSpeedQuizCurrentQ(0);
  }

  function handleSubmitSpeedQuiz(exercise: SpeedReadingExercise) {
    stopAudio();
    const correctCount = exercise.questions.filter((q) => speedQuizAnswers[q.id] === q.correctIndex).length;
    const total = exercise.questions.length;
    const percentage = Math.round((correctCount / total) * 100);
    setSpeedReadingPhase('results');

    const wpm = calculatedWpm || 180;
    const record: StudentAttemptRecord = {
      attemptId: `read_up_${exercise.id}_${Date.now()}`,
      studentId: displayStudentId,
      timestamp: new Date().toISOString(),
      formattedDate:
        new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
        ' ' +
        new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      spaceId: '09_reading_and_listening_lab',
      spaceName: 'Reading & Listening Lab',
      unitName: 'Read Up Speed Up',
      topicName: `${exercise.title} (${wpm} WPM)`,
      category: 'Speed Reading & Comprehension',
      score: correctCount,
      total,
      percentage,
      difficulty: exercise.level,
      cefrLevel: exercise.levelCode === 'easy' ? 'A2' : exercise.levelCode === 'medium' ? 'B1' : 'B2',
      timeSpentSeconds: speedReadingSeconds,
      formattedDuration: `${Math.floor(speedReadingSeconds / 60)}m ${speedReadingSeconds % 60}s`,
      grade: percentage >= 85 ? 'A (Mastery)' : percentage >= 70 ? 'B (Proficient)' : percentage >= 50 ? 'C (Developing)' : 'D (Needs Practice)',
      weakAreas: exercise.questions.filter((q) => speedQuizAnswers[q.id] !== q.correctIndex).map((q) => q.question),
      recommendations: percentage >= 80 ? 'Superior reading comprehension and velocity. Ready for higher CEFR text complexity.' : 'Practice scanning paragraphs and reading in phrase clusters rather than isolated words.',
      teacherNotes: `Timed reading finished in ${Math.round(speedReadingSeconds)}s at ${wpm} WPM with ${percentage}% comprehension accuracy.`,
    };
    recordStudentAttempt(record);
  }

  function handleSaveActiveListeningEx1() {
    stopAudio();
    const ex1 = ACTIVE_LISTENING_LAB_DATA.exercise1;
    const correctCount = ex1.questions.filter((q) => ex1SelectedAnswers[q.id] === q.correctIndex).length;
    const total = ex1.questions.length;
    const percentage = Math.round((correctCount / total) * 100);

    const record: StudentAttemptRecord = {
      attemptId: `al_ex1_${Date.now()}`,
      studentId: displayStudentId,
      timestamp: new Date().toISOString(),
      formattedDate:
        new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
        ' ' +
        new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      spaceId: '09_reading_and_listening_lab',
      spaceName: 'Reading & Listening Lab',
      unitName: 'Active Listening',
      topicName: 'Exercise 1: Listen and Choose (Rohan)',
      category: 'Active Listening • Comprehension',
      score: correctCount,
      total,
      percentage,
      difficulty: 'Elementary',
      cefrLevel: 'A2',
      timeSpentSeconds: 90,
      formattedDuration: '1m 30s',
      grade: percentage >= 75 ? 'A (Mastery)' : percentage >= 50 ? 'B (Proficient)' : 'C (Developing)',
      weakAreas: ex1.questions.filter((q) => ex1SelectedAnswers[q.id] !== q.correctIndex).map((q) => q.question),
      recommendations: percentage >= 75 ? 'Strong listening precision. Ready for cloze dictation and fast connected speech.' : 'Replay audio at 0.75× speed and focus on key informational nouns and times.',
      teacherNotes: `Comprehension verified on audio narration (Rohan). Scored ${correctCount}/${total} (${percentage}%).`,
    };
    recordStudentAttempt(record);
  }

  function handleCheckActiveListeningEx2() {
    stopAudio();
    setEx2Checked(true);
    const ex2 = ACTIVE_LISTENING_LAB_DATA.exercise2;
    const correctCount = ex2.questions.filter((q) => {
      const userAns = (ex2InputAnswers[q.id] || '').trim().toLowerCase();
      return q.acceptedAnswers.some((ans) => ans.trim().toLowerCase() === userAns);
    }).length;
    const total = ex2.questions.length;
    const percentage = Math.round((correctCount / total) * 100);

    const record: StudentAttemptRecord = {
      attemptId: `al_ex2_${Date.now()}`,
      studentId: displayStudentId,
      timestamp: new Date().toISOString(),
      formattedDate:
        new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
        ' ' +
        new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      spaceId: '09_reading_and_listening_lab',
      spaceName: 'Reading & Listening Lab',
      unitName: 'Active Listening',
      topicName: 'Exercise 2: Listen and Fill in the Blanks (Priya)',
      category: 'Active Listening • Cloze Dictation',
      score: correctCount,
      total,
      percentage,
      difficulty: 'Elementary',
      cefrLevel: 'A2',
      timeSpentSeconds: 110,
      formattedDuration: '1m 50s',
      grade: percentage >= 75 ? 'A (Mastery)' : percentage >= 50 ? 'B (Proficient)' : 'C (Developing)',
      weakAreas: ex2.questions
        .filter((q) => {
          const userAns = (ex2InputAnswers[q.id] || '').trim().toLowerCase();
          return !q.acceptedAnswers.some((ans) => ans.trim().toLowerCase() === userAns);
        })
        .map((q) => `${q.promptPrefix}[blank]${q.promptSuffix}`),
      recommendations: percentage >= 75 ? 'Clean cloze listening retention and spelling accuracy.' : 'Listen closely for spelling and word endings (e.g. plural -s).',
      teacherNotes: `Cloze listening dictation verified (Priya). Scored ${correctCount}/${total} (${percentage}%).`,
    };
    recordStudentAttempt(record);
  }

  // Session Hydration from localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem('tq_active_exam_session');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.questions && parsed.questions.length === 50) {
          setTenseQuestions(parsed.questions);
          setTenseSelectedAnswers(parsed.selectedAnswers || {});
          setTenseCurrentQIdx(parsed.currentQIdx || 0);
          setTenseAttemptCount(parsed.attemptCount || 1);
          setCurrentPaperType(parsed.paperType || 'standard');
          setIsTestSubmitted(!!parsed.isSubmitted);

          if (parsed.isSubmitted) {
            setTenseTimerActive(false);
            setTenseTimerSeconds(0);
            try {
              const stored = localStorage.getItem(`lab_student_attempts_${displayStudentId}`);
              const attempts: StudentAttemptRecord[] = stored ? JSON.parse(stored) : [];
              const hasTQ = attempts.some(
                (a) =>
                  a.paperType === (parsed.paperType || 'standard') &&
                  a.attemptNumber === (parsed.attemptCount || 1)
              );
              if (!hasTQ && parsed.questions && parsed.selectedAnswers) {
                const evalRes = evaluateTenseExam(parsed.questions, parsed.selectedAnswers);
                const secScores = evalRes.sectionScores || {
                  section_a: { answered: 0, correct: 0, total: 12 },
                  section_b: { answered: 0, correct: 0, total: 12 },
                  section_c: { answered: 0, correct: 0, total: 12 },
                  section_d: { answered: 0, correct: 0, total: 14 },
                };
                const rec: StudentAttemptRecord = {
                  attemptId: `tq_restored_att${parsed.attemptCount || 1}`,
                  studentId: displayStudentId,
                  timestamp: new Date().toISOString(),
                  formattedDate:
                    new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                    ' ' +
                    new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                  spaceId: '10_grammar_and_test_bank',
                  spaceName: 'Grammar & Test Bank',
                  unitName: 'Unit 10 · Tense-Wise Quizzes & Diagnostics',
                  topicName: `Tenses-Wise 50-Question Assessment (Attempt #${parsed.attemptCount || 1})`,
                  category: 'Diagnostic Exam',
                  score: evalRes.score,
                  total: evalRes.totalMarks || 50,
                  percentage: evalRes.percentage,
                  grade:
                    evalRes.percentage >= 90
                      ? 'A+'
                      : evalRes.percentage >= 80
                        ? 'A'
                        : evalRes.percentage >= 70
                          ? 'B+'
                          : evalRes.percentage >= 60
                            ? 'B'
                            : evalRes.percentage >= 50
                              ? 'C'
                              : 'Needs Practice',
                  difficulty: 'Intermediate to Advanced (B1-C1)',
                  cefrLevel: 'B2',
                  timeSpentSeconds: 900,
                  formattedDuration: '15m 00s',
                  paperType: parsed.paperType || 'standard',
                  attemptNumber: parsed.attemptCount || 1,
                  sectionBreakdown: [
                    {
                      name: 'Section A: Present Tense (12 Qs)',
                      score: secScores.section_a.correct,
                      total: secScores.section_a.total,
                      percentage: Math.round((secScores.section_a.correct / (secScores.section_a.total || 1)) * 100),
                    },
                    {
                      name: 'Section B: Past Tense (12 Qs)',
                      score: secScores.section_b.correct,
                      total: secScores.section_b.total,
                      percentage: Math.round((secScores.section_b.correct / (secScores.section_b.total || 1)) * 100),
                    },
                    {
                      name: 'Section C: Future Tense (12 Qs)',
                      score: secScores.section_c.correct,
                      total: secScores.section_c.total,
                      percentage: Math.round((secScores.section_c.correct / (secScores.section_c.total || 1)) * 100),
                    },
                    {
                      name: 'Section D: Mixed & Conditionals (14 Qs)',
                      score: secScores.section_d.correct,
                      total: secScores.section_d.total,
                      percentage: Math.round((secScores.section_d.correct / (secScores.section_d.total || 1)) * 100),
                    },
                  ],
                  errors: buildTenseErrors(parsed.questions, parsed.selectedAnswers),
                  weakAreas: evalRes.weakAreas,
                  recommendations: evalRes.recommendations,
                  teacherNotes:
                    evalRes.percentage >= 80
                      ? 'Proficiency verified against CEFR B2/C1 grammar standards.'
                      : 'Remediation recommended for target aspect forms.',
                };
                recordStudentAttempt(rec);
              }
            } catch (e) { }
          } else if (parsed.targetEndTime) {
            setTargetEndTime(parsed.targetEndTime);
            const remaining = Math.max(0, Math.ceil((parsed.targetEndTime - Date.now()) / 1000));
            setTenseTimerSeconds(remaining);
            if (remaining <= 0) {
              setIsTestSubmitted(true);
              setTenseTimerActive(false);
              try {
                const stored = localStorage.getItem(`lab_student_attempts_${displayStudentId}`);
                const attempts: StudentAttemptRecord[] = stored ? JSON.parse(stored) : [];
                const hasTQ = attempts.some(
                  (a) =>
                    a.paperType === (parsed.paperType || 'standard') &&
                    a.attemptNumber === (parsed.attemptCount || 1)
                );
                if (!hasTQ && parsed.questions && parsed.selectedAnswers) {
                  const evalRes = evaluateTenseExam(parsed.questions, parsed.selectedAnswers);
                  const secScores = evalRes.sectionScores || {
                    section_a: { answered: 0, correct: 0, total: 12 },
                    section_b: { answered: 0, correct: 0, total: 12 },
                    section_c: { answered: 0, correct: 0, total: 12 },
                    section_d: { answered: 0, correct: 0, total: 14 },
                  };
                  const rec: StudentAttemptRecord = {
                    attemptId: `tq_restored_att${parsed.attemptCount || 1}`,
                    studentId: displayStudentId,
                    timestamp: new Date().toISOString(),
                    formattedDate:
                      new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                      ' ' +
                      new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                    spaceId: '10_grammar_and_test_bank',
                    spaceName: 'Grammar & Test Bank',
                    unitName: 'Unit 10 · Tense-Wise Quizzes & Diagnostics',
                    topicName: `Tenses-Wise 50-Question Assessment (Attempt #${parsed.attemptCount || 1})`,
                    category: 'Diagnostic Exam',
                    score: evalRes.score,
                    total: evalRes.totalMarks || 50,
                    percentage: evalRes.percentage,
                    grade:
                      evalRes.percentage >= 90
                        ? 'A+'
                        : evalRes.percentage >= 80
                          ? 'A'
                          : evalRes.percentage >= 70
                            ? 'B+'
                            : evalRes.percentage >= 60
                              ? 'B'
                              : evalRes.percentage >= 50
                                ? 'C'
                                : 'Needs Practice',
                    difficulty: 'Intermediate to Advanced (B1-C1)',
                    cefrLevel: 'B2',
                    timeSpentSeconds: 1500,
                    formattedDuration: '25m 00s',
                    paperType: parsed.paperType || 'standard',
                    attemptNumber: parsed.attemptCount || 1,
                    sectionBreakdown: [
                      {
                        name: 'Section A: Present Tense (12 Qs)',
                        score: secScores.section_a.correct,
                        total: secScores.section_a.total,
                        percentage: Math.round((secScores.section_a.correct / (secScores.section_a.total || 1)) * 100),
                      },
                      {
                        name: 'Section B: Past Tense (12 Qs)',
                        score: secScores.section_b.correct,
                        total: secScores.section_b.total,
                        percentage: Math.round((secScores.section_b.correct / (secScores.section_b.total || 1)) * 100),
                      },
                      {
                        name: 'Section C: Future Tense (12 Qs)',
                        score: secScores.section_c.correct,
                        total: secScores.section_c.total,
                        percentage: Math.round((secScores.section_c.correct / (secScores.section_c.total || 1)) * 100),
                      },
                      {
                        name: 'Section D: Mixed & Conditionals (14 Qs)',
                        score: secScores.section_d.correct,
                        total: secScores.section_d.total,
                        percentage: Math.round((secScores.section_d.correct / (secScores.section_d.total || 1)) * 100),
                      },
                    ],
                    weakAreas: evalRes.weakAreas || [],
                    recommendations:
                      evalRes.weakAreas && evalRes.weakAreas.length > 0
                        ? `Targeted remediation recommended for: ${evalRes.weakAreas.slice(0, 2).join('; ')}`
                        : 'Outstanding grammar command across all 12 tenses.',
                    teacherNotes:
                      evalRes.percentage >= 80
                        ? 'Proficiency verified against CEFR B2/C1 grammar standards.'
                        : 'Remediation recommended for target aspect forms.',
                  };
                  recordStudentAttempt(rec);
                }
              } catch (e) { }
            }
          }
        }
      }
    } catch (e) {
      console.error('Failed to restore exam session:', e);
    }
  }, []);

  // Save active session
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const sessionPayload = {
        attemptCount: tenseAttemptCount,
        paperType: currentPaperType,
        questions: tenseQuestions,
        selectedAnswers: tenseSelectedAnswers,
        currentQIdx: tenseCurrentQIdx,
        targetEndTime,
        isSubmitted: isTestSubmitted,
        timeSpentSeconds: Math.max(0, 1500 - tenseTimerSeconds),
      };
      localStorage.setItem('tq_active_exam_session', JSON.stringify(sessionPayload));
    } catch (e) {
      console.error('Failed to save exam session:', e);
    }
  }, [tenseAttemptCount, currentPaperType, tenseQuestions, tenseSelectedAnswers, tenseCurrentQIdx, targetEndTime, isTestSubmitted, tenseTimerSeconds]);

  // Finish Test Action: locks answers, stops timer, evaluates results, records student attempt
  const handleFinishTest = () => {
    stopAudio();
    setIsTestSubmitted(true);
    setTenseTimerActive(false);
    setShowFinishConfirmModal(false);
    setTenseMode('summary');

    const evalRes = evaluateTenseExam(tenseQuestions, tenseSelectedAnswers);
    const timeSpent = Math.max(15, 1500 - tenseTimerSeconds);
    const mins = Math.floor(timeSpent / 60);
    const secs = timeSpent % 60;
    const durStr = `${mins}m ${secs.toString().padStart(2, '0')}s`;

    const now = new Date();
    const formattedDate =
      now.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }) +
      ' ' +
      now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    let grade = 'C';
    if (evalRes.percentage >= 90) grade = 'A+';
    else if (evalRes.percentage >= 80) grade = 'A';
    else if (evalRes.percentage >= 70) grade = 'B+';
    else if (evalRes.percentage >= 60) grade = 'B';
    else if (evalRes.percentage >= 50) grade = 'C';
    else grade = 'Needs Practice';

    const secScores = evalRes.sectionScores || {
      section_a: { answered: 0, correct: 0, total: 12 },
      section_b: { answered: 0, correct: 0, total: 12 },
      section_c: { answered: 0, correct: 0, total: 12 },
      section_d: { answered: 0, correct: 0, total: 14 },
    };

    const newRecord: StudentAttemptRecord = {
      attemptId: `tq_${Date.now()}_att${tenseAttemptCount}`,
      studentId: displayStudentId,
      timestamp: now.toISOString(),
      formattedDate,
      spaceId: '10_grammar_and_test_bank',
      spaceName: 'Grammar & Test Bank',
      unitName: 'Unit 10 · Tense-Wise Quizzes & Diagnostics',
      topicName: `Tenses-Wise 50-Question Assessment (Attempt #${tenseAttemptCount})`,
      category: 'Diagnostic Exam',
      score: evalRes.score,
      total: evalRes.totalMarks || 50,
      percentage: evalRes.percentage,
      grade,
      difficulty: 'Intermediate to Advanced (B1-C1)',
      cefrLevel: 'B2',
      timeSpentSeconds: timeSpent,
      formattedDuration: durStr,
      paperType: currentPaperType,
      attemptNumber: tenseAttemptCount,
      sectionBreakdown: [
        {
          name: 'Section A: Present Tense (12 Qs)',
          score: secScores.section_a.correct,
          total: secScores.section_a.total,
          percentage: Math.round((secScores.section_a.correct / (secScores.section_a.total || 1)) * 100),
        },
        {
          name: 'Section B: Past Tense (12 Qs)',
          score: secScores.section_b.correct,
          total: secScores.section_b.total,
          percentage: Math.round((secScores.section_b.correct / (secScores.section_b.total || 1)) * 100),
        },
        {
          name: 'Section C: Future Tense (12 Qs)',
          score: secScores.section_c.correct,
          total: secScores.section_c.total,
          percentage: Math.round((secScores.section_c.correct / (secScores.section_c.total || 1)) * 100),
        },
        {
          name: 'Section D: Mixed & Conditionals (14 Qs)',
          score: secScores.section_d.correct,
          total: secScores.section_d.total,
          percentage: Math.round((secScores.section_d.correct / (secScores.section_d.total || 1)) * 100),
        },
      ],
      errors: buildTenseErrors(tenseQuestions, tenseSelectedAnswers),
      weakAreas: evalRes.weakAreas,
      recommendations: evalRes.recommendations,
      teacherNotes:
        evalRes.percentage >= 80
          ? `Candidate demonstrated CEFR B2/C1 grammar proficiency on attempt #${tenseAttemptCount} with ${evalRes.score}/50 marks.`
          : `Candidate scored ${evalRes.score}/50 (${evalRes.percentage}%). Targeted review recommended for flagged aspect structures before proceeding.`,
    };

    recordStudentAttempt(newRecord);
  };

  // Wall-Clock Continuous Timer with visibility & focus hooks
  useEffect(() => {
    if (activeTab !== 'lesson' || currentSpace.id !== '10_grammar_and_test_bank' || !tenseTimerActive || isTestSubmitted) {
      return;
    }

    const checkWallClock = () => {
      const remaining = Math.max(0, Math.ceil((targetEndTime - Date.now()) / 1000));
      setTenseTimerSeconds(remaining);

      // Auto-submit if 25 minutes elapse
      if (remaining <= 0) {
        handleFinishTest();
      }
    };

    checkWallClock();
    const interval = setInterval(checkWallClock, 1000);

    const handleVisibilityChange = () => {
      if (!document.hidden) checkWallClock();
    };
    const handleFocus = () => checkWallClock();

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [activeTab, currentSpace.id, tenseTimerActive, isTestSubmitted, targetEndTime]);

  // Generate Fresh 50-Question Paper (Unlimited Procedural Synthesis)
  const handleGenerateFreshPaper = () => {
    stopAudio();
    const freshQuestions = generateProceduralTenseExam();
    const newAttemptNum = tenseAttemptCount + 1;
    const newEndTime = Date.now() + 1500 * 1000;

    setTenseQuestions(freshQuestions);
    setTenseAttemptCount(newAttemptNum);
    setCurrentPaperType('procedural');
    setTenseSelectedAnswers({});
    setIsTestSubmitted(false);
    setTenseCurrentQIdx(0);
    setTargetEndTime(newEndTime);
    setTenseTimerSeconds(1500);
    setTenseTimerActive(true);
    setTenseMode('quiz');
    setShowFinishConfirmModal(false);
    studentTelemetry.log({
      kind: 'TEST_START',
      title: `Tenses-Wise 50-Question Assessment (Attempt #${newAttemptNum})`,
      category: 'Diagnostic Exam',
    });
  };

  // Current Question
  const currentTenseQuestion: TenseQuizQuestion =
    tenseQuestions[tenseCurrentQIdx] || tenseQuestions[0];
  const totalTenseQuestions = tenseQuestions.length;

  // Filter questions for navigator
  const filteredTenseQuestions = useMemo(() => {
    if (tenseSectionFilter === 'all') return tenseQuestions;
    return tenseQuestions.filter((q) => {
      if (tenseSectionFilter === 'section_a') return q.id >= 1 && q.id <= 12;
      if (tenseSectionFilter === 'section_b') return q.id >= 13 && q.id <= 24;
      if (tenseSectionFilter === 'section_c') return q.id >= 25 && q.id <= 36;
      if (tenseSectionFilter === 'section_d') return q.id >= 37 && q.id <= 50;
      return true;
    });
  }, [tenseQuestions, tenseSectionFilter]);

  // Exam Evaluation from procedural engine
  const examEvaluation = useMemo(() => {
    return evaluateTenseExam(tenseQuestions, tenseSelectedAnswers);
  }, [tenseQuestions, tenseSelectedAnswers]);

  const activeTenseGuide: TenseReference =
    TENSES_DATABASE.find((t) => t.id === selectedTenseGuideId) || TENSES_DATABASE[0];

  const formatTenseTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Audio speech synthesis helper
  function playAudio(text: string, pIdx?: number) {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      const speedNum = audioSpeed === '0.75×' ? 0.75 : audioSpeed === '1.25×' ? 1.25 : 1.0;
      utterance.rate = speedNum;
      utterance.volume = isMuted ? 0 : 1;
      utterance.onstart = () => {
        setIsPlayingAudio(true);
        if (pIdx !== undefined) setPlayingParagraphIdx(pIdx);
      };
      utterance.onend = () => {
        setIsPlayingAudio(false);
        setPlayingParagraphIdx(null);
      };
      utterance.onerror = () => {
        setIsPlayingAudio(false);
        setPlayingParagraphIdx(null);
      };
      window.speechSynthesis.speak(utterance);
    } else {
      setIsPlayingAudio(true);
      if (pIdx !== undefined) setPlayingParagraphIdx(pIdx);
      setTimeout(() => {
        setIsPlayingAudio(false);
        setPlayingParagraphIdx(null);
      }, 1500);
    }
  }

  function stopAudio() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAudio(false);
    setPlayingParagraphIdx(null);
  }

  function handleNextSentence() {
    stopAudio();
    setPreA1Checked(false);
    setPreA1SelectedOption(null);

    if (preA1SentenceIdx < activeReadingLevel.sentences.length - 1) {
      setPreA1SentenceIdx((prev) => prev + 1);
    } else if (preA1LevelIdx < SENTENCE_READING_DATA.SENTENCE_READING_LEVELS.length - 1) {
      setPreA1LevelIdx((prev) => prev + 1);
      setPreA1SentenceIdx(0);
    }
  }

  function handlePrevSentence() {
    stopAudio();
    setPreA1Checked(false);
    setPreA1SelectedOption(null);

    if (preA1SentenceIdx > 0) {
      setPreA1SentenceIdx((prev) => prev - 1);
    } else if (preA1LevelIdx > 0) {
      const prevLevel = SENTENCE_READING_DATA.SENTENCE_READING_LEVELS[preA1LevelIdx - 1];
      setPreA1LevelIdx((prev) => prev - 1);
      setPreA1SentenceIdx(prevLevel.sentences.length - 1);
    }
  }

  // Keyboard navigation
  useEffect(() => {
    if (activeTab !== 'lesson') return;

    function handleKeyDown(e: KeyboardEvent) {
      if (currentSpace.id === 'pre_a1') {
        if (preA1Mode === 'sentences') {
          if (e.key === 'ArrowRight') {
            handleNextSentence();
          } else if (e.key === 'ArrowLeft') {
            handlePrevSentence();
          } else if (e.key === ' ') {
            e.preventDefault();
            if (isPlayingAudio) stopAudio();
            else playAudio(activeSentence.en);
          }
        }
        return;
      }

      if (currentSpace.id === '10_grammar_and_test_bank' && tenseMode === 'quiz') {
        const key = e.key.toUpperCase();
        if (['A', 'B', 'C', 'D'].includes(key) && !isTestSubmitted) {
          const letterIdx = ['A', 'B', 'C', 'D'].indexOf(key);
          if (currentTenseQuestion.options[letterIdx]) {
            setTenseSelectedAnswers((prev) => ({
              ...prev,
              [tenseCurrentQIdx]: currentTenseQuestion.options[letterIdx],
            }));
          }
        } else if (e.key === 'ArrowRight' && tenseCurrentQIdx < totalTenseQuestions - 1) {
          setTenseCurrentQIdx((prev) => prev + 1);
        } else if (e.key === 'ArrowLeft' && tenseCurrentQIdx > 0) {
          setTenseCurrentQIdx((prev) => prev - 1);
        } else if (e.key === 'Enter') {
          if (tenseCurrentQIdx < totalTenseQuestions - 1) {
            setTenseCurrentQIdx((prev) => prev + 1);
          } else if (!isTestSubmitted) {
            setShowFinishConfirmModal(true);
          }
        }
        return;
      }

      const key = e.key.toUpperCase();
      if (['A', 'B', 'C', 'D'].includes(key)) {
        setSelectedAnswer(key);
        setAnswerChecked(false);
      } else if (e.key === 'Enter' && selectedAnswer) {
        setAnswerChecked(true);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, selectedAnswer, currentSpace.id, activeSentence, isPlayingAudio, audioSpeed, isMuted, preA1SentenceIdx, preA1LevelIdx, preA1Mode]);

  return (
    <div className="flex h-screen w-screen max-h-screen overflow-hidden bg-[#fdf6e7] text-[#202438] font-sans antialiased select-none">
      {/* ── LEFT NAVIGATION SIDEBAR (Figma 300px white sidebar) ─────────────── */}
      <aside className="flex w-72 flex-col justify-between border-r border-[#e7e9ef] bg-white p-5 select-none shrink-0 overflow-hidden h-full">
        <div className="space-y-4 flex flex-col min-h-0 flex-1">
          {/* Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5555d9] text-white shadow-xs">
              <Languages className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold tracking-tight text-[#202438]">Language Lab</span>
          </div>

          {/* Primary Navigation */}
          <nav className="space-y-1 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${activeTab === 'dashboard'
                  ? 'bg-[#eeedff] text-[#5555d9]'
                  : 'text-[#73798b] hover:bg-slate-50 hover:text-[#202438]'
                }`}
            >
              <LayoutDashboard className="h-4.5 w-4.5" />
              My dashboard
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('lesson')}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-semibold transition-colors ${activeTab === 'lesson'
                  ? 'bg-[#eeedff] text-[#5555d9]'
                  : 'text-[#73798b] hover:bg-slate-50 hover:text-[#202438]'
                }`}
            >
              <Route className="h-4.5 w-4.5" />
              My learning path
            </button>
          </nav>

          {/* Syllabus Heading & Scrollable Module List */}
          <div className="flex-1 min-h-0 flex flex-col pt-2">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#73798b] shrink-0 pb-2.5 px-0.5">
              <span>YOUR SYLLABUS</span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-[#73798b]">
                11 spaces
              </span>
            </div>

            {/* Syllabus Module List from PostgreSQL database */}
            <div className="flex-1 min-h-0 overflow-y-auto space-y-1.5 pr-1">
              {DATABASE_SYLLABUS_SPACES.map((mod) => {
                const isActive = mod.id === currentSpace.id;
                const Icon = getSpaceIcon(mod.iconType);
                // Strip leading numbers and underscores (e.g. "02_Level_A1_Foundation" -> "Level_A1_Foundation")
                const cleanLabel = mod.sidebarLabel.replace(/^\d+[\s_-]*/, '');

                // Display lessons text
                let progressText = `${mod.completedCount} of ${mod.totalItems} lessons`;
                if (mod.id === 'pre_a1') {
                  progressText = `${mod.completedCount} of 5 stories`;
                } else if (mod.id === '10_grammar_and_test_bank') {
                  const tenseAttempts = studentAttempts.filter(
                    (a) => a.spaceId === '10_grammar_and_test_bank' || a.spaceId === '04_grammer_and_test_bank'
                  );
                  const latestTense = tenseAttempts[0];
                  if (isTestSubmitted || tenseAttempts.length > 0) {
                    const dispScore = isTestSubmitted ? examEvaluation.score : latestTense?.score ?? 0;
                    const dispCount = tenseAttempts.length || tenseAttemptCount || 1;
                    progressText = `Attempt #${dispCount} · ${dispScore}/50`;
                  } else {
                    progressText = `${examEvaluation.answeredCount} of 50 answered`;
                  }
                } else if (mod.id === '09_reading_and_listening_lab' || mod.sidebarLabel === 'Reading_Listening_Lab') {
                  const rlAttempts = studentAttempts.filter((a) => a.spaceId === '09_reading_and_listening_lab');
                  progressText = rlAttempts.length > 0 ? `${rlAttempts.length} completed · 2 studios` : `0 of 2 studios`;
                } else if (mod.id === '13_scores_and_progress') {
                  progressText = `${studentAttempts.length} assessments`;
                }

                // Display percentage text
                let percentText = `${mod.progressPercent}%`;
                if (mod.id === '10_grammar_and_test_bank') {
                  const tenseAttempts = studentAttempts.filter(
                    (a) => a.spaceId === '10_grammar_and_test_bank' || a.spaceId === '04_grammer_and_test_bank'
                  );
                  const latestTense = tenseAttempts[0];
                  if (isTestSubmitted || tenseAttempts.length > 0) {
                    const dispPct = isTestSubmitted ? examEvaluation.percentage : latestTense?.percentage ?? Math.round(((latestTense?.score ?? 0) / 50) * 100);
                    percentText = `${dispPct}%`;
                  } else {
                    percentText = `${Math.round((examEvaluation.answeredCount / 50) * 100)}%`;
                  }
                } else if (mod.id === '09_reading_and_listening_lab' || mod.sidebarLabel === 'Reading_Listening_Lab') {
                  const rlAttempts = studentAttempts.filter((a) => a.spaceId === '09_reading_and_listening_lab');
                  percentText = rlAttempts.length > 0 ? `${Math.min(100, rlAttempts.length * 50)}%` : `0%`;
                } else if (mod.id === '13_scores_and_progress') {
                  percentText = 'Overview';
                }

                return (
                  <div key={mod.id} className="space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSpaceId(mod.id);
                        setActiveLessonTitle(null);
                        setActiveUnitTitle(null);
                        setActiveTab('dashboard');
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] transition-all text-left ${isActive
                          ? 'bg-[#eeedff] text-[#5555d9] font-bold shadow-xs'
                          : 'text-[#202438] hover:bg-slate-100/70 font-medium'
                        }`}
                    >
                      <Icon
                        className={`h-4.5 w-4.5 shrink-0 ${isActive ? 'text-[#5555d9]' : 'text-[#73798b]'
                          }`}
                      />
                      <span className="truncate">{cleanLabel}</span>
                    </button>

                    {/* Progress track if active */}
                    {isActive && (
                      <div className="rounded-xl bg-slate-50 p-2.5 border border-[#e7e9ef]">
                        <div className="flex justify-between text-xs font-semibold text-[#73798b]">
                          <span>{progressText}</span>
                          <span className="font-bold text-[#5555d9]">{percentText}</span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#e7e9ef]">
                          <div
                            className="h-full rounded-full bg-[#5555d9] transition-all"
                            style={{
                              width:
                                percentText === 'Overview'
                                  ? '100%'
                                  : mod.id === '10_grammar_and_test_bank'
                                    ? (() => {
                                      const tenseAttempts = studentAttempts.filter(
                                        (a) => a.spaceId === '10_grammar_and_test_bank' || a.spaceId === '04_grammer_and_test_bank'
                                      );
                                      const latestTense = tenseAttempts[0];
                                      return isTestSubmitted || tenseAttempts.length > 0
                                        ? `${isTestSubmitted ? examEvaluation.percentage : latestTense?.percentage ?? 0}%`
                                        : `${Math.round((examEvaluation.answeredCount / 50) * 100)}%`;
                                    })()
                                    : `${mod.progressPercent}%`,
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Learner Support Cards */}
        <div className="pt-3 shrink-0 space-y-2 border-t border-[#e7e9ef]">
          <div className="rounded-xl border border-[#cbe8d7] bg-[#eaf5ed] p-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#31835f]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Small steps, big progress.</span>
            </div>
            <p className="mt-1 text-[11px] text-[#31835f]/90 leading-relaxed">
              A little English every day goes a long way.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenDictionary}
            className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-xs font-medium text-[#73798b] hover:text-[#202438] hover:bg-slate-50 transition-colors"
          >
            <CircleHelp className="h-4 w-4" />
            <span>Help & learning support</span>
          </button>
        </div>
      </aside>

      {/* ── MAIN CONTENT AREA ──────────────────────────────────────────────── */}
      <div className="flex flex-1 flex-col overflow-hidden h-full bg-[#fdf6e7]">
        {/* Workspace Top Header (Seamless #fdf6e7 warm canvas) */}
        <header className="flex h-16 items-center justify-between px-8 shrink-0">
          {/* Breadcrumb + Drawer Menu */}
          <div className="flex items-center gap-3">
            {onOpenDrawer && (
              <button
                type="button"
                onClick={onOpenDrawer}
                aria-label="Open menu"
                className="rounded-lg p-1.5 text-[#73798b] hover:bg-white/80 hover:text-[#202438] transition-colors"
                title="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
            )}
            <div className="flex items-center gap-2 text-sm font-medium text-[#73798b]">
              <span
                className="hover:text-[#202438] cursor-pointer"
                onClick={() => setActiveTab('dashboard')}
              >
                My learning
              </span>
              <ChevronRight className="h-4 w-4 text-[#73798b]" />
              {activeTab === 'dashboard' ? (
                <>
                  <span className="font-semibold text-[#202438]">Dashboard</span>
                  <ChevronRight className="h-4 w-4 text-[#73798b]" />
                  <span className="font-semibold text-[#5555d9]">{currentSpace.displayName}</span>
                </>
              ) : (
                <>
                  <span
                    className="hover:text-[#202438] cursor-pointer"
                    onClick={() => setActiveTab('dashboard')}
                  >
                    {currentSpace.displayName}
                  </span>
                  <ChevronRight className="h-4 w-4 text-[#73798b]" />
                  <span className="font-semibold text-[#202438]">
                    {currentSpace.id === 'pre_a1'
                      ? preA1Mode === 'story'
                        ? activeStory.title
                        : activeReadingLevel.title
                      : currentSpace.id === '09_reading_and_listening_lab' || currentSpace.sidebarLabel === 'Reading_Listening_Lab'
                        ? rlLabMode === 'read_up_speed_up'
                          ? speedLevelIdx === 3
                            ? 'Custom Speedometer'
                            : READ_UP_SPEED_UP_DATA.exercises[speedLevelIdx]?.title
                          : activeListeningSubTab === 'ex1_choose'
                            ? 'Listen & Choose (Rohan)'
                            : activeListeningSubTab === 'ex2_fill'
                              ? 'Listen & Fill Blanks (Priya)'
                              : activeListeningSubTab === 'ex3_retell'
                                ? 'Listen, Remember & Retell'
                                : 'Video Masterclass'
                        : activeUnitTitle || currentSpace.pickup.unit.split(' · ')[0]}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Account Controls */}
          <div className="flex items-center gap-4">
            {/* Streak */}
            <div className="flex items-center gap-1.5 rounded-full border border-amber-200/80 bg-white/90 px-3.5 py-1 text-xs font-semibold text-[#202438] shadow-2xs">
              <Flame className="h-4 w-4 text-[#aa6c25]" />
              <span>{overallStats.streakDays}-day streak</span>
            </div>

            {/* Notification Bell */}
            <button
              type="button"
              className="relative rounded-full p-2 text-[#73798b] hover:bg-white/80 hover:text-[#202438] transition-colors"
              title="Notifications"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#5555d9]" />
            </button>

            <div className="h-5 w-[1px] bg-[#e7e9ef]" />

            {/* Student ID & System No Button */}
            <div className="flex items-center gap-2.5 rounded-xl border border-[#e7e9ef] bg-white px-3.5 py-1.5 shadow-2xs hover:border-slate-300 transition-colors">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#eeedff] text-[#5555d9]">
                <User className="h-4 w-4" />
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold text-[#202438] tracking-tight">{displayStudentId}</span>
                <span className="h-3 w-[1px] bg-[#e7e9ef]" />
                <span className="font-semibold text-[#5555d9] bg-[#eeedff]/70 px-2 py-0.5 rounded-md text-[11px]">
                  {displaySystemNo}
                </span>
              </div>
            </div>

            {/* Exit Lab Button */}
            {onExit && (
              <button
                type="button"
                onClick={onExit}
                className="flex items-center gap-1.5 rounded-lg border border-[#e7e9ef] bg-white px-3 py-1.5 text-xs font-semibold text-[#202438] hover:bg-slate-50 transition-colors shadow-2xs"
                title="Return to Home overview"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-slate-500" />
                <span>Exit Lab</span>
              </button>
            )}

            {/* Sign Out Button */}
            {onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50/60 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100 transition-colors shadow-2xs"
                title="Sign out of student account"
              >
                <LogOut className="h-3.5 w-3.5 text-red-500" />
                <span className="hidden md:inline">Sign out</span>
              </button>
            )}
          </div>
        </header>

        {/* ── VIEW 1: LEARNER DASHBOARD ──────────────────────────────────────── */}
        {activeTab === 'dashboard' ? (
          <main className="flex-1 min-h-0 overflow-y-auto px-8 py-5 flex flex-col justify-start gap-6 bg-[#fdf6e7]">
            {/* Welcome Greeting Row */}
            <div className="flex items-center justify-between shrink-0">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-[#202438]">
                  A little practice. A lot of possibility.
                </h1>
                <p className="mt-1 text-sm text-[#73798b]">
                  Welcome back, {displayStudentId}. Let’s keep your English growing.
                </p>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-[#e7e9ef] bg-white px-4 py-2 shadow-2xs">
                <GraduationCap className="h-4 w-4 text-[#5555d9]" />
                <span className="text-xs font-bold text-[#202438]">{currentSpace.tag}</span>
              </div>
            </div>

            {/* Learning Focus Row (Continue Learning Card + Daily Goal Card) */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 shrink-0">
              {/* Continue Learning Banner (2 cols) */}
              <div className="lg:col-span-2 rounded-[20px] border border-[#e7e9ef] bg-white p-6 shadow-2xs flex items-center justify-between relative overflow-hidden">
                <div className="space-y-3 flex-1 pr-6">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#5555d9]">
                    PICK UP WHERE YOU LEFT OFF
                  </span>
                  <div>
                    <h2 className="text-xl font-bold text-[#202438]">
                      {activeLessonTitle || currentSpace.pickup.lesson}
                    </h2>
                    <p className="text-xs text-[#73798b] mt-0.5">
                      {activeUnitTitle || currentSpace.pickup.unit}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="font-semibold text-[#5555d9]">
                      {currentSpace.pickup.category}
                    </span>
                    <span className="text-[#73798b]">{currentSpace.pickup.timeEstimate}</span>
                  </div>
                  <div className="pt-2 flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        if (currentSpace.id === '10_grammar_and_test_bank') {
                          setTenseMode('quiz');
                          studentTelemetry.log({ kind: 'TEST_START', title: 'Tenses-Wise 50-Question Assessment', category: 'Diagnostic Exam' });
                        }
                        setActiveTab('lesson');
                      }}
                      className="flex items-center gap-2 rounded-xl bg-[#5555d9] px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#4343c4] transition-all"
                    >
                      <span>Continue lesson</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <span className="text-xs font-bold text-[#5555d9]">
                      {currentSpace.id === '10_grammar_and_test_bank'
                        ? (() => {
                          const tenseAtts = studentAttempts.filter(
                            (a) => a.spaceId === '10_grammar_and_test_bank' || a.spaceId === '04_grammer_and_test_bank'
                          );
                          if (isTestSubmitted || tenseAtts.length > 0) {
                            const dispScore = isTestSubmitted ? examEvaluation.score : tenseAtts[0]?.score ?? 0;
                            const dispPct = isTestSubmitted ? examEvaluation.percentage : tenseAtts[0]?.percentage ?? 0;
                            return `Attempt #${tenseAtts.length || tenseAttemptCount || 1} · ${dispScore}/50 (${dispPct}%)`;
                          }
                          return `Question ${tenseCurrentQIdx + 1} of 50 (${examEvaluation.answeredCount} answered)`;
                        })()
                        : currentSpace.pickup.questionProgress}
                    </span>
                  </div>
                </div>

                {/* Learning illustration */}
                <div className="shrink-0 flex items-center justify-center">
                  <img
                    src={weekendPlansImg}
                    alt={currentSpace.pickup.lesson}
                    className="h-44 w-44 object-contain rounded-2xl select-none pointer-events-none"
                  />
                </div>
              </div>

              {/* Daily Goal Card (1 col) */}
              <div className="rounded-[20px] border border-[#e7e9ef] bg-white p-6 flex flex-col justify-between shadow-2xs">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#202438]">Your daily goal</h3>
                  <MoreHorizontal className="h-4 w-4 text-[#73798b] cursor-pointer" />
                </div>

                <div className="my-2 flex items-center gap-4">
                  <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-[#eaf5ed] border-4 border-[#31835f] shrink-0">
                    <div className="text-center">
                      <span className="block text-sm font-extrabold text-[#202438] leading-tight">
                        12
                      </span>
                      <span className="block text-[9px] text-[#73798b] leading-tight">
                        of 20 min
                      </span>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#202438]">You’re 60% there!</h4>
                    <p className="text-[11px] text-[#73798b] mt-0.5 leading-snug">
                      One more lesson will get you to your goal.
                    </p>
                  </div>
                </div>

                {/* Day consistency bubbles */}
                <div className="flex items-center justify-between pt-2 border-t border-[#e7e9ef]">
                  {[
                    { day: 'M', done: true },
                    { day: 'T', done: true },
                    { day: 'W', done: true },
                    { day: 'T', active: true, min: 12 },
                    { day: 'F', dot: true },
                    { day: 'S', dot: true },
                    { day: 'S', dot: true },
                  ].map((d, i) => (
                    <div key={i} className="flex flex-col items-center gap-1">
                      {d.done ? (
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#31835f] text-white">
                          <Check className="h-3 w-3 stroke-[3]" />
                        </div>
                      ) : d.active ? (
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#eaf5ed] text-[10px] font-bold text-[#31835f]">
                          {d.min}
                        </div>
                      ) : (
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#f8f9fb] text-xs text-[#73798b]">
                          ·
                        </div>
                      )}
                      <span className="text-[10px] font-semibold text-[#73798b]">{d.day}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Learning Statistics Row (3 Cards connected to live student attempts & PostgreSQL syllabus) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 shrink-0">
              {/* Card 1: Lessons complete / Assessments completed */}
              <div className="rounded-xl border border-[#e7e9ef] bg-white p-5 flex items-center gap-4 shadow-2xs">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f8f9fb] text-[#5555d9] shrink-0">
                  <BookCheck className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-bold text-[#202438]">
                      {currentSpace.id === '13_scores_and_progress'
                        ? `${studentAttempts.length}`
                        : currentSpace.id === '10_grammar_and_test_bank'
                          ? `${studentAttempts.filter((a) => a.spaceId === '10_grammar_and_test_bank' || a.spaceId === '04_grammer_and_test_bank').length} / ${currentSpace.totalItems}`
                          : `${currentSpace.completedCount} / ${currentSpace.totalItems}`}
                    </span>
                    <span className="text-xs text-[#73798b]">
                      {currentSpace.id === '13_scores_and_progress'
                        ? 'Assessments on record'
                        : `${currentSpace.displayName} lessons`}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-[#31835f]">
                    {currentSpace.id === '13_scores_and_progress'
                      ? `${studentAttempts.filter((a) => a.percentage >= 75).length} passed CEFR benchmark`
                      : currentSpace.id === '10_grammar_and_test_bank'
                        ? (() => {
                          const tAtts = studentAttempts.filter(
                            (a) => a.spaceId === '10_grammar_and_test_bank' || a.spaceId === '04_grammer_and_test_bank'
                          );
                          return tAtts.length > 0
                            ? `${tAtts.filter((a) => a.percentage >= 60).length} passed diagnostic benchmark`
                            : `${currentSpace.progressPercent}% of syllabus complete`;
                        })()
                        : `${currentSpace.progressPercent}% of syllabus complete`}
                  </span>
                </div>
              </div>

              {/* Card 2: Average Score */}
              <div className="rounded-xl border border-[#e7e9ef] bg-white p-5 flex items-center gap-4 shadow-2xs">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f8f9fb] text-[#5555d9] shrink-0">
                  <Target className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-bold text-[#202438]">
                      {(() => {
                        if (currentSpace.id === '13_scores_and_progress') {
                          return studentAttempts.length > 0 ? `${overallStats.averageScore}%` : '—';
                        }
                        if (currentSpace.id === '10_grammar_and_test_bank') {
                          const tAtts = studentAttempts.filter(
                            (a) => a.spaceId === '10_grammar_and_test_bank' || a.spaceId === '04_grammer_and_test_bank'
                          );
                          if (tAtts.length > 0) {
                            const avg = Math.round(tAtts.reduce((acc, c) => acc + c.percentage, 0) / tAtts.length);
                            return `${avg}%`;
                          }
                          return isTestSubmitted ? `${examEvaluation.percentage}%` : '—';
                        }
                        return currentSpace.averageScore !== null ? `${currentSpace.averageScore}%` : '86%';
                      })()}
                    </span>
                    <span className="text-xs text-[#73798b]">Average score</span>
                  </div>
                  <span className="text-xs font-semibold text-[#31835f]">
                    {(() => {
                      if (currentSpace.id === '13_scores_and_progress') {
                        return studentAttempts.length > 0
                          ? `Highest: ${Math.max(...studentAttempts.map((a) => a.percentage))}%`
                          : 'No attempts on record';
                      }
                      if (currentSpace.id === '10_grammar_and_test_bank') {
                        const tAtts = studentAttempts.filter(
                          (a) => a.spaceId === '10_grammar_and_test_bank' || a.spaceId === '04_grammer_and_test_bank'
                        );
                        if (tAtts.length > 0) {
                          const highest = Math.max(...tAtts.map((a) => a.percentage));
                          return `Highest: ${highest}% (${tAtts.length} attempt${tAtts.length > 1 ? 's' : ''})`;
                        }
                        return isTestSubmitted ? `Latest: ${examEvaluation.percentage}%` : 'Take test to record score';
                      }
                      return currentSpace.recentGrade || '+4% this month';
                    })()}
                  </span>
                </div>
              </div>

              {/* Card 3: Learning time */}
              <div className="rounded-xl border border-[#e7e9ef] bg-white p-5 flex items-center gap-4 shadow-2xs">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f8f9fb] text-[#5555d9] shrink-0">
                  <Clock3 className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-bold text-[#202438]">
                      {(() => {
                        if (currentSpace.id === '13_scores_and_progress') {
                          return overallStats.timeString;
                        }
                        if (currentSpace.id === '10_grammar_and_test_bank') {
                          const tAtts = studentAttempts.filter(
                            (a) => a.spaceId === '10_grammar_and_test_bank' || a.spaceId === '04_grammer_and_test_bank'
                          );
                          const totalSec = tAtts.reduce((acc, c) => acc + (c.timeSpentSeconds || 0), 0);
                          if (totalSec > 0) {
                            const mins = Math.round(totalSec / 60);
                            return `${mins}m`;
                          }
                          return '—';
                        }
                        return currentSpace.timeSpentMinutes > 0 ? `${currentSpace.timeSpentMinutes}m` : overallStats.timeString;
                      })()}
                    </span>
                    <span className="text-xs text-[#73798b]">Learning on record</span>
                  </div>
                  <span className="text-xs font-semibold text-[#31835f]">
                    {(() => {
                      if (currentSpace.id === '13_scores_and_progress') {
                        return studentAttempts.length > 0
                          ? `${studentAttempts.length} verified submissions`
                          : 'Ready to start exercises';
                      }
                      if (currentSpace.id === '10_grammar_and_test_bank') {
                        const tAtts = studentAttempts.filter(
                          (a) => a.spaceId === '10_grammar_and_test_bank' || a.spaceId === '04_grammer_and_test_bank'
                        );
                        return tAtts.length > 0
                          ? `${tAtts.length} exam attempt${tAtts.length > 1 ? 's' : ''} recorded`
                          : '45-min diagnostic exam';
                      }
                      return currentSpace.completedCount > 0
                        ? `${currentSpace.completedCount} assessments submitted`
                        : '40 min above goal';
                    })()}
                  </span>
                </div>
              </div>
            </div>

            {/* ── COURSE UNITS & LESSONS BROWSER (INTEGRATED DIRECTLY FROM DATABASE) ── */}
            <div className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b border-[#e7e9ef] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#eeedff] text-[#5555d9]">
                    <FolderOpen className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#202438]">
                      {currentSpace.displayName} — Course Curriculum & Lessons
                    </h3>
                    <p className="text-xs text-[#73798b]">{currentSpace.description}</p>
                  </div>
                </div>
                <span className="rounded-full bg-[#f8f9fb] px-3 py-1 text-xs font-bold text-[#5555d9] border border-[#e7e9ef]">
                  {currentSpace.id === '13_scores_and_progress'
                    ? `${studentAttempts.length} verified attempts`
                    : `${currentSpace.totalItems} items in database`}
                </span>
              </div>

              {/* Special View: If Scores & Progress is selected, show the live Student Gradebook */}
              {currentSpace.id === '13_scores_and_progress' ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#73798b]">
                    <span>Verified Assessment Attempts ({studentAttempts.length})</span>
                    <div className="flex items-center gap-3">
                      <span>Student: {displayStudentId} ({displaySystemNo})</span>
                      {studentAttempts.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm('Clear all local assessment history for this student?')) {
                              setStudentAttempts([]);
                              try {
                                localStorage.removeItem(`lab_student_attempts_${displayStudentId}`);
                              } catch (e) { }
                            }
                          }}
                          className="text-[11px] font-medium text-slate-400 hover:text-red-500 transition-colors"
                          title="Reset student attempts"
                        >
                          Clear History
                        </button>
                      )}
                    </div>
                  </div>

                  {studentAttempts.length === 0 ? (
                    /* Clean Empty State Card - zero dummy entries */
                    <div className="rounded-xl border border-dashed border-[#d8dce6] bg-[#fcfdff] p-10 text-center space-y-4">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eeedff] text-[#5555d9]">
                        <Award className="h-7 w-7" />
                      </div>
                      <div className="max-w-md mx-auto space-y-1">
                        <h4 className="text-sm font-bold text-[#202438]">No Verified Assessment Attempts on Record</h4>
                        <p className="text-xs text-[#73798b] leading-relaxed">
                          Exercises, diagnostic exams, and reading quizzes attempted across the syllabus will be tracked here with comprehensive section analytics, CEFR grading, and weak area diagnostics.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedSpaceId('10_grammar_and_test_bank');
                            setActiveTab('lesson');
                          }}
                          className="flex items-center gap-2 rounded-xl bg-[#5555d9] px-4 py-2 text-xs font-bold text-white hover:bg-[#4343c4] shadow-xs transition-all"
                        >
                          <Target className="h-4 w-4" />
                          <span>Launch Tense-Wise Quiz (50 Questions)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedSpaceId('pre_a1');
                            setActiveTab('lesson');
                          }}
                          className="flex items-center gap-2 rounded-xl border border-[#e7e9ef] bg-white px-4 py-2 text-xs font-bold text-[#202438] hover:bg-slate-50 transition-all shadow-2xs"
                        >
                          <BookOpen className="h-4 w-4 text-[#5555d9]" />
                          <span>Explore Pre-A1 Bilingual Stories</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-xl border border-[#e7e9ef] shadow-2xs">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#f8f9fb] text-[#73798b] uppercase font-semibold border-b border-[#e7e9ef]">
                          <tr>
                            <th className="px-3 py-3 w-10 text-center">#</th>
                            <th className="px-4 py-3">Date & Time</th>
                            <th className="px-4 py-3">Assessment / Topic</th>
                            <th className="px-4 py-3">Syllabus Module</th>
                            <th className="px-4 py-3">Category</th>
                            <th className="px-4 py-3">Score</th>
                            <th className="px-4 py-3">Percentage</th>
                            <th className="px-4 py-3">Grade</th>
                            <th className="px-4 py-3 text-center">Diagnostics</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#e7e9ef]">
                          {studentAttempts.map((record) => {
                            const isExpanded = expandedAttemptId === record.attemptId;
                            return (
                              <Fragment key={record.attemptId}>
                                <tr
                                  onClick={() => setExpandedAttemptId(isExpanded ? null : record.attemptId)}
                                  className={`cursor-pointer transition-colors ${isExpanded ? 'bg-[#f4f5fc]' : 'hover:bg-slate-50/80 bg-white'
                                    }`}
                                >
                                  <td className="px-3 py-3 text-center font-bold text-[#73798b]">
                                    <button
                                      type="button"
                                      className={`p-1 rounded-md transition-transform ${isExpanded ? 'bg-[#5555d9] text-white rotate-90' : 'text-slate-400 hover:text-[#202438]'}`}
                                      aria-label={isExpanded ? 'Collapse' : 'Expand'}
                                    >
                                      <ChevronRight className="h-3.5 w-3.5" />
                                    </button>
                                  </td>
                                  <td className="px-4 py-3 text-[#73798b] whitespace-nowrap font-medium">
                                    {record.formattedDate}
                                  </td>
                                  <td className="px-4 py-3 font-bold text-[#202438]">
                                    <div className="flex items-center gap-1.5">
                                      <span>{record.topicName}</span>
                                      {record.paperType === 'procedural' && (
                                        <span className="inline-flex items-center gap-1 rounded bg-[#eeedff] px-1.5 py-0.5 text-[10px] font-bold text-[#5555d9]">
                                          <Sparkles className="h-2.5 w-2.5" />
                                          AI Paper
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-[11px] font-normal text-[#73798b] truncate max-w-xs">
                                      {record.unitName}
                                    </div>
                                  </td>
                                  <td className="px-4 py-3 whitespace-nowrap">
                                    <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-[#202438]">
                                      {record.spaceName}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 whitespace-nowrap">
                                    <span className="text-[#5555d9] font-medium">
                                      {record.category}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 font-bold text-[#202438] whitespace-nowrap">
                                    {record.score} / {record.total}
                                  </td>
                                  <td className="px-4 py-3 whitespace-nowrap">
                                    <span
                                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold ${record.percentage >= 85
                                          ? 'bg-[#eaf5ed] text-[#31835f]'
                                          : record.percentage >= 70
                                            ? 'bg-blue-50 text-blue-700'
                                            : record.percentage >= 50
                                              ? 'bg-amber-50 text-amber-700'
                                              : 'bg-red-50 text-red-600'
                                        }`}
                                    >
                                      {record.percentage}%
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 whitespace-nowrap font-extrabold text-[#202438]">
                                    {record.grade}
                                  </td>
                                  <td className="px-4 py-3 text-center whitespace-nowrap">
                                    <span className="text-[11px] font-bold text-[#5555d9] underline hover:text-[#4343c4]">
                                      {isExpanded ? 'Hide Details' : 'View Breakdown →'}
                                    </span>
                                  </td>
                                </tr>

                                {/* Expandable Accordion Drawer with Full Subject, Topic & Diagnostic Info */}
                                {isExpanded && (
                                  <tr className="bg-gradient-to-b from-[#f8f9fe] to-[#f4f5fa] border-y border-[#5555d9]/30">
                                    <td colSpan={9} className="p-6">
                                      <div className="rounded-2xl border border-[#e2e4f0] bg-white p-6 shadow-sm space-y-6">
                                        {/* Header Banner */}
                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#e7e9ef]">
                                          <div className="space-y-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                              <span className="rounded-md bg-[#eeedff] px-2.5 py-1 text-xs font-bold text-[#5555d9]">
                                                {record.spaceName}
                                              </span>
                                              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-[#73798b]">
                                                {record.category}
                                              </span>
                                              {record.paperType && (
                                                <span className="rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                                                  {record.paperType === 'procedural'
                                                    ? 'Procedural Synthesized Exam'
                                                    : record.paperType === 'standard'
                                                      ? 'Standard Baseline Paper'
                                                      : 'Interactive Comprehension'}
                                                </span>
                                              )}
                                              {record.attemptNumber && (
                                                <span className="rounded-md bg-emerald-50 text-emerald-800 px-2 py-0.5 text-[11px] font-bold">
                                                  Attempt #{record.attemptNumber}
                                                </span>
                                              )}
                                            </div>
                                            <h4 className="text-base font-extrabold text-[#202438]">
                                              {record.topicName}
                                            </h4>
                                            <p className="text-xs text-[#73798b]">
                                              Curriculum Module: <strong className="text-[#202438]">{record.unitName}</strong> · Completed on <span className="font-semibold">{record.formattedDate}</span>
                                            </p>
                                          </div>

                                          <div className="flex items-center gap-2 shrink-0">
                                            <button
                                              type="button"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                setSelectedSpaceId(record.spaceId);
                                                setActiveTab('lesson');
                                              }}
                                              className="flex items-center gap-1.5 rounded-xl border border-[#5555d9] bg-[#eeedff] px-3.5 py-2 text-xs font-bold text-[#5555d9] hover:bg-[#5555d9] hover:text-white transition-all shadow-2xs"
                                            >
                                              <BookOpen className="h-3.5 w-3.5" />
                                              <span>Open & Review Topic</span>
                                            </button>
                                            <button
                                              type="button"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                setSelectedSpaceId(record.spaceId);
                                                setActiveTab('lesson');
                                                if (record.spaceId === '10_grammar_and_test_bank' || record.spaceId === '04_grammer_and_test_bank') {
                                                  handleGenerateFreshPaper();
                                                }
                                              }}
                                              className="flex items-center gap-1.5 rounded-xl bg-[#5555d9] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#4343c4] transition-all shadow-xs"
                                            >
                                              <RotateCcw className="h-3.5 w-3.5" />
                                              <span>Retake Assessment</span>
                                            </button>
                                          </div>
                                        </div>

                                        {/* Metrics Grid (4 Key Indicators) */}
                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                          <div className="rounded-xl border border-[#e7e9ef] bg-slate-50/60 p-4">
                                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#73798b]">
                                              Final Score
                                            </span>
                                            <div className="mt-1 flex items-baseline gap-1.5">
                                              <span className="text-2xl font-black text-[#202438]">
                                                {record.score}
                                              </span>
                                              <span className="text-xs font-bold text-[#73798b]">
                                                / {record.total} pts
                                              </span>
                                            </div>
                                          </div>

                                          <div className="rounded-xl border border-[#e7e9ef] bg-slate-50/60 p-4">
                                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#73798b]">
                                              Accuracy Percentage
                                            </span>
                                            <div className="mt-1 flex items-baseline gap-1.5">
                                              <span className={`text-2xl font-black ${record.percentage >= 80 ? 'text-[#31835f]' : record.percentage >= 60 ? 'text-blue-700' : 'text-amber-700'}`}>
                                                {record.percentage}%
                                              </span>
                                              <span className="text-[11px] font-semibold text-[#73798b]">
                                                {record.percentage >= 75 ? 'Benchmark Met' : 'Practice Needed'}
                                              </span>
                                            </div>
                                          </div>

                                          <div className="rounded-xl border border-[#e7e9ef] bg-slate-50/60 p-4">
                                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#73798b]">
                                              CEFR Grade
                                            </span>
                                            <div className="mt-1 flex items-baseline gap-1.5">
                                              <span className="text-2xl font-black text-[#5555d9]">
                                                {record.grade}
                                              </span>
                                              <span className="text-[11px] font-semibold text-[#73798b]">
                                                {record.difficulty || 'Standard'}
                                              </span>
                                            </div>
                                          </div>

                                          <div className="rounded-xl border border-[#e7e9ef] bg-slate-50/60 p-4">
                                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#73798b]">
                                              Time Duration
                                            </span>
                                            <div className="mt-1 flex items-baseline gap-1.5">
                                              <span className="text-2xl font-black text-[#202438]">
                                                {record.formattedDuration || '—'}
                                              </span>
                                              <span className="text-[11px] font-semibold text-[#73798b]">
                                                duration
                                              </span>
                                            </div>
                                          </div>
                                        </div>

                                        {/* Curricular Section Breakdown (if available) */}
                                        {record.sectionBreakdown && record.sectionBreakdown.length > 0 && (
                                          <div className="space-y-3">
                                            <h5 className="text-xs font-bold uppercase tracking-wider text-[#202438] flex items-center gap-1.5">
                                              <Target className="h-4 w-4 text-[#5555d9]" />
                                              <span>Curricular Section Diagnostics</span>
                                            </h5>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                              {record.sectionBreakdown.map((sec, sIdx) => (
                                                <div
                                                  key={sIdx}
                                                  className="rounded-xl border border-[#e7e9ef] bg-[#fbfcfd] p-3.5 space-y-2"
                                                >
                                                  <div className="flex items-center justify-between text-xs">
                                                    <span className="font-bold text-[#202438]">{sec.name}</span>
                                                    <span className="font-extrabold text-[#5555d9]">
                                                      {sec.score} / {sec.total} ({sec.percentage}%)
                                                    </span>
                                                  </div>
                                                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                                                    <div
                                                      className={`h-full transition-all rounded-full ${sec.percentage >= 80
                                                          ? 'bg-[#31835f]'
                                                          : sec.percentage >= 60
                                                            ? 'bg-blue-600'
                                                            : 'bg-amber-500'
                                                        }`}
                                                      style={{ width: `${Math.min(100, sec.percentage)}%` }}
                                                    />
                                                  </div>
                                                </div>
                                              ))}
                                            </div>
                                          </div>
                                        )}

                                        {/* Weak Areas and Remediation */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                          {/* Diagnostic Weak Areas */}
                                          <div className="rounded-xl border border-[#e7e9ef] bg-slate-50/70 p-4 space-y-2">
                                            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#73798b] flex items-center gap-1.5">
                                              <AlertCircle className="h-3.5 w-3.5 text-amber-500" />
                                              <span>Identified Weak Areas / Grammar Aspects</span>
                                            </span>
                                            {record.weakAreas && record.weakAreas.length > 0 ? (
                                              <div className="flex flex-wrap gap-1.5 pt-1">
                                                {record.weakAreas.map((w, wIdx) => (
                                                  <span
                                                    key={wIdx}
                                                    className="inline-flex items-center rounded-lg bg-red-50 border border-red-200 px-2.5 py-1 text-xs font-bold text-red-700"
                                                  >
                                                    {w}
                                                  </span>
                                                ))}
                                              </div>
                                            ) : (
                                              <div className="flex items-center gap-2 pt-1 text-xs font-bold text-[#31835f]">
                                                <CheckCircle2 className="h-4 w-4" />
                                                <span>No critical gaps detected. High proficiency across all tested items.</span>
                                              </div>
                                            )}
                                          </div>

                                          {/* Pedagogical Guidance */}
                                          <div className="rounded-xl border border-[#e7e9ef] bg-slate-50/70 p-4 space-y-2">
                                            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#73798b] flex items-center gap-1.5">
                                              <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                                              <span>Pedagogical Action & Recommendations</span>
                                            </span>
                                            <p className="text-xs text-[#202438] leading-relaxed font-medium">
                                              {record.recommendations || 'Continue scheduled syllabus exercises to maintain recall velocity and mastery.'}
                                            </p>
                                          </div>
                                        </div>

                                        {/* Teacher Evaluation & Audit Notes */}
                                        <div className="rounded-xl border border-[#e7e9ef] bg-[#fafafa] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                                          <div className="space-y-0.5">
                                            <span className="font-bold text-[#73798b] uppercase tracking-wider text-[10px]">
                                              Instructor / Institutional Evaluation
                                            </span>
                                            <p className="font-semibold text-[#202438]">
                                              {record.teacherNotes || 'Verified against institutional CEFR proficiency criteria.'}
                                            </p>
                                          </div>
                                          <div className="shrink-0 text-[11px] text-[#73798b] text-right">
                                            <div>Candidate ID: <strong className="text-[#202438]">{record.studentId}</strong></div>
                                            <div>Station: <span className="font-semibold text-[#202438]">{displaySystemNo}</span></div>
                                          </div>
                                        </div>
                                      </div>
                                    </td>
                                  </tr>
                                )}
                              </Fragment>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ) : (
                /* Standard Curriculum View: Units & Lessons List */
                <div className="space-y-3">
                  {currentSpace.units.map((unit, uIdx) => {
                    const isUnitFolder =
                      unit.type === 'folder' && unit.children && unit.children.length > 0;
                    const isExpanded = expandedUnitId === unit.id || expandedUnitId === null;

                    if (isUnitFolder) {
                      return (
                        <div
                          key={unit.id}
                          className="rounded-xl border border-[#e7e9ef] bg-[#fdfdfd] overflow-hidden"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedUnitId(expandedUnitId === unit.id ? 'none' : unit.id)
                            }
                            className="flex w-full items-center justify-between px-4 py-3 bg-[#f8f9fb] hover:bg-slate-100 transition-colors text-left"
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#5555d9] text-[11px] font-bold text-white">
                                {uIdx + 1}
                              </span>
                              <span className="text-sm font-bold text-[#202438]">
                                {unit.displayName || unit.name}
                              </span>
                              <span className="text-xs text-[#73798b]">
                                ({unit.children?.length ?? 0} lessons & exercises)
                              </span>
                            </div>
                            <ChevronDown
                              className={`h-4 w-4 text-[#73798b] transition-transform ${isExpanded ? 'rotate-180' : ''
                                }`}
                            />
                          </button>

                          {isExpanded && unit.children && (
                            <div className="p-3 grid grid-cols-1 md:grid-cols-2 gap-2">
                              {unit.children.map((child) => (
                                <div
                                  key={child.id}
                                  className="flex items-center justify-between rounded-lg border border-[#e7e9ef] bg-white p-3 hover:border-[#5555d9]/60 hover:shadow-2xs transition-all"
                                >
                                  <div className="space-y-0.5 pr-2">
                                    <div className="flex items-center gap-2">
                                      <span
                                        className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${child.type === 'exercise'
                                            ? 'bg-amber-100 text-amber-800'
                                            : 'bg-[#eeedff] text-[#5555d9]'
                                          }`}
                                      >
                                        {child.type}
                                      </span>
                                      <h4 className="text-xs font-bold text-[#202438]">
                                        {child.displayName || child.name}
                                      </h4>
                                    </div>
                                    {child.description && (
                                      <p className="text-[11px] text-[#73798b] line-clamp-1">
                                        {child.description}
                                      </p>
                                    )}
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActiveLessonTitle(child.displayName || child.name);
                                      setActiveUnitTitle(unit.displayName || unit.name);
                                      if (currentSpace.id === '10_grammar_and_test_bank') {
                                        setTenseMode('quiz');
                                      }
                                      if (currentSpace.id === '09_reading_and_listening_lab' || currentSpace.sidebarLabel === 'Reading_Listening_Lab') {
                                        if (unit.id.includes('active_listening') || unit.name.toLowerCase().includes('active')) {
                                          setRlLabMode('active_listening');
                                        } else {
                                          setRlLabMode('read_up_speed_up');
                                        }
                                      }
                                      setActiveTab('lesson');
                                    }}
                                    className="shrink-0 flex items-center gap-1 rounded-lg bg-[#5555d9] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#4343c4] transition-all"
                                  >
                                    <span>Open</span>
                                    <ArrowRight className="h-3 w-3" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    }

                    // Direct lesson or exercise item (e.g. Pre_A1 Stories, Reading, A2, Pronunciation, Grammar bank)
                    return (
                      <div
                        key={unit.id}
                        className="flex items-center justify-between rounded-xl border border-[#e7e9ef] bg-white p-4 hover:border-[#5555d9]/60 hover:shadow-2xs transition-all"
                      >
                        <div className="space-y-1 pr-4">
                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${unit.type === 'exercise'
                                  ? 'bg-amber-100 text-amber-800'
                                  : unit.type === 'resource'
                                    ? 'bg-slate-100 text-slate-700'
                                    : 'bg-[#eeedff] text-[#5555d9]'
                                }`}
                            >
                              {unit.type}
                            </span>
                            <h4 className="text-sm font-bold text-[#202438]">
                              {unit.displayName || unit.name}
                            </h4>
                          </div>
                          {unit.description && (
                            <p className="text-xs text-[#73798b] line-clamp-2">
                              {unit.description}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setActiveLessonTitle(unit.displayName || unit.name);
                            if (currentSpace.id === 'pre_a1') {
                              if (unit.id === '01_pt_reading') {
                                setPreA1Mode('sentences');
                              } else {
                                setPreA1Mode('story');
                                const matchStoryIdx = PRE_A1_STORIES.findIndex((s) =>
                                  unit.name.toLowerCase().includes(s.id.split('_')[0] ?? '')
                                );
                                if (matchStoryIdx >= 0) setSelectedStoryIdx(matchStoryIdx);
                              }
                            }
                            if (currentSpace.id === '10_grammar_and_test_bank') {
                              setTenseMode('quiz');
                            }
                            if (currentSpace.id === '09_reading_and_listening_lab' || currentSpace.sidebarLabel === 'Reading_Listening_Lab') {
                              if (unit.id.includes('active_listening') || unit.name.toLowerCase().includes('active')) {
                                setRlLabMode('active_listening');
                              } else {
                                setRlLabMode('read_up_speed_up');
                              }
                            }
                            setActiveTab('lesson');
                          }}
                          className="shrink-0 flex items-center gap-1.5 rounded-xl bg-[#5555d9] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#4343c4] transition-all"
                        >
                          <span>Start lesson</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </main>
        ) : currentSpace.id === 'pre_a1' ? (
          /* ── VIEW 2A: PRE-A1 READING BATTERY (THE TORTOISE AND THE HARE + STORIES) ── */
          <main className="flex-1 overflow-hidden p-6 flex flex-col justify-between gap-3 h-full bg-[#f8f9fb]">
            {/* Top Subheader */}
            <div className="flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setActiveTab('dashboard');
                }}
                className="flex items-center gap-2 text-xs font-semibold text-[#73798b] hover:text-[#202438] transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to dashboard
              </button>
              <div className="flex items-center gap-2 text-xs text-[#73798b]">
                <span className="flex h-2 w-2 rounded-full bg-[#31835f]" />
                <span>Pre-A1 Bilingual Reading Lab · Native Voice Read-Aloud Active</span>
              </div>
            </div>

            {/* Lesson Title Banner */}
            <div className="flex items-center justify-between rounded-xl border border-[#e7e9ef] bg-white px-5 py-2.5 shadow-2xs shrink-0">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-[#eeedff] px-2.5 py-0.5 text-[10px] font-bold text-[#5555d9]">
                    PRE-A1 · CLASSICAL READING LAB
                  </span>
                  <span className="text-xs font-medium text-[#73798b]">
                    {preA1Mode === 'story'
                      ? `Story ${activeStory.storyNumber} of ${PRE_A1_STORIES.length} · ${activeStory.title}`
                      : `${activeReadingLevel.title} · ${activeReadingLevel.rangeText}`}
                  </span>
                </div>
                <h1 className="text-base font-bold tracking-tight text-[#202438]">
                  {preA1Mode === 'story'
                    ? `${activeStory.title} (${activeStory.hindiTitle})`
                    : 'Pre-A1 Placement Diagnostic: Progressive Sentence Reading (60 Sentences)'}
                </h1>
              </div>

              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setActiveTab('dashboard');
                }}
                className="flex items-center gap-2 rounded-xl border border-[#e7e9ef] px-4 py-1.5 text-xs font-bold text-[#202438] hover:bg-slate-50 transition-colors"
              >
                <span>Save & exit</span>
              </button>
            </div>

            {/* 2-Column Pre-A1 Workspace */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 flex-1 min-h-0">
              {/* Left 2 Cols: Main Reader */}
              <div className="lg:col-span-2 rounded-2xl border border-[#e7e9ef] bg-white p-5 shadow-2xs flex flex-col justify-between min-h-0">
                {/* Mode Selector Tabs (Moral Stories vs 60 Sentences) */}
                <div className="flex items-center justify-between pb-2 shrink-0 border-b border-[#e7e9ef]">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        stopAudio();
                        setPreA1Mode('story');
                      }}
                      className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${preA1Mode === 'story'
                          ? 'bg-[#5555d9] text-white shadow-2xs'
                          : 'bg-slate-100 text-[#73798b] hover:bg-slate-200 hover:text-[#202438]'
                        }`}
                    >
                      <BookMarked className="h-3.5 w-3.5" />
                      <span>The Tortoise & the Hare Stories (5)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        stopAudio();
                        setPreA1Mode('sentences');
                      }}
                      className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${preA1Mode === 'sentences'
                          ? 'bg-[#5555d9] text-white shadow-2xs'
                          : 'bg-slate-100 text-[#73798b] hover:bg-slate-200 hover:text-[#202438]'
                        }`}
                    >
                      <Route className="h-3.5 w-3.5" />
                      <span>60 Progressive Sentences</span>
                    </button>
                  </div>

                  {/* Hindi Translation Visibility Toggle */}
                  <button
                    type="button"
                    onClick={() => setShowHindi(!showHindi)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5555d9] hover:underline"
                  >
                    {showHindi ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    <span>{showHindi ? 'Hide Hindi' : 'Show Hindi'}</span>
                  </button>
                </div>

                {/* ── SUB-MODE 1: THE TORTOISE AND THE HARE STORY READING ── */}
                {preA1Mode === 'story' ? (
                  <div className="flex-1 min-h-0 flex flex-col justify-between overflow-y-auto space-y-4 my-2 pr-1">
                    {/* Story Header */}
                    <div className="flex items-center justify-between shrink-0 bg-[#eeedff]/40 rounded-xl p-3 border border-[#5555d9]/20">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{activeStory.icon || '🐢'}</span>
                        <div>
                          <h2 className="text-base font-bold text-[#202438]">
                            {activeStory.title}
                          </h2>
                          <p className="text-xs font-semibold text-[#5555d9]">
                            {activeStory.hindiTitle}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#73798b]">
                          3 Paragraphs • Full Text
                        </span>
                      </div>
                    </div>

                    {/* Story Paragraphs with Exact Hindi Translations */}
                    <div className="space-y-3 shrink-0">
                      {activeStory.englishParagraphs.map((enPara, pIdx) => {
                        const hiPara = activeStory.hindiParagraphs[pIdx] || '';
                        const isPlayingThis = isPlayingAudio && playingParagraphIdx === pIdx;

                        return (
                          <div
                            key={pIdx}
                            className={`rounded-xl border p-4 transition-all ${isPlayingThis
                                ? 'border-[#5555d9] bg-[#eeedff]/30 shadow-xs'
                                : 'border-[#e7e9ef] bg-white hover:border-slate-300'
                              }`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-slate-100 text-[10px] font-bold text-[#73798b]">
                                {pIdx + 1}
                              </span>

                              <div className="space-y-2 flex-1">
                                {/* English Paragraph */}
                                <p className="text-sm font-semibold text-[#202438] leading-relaxed">
                                  {enPara}
                                </p>

                                {/* Hindi Paragraph (User's Exact Translation) */}
                                {showHindi && (
                                  <p className="text-xs font-medium text-amber-950 bg-amber-50/80 rounded-lg p-2.5 border border-amber-200/60 leading-relaxed font-sans">
                                    {hiPara}
                                  </p>
                                )}
                              </div>

                              {/* Play Audio Button for this paragraph */}
                              <button
                                type="button"
                                onClick={() => {
                                  if (isPlayingThis) stopAudio();
                                  else playAudio(enPara, pIdx);
                                }}
                                className="shrink-0 flex h-8 w-8 items-center justify-center rounded-full bg-[#5555d9] text-white hover:bg-[#4343c4] shadow-2xs transition-all"
                                title="Listen to paragraph audio"
                              >
                                {isPlayingThis ? (
                                  <Pause className="h-3.5 w-3.5 fill-white" />
                                ) : (
                                  <Play className="h-3.5 w-3.5 fill-white ml-0.5" />
                                )}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Moral Banner */}
                    <div className="rounded-xl border border-[#cbe8d7] bg-[#eaf5ed] p-3 flex items-center justify-between shrink-0">
                      <div className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-[#31835f]" />
                        <span className="text-xs font-bold text-[#31835f]">Moral / सीख:</span>
                        <span className="text-xs font-bold text-[#202438]">
                          “{activeStory.englishMoral}”
                        </span>
                      </div>
                      {showHindi && (
                        <span className="text-xs font-semibold text-[#31835f]">
                          ({activeStory.hindiMoral})
                        </span>
                      )}
                    </div>

                    {/* Interactive Vocabulary Chips */}
                    <div className="space-y-1.5 shrink-0">
                      <h3 className="text-xs font-bold text-[#202438]">
                        Story Vocabulary & Key Phrases ({activeStory.vocabulary.length})
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {activeStory.vocabulary.map((vocab, vIdx) => (
                          <div
                            key={vIdx}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#e7e9ef] bg-white px-2.5 py-1 text-xs shadow-2xs"
                          >
                            <span className="font-bold text-[#5555d9]">{vocab.word}</span>
                            <span className="text-[11px] text-[#73798b] font-medium">
                              = {vocab.hindi}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Interactive 5-Question Comprehension Quiz */}
                    <div className="rounded-xl border border-[#e7e9ef] bg-[#fdfdfd] p-4 space-y-3 shrink-0">
                      <div className="flex items-center justify-between border-b border-[#e7e9ef] pb-2">
                        <div className="flex items-center gap-2">
                          <HelpCircle className="h-4 w-4 text-[#5555d9]" />
                          <span className="text-xs font-bold text-[#202438]">
                            Story Comprehension Quiz — Question {storyQuizIdx + 1} of{' '}
                            {activeStory.quiz.length}
                          </span>
                        </div>
                        {storyQuizChecked && (
                          <span
                            className={`text-xs font-bold ${storyQuizSelected === activeQuizQuestion.correctIndex
                                ? 'text-[#31835f]'
                                : 'text-red-500'
                              }`}
                          >
                            {storyQuizSelected === activeQuizQuestion.correctIndex
                              ? '✓ Correct Answer!'
                              : '✕ Incorrect, review the story.'}
                          </span>
                        )}
                      </div>

                      <h4 className="text-xs font-bold text-[#202438]">
                        {activeQuizQuestion.question}
                      </h4>

                      <div className="grid grid-cols-2 gap-2">
                        {activeQuizQuestion.options.map((opt, oIdx) => {
                          const isSelected = storyQuizSelected === oIdx;
                          let style = 'border-[#e7e9ef] hover:border-slate-300 bg-white';
                          if (isSelected) {
                            if (storyQuizChecked) {
                              style =
                                oIdx === activeQuizQuestion.correctIndex
                                  ? 'border-[#31835f] bg-[#eaf5ed]'
                                  : 'border-red-500 bg-red-50';
                            } else {
                              style = 'border-[#5555d9] bg-[#eeedff]/40 shadow-xs';
                            }
                          }

                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => {
                                setStoryQuizSelected(oIdx);
                                setStoryQuizChecked(false);
                              }}
                              className={`flex items-center gap-2 rounded-xl border-2 p-2.5 text-left transition-all ${style}`}
                            >
                              <span
                                className={`flex h-5 w-5 items-center justify-center rounded-md text-[10px] font-bold ${isSelected
                                    ? 'bg-[#5555d9] text-white'
                                    : 'bg-slate-100 text-[#73798b]'
                                  }`}
                              >
                                {String.fromCharCode(65 + oIdx)}
                              </span>
                              <span className="text-xs font-medium text-[#202438]">{opt}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Explanation if checked */}
                      {storyQuizChecked && (
                        <p className="text-[11px] text-[#73798b] bg-slate-50 p-2 rounded-lg border border-[#e7e9ef]">
                          <span className="font-bold">Explanation: </span>
                          {activeQuizQuestion.explanation}
                        </p>
                      )}

                      {/* Quiz Navigation */}
                      <div className="flex items-center justify-between pt-1">
                        <button
                          type="button"
                          disabled={storyQuizIdx === 0}
                          onClick={() => {
                            setStoryQuizIdx((prev) => prev - 1);
                            setStoryQuizChecked(false);
                            setStoryQuizSelected(null);
                          }}
                          className="text-xs font-semibold text-[#73798b] hover:text-[#202438] disabled:opacity-30"
                        >
                          ← Previous Question
                        </button>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={storyQuizSelected === null}
                            onClick={handleCheckStoryAnswer}
                            className="rounded-lg border border-[#5555d9] text-[#5555d9] px-3 py-1.5 text-xs font-bold hover:bg-[#eeedff] disabled:opacity-40"
                          >
                            Check Answer
                          </button>

                          <button
                            type="button"
                            disabled={storyQuizIdx >= activeStory.quiz.length - 1}
                            onClick={() => {
                              setStoryQuizIdx((prev) => prev + 1);
                              setStoryQuizChecked(false);
                              setStoryQuizSelected(null);
                            }}
                            className="rounded-lg bg-[#5555d9] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#4343c4] disabled:opacity-30"
                          >
                            Next Question →
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* ── SUB-MODE 2: 60 PROGRESSIVE BILINGUAL SENTENCES ── */
                  <div className="flex-1 min-h-0 flex flex-col justify-between space-y-3 my-2">
                    {/* Level Tabs */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 shrink-0 border-b border-[#e7e9ef]">
                      {SENTENCE_READING_DATA.SENTENCE_READING_LEVELS.map((lvl, idx) => (
                        <button
                          key={lvl.levelId}
                          type="button"
                          onClick={() => {
                            stopAudio();
                            setPreA1LevelIdx(idx);
                            setPreA1SentenceIdx(0);
                            setPreA1Checked(false);
                            setPreA1SelectedOption(null);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${preA1LevelIdx === idx
                              ? 'bg-[#5555d9] text-white shadow-2xs'
                              : 'bg-slate-100 text-[#73798b] hover:bg-slate-200 hover:text-[#202438]'
                            }`}
                        >
                          {lvl.shortName} ({lvl.sentences.length})
                        </button>
                      ))}
                    </div>

                    {/* Sentence Stepper Header */}
                    <div className="flex items-center justify-between text-xs font-bold shrink-0 pt-1">
                      <div className="flex items-center gap-2 text-[#5555d9]">
                        <BookOpen className="h-4 w-4" />
                        <span>
                          {activeReadingLevel.title.toUpperCase()} · SENTENCE{' '}
                          {preA1SentenceIdx + 1} OF {activeReadingLevel.sentences.length}
                        </span>
                      </div>
                      <span className="rounded-full bg-[#f8f9fb] px-2.5 py-0.5 text-[11px] font-semibold text-[#73798b] border border-[#e7e9ef]">
                        Overall: Sentence #{activeSentence.id} of 60
                      </span>
                    </div>

                    {/* Segmented Progress Bar */}
                    <div className="grid grid-flow-col auto-cols-fr gap-1 shrink-0">
                      {activeReadingLevel.sentences.map((_, i) => (
                        <div
                          key={i}
                          className={`h-1.5 rounded-full transition-all ${i < preA1SentenceIdx
                              ? 'bg-[#31835f]'
                              : i === preA1SentenceIdx
                                ? 'bg-[#5555d9]'
                                : 'bg-[#e7e9ef]'
                            }`}
                        />
                      ))}
                    </div>

                    {/* Active Sentence Display Box */}
                    <div className="rounded-2xl border-2 border-[#5555d9]/30 bg-gradient-to-br from-white via-white to-[#eeedff]/30 p-5 text-center shadow-xs space-y-2 shrink-0">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5555d9]">
                        ENGLISH SENTENCE • READ ALOUD
                      </span>
                      <h2 className="text-2xl font-bold tracking-tight text-[#202438] leading-snug">
                        “{activeSentence.en}”
                      </h2>

                      {/* Hindi Translation Display */}
                      <div className="pt-1 flex flex-col items-center gap-1.5">
                        {showHindi && (
                          <div className="inline-flex items-center gap-2 rounded-xl bg-amber-50/80 px-4 py-2 border border-amber-200/80">
                            <span className="text-xs font-bold text-amber-800">हिंदी अनुवाद:</span>
                            <span className="text-base font-semibold text-amber-950 font-sans">
                              {activeSentence.hi}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Audio Player */}
                    <div className="rounded-xl border border-[#e7e9ef] bg-[#f8f9fb] p-3 space-y-2 shrink-0">
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => {
                            if (isPlayingAudio) stopAudio();
                            else playAudio(activeSentence.en);
                          }}
                          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#5555d9] text-white shadow-2xs hover:bg-[#4444c4] transition-all shrink-0"
                        >
                          {isPlayingAudio ? (
                            <Pause className="h-4 w-4 fill-white" />
                          ) : (
                            <Play className="h-4 w-4 fill-white ml-0.5" />
                          )}
                        </button>

                        <div className="flex-1 space-y-1">
                          <div className="flex justify-between text-xs font-semibold text-[#73798b]">
                            <span>
                              {isPlayingAudio ? 'Speaking native model audio...' : 'Native voice ready'}
                            </span>
                            <span>0:03</span>
                          </div>
                          <div className="flex h-5 items-center gap-[2px]">
                            {[
                              40, 65, 30, 85, 95, 60, 45, 90, 100, 75, 50, 80, 65, 90, 85, 70, 95,
                              60, 40, 75, 90, 100, 80, 60, 45, 70, 85, 90, 75, 60, 40, 55, 70,
                              85, 65, 50, 40, 30, 45, 60, 50, 40, 30, 20,
                            ].map((height, i) => (
                              <div
                                key={i}
                                className={`flex-1 rounded-full transition-all ${isPlayingAudio && i % 2 === 0
                                    ? 'bg-[#5555d9]'
                                    : 'bg-[#e7e9ef]'
                                  }`}
                                style={{ height: `${height}%` }}
                              />
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setAudioSpeed(
                                audioSpeed === '1×' ? '0.75×' : audioSpeed === '0.75×' ? '1.25×' : '1×',
                              )
                            }
                            className="rounded-lg border border-[#e7e9ef] bg-white px-2 py-1 text-xs font-bold text-[#202438] hover:bg-slate-100"
                          >
                            {audioSpeed}
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsMuted(!isMuted)}
                            className="rounded-lg p-1.5 text-[#73798b] hover:bg-slate-200"
                          >
                            {isMuted ? (
                              <VolumeX className="h-4 w-4" />
                            ) : (
                              <Volume2 className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Comprehension Drill */}
                    <div className="space-y-1.5 shrink-0">
                      <div className="flex items-center justify-between text-xs font-bold text-[#202438]">
                        <span>Comprehension Check: Select the matching Hindi translation</span>
                        {preA1Checked && (
                          <span
                            className={`text-xs font-bold ${preA1SelectedOption === activeSentence.id
                                ? 'text-[#31835f]'
                                : 'text-red-500'
                              }`}
                          >
                            {preA1SelectedOption === activeSentence.id
                              ? '✓ Correct Translation!'
                              : '✕ Try again'}
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {preA1Options.map((opt, oIdx) => {
                          const isSelected = preA1SelectedOption === opt.id;
                          let style = 'border-[#e7e9ef] hover:border-slate-300 bg-white';
                          if (isSelected) {
                            if (preA1Checked) {
                              style = opt.correct
                                ? 'border-[#31835f] bg-[#eaf5ed]'
                                : 'border-red-500 bg-red-50';
                            } else {
                              style = 'border-[#5555d9] bg-[#eeedff]/40 shadow-xs';
                            }
                          }

                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                setPreA1SelectedOption(opt.id);
                                setPreA1Checked(false);
                              }}
                              className={`flex items-center gap-2.5 rounded-xl border-2 p-2.5 text-left transition-all ${style}`}
                            >
                              <span
                                className={`flex h-5 w-5 items-center justify-center rounded-md text-[10px] font-bold ${isSelected
                                    ? 'bg-[#5555d9] text-white'
                                    : 'bg-slate-100 text-[#73798b]'
                                  }`}
                              >
                                {String.fromCharCode(65 + oIdx)}
                              </span>
                              <span className="text-xs font-medium text-[#202438] truncate">
                                {opt.text}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Sentence Stepper Controls */}
                    <div className="flex items-center justify-between border-t border-[#e7e9ef] pt-2 shrink-0">
                      <button
                        type="button"
                        disabled={preA1LevelIdx === 0 && preA1SentenceIdx === 0}
                        onClick={handlePrevSentence}
                        className="flex items-center gap-1.5 rounded-xl border border-[#e7e9ef] px-4 py-2 text-xs font-bold text-[#202438] hover:bg-slate-100 disabled:opacity-40 transition-all"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Previous sentence</span>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={preA1SelectedOption === null}
                          onClick={() => setPreA1Checked(true)}
                          className="rounded-xl border border-[#5555d9] text-[#5555d9] px-4 py-2 text-xs font-bold hover:bg-[#eeedff] disabled:opacity-40 transition-all"
                        >
                          Check translation
                        </button>

                        <button
                          type="button"
                          onClick={handleNextSentence}
                          className="flex items-center gap-1.5 rounded-xl bg-[#5555d9] px-5 py-2 text-xs font-bold text-white shadow-2xs hover:bg-[#4343c4] transition-all"
                        >
                          <span>
                            {preA1SentenceIdx < activeReadingLevel.sentences.length - 1
                              ? 'Next sentence'
                              : 'Next level'}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Right 1 Col: Pre-A1 Companion Panel */}
              <div className="flex flex-col justify-between gap-3 min-h-0">
                {/* 5 Classical Stories Selection Card */}
                <div className="rounded-2xl border border-[#e7e9ef] bg-white p-4 space-y-2 shrink-0 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-[#202438]">
                      5 Classical Moral Stories
                    </h3>
                    <span className="text-[10px] font-bold text-[#5555d9]">Pre-A1 Reading</span>
                  </div>

                  <div className="space-y-1.5">
                    {PRE_A1_STORIES.map((story, sIdx) => (
                      <button
                        key={story.id}
                        type="button"
                        onClick={() => {
                          stopAudio();
                          setSelectedStoryIdx(sIdx);
                          setPreA1Mode('story');
                          setStoryQuizIdx(0);
                          setStoryQuizChecked(false);
                          setStoryQuizSelected(null);
                        }}
                        className={`flex w-full items-center justify-between text-left p-2.5 rounded-xl border text-xs transition-all ${preA1Mode === 'story' && selectedStoryIdx === sIdx
                            ? 'border-[#5555d9] bg-[#eeedff]/60 font-bold text-[#5555d9]'
                            : 'border-[#e7e9ef] hover:bg-slate-50 text-[#202438]'
                          }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-base">{story.icon}</span>
                          <div>
                            <div className="font-bold leading-tight">{story.title}</div>
                            <div className="text-[10px] text-[#73798b] font-normal">
                              {story.hindiTitle}
                            </div>
                          </div>
                        </div>
                        {selectedStoryIdx === sIdx && preA1Mode === 'story' ? (
                          <Play className="h-3 w-3 fill-[#5555d9] shrink-0" />
                        ) : (
                          <span className="text-[10px] text-[#73798b] shrink-0">
                            3 paras
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Verified Placement Score Card from Database */}
                <div className="rounded-2xl border border-[#cbe8d7] bg-[#eaf5ed] p-3.5 space-y-2 shrink-0 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#31835f]">
                      <Award className="h-4 w-4" />
                      <span>Diagnostic Score on Record</span>
                    </div>
                    <span className="rounded-full bg-[#31835f] text-white px-2 py-0.5 text-[10px] font-extrabold">
                      90% • Grade A
                    </span>
                  </div>
                  <div className="text-xs text-[#202438] space-y-1">
                    <div className="font-bold">Score: 18 / 20 correct</div>
                    <p className="text-[11px] text-[#31835f]/90 leading-snug">
                      “Solid placement baseline demonstrating strong readiness for A2/B1 curriculum.”
                    </p>
                  </div>
                </div>

                {/* Pre-A1 Study Notebook */}
                <div className="rounded-2xl border border-[#e7e9ef] bg-white p-4 flex flex-col justify-between flex-1 min-h-0 shadow-2xs">
                  <div className="flex items-center justify-between shrink-0 pb-1">
                    <h3 className="text-xs font-bold text-[#202438]">My notebook</h3>
                    <button
                      type="button"
                      onClick={() => setIsAddingNote(true)}
                      className="flex items-center gap-1 text-xs font-bold text-[#5555d9] hover:underline"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add note</span>
                    </button>
                  </div>

                  <div className="flex-1 min-h-0 overflow-y-auto space-y-1.5 my-1 pr-1">
                    {notes.map((note, i) => (
                      <div
                        key={i}
                        className="rounded-lg bg-slate-50 p-2 text-xs text-[#202438] border border-[#e7e9ef]/60"
                      >
                        {note}
                      </div>
                    ))}
                    {isAddingNote && (
                      <div className="space-y-1.5">
                        <textarea
                          value={newNote}
                          onChange={(e) => setNewNote(e.target.value)}
                          placeholder="Type study note..."
                          className="w-full rounded-md border border-[#5555d9] p-2 text-xs outline-hidden resize-none"
                          rows={2}
                          autoFocus
                        />
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setIsAddingNote(false)}
                            className="rounded px-2.5 py-1 text-xs text-slate-500"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (newNote.trim()) {
                                setNotes([...notes, newNote.trim()]);
                                setNewNote('');
                                setIsAddingNote(false);
                              }
                            }}
                            className="rounded bg-[#5555d9] px-2.5 py-1 text-xs font-bold text-white"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </main>
        ) : currentSpace.id === '10_grammar_and_test_bank' ? (
          /* ── VIEW 2C: TENSE-WISE QUIZZES & 12 TENSES MASTERCLASS (DATABASE + PROCEDURAL ENGINE) ── */
          <main className="flex-1 overflow-hidden p-6 flex flex-col justify-between gap-3 h-full bg-[#f8f9fb] relative">
            {/* Top Subheader */}
            <div className="flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setActiveTab('dashboard');
                }}
                className="flex items-center gap-2 text-xs font-semibold text-[#73798b] hover:text-[#202438] transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Return to Grammar Hub</span>
              </button>

              {/* Mode Switcher Tabs */}
              <div className="flex items-center rounded-xl bg-white p-1 border border-[#e7e9ef] shadow-2xs">
                <button
                  type="button"
                  onClick={() => {
                    stopAudio();
                    setTenseMode('quiz');
                  }}
                  className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${tenseMode === 'quiz'
                      ? 'bg-[#5555d9] text-white shadow-xs'
                      : 'text-[#73798b] hover:text-[#202438]'
                    }`}
                >
                  <BookCheck className="h-3.5 w-3.5" />
                  <span>
                    {isTestSubmitted
                      ? `Review Exam (${examEvaluation.score}/50)`
                      : `Diagnostic Exam (50 Qs)`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopAudio();
                    setTenseMode('guide');
                  }}
                  className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${tenseMode === 'guide'
                      ? 'bg-[#5555d9] text-white shadow-xs'
                      : 'text-[#73798b] hover:text-[#202438]'
                    }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>12 Tenses Masterclass</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopAudio();
                    setTenseMode('summary');
                  }}
                  className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${tenseMode === 'summary'
                      ? 'bg-[#5555d9] text-white shadow-xs'
                      : 'text-[#73798b] hover:text-[#202438]'
                    }`}
                >
                  <Award className="h-3.5 w-3.5" />
                  <span>
                    {isTestSubmitted
                      ? `Score: ${examEvaluation.score}/50 (${examEvaluation.percentage}%)`
                      : `Progress (${examEvaluation.answeredCount}/50)`}
                  </span>
                </button>
              </div>

              {/* Timer & Header Action Controls */}
              <div className="flex items-center gap-3">
                {/* Finish Test Header Button (Active when exam is ongoing) */}
                {!isTestSubmitted ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (examEvaluation.unansweredCount > 0) {
                        setShowFinishConfirmModal(true);
                      } else {
                        handleFinishTest();
                      }
                    }}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 shadow-xs transition-all"
                    title="Finish exam and lock answers"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Finish Test</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleGenerateFreshPaper}
                    className="flex items-center gap-1.5 rounded-xl bg-[#5555d9] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#4343c4] shadow-xs transition-all"
                    title="Synthesize 50 brand-new procedural questions"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Fresh 50 Qs Paper</span>
                  </button>
                )}

                {/* Wall-Clock Continuous Timer */}
                <div
                  className={`flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-bold border transition-colors ${isTestSubmitted
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200 shadow-2xs'
                      : tenseTimerSeconds < 300
                        ? 'bg-red-50 text-red-600 border-red-200 animate-pulse'
                        : 'bg-white text-[#202438] border-[#e7e9ef] shadow-2xs'
                    }`}
                >
                  <Clock3 className="h-3.5 w-3.5 text-[#5555d9]" />
                  <span>
                    {isTestSubmitted ? 'Finished' : formatTenseTimer(tenseTimerSeconds)}
                  </span>
                  {!isTestSubmitted && (
                    <button
                      type="button"
                      onClick={() => {
                        if (tenseTimerActive) {
                          setTenseTimerActive(false);
                        } else {
                          setTargetEndTime(Date.now() + tenseTimerSeconds * 1000);
                          setTenseTimerActive(true);
                        }
                      }}
                      className="ml-1 text-[#73798b] hover:text-[#202438]"
                      title={tenseTimerActive ? 'Pause timer' : 'Resume timer'}
                    >
                      {tenseTimerActive ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                    </button>
                  )}
                </div>

                <div className="hidden sm:flex items-center gap-1.5 rounded-xl border border-[#e7e9ef] bg-white px-3 py-1.5 text-xs font-bold text-[#202438] shadow-2xs">
                  <Target className="h-3.5 w-3.5 text-[#5555d9]" />
                  <span>Pass: 30/50</span>
                </div>
              </div>
            </div>

            {/* ── SUB-VIEW A: EXAM / REVIEW WORKSPACE ───────────────────────── */}
            {tenseMode === 'quiz' ? (
              <div className="flex-1 min-h-0 flex flex-col gap-3 overflow-hidden">
                {/* Review Mode Banner (Visible only after test is finished) */}
                {isTestSubmitted && (
                  <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-2.5 text-xs shrink-0 shadow-2xs">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-600 text-white font-extrabold text-[11px]">
                        ✓
                      </span>
                      <div>
                        <span className="font-bold text-emerald-950">
                          Review Mode: Attempt #{tenseAttemptCount} ({currentPaperType === 'procedural' ? 'Procedural Exam Paper' : 'Standard Diagnostic Paper'})
                        </span>
                        <span className="ml-2 text-emerald-800">
                          Final Score:{' '}
                          <strong className="text-emerald-950">
                            {examEvaluation.score} / 50 ({examEvaluation.percentage}%)
                          </strong>
                          {' '}— {examEvaluation.isPassing ? 'Benchmark Achieved' : 'Needs Practice'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setTenseMode('summary')}
                        className="rounded-lg border border-emerald-300 bg-white px-3 py-1 text-xs font-bold text-emerald-900 hover:bg-emerald-100/50 transition-colors"
                      >
                        Score Breakdown
                      </button>
                      <button
                        type="button"
                        onClick={handleGenerateFreshPaper}
                        className="flex items-center gap-1.5 rounded-lg bg-[#5555d9] px-3 py-1 text-xs font-bold text-white hover:bg-[#4343c4] shadow-xs transition-all"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Generate Fresh 50 Questions</span>
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex-1 min-h-0 flex gap-4 overflow-hidden">
                  {/* ── LEFT: QUESTION & ANSWER PANEL (70%) ───────────────────── */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between overflow-hidden bg-white rounded-2xl border border-[#e7e9ef] p-6 shadow-2xs">
                    {/* Section Title & Progress Bar */}
                    <div className="space-y-2 shrink-0 pb-3 border-b border-[#e7e9ef]">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-[#eeedff] px-2.5 py-0.5 text-[11px] font-bold text-[#5555d9]">
                            {currentTenseQuestion.section}
                          </span>
                          <span className="text-xs text-[#73798b]">
                            Question {currentTenseQuestion.number} of {totalTenseQuestions}
                          </span>
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-[#73798b]">
                            Attempt #{tenseAttemptCount} · {currentPaperType}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#73798b]">
                          <span>
                            Answered:{' '}
                            <strong className="text-[#202438]">
                              {examEvaluation.answeredCount}
                            </strong>{' '}
                            / 50
                          </span>
                        </div>
                      </div>

                      {/* Progress track */}
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#5555d9] transition-all duration-300"
                          style={{ width: `${((tenseCurrentQIdx + 1) / totalTenseQuestions) * 100}%` }}
                        />
                      </div>
                    </div>

                    {/* Scrollable Question Content */}
                    <div className="flex-1 min-h-0 overflow-y-auto py-4 space-y-5 pr-1">
                      {/* Prompt Box */}
                      <div className="flex items-start justify-between gap-4 bg-[#f8f9fb] p-5 rounded-xl border border-[#e7e9ef]">
                        <div className="space-y-1">
                          <span className="text-[11px] font-bold text-[#5555d9] uppercase tracking-wider">
                            Fill in the blank with the correct verb form
                          </span>
                          <h3 className="text-xl font-bold text-[#202438] leading-relaxed">
                            Q{currentTenseQuestion.number}. {currentTenseQuestion.question}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => playAudio(currentTenseQuestion.question.replace(/_{2,}/g, 'blank'))}
                          className="shrink-0 flex items-center justify-center h-10 w-10 rounded-xl bg-white border border-[#e7e9ef] text-[#5555d9] hover:bg-[#eeedff] hover:border-[#5555d9]/40 transition-colors shadow-2xs"
                          title="Listen to question"
                        >
                          <Volume2 className="h-5 w-5" />
                        </button>
                      </div>

                      {/* 4 Options Grid */}
                      <div className="space-y-2.5">
                        <div className="text-xs font-bold uppercase tracking-wider text-[#73798b]">
                          Choose the correct option:
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {currentTenseQuestion.options.map((opt, optIdx) => {
                            const letter = String.fromCharCode(65 + optIdx);
                            const isSelected = tenseSelectedAnswers[tenseCurrentQIdx] === opt;
                            const isCorrectOption = optIdx === currentTenseQuestion.correctIndex;

                            let cardStyle =
                              'border-[#e7e9ef] bg-white text-[#202438] hover:border-[#5555d9]/60 hover:bg-slate-50/50';
                            let badgeStyle = 'bg-slate-100 text-slate-700';

                            if (!isTestSubmitted) {
                              // During active exam: only show user selection, no right/wrong indicators
                              if (isSelected) {
                                cardStyle =
                                  'border-[#5555d9] bg-[#eeedff]/50 text-[#5555d9] shadow-2xs ring-2 ring-[#5555d9]/30';
                                badgeStyle = 'bg-[#5555d9] text-white';
                              }
                            } else {
                              // After test finished: show exact correct and wrong indicators
                              if (isCorrectOption) {
                                cardStyle = 'border-emerald-500 bg-emerald-50/80 text-emerald-950 shadow-2xs ring-1 ring-emerald-400';
                                badgeStyle = 'bg-emerald-600 text-white';
                              } else if (isSelected && !isCorrectOption) {
                                cardStyle = 'border-rose-400 bg-rose-50/80 text-rose-950 shadow-2xs';
                                badgeStyle = 'bg-rose-500 text-white';
                              } else {
                                cardStyle = 'border-slate-200 bg-slate-50/40 text-slate-400 opacity-70';
                                badgeStyle = 'bg-slate-100 text-slate-400';
                              }
                            }

                            return (
                              <button
                                key={opt}
                                type="button"
                                disabled={isTestSubmitted}
                                onClick={() => {
                                  if (!isTestSubmitted) {
                                    setTenseSelectedAnswers((prev) => ({
                                      ...prev,
                                      [tenseCurrentQIdx]: opt,
                                    }));
                                  }
                                }}
                                className={`flex items-center gap-3.5 p-4 rounded-xl border text-left transition-all ${cardStyle} ${isTestSubmitted ? 'cursor-default' : 'cursor-pointer'
                                  }`}
                              >
                                <span
                                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${badgeStyle}`}
                                >
                                  {letter}
                                </span>
                                <span className="flex-1 text-sm font-bold">{opt}</span>

                                {!isTestSubmitted && isSelected && (
                                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#5555d9] text-white text-[10px] font-bold">
                                    ✓
                                  </span>
                                )}

                                {isTestSubmitted && isCorrectOption && (
                                  <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                                    <span className="hidden sm:inline">Correct Answer</span>
                                  </span>
                                )}

                                {isTestSubmitted && isSelected && !isCorrectOption && (
                                  <span className="flex items-center gap-1 text-[11px] font-bold text-rose-600">
                                    <XCircle className="h-5 w-5 text-rose-500 shrink-0" />
                                    <span className="hidden sm:inline">Your Choice</span>
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Explanation Box (VISIBLE ONLY AFTER FINISH BUTTON CLICKED) */}
                      {isTestSubmitted && (
                        <div
                          className={`rounded-xl p-4 border transition-all ${tenseSelectedAnswers[tenseCurrentQIdx] ===
                              currentTenseQuestion.options[currentTenseQuestion.correctIndex]
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                              : 'bg-amber-50 border-amber-200 text-amber-950'
                            }`}
                        >
                          <div className="flex items-center gap-2 mb-1.5 font-bold text-sm">
                            {tenseSelectedAnswers[tenseCurrentQIdx] ===
                              currentTenseQuestion.options[currentTenseQuestion.correctIndex] ? (
                              <>
                                <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600" />
                                <span>Correct! You selected the right verb form.</span>
                              </>
                            ) : (
                              <>
                                <XCircle className="h-4.5 w-4.5 text-rose-500" />
                                <span>
                                  {tenseSelectedAnswers[tenseCurrentQIdx]
                                    ? `Incorrect. Correct answer is Option ${currentTenseQuestion.correctAnswer}: `
                                    : `Skipped. Correct answer is Option ${currentTenseQuestion.correctAnswer}: `}
                                  <strong>
                                    {currentTenseQuestion.options[currentTenseQuestion.correctIndex]}
                                  </strong>
                                </span>
                              </>
                            )}
                          </div>
                          <p className="text-xs leading-relaxed opacity-90 pl-6">
                            {currentTenseQuestion.explanation}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Navigation Action Footer */}
                    <div className="shrink-0 pt-4 border-t border-[#e7e9ef] flex items-center justify-between">
                      <button
                        type="button"
                        disabled={tenseCurrentQIdx === 0}
                        onClick={() => {
                          stopAudio();
                          if (tenseCurrentQIdx > 0) setTenseCurrentQIdx(tenseCurrentQIdx - 1);
                        }}
                        className="flex items-center gap-2 rounded-xl border border-[#e7e9ef] bg-white px-4 py-2 text-xs font-bold text-[#202438] hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-all shadow-2xs"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Previous</span>
                      </button>

                      <div className="flex items-center gap-3">
                        {/* Prominent Finish Button in Footer during active test */}
                        {!isTestSubmitted ? (
                          <button
                            type="button"
                            onClick={() => {
                              if (examEvaluation.unansweredCount > 0) {
                                setShowFinishConfirmModal(true);
                              } else {
                                handleFinishTest();
                              }
                            }}
                            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-xs transition-all"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Finish Test ({examEvaluation.answeredCount}/50)</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={handleGenerateFreshPaper}
                            className="flex items-center gap-2 rounded-xl border border-[#5555d9] bg-[#eeedff] px-4 py-2 text-xs font-bold text-[#5555d9] hover:bg-[#5555d9] hover:text-white transition-all shadow-2xs"
                          >
                            <Sparkles className="h-4 w-4" />
                            <span>Generate Fresh Paper</span>
                          </button>
                        )}

                        {tenseCurrentQIdx < totalTenseQuestions - 1 ? (
                          <button
                            type="button"
                            onClick={() => {
                              stopAudio();
                              setTenseCurrentQIdx(tenseCurrentQIdx + 1);
                            }}
                            className="flex items-center gap-2 rounded-xl bg-[#202438] px-5 py-2 text-xs font-bold text-white hover:bg-black transition-all shadow-xs"
                          >
                            <span>Next</span>
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        ) : !isTestSubmitted ? (
                          <button
                            type="button"
                            onClick={() => setShowFinishConfirmModal(true)}
                            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition-all shadow-xs"
                          >
                            <span>Finish Test</span>
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              stopAudio();
                              setTenseMode('summary');
                            }}
                            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition-all shadow-xs"
                          >
                            <span>View Score Summary</span>
                            <Award className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* ── RIGHT: 50 QUESTIONS JUMP GRID & ACTION CONTROLS (~320px) ───── */}
                  <div className="w-80 shrink-0 flex flex-col justify-between overflow-hidden bg-white rounded-2xl border border-[#e7e9ef] p-4 shadow-2xs">
                    <div className="flex-1 min-h-0 flex flex-col">
                      {/* Header */}
                      <div className="flex items-center justify-between pb-2.5 border-b border-[#e7e9ef]">
                        <h4 className="text-xs font-bold text-[#202438] uppercase tracking-wider">
                          Question Navigator
                        </h4>
                        <span className="text-[11px] font-semibold text-[#73798b]">
                          {isTestSubmitted
                            ? `${examEvaluation.score} / 50 Correct`
                            : `${examEvaluation.answeredCount} / 50 Answered`}
                        </span>
                      </div>

                      {/* Section Filters */}
                      <div className="grid grid-cols-5 gap-1 py-2.5">
                        {[
                          { id: 'all', label: 'All' },
                          { id: 'section_a', label: 'Sec A' },
                          { id: 'section_b', label: 'Sec B' },
                          { id: 'section_c', label: 'Sec C' },
                          { id: 'section_d', label: 'Sec D' },
                        ].map((sec) => (
                          <button
                            key={sec.id}
                            type="button"
                            onClick={() => setTenseSectionFilter(sec.id as any)}
                            className={`rounded-lg py-1 text-[11px] font-bold transition-all text-center ${tenseSectionFilter === sec.id
                                ? 'bg-[#5555d9] text-white shadow-2xs'
                                : 'bg-slate-100 text-[#73798b] hover:bg-slate-200'
                              }`}
                          >
                            {sec.label}
                          </button>
                        ))}
                      </div>

                      {/* 50-Item Quick Jump Grid */}
                      <div className="flex-1 min-h-0 overflow-y-auto pr-1">
                        <div className="grid grid-cols-5 gap-1.5">
                          {filteredTenseQuestions.map((q) => {
                            const idx = q.id - 1;
                            const isCurrent = idx === tenseCurrentQIdx;
                            const selected = tenseSelectedAnswers[idx];
                            const isCorrect = selected === q.options[q.correctIndex];

                            let btnStyle = 'bg-slate-50 text-slate-700 border-slate-200/80 hover:bg-slate-100';

                            if (!isTestSubmitted) {
                              // During active exam: highlight answered vs unanswered
                              if (selected !== undefined && selected.trim() !== '') {
                                btnStyle = 'bg-[#eeedff] text-[#5555d9] font-bold border-[#5555d9]/60 shadow-2xs';
                              }
                            } else {
                              // After exam submission: show correct (green) vs incorrect (red)
                              if (selected !== undefined && selected.trim() !== '') {
                                btnStyle = isCorrect
                                  ? 'bg-emerald-500 text-white font-bold border-emerald-600'
                                  : 'bg-rose-500 text-white font-bold border-rose-600';
                              } else {
                                btnStyle = 'bg-slate-100 text-slate-400 border-slate-200';
                              }
                            }

                            return (
                              <button
                                key={q.id}
                                type="button"
                                onClick={() => {
                                  stopAudio();
                                  setTenseCurrentQIdx(idx);
                                }}
                                className={`h-9 rounded-lg border text-xs font-bold transition-all flex items-center justify-center ${btnStyle} ${isCurrent ? 'ring-2 ring-[#5555d9] ring-offset-1 scale-105 shadow-xs z-10' : ''
                                  }`}
                                title={`Q${q.number}: ${q.question}`}
                              >
                                {q.number}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Navigator Footer Controls */}
                    <div className="shrink-0 pt-3 border-t border-[#e7e9ef] space-y-2">
                      <div className="flex items-center justify-between text-xs font-medium text-[#73798b] px-1">
                        {isTestSubmitted ? (
                          <>
                            <span className="flex items-center gap-1.5">
                              <span className="h-2 w-2 rounded-full bg-emerald-500" />
                              Correct: <strong className="text-[#202438]">{examEvaluation.score}</strong>
                            </span>
                            <span className="flex items-center gap-1.5">
                              <span className="h-2 w-2 rounded-full bg-rose-500" />
                              Wrong: <strong className="text-[#202438]">{50 - examEvaluation.score - examEvaluation.unansweredCount}</strong>
                            </span>
                            <span className="flex items-center gap-1.5">
                              <span className="h-2 w-2 rounded-full bg-slate-300" />
                              Skipped: <strong className="text-[#202438]">{examEvaluation.unansweredCount}</strong>
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="flex items-center gap-1.5">
                              <span className="h-2.5 w-2.5 rounded-full bg-[#5555d9]" />
                              Answered: <strong className="text-[#202438]">{examEvaluation.answeredCount}</strong>
                            </span>
                            <span className="flex items-center gap-1.5">
                              <span className="h-2.5 w-2.5 rounded-full bg-slate-200 border border-slate-300" />
                              Remaining: <strong className="text-[#202438]">{examEvaluation.unansweredCount}</strong>
                            </span>
                          </>
                        )}
                      </div>

                      {/* Primary Finish Button in Navigator Sidebar */}
                      {!isTestSubmitted ? (
                        <button
                          type="button"
                          onClick={() => {
                            if (examEvaluation.unansweredCount > 0) {
                              setShowFinishConfirmModal(true);
                            } else {
                              handleFinishTest();
                            }
                          }}
                          className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 shadow-xs transition-all"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Finish & View Score</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleGenerateFreshPaper}
                          className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#5555d9] py-2.5 text-xs font-bold text-white hover:bg-[#4343c4] shadow-xs transition-all"
                        >
                          <Sparkles className="h-4 w-4" />
                          <span>Generate Fresh Paper</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          stopAudio();
                          setTenseMode('guide');
                        }}
                        className="w-full flex items-center justify-center gap-2 rounded-xl border border-[#e7e9ef] bg-slate-50 py-2 text-xs font-bold text-[#202438] hover:bg-slate-100 transition-colors shadow-2xs"
                      >
                        <BookOpen className="h-3.5 w-3.5 text-[#5555d9]" />
                        <span>12 Tenses Reference Guide</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : tenseMode === 'guide' ? (
              /* ── SUB-VIEW B: 12 TENSES MASTERCLASS REFERENCE ───────────────────────── */
              <div className="flex-1 min-h-0 flex gap-4 overflow-hidden">
                {/* Left: 12 Tenses Navigation Accordion (280px) */}
                <div className="w-72 shrink-0 flex flex-col justify-between overflow-hidden bg-white rounded-2xl border border-[#e7e9ef] p-3 shadow-2xs">
                  <div className="flex items-center justify-between pb-2 px-1 border-b border-[#e7e9ef]">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#73798b]">
                      12 English Tenses
                    </span>
                    <span className="rounded-full bg-[#eeedff] px-2 py-0.5 text-[10px] font-bold text-[#5555d9]">
                      12 Modules
                    </span>
                  </div>

                  <div className="flex-1 min-h-0 overflow-y-auto space-y-1 py-2 pr-1">
                    {TENSES_DATABASE.map((t) => {
                      const isSel = t.id === selectedTenseGuideId;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            stopAudio();
                            setSelectedTenseGuideId(t.id);
                            setTenseGuideSubTab('rules');
                          }}
                          className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-left transition-all ${isSel
                              ? 'bg-[#eeedff] text-[#5555d9] font-bold shadow-2xs'
                              : 'text-[#202438] hover:bg-slate-50 font-medium'
                            }`}
                        >
                          <div className="truncate pr-2">
                            <div className="text-xs font-bold truncate">{t.name}</div>
                            <div className="text-[10px] text-[#73798b] truncate">{t.category}</div>
                          </div>
                          <span className="shrink-0 rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold border border-[#e7e9ef]">
                            {t.quiz.length} Qs
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      stopAudio();
                      setTenseMode('quiz');
                    }}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#5555d9] py-2.5 text-xs font-bold text-white hover:bg-[#4343c4] transition-colors shadow-xs"
                  >
                    <BookCheck className="h-3.5 w-3.5" />
                    <span>Return to Diagnostic Exam</span>
                  </button>
                </div>

                {/* Right: Masterclass Content for Selected Tense */}
                <div className="flex-1 min-w-0 flex flex-col justify-between overflow-hidden bg-white rounded-2xl border border-[#e7e9ef] p-6 shadow-2xs">
                  {/* Tense Header & Subtab Switch */}
                  <div className="flex items-center justify-between pb-3 border-b border-[#e7e9ef] shrink-0">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-[#eeedff] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#5555d9]">
                          {activeTenseGuide.category}
                        </span>
                        <h3 className="text-lg font-bold text-[#202438]">
                          {activeTenseGuide.name}
                        </h3>
                      </div>
                      <p className="text-xs text-[#73798b]">
                        Lesson {activeTenseGuide.lessonId}: {activeTenseGuide.lessonTitle}
                      </p>
                    </div>

                    <div className="flex items-center rounded-xl bg-slate-100 p-1 border border-slate-200">
                      <button
                        type="button"
                        onClick={() => setTenseGuideSubTab('rules')}
                        className={`rounded-lg px-3 py-1 text-xs font-bold transition-all ${tenseGuideSubTab === 'rules'
                            ? 'bg-white text-[#202438] shadow-2xs'
                            : 'text-[#73798b] hover:text-[#202438]'
                          }`}
                      >
                        Grammar Rules & Structure
                      </button>
                      <button
                        type="button"
                        onClick={() => setTenseGuideSubTab('quiz')}
                        className={`rounded-lg px-3 py-1 text-xs font-bold transition-all ${tenseGuideSubTab === 'quiz'
                            ? 'bg-white text-[#202438] shadow-2xs'
                            : 'text-[#73798b] hover:text-[#202438]'
                          }`}
                      >
                        Practice Drills ({activeTenseGuide.quiz.length})
                      </button>
                    </div>
                  </div>

                  {/* Scrollable Body */}
                  <div className="flex-1 min-h-0 overflow-y-auto py-4 space-y-5 pr-1">
                    {tenseGuideSubTab === 'rules' ? (
                      <>
                        {/* Formula Card */}
                        <div className="bg-[#eeedff]/40 rounded-xl p-4 border border-[#5555d9]/30 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#5555d9]">
                              Tense Construction Formula
                            </span>
                            <button
                              type="button"
                              onClick={() => playAudio(activeTenseGuide.formula)}
                              className="flex items-center gap-1.5 text-xs font-semibold text-[#5555d9] hover:underline"
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                              <span>Listen</span>
                            </button>
                          </div>
                          <code className="block rounded-lg bg-white p-3 font-mono text-sm font-bold text-[#202438] border border-[#e7e9ef]">
                            {activeTenseGuide.formula}
                          </code>
                        </div>

                        {/* Usage Card */}
                        <div className="space-y-1.5">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-[#73798b]">
                            Core Pedagogical Usage & Concept
                          </h4>
                          <p className="text-sm text-[#202438] bg-slate-50 p-4 rounded-xl border border-slate-200/60 leading-relaxed font-medium">
                            {activeTenseGuide.usage}
                          </p>
                        </div>

                        {/* Keywords Pills */}
                        <div className="space-y-1.5">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-[#73798b]">
                            Signal Words & Time Keywords
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {activeTenseGuide.keywords.map((kw) => (
                              <span
                                key={kw}
                                className="rounded-lg bg-white border border-[#e7e9ef] px-3 py-1 text-xs font-bold text-[#5555d9] shadow-2xs"
                              >
                                {kw}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Common Mistakes */}
                        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 space-y-2">
                          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800">
                            <Lightbulb className="h-4 w-4 text-amber-600" />
                            <span>Common Pitfalls & Mistakes to Avoid</span>
                          </div>
                          <ul className="space-y-1.5 text-xs text-amber-950 pl-5 list-disc">
                            {activeTenseGuide.commonMistakes.map((cm, idx) => (
                              <li key={idx} className="leading-relaxed">
                                {cm}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Pedagogical Summary */}
                        <div className="space-y-1.5">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-[#73798b]">
                            Grammatical Summary & Application Notes
                          </h4>
                          <p className="text-xs text-[#73798b] leading-relaxed bg-white p-4 rounded-xl border border-[#e7e9ef]">
                            {activeTenseGuide.summary}
                          </p>
                        </div>
                      </>
                    ) : (
                      /* Drill Questions for this Tense */
                      <div className="space-y-4">
                        <div className="flex items-center justify-between pb-1">
                          <span className="text-xs font-bold uppercase tracking-wider text-[#73798b]">
                            Targeted Drills ({activeTenseGuide.quiz.length} Questions)
                          </span>
                        </div>

                        {activeTenseGuide.quiz.map((q, qIdx) => {
                          const userAns = guideQuizAnswers[q.id];
                          const isChk = !!guideQuizChecked[q.id];
                          const isCorrect = userAns === q.answer;

                          return (
                            <div
                              key={q.id}
                              className="rounded-xl border border-[#e7e9ef] bg-white p-4 space-y-3 shadow-2xs"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <span className="text-sm font-bold text-[#202438]">
                                  {qIdx + 1}. {q.question}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => playAudio(q.question.replace(/_{2,}/g, 'blank'))}
                                  className="shrink-0 text-[#73798b] hover:text-[#5555d9]"
                                  title="Listen"
                                >
                                  <Volume2 className="h-4 w-4" />
                                </button>
                              </div>

                              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                {q.options.map((opt) => {
                                  const isSel = userAns === opt;
                                  let style = 'bg-slate-50 border-slate-200 text-[#202438] hover:bg-slate-100';
                                  if (isSel && !isChk) {
                                    style = 'bg-[#eeedff] border-[#5555d9] text-[#5555d9] font-bold';
                                  } else if (isChk) {
                                    if (opt === q.answer) {
                                      style = 'bg-emerald-50 border-emerald-500 text-emerald-800 font-bold';
                                    } else if (isSel && opt !== q.answer) {
                                      style = 'bg-rose-50 border-rose-400 text-rose-800 line-through';
                                    }
                                  }

                                  return (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() => {
                                        setGuideQuizAnswers((prev) => ({ ...prev, [q.id]: opt }));
                                      }}
                                      className={`rounded-lg border px-3 py-2 text-xs font-semibold text-center transition-all ${style}`}
                                    >
                                      {opt}
                                    </button>
                                  );
                                })}
                              </div>

                              <div className="flex items-center justify-between pt-1">
                                {!isChk ? (
                                  <button
                                    type="button"
                                    disabled={!userAns}
                                    onClick={() =>
                                      setGuideQuizChecked((prev) => ({ ...prev, [q.id]: true }))
                                    }
                                    className="rounded-lg bg-[#5555d9] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#4343c4] disabled:opacity-40 transition-all"
                                  >
                                    Check
                                  </button>
                                ) : (
                                  <span
                                    className={`text-xs font-bold ${isCorrect ? 'text-emerald-600' : 'text-rose-600'
                                      }`}
                                  >
                                    {isCorrect ? '✓ Correct!' : `✗ Answer: ${q.answer}`}
                                  </span>
                                )}
                                {isChk && (
                                  <span className="text-[11px] text-[#73798b]">
                                    {q.explanation}
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              /* ── SUB-VIEW C: SCORE & PERFORMANCE SUMMARY VIEW ──────────────────────── */
              <div className="flex-1 min-h-0 overflow-y-auto bg-white rounded-2xl border border-[#e7e9ef] p-8 shadow-2xs space-y-6">
                {/* Result Hero Banner */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-6 p-6 rounded-2xl bg-gradient-to-r from-[#eeedff] to-white border border-[#5555d9]/30">
                  <div className="space-y-2 text-center sm:text-left">
                    <span className="rounded-full bg-[#5555d9] px-3 py-1 text-xs font-bold text-white uppercase tracking-wider">
                      Assessment Diagnostics
                    </span>
                    <h2 className="text-2xl font-bold text-[#202438]">
                      Tense-Wise Examination Result
                    </h2>
                    <p className="text-xs text-[#73798b]">
                      Candidate: <strong>{displayStudentId}</strong> · Attempt #{tenseAttemptCount} ({currentPaperType === 'procedural' ? 'Procedurally Generated 50-Question Paper' : 'Standard Baseline Paper'}) · Time spent: {Math.floor((1500 - tenseTimerSeconds) / 60)}m {(1500 - tenseTimerSeconds) % 60}s
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-center p-4 bg-white rounded-xl border border-[#e7e9ef] shadow-2xs min-w-[130px]">
                      <div className="text-3xl font-extrabold text-[#5555d9]">
                        {examEvaluation.score} / 50
                      </div>
                      <div className="text-xs font-bold text-[#73798b] uppercase tracking-wider mt-1">
                        Score: {examEvaluation.percentage}%
                      </div>
                    </div>
                    <div
                      className={`px-4 py-3 rounded-xl font-bold text-xs flex items-center gap-2 ${examEvaluation.isPassing
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-amber-100 text-amber-800 border border-amber-300'
                        }`}
                    >
                      {examEvaluation.isPassing ? (
                        <>
                          <Award className="h-5 w-5 text-emerald-700" />
                          <span>PASSED · CEFR BENCHMARK</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="h-5 w-5 text-amber-700" />
                          <span>PRACTICE NEEDED (30/50 Pass)</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Section Breakdown Grid */}
                <div className="space-y-3">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#73798b]">
                    Curricular Section Breakdown
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      {
                        key: 'section_a',
                        title: 'Section A: Present Tenses',
                        range: 'Q1 - Q12 (12 Marks)',
                        data: examEvaluation.sectionScores.section_a,
                      },
                      {
                        key: 'section_b',
                        title: 'Section B: Past Tenses',
                        range: 'Q13 - Q24 (12 Marks)',
                        data: examEvaluation.sectionScores.section_b,
                      },
                      {
                        key: 'section_c',
                        title: 'Section C: Future Tenses',
                        range: 'Q25 - Q36 (12 Marks)',
                        data: examEvaluation.sectionScores.section_c,
                      },
                      {
                        key: 'section_d',
                        title: 'Section D: Mixed Tenses',
                        range: 'Q37 - Q50 (14 Marks)',
                        data: examEvaluation.sectionScores.section_d,
                      },
                    ].map((sec) => (
                      <div
                        key={sec.key}
                        className="rounded-xl border border-[#e7e9ef] p-4 bg-slate-50/50 space-y-2"
                      >
                        <div className="text-xs font-bold text-[#202438]">{sec.title}</div>
                        <div className="text-[11px] text-[#73798b]">{sec.range}</div>
                        <div className="flex items-center justify-between text-sm font-bold pt-2 border-t border-[#e7e9ef]">
                          <span>Correct:</span>
                          <span className="text-[#5555d9]">
                            {sec.data.correct} / {sec.data.total} ({Math.round((sec.data.correct / sec.data.total) * 100)}%)
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Weak Areas Diagnostic Analysis */}
                {examEvaluation.weakAreas.length > 0 && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-5 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-900">
                      <AlertCircle className="h-4 w-4 text-amber-700" />
                      <span>Diagnostic Weak Areas Identified</span>
                    </div>
                    <p className="text-xs text-amber-900">
                      Based on your responses, targeted remediation is recommended in the following categories:
                    </p>
                    <ul className="space-y-1 text-xs text-amber-950 pl-5 list-disc font-medium">
                      {examEvaluation.weakAreas.map((wa, idx) => (
                        <li key={idx}>{wa}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Bottom Action Buttons */}
                <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#e7e9ef]">
                  <button
                    type="button"
                    onClick={() => {
                      stopAudio();
                      setTenseMode('quiz');
                    }}
                    className="flex items-center gap-2 rounded-xl bg-[#5555d9] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#4343c4] transition-all shadow-xs"
                  >
                    <BookCheck className="h-4 w-4" />
                    <span>Review All 50 Questions & Explanations</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleGenerateFreshPaper}
                    className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition-all shadow-xs"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>Generate Fresh 50-Question Paper</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopAudio();
                      setSelectedSpaceId('13_scores_and_progress');
                      setActiveTab('dashboard');
                    }}
                    className="flex items-center gap-2 rounded-xl bg-[#202438] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#151724] transition-all shadow-xs"
                  >
                    <Award className="h-4 w-4 text-amber-400" />
                    <span>View in Scores & Progress</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopAudio();
                      setActiveTab('dashboard');
                    }}
                    className="flex items-center gap-2 rounded-xl border border-[#e7e9ef] bg-white px-5 py-2.5 text-xs font-bold text-[#202438] hover:bg-slate-50 transition-all shadow-2xs"
                  >
                    <LayoutDashboard className="h-4 w-4 text-[#5555d9]" />
                    <span>Return to Dashboard</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopAudio();
                      setTenseMode('guide');
                    }}
                    className="flex items-center gap-2 rounded-xl border border-[#e7e9ef] bg-white px-5 py-2.5 text-xs font-bold text-[#202438] hover:bg-slate-50 transition-all shadow-2xs"
                  >
                    <BookOpen className="h-4 w-4" />
                    <span>Study 12 Tenses Masterclass</span>
                  </button>
                </div>
              </div>
            )}

            {/* ── FINISH EXAM CONFIRMATION MODAL ───────────────────────────── */}
            {showFinishConfirmModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
                <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-[#e7e9ef] space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-700 shrink-0">
                      <AlertCircle className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#202438]">
                        Ready to finish your exam?
                      </h3>
                      <p className="text-xs text-[#73798b]">
                        You have answered <strong>{examEvaluation.answeredCount}</strong> of 50 questions
                        ({examEvaluation.unansweredCount} remaining).
                      </p>
                    </div>
                  </div>

                  {examEvaluation.unansweredCount > 0 && (
                    <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900 border border-amber-200">
                      ⚠️ Any unanswered questions will receive 0 marks. Once you click Finish, your answers are locked and your score will be calculated.
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowFinishConfirmModal(false)}
                      className="rounded-xl border border-[#e7e9ef] px-4 py-2 text-xs font-bold text-[#73798b] hover:bg-slate-50 transition-colors"
                    >
                      Continue Test
                    </button>
                    <button
                      type="button"
                      onClick={handleFinishTest}
                      className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-xs transition-all"
                    >
                      Yes, Finish & Submit
                    </button>
                  </div>
                </div>
              </div>
            )}
          </main>
        ) : (currentSpace.id === '09_reading_and_listening_lab' || currentSpace.sidebarLabel === 'Reading_Listening_Lab') ? (
          /* ── VIEW 2D: READING & LISTENING LAB (DATABASE: READ UP SPEED UP & ACTIVE LISTENING) ── */
          <main className="flex-1 overflow-hidden p-6 flex flex-col justify-between gap-3 h-full bg-[#f8f9fb] relative">
            {/* Top Subheader */}
            <div className="flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setIsReadingTimerActive(false);
                  setIsCustomStopwatchRunning(false);
                  setActiveTab('dashboard');
                }}
                className="flex items-center gap-2 text-xs font-semibold text-[#73798b] hover:text-[#202438] transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to dashboard
              </button>

              {/* Lesson Switcher Pill */}
              <div className="flex items-center gap-1.5 rounded-xl border border-[#e7e9ef] bg-white p-1 shadow-2xs">
                <button
                  type="button"
                  onClick={() => {
                    stopAudio();
                    setIsReadingTimerActive(false);
                    setIsCustomStopwatchRunning(false);
                    setRlLabMode('read_up_speed_up');
                  }}
                  className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${rlLabMode === 'read_up_speed_up'
                      ? 'bg-[#5555d9] text-white shadow-xs'
                      : 'text-[#73798b] hover:text-[#202438]'
                    }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Read Up Speed Up (Reading)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopAudio();
                    setIsReadingTimerActive(false);
                    setIsCustomStopwatchRunning(false);
                    setRlLabMode('active_listening');
                  }}
                  className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${rlLabMode === 'active_listening'
                      ? 'bg-[#5555d9] text-white shadow-xs'
                      : 'text-[#73798b] hover:text-[#202438]'
                    }`}
                >
                  <Headphones className="h-3.5 w-3.5" />
                  <span>Active Listening (Listening)</span>
                </button>
              </div>

              {/* Status Indicator */}
              <div className="flex items-center gap-2 text-xs text-[#73798b]">
                <span className={`flex h-2 w-2 rounded-full ${isPlayingAudio ? 'bg-amber-500 animate-pulse' : 'bg-[#31835f]'}`} />
                <span>{isPlayingAudio ? 'Audio Speaking...' : 'Reading & Listening Lab Active'}</span>
              </div>
            </div>

            {/* ── SUB-VIEW A: READ UP SPEED UP (TIMED READING STUDIO) ─────────────── */}
            {rlLabMode === 'read_up_speed_up' ? (
              <div className="flex-1 min-h-0 flex flex-col gap-3">
                {/* Level Tabs Bar */}
                <div className="flex items-center justify-between rounded-xl border border-[#e7e9ef] bg-white p-2 shadow-2xs shrink-0">
                  <div className="flex items-center gap-1.5 overflow-x-auto">
                    {READ_UP_SPEED_UP_DATA.exercises.map((ex, idx) => (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => handleSelectSpeedLevel(idx)}
                        className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap ${speedLevelIdx === idx
                            ? 'bg-[#5555d9] text-white shadow-xs'
                            : 'text-[#73798b] hover:bg-slate-50 hover:text-[#202438]'
                          }`}
                      >
                        <Timer className="h-3.5 w-3.5" />
                        <span>{ex.level}</span>
                        <span className={`rounded px-1.5 py-0.2 text-[10px] ${speedLevelIdx === idx ? 'bg-white/20 text-white' : 'bg-slate-100 text-[#73798b]'}`}>
                          {ex.durationMinutes}m
                        </span>
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => handleSelectSpeedLevel(3)}
                      className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap ${speedLevelIdx === 3
                          ? 'bg-[#5555d9] text-white shadow-xs'
                          : 'text-[#73798b] hover:bg-slate-50 hover:text-[#202438]'
                        }`}
                    >
                      <Gauge className="h-3.5 w-3.5" />
                      <span>4. Custom Speedometer</span>
                      <span className={`rounded px-1.5 py-0.2 text-[10px] ${speedLevelIdx === 3 ? 'bg-white/20 text-white' : 'bg-slate-100 text-[#73798b]'}`}>
                        Live
                      </span>
                    </button>
                  </div>

                  {speedLevelIdx < 3 && (
                    <div className="flex items-center gap-3 text-xs text-[#73798b] pr-2">
                      <span className="font-semibold text-[#5555d9]">
                        Phase: {speedReadingPhase === 'reading' ? '1. Read Passage' : speedReadingPhase === 'quiz' ? '2. Answer Quiz' : '3. Results'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Content Area for Levels 1-3 */}
                {speedLevelIdx < 3 ? (() => {
                  const currentEx = READ_UP_SPEED_UP_DATA.exercises[speedLevelIdx];
                  const wordCount = currentEx.passage.trim().split(/\s+/).length;
                  const minutes = Math.floor(speedReadingSeconds / 60);
                  const seconds = speedReadingSeconds % 60;
                  const timeFormatted = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

                  return (
                    <div className="flex-1 min-h-0 flex flex-col gap-3">
                      {/* Phase 1: Passage Reading */}
                      {speedReadingPhase === 'reading' && (
                        <div className="flex-1 min-h-0 flex flex-col justify-between rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs">
                          {/* Card Header */}
                          <div className="flex items-center justify-between pb-4 border-b border-[#e7e9ef] shrink-0">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="rounded-md bg-[#eeedff] px-2 py-0.5 text-[10px] font-extrabold text-[#5555d9]">
                                  {currentEx.badge}
                                </span>
                                <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800 border border-amber-200">
                                  {wordCount} words
                                </span>
                              </div>
                              <h2 className="text-lg font-bold text-[#202438]">{currentEx.title}</h2>
                            </div>

                            {/* Stopwatch & Audio Controls */}
                            <div className="flex items-center gap-3">
                              <div className="flex items-center gap-2 rounded-xl bg-slate-50 border border-[#e7e9ef] px-3.5 py-1.5">
                                <Timer className="h-4 w-4 text-[#5555d9] animate-pulse" />
                                <span className="text-xs font-mono font-bold text-[#202438]">{timeFormatted}</span>
                              </div>

                              <button
                                type="button"
                                onClick={() => {
                                  if (isPlayingAudio) stopAudio();
                                  else playAudio(currentEx.passage);
                                }}
                                className="flex items-center gap-1.5 rounded-xl border border-[#5555d9] bg-[#eeedff] px-3 py-1.5 text-xs font-bold text-[#5555d9] hover:bg-[#5555d9] hover:text-white transition-all shadow-2xs"
                              >
                                {isPlayingAudio ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                                <span>{isPlayingAudio ? 'Stop Read-Aloud' : 'Read Aloud'}</span>
                              </button>

                              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5 text-[11px] font-semibold text-[#73798b]">
                                {(['0.75×', '1×', '1.25×'] as const).map((spd) => (
                                  <button
                                    key={spd}
                                    type="button"
                                    onClick={() => setAudioSpeed(spd)}
                                    className={`rounded px-1.5 py-0.5 transition-all ${audioSpeed === spd ? 'bg-white font-bold text-[#5555d9] shadow-2xs' : 'hover:text-[#202438]'
                                      }`}
                                  >
                                    {spd}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>

                          {/* Passage Body */}
                          <div className="flex-1 min-h-0 overflow-y-auto py-5 pr-2">
                            <div className="max-w-3xl mx-auto space-y-4">
                              <p className="text-[16px] leading-[1.85] text-[#202438] font-normal tracking-wide whitespace-pre-line bg-[#fbfbfe] p-6 rounded-2xl border border-[#e7e9ef]/80">
                                {currentEx.passage}
                              </p>
                            </div>
                          </div>

                          {/* Footer Action */}
                          <div className="flex items-center justify-between pt-4 border-t border-[#e7e9ef] shrink-0">
                            <div className="flex items-center gap-2 text-xs text-[#73798b]">
                              <Sparkles className="h-4 w-4 text-[#5555d9]" />
                              <span>{currentEx.instruction}</span>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleFinishReadingPassage(currentEx)}
                              className="flex items-center gap-2 rounded-xl bg-[#5555d9] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#4343c4] shadow-xs transition-all"
                            >
                              <span>I'm Done Reading — Start Comprehension Quiz</span>
                              <ArrowRight className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Phase 2: Comprehension Quiz */}
                      {speedReadingPhase === 'quiz' && (
                        <div className="flex-1 min-h-0 flex flex-col justify-between rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs">
                          {/* Quiz Header */}
                          <div className="flex items-center justify-between pb-4 border-b border-[#e7e9ef] shrink-0">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800 border border-emerald-200">
                                  Reading Speed: {calculatedWpm} WPM ({timeFormatted})
                                </span>
                                <span className="text-xs text-[#73798b]">
                                  Question {speedQuizCurrentQ + 1} of {currentEx.questions.length}
                                </span>
                              </div>
                              <h3 className="text-base font-bold text-[#202438]">{currentEx.title} — Comprehension</h3>
                            </div>

                            <button
                              type="button"
                              onClick={() => setSpeedReadingPhase('reading')}
                              className="flex items-center gap-1.5 text-xs font-semibold text-[#5555d9] hover:underline"
                            >
                              <BookOpen className="h-3.5 w-3.5" />
                              <span>Re-read Passage</span>
                            </button>
                          </div>

                          {/* Active Question Box */}
                          <div className="flex-1 min-h-0 overflow-y-auto py-5 pr-2">
                            {(() => {
                              const currQ = currentEx.questions[speedQuizCurrentQ];
                              const userSelected = speedQuizAnswers[currQ.id];
                              const isAnswered = typeof userSelected === 'number';

                              return (
                                <div className="max-w-2xl mx-auto space-y-5">
                                  <div className="rounded-xl bg-slate-50 p-4 border border-[#e7e9ef]">
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#5555d9] block mb-1">
                                      Question {speedQuizCurrentQ + 1}
                                    </span>
                                    <h4 className="text-base font-bold text-[#202438]">{currQ.question}</h4>
                                  </div>

                                  <div className="space-y-2.5">
                                    {currQ.options.map((opt, oIdx) => {
                                      const isChosen = userSelected === oIdx;
                                      const isCorrect = oIdx === currQ.correctIndex;
                                      let optStyle = 'border-[#e7e9ef] bg-white hover:border-[#5555d9]/60 text-[#202438]';
                                      if (isAnswered) {
                                        if (isCorrect) optStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
                                        else if (isChosen) optStyle = 'border-rose-500 bg-rose-50 text-rose-950';
                                        else optStyle = 'border-[#e7e9ef] bg-slate-50/50 text-[#73798b] opacity-60';
                                      }

                                      return (
                                        <button
                                          key={opt}
                                          type="button"
                                          onClick={() => setSpeedQuizAnswers((prev) => ({ ...prev, [currQ.id]: oIdx }))}
                                          className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-sm text-left transition-all ${optStyle}`}
                                        >
                                          <div className="flex items-center gap-3">
                                            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-[#202438]">
                                              {String.fromCharCode(65 + oIdx)}
                                            </span>
                                            <span>{opt}</span>
                                          </div>
                                          {isAnswered && (
                                            <div>
                                              {isCorrect && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
                                              {isChosen && !isCorrect && <XCircle className="h-5 w-5 text-rose-600" />}
                                            </div>
                                          )}
                                        </button>
                                      );
                                    })}
                                  </div>

                                  {/* Explanation Banner */}
                                  {isAnswered && (
                                    <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-xs text-blue-900 space-y-1">
                                      <div className="flex items-center gap-1.5 font-bold text-blue-950">
                                        <Lightbulb className="h-4 w-4 text-blue-600" />
                                        <span>Explanation</span>
                                      </div>
                                      <p className="leading-relaxed">{currQ.explanation}</p>
                                    </div>
                                  )}
                                </div>
                              );
                            })()}
                          </div>

                          {/* Footer Quiz Navigation */}
                          <div className="flex items-center justify-between pt-4 border-t border-[#e7e9ef] shrink-0">
                            <button
                              type="button"
                              disabled={speedQuizCurrentQ === 0}
                              onClick={() => setSpeedQuizCurrentQ((prev) => Math.max(0, prev - 1))}
                              className="flex items-center gap-1.5 rounded-xl border border-[#e7e9ef] px-4 py-2 text-xs font-bold text-[#73798b] hover:bg-slate-50 disabled:opacity-40 transition-colors"
                            >
                              <ArrowLeft className="h-3.5 w-3.5" />
                              <span>Previous</span>
                            </button>

                            <div className="flex items-center gap-1.5">
                              {currentEx.questions.map((q, idx) => {
                                const isAns = typeof speedQuizAnswers[q.id] === 'number';
                                const isCurrent = speedQuizCurrentQ === idx;
                                return (
                                  <button
                                    key={q.id}
                                    type="button"
                                    onClick={() => setSpeedQuizCurrentQ(idx)}
                                    className={`h-2.5 rounded-full transition-all ${isCurrent
                                        ? 'w-6 bg-[#5555d9]'
                                        : isAns
                                          ? 'w-2.5 bg-emerald-500'
                                          : 'w-2.5 bg-slate-200'
                                      }`}
                                    title={`Question ${idx + 1}`}
                                  />
                                );
                              })}
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                if (speedQuizCurrentQ < currentEx.questions.length - 1) {
                                  setSpeedQuizCurrentQ((prev) => prev + 1);
                                } else {
                                  handleSubmitSpeedQuiz(currentEx);
                                }
                              }}
                              className="flex items-center gap-1.5 rounded-xl bg-[#5555d9] px-4 py-2 text-xs font-bold text-white hover:bg-[#4343c4] transition-colors"
                            >
                              <span>{speedQuizCurrentQ < currentEx.questions.length - 1 ? 'Next' : 'Submit Quiz'}</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Phase 3: Results */}
                      {speedReadingPhase === 'results' && (
                        <div className="flex-1 min-h-0 flex flex-col justify-between rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs">
                          {/* Results Header */}
                          <div className="flex items-center justify-between pb-4 border-b border-[#e7e9ef] shrink-0">
                            <div className="space-y-1">
                              <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800 border border-emerald-200">
                                Verified Assessment Result
                              </span>
                              <h3 className="text-base font-bold text-[#202438]">{currentEx.title} — Complete</h3>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleSelectSpeedLevel(speedLevelIdx)}
                              className="flex items-center gap-1.5 rounded-xl border border-[#e7e9ef] px-3.5 py-1.5 text-xs font-bold text-[#73798b] hover:bg-slate-50 transition-colors"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              <span>Retake Assessment</span>
                            </button>
                          </div>

                          {/* Results Summary Box */}
                          <div className="flex-1 min-h-0 overflow-y-auto py-5 pr-2">
                            <div className="max-w-2xl mx-auto space-y-6">
                              <div className="grid grid-cols-3 gap-4">
                                <div className="rounded-2xl border border-[#e7e9ef] bg-slate-50/70 p-4 text-center">
                                  <span className="text-[11px] font-bold uppercase text-[#73798b] block mb-1">Comprehension</span>
                                  <span className="text-2xl font-extrabold text-[#202438]">
                                    {currentEx.questions.filter((q) => speedQuizAnswers[q.id] === q.correctIndex).length} / {currentEx.questions.length}
                                  </span>
                                  <span className="text-[11px] font-bold text-emerald-600 block mt-1">
                                    {Math.round((currentEx.questions.filter((q) => speedQuizAnswers[q.id] === q.correctIndex).length / currentEx.questions.length) * 100)}%
                                  </span>
                                </div>

                                <div className="rounded-2xl border border-[#e7e9ef] bg-slate-50/70 p-4 text-center">
                                  <span className="text-[11px] font-bold uppercase text-[#73798b] block mb-1">Reading Velocity</span>
                                  <span className="text-2xl font-extrabold text-[#5555d9]">
                                    {calculatedWpm || 180}
                                  </span>
                                  <span className="text-[11px] font-bold text-[#5555d9] block mt-1">Words / Min</span>
                                </div>

                                <div className="rounded-2xl border border-[#e7e9ef] bg-slate-50/70 p-4 text-center">
                                  <span className="text-[11px] font-bold uppercase text-[#73798b] block mb-1">Time Elapsed</span>
                                  <span className="text-2xl font-extrabold text-[#202438]">
                                    {timeFormatted}
                                  </span>
                                  <span className="text-[11px] font-semibold text-[#73798b] block mt-1">Total Time</span>
                                </div>
                              </div>

                              {/* Question Breakdown */}
                              <div className="space-y-3">
                                <span className="text-xs font-bold uppercase tracking-wider text-[#73798b] block">Question Review</span>
                                {currentEx.questions.map((q, idx) => {
                                  const isCorrect = speedQuizAnswers[q.id] === q.correctIndex;
                                  return (
                                    <div
                                      key={q.id}
                                      className={`rounded-xl border p-3.5 text-xs transition-all ${isCorrect ? 'border-emerald-200 bg-emerald-50/50' : 'border-rose-200 bg-rose-50/50'
                                        }`}
                                    >
                                      <div className="flex items-start justify-between gap-3">
                                        <div className="space-y-1">
                                          <span className="font-bold text-[#202438]">
                                            Q{idx + 1}. {q.question}
                                          </span>
                                          <div className="text-[#73798b]">
                                            Your answer: <span className="font-semibold">{q.options[speedQuizAnswers[q.id]] || 'Not answered'}</span>
                                            {!isCorrect && (
                                              <span className="ml-2 font-semibold text-emerald-700">
                                                (Correct: {q.options[q.correctIndex]})
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                        {isCorrect ? (
                                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                                        ) : (
                                          <XCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>

                          {/* Footer Next Level CTA */}
                          <div className="flex items-center justify-between pt-4 border-t border-[#e7e9ef] shrink-0">
                            <span className="text-xs text-[#73798b]">
                              Saved to verified student score history automatically.
                            </span>

                            {speedLevelIdx < 2 ? (
                              <button
                                type="button"
                                onClick={() => handleSelectSpeedLevel(speedLevelIdx + 1)}
                                className="flex items-center gap-2 rounded-xl bg-[#5555d9] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#4343c4] shadow-xs transition-all"
                              >
                                <span>Advance to Next Level ({READ_UP_SPEED_UP_DATA.exercises[speedLevelIdx + 1].level})</span>
                                <ArrowRight className="h-4 w-4" />
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleSelectSpeedLevel(3)}
                                className="flex items-center gap-2 rounded-xl bg-[#5555d9] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#4343c4] shadow-xs transition-all"
                              >
                                <span>Try Custom Speedometer (Level 4)</span>
                                <Gauge className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })() : (
                  /* Level 4: Custom Speedometer (Self-Paced Text Speedometer) */
                  (() => {
                    const cEx = READ_UP_SPEED_UP_DATA.customLevel;
                    const words = customText.trim().split(/\s+/).filter((w) => w.length > 0).length;
                    const chars = customText.length;
                    const estSec = Math.max(1, Math.round((words / 200) * 60));
                    const minutes = Math.floor(customStopwatchSeconds / 60);
                    const seconds = customStopwatchSeconds % 60;
                    const stopwatchFormatted = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

                    return (
                      <div className="flex-1 min-h-0 flex flex-col justify-between rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs">
                        {/* Header */}
                        <div className="flex items-center justify-between pb-4 border-b border-[#e7e9ef] shrink-0">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="rounded-md bg-[#eeedff] px-2 py-0.5 text-[10px] font-extrabold text-[#5555d9]">
                                {cEx.badge}
                              </span>
                              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-[#73798b]">
                                {words} words • ~{estSec}s est.
                              </span>
                            </div>
                            <h2 className="text-lg font-bold text-[#202438]">{cEx.title}</h2>
                          </div>

                          {/* Stopwatch Controls */}
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2 rounded-xl bg-slate-50 border border-[#e7e9ef] px-3.5 py-1.5">
                              <Timer className={`h-4 w-4 ${isCustomStopwatchRunning ? 'text-amber-500 animate-pulse' : 'text-[#73798b]'}`} />
                              <span className="text-xs font-mono font-bold text-[#202438]">{stopwatchFormatted}</span>
                            </div>

                            {!isCustomStopwatchRunning && customWpmResult === null && (
                              <button
                                type="button"
                                onClick={() => {
                                  setCustomStopwatchSeconds(0);
                                  setIsCustomStopwatchRunning(true);
                                }}
                                className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-xs transition-all"
                              >
                                <Play className="h-3.5 w-3.5 fill-current" />
                                <span>Start Reading Timer</span>
                              </button>
                            )}

                            {isCustomStopwatchRunning && (
                              <button
                                type="button"
                                onClick={() => {
                                  setIsCustomStopwatchRunning(false);
                                  const durMin = Math.max(customStopwatchSeconds, 1) / 60;
                                  const computed = Math.round(words / durMin);
                                  setCustomWpmResult(computed);

                                  const record: StudentAttemptRecord = {
                                    attemptId: `custom_speed_${Date.now()}`,
                                    studentId: displayStudentId,
                                    timestamp: new Date().toISOString(),
                                    formattedDate:
                                      new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                                      ' ' +
                                      new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                                    spaceId: '09_reading_and_listening_lab',
                                    spaceName: 'Reading & Listening Lab',
                                    unitName: 'Read Up Speed Up',
                                    topicName: `Custom Speedometer (${computed} WPM)`,
                                    category: 'Custom Reading Speed Test',
                                    score: computed,
                                    total: 350,
                                    percentage: Math.min(100, Math.round((computed / 300) * 100)),
                                    difficulty: 'Self-Paced',
                                    cefrLevel: 'B1',
                                    timeSpentSeconds: customStopwatchSeconds,
                                    formattedDuration: `${Math.floor(customStopwatchSeconds / 60)}m ${customStopwatchSeconds % 60}s`,
                                    grade: computed >= 250 ? 'A (Rapid)' : computed >= 180 ? 'B (Fluent)' : 'C (Standard)',
                                    weakAreas: [],
                                    recommendations: `Achieved ${computed} WPM over ${words} words. Continue daily reading drills to boost eye fixation span.`,
                                    teacherNotes: `Custom text timed test: ${words} words read in ${customStopwatchSeconds} seconds.`,
                                  };
                                  recordStudentAttempt(record);
                                }}
                                className="flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700 shadow-xs transition-all animate-pulse"
                              >
                                <Check className="h-3.5 w-3.5" />
                                <span>I'm Finished Reading</span>
                              </button>
                            )}

                            {customWpmResult !== null && (
                              <button
                                type="button"
                                onClick={() => {
                                  setCustomWpmResult(null);
                                  setCustomStopwatchSeconds(0);
                                  setIsCustomStopwatchRunning(false);
                                }}
                                className="flex items-center gap-1.5 rounded-xl border border-[#e7e9ef] px-3.5 py-1.5 text-xs font-bold text-[#73798b] hover:bg-slate-50 transition-colors"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                                <span>Reset Timer</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Text Input / Reading Box */}
                        <div className="flex-1 min-h-0 overflow-y-auto py-5 pr-2 space-y-4">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-xs text-[#73798b]">
                              <span className="font-semibold">Type or paste any English passage to test reading speed:</span>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setCustomText(READ_UP_SPEED_UP_DATA.customLevel.defaultSampleText)}
                                  className="text-[#5555d9] hover:underline font-semibold"
                                >
                                  Load Sample Text
                                </button>
                                <span>•</span>
                                <button
                                  type="button"
                                  onClick={() => setCustomText('')}
                                  className="text-rose-600 hover:underline font-semibold"
                                >
                                  Clear
                                </button>
                              </div>
                            </div>

                            <textarea
                              value={customText}
                              onChange={(e) => setCustomText(e.target.value)}
                              disabled={isCustomStopwatchRunning}
                              rows={8}
                              placeholder="Paste any article, novel excerpt, or speech here..."
                              className="w-full rounded-2xl border border-[#e7e9ef] bg-[#fbfbfe] p-5 text-sm leading-relaxed text-[#202438] outline-none focus:border-[#5555d9] transition-all disabled:opacity-90 resize-none"
                            />
                          </div>

                          {/* Benchmark Comparison Card */}
                          <div className="rounded-2xl border border-[#e7e9ef] bg-slate-50/70 p-5 space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold uppercase tracking-wider text-[#73798b]">
                                Standard Adult Reading Speed Benchmarks
                              </span>
                              {customWpmResult !== null && (
                                <span className="rounded-md bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800">
                                  Your Speed: {customWpmResult} WPM
                                </span>
                              )}
                            </div>

                            <div className="grid grid-cols-5 gap-2">
                              {cEx.benchmarks.map((bm, bIdx) => {
                                const isCurrent =
                                  customWpmResult !== null &&
                                  ((bIdx === 0 && customWpmResult < 100) ||
                                    (bIdx === 1 && customWpmResult >= 100 && customWpmResult < 180) ||
                                    (bIdx === 2 && customWpmResult >= 180 && customWpmResult < 250) ||
                                    (bIdx === 3 && customWpmResult >= 250 && customWpmResult < 350) ||
                                    (bIdx === 4 && customWpmResult >= 350));

                                return (
                                  <div
                                    key={bm.range}
                                    className={`rounded-xl border p-3 text-center transition-all ${isCurrent
                                        ? 'border-[#5555d9] bg-[#eeedff] shadow-2xs scale-[1.02]'
                                        : 'border-[#e7e9ef] bg-white'
                                      }`}
                                  >
                                    <span className={`text-[10px] font-extrabold uppercase block ${isCurrent ? 'text-[#5555d9]' : 'text-[#73798b]'}`}>
                                      {bm.range}
                                    </span>
                                    <span className="text-xs font-bold text-[#202438] block mt-0.5 truncate">{bm.label}</span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()
                )}
              </div>
            ) : (
              /* ── SUB-VIEW B: ACTIVE LISTENING STUDIO (ROHAN, PRIYA & RETELL) ────── */
              <div className="flex-1 min-h-0 flex flex-col gap-3">
                {/* Active Listening Sub-Tab Pill Bar */}
                <div className="flex items-center justify-between rounded-xl border border-[#e7e9ef] bg-white p-2 shadow-2xs shrink-0">
                  <div className="flex items-center gap-1.5 overflow-x-auto">
                    <button
                      type="button"
                      onClick={() => {
                        stopAudio();
                        setActiveListeningSubTab('ex1_choose');
                      }}
                      className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap ${activeListeningSubTab === 'ex1_choose'
                          ? 'bg-[#5555d9] text-white shadow-xs'
                          : 'text-[#73798b] hover:bg-slate-50 hover:text-[#202438]'
                        }`}
                    >
                      <Headphones className="h-3.5 w-3.5" />
                      <span>Exercise 1: Listen & Choose (Rohan)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        stopAudio();
                        setActiveListeningSubTab('ex2_fill');
                      }}
                      className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap ${activeListeningSubTab === 'ex2_fill'
                          ? 'bg-[#5555d9] text-white shadow-xs'
                          : 'text-[#73798b] hover:bg-slate-50 hover:text-[#202438]'
                        }`}
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Exercise 2: Listen & Fill Blanks (Priya)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        stopAudio();
                        setActiveListeningSubTab('ex3_retell');
                      }}
                      className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap ${activeListeningSubTab === 'ex3_retell'
                          ? 'bg-[#5555d9] text-white shadow-xs'
                          : 'text-[#73798b] hover:bg-slate-50 hover:text-[#202438]'
                        }`}
                    >
                      <NotebookPen className="h-3.5 w-3.5" />
                      <span>Exercise 3: Remember & Retell</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        stopAudio();
                        setActiveListeningSubTab('video');
                      }}
                      className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap ${activeListeningSubTab === 'video'
                          ? 'bg-[#5555d9] text-white shadow-xs'
                          : 'text-[#73798b] hover:bg-slate-50 hover:text-[#202438]'
                        }`}
                    >
                      <Video className="h-3.5 w-3.5" />
                      <span>Masterclass Video</span>
                    </button>
                  </div>

                  <span className="text-xs font-bold text-[#5555d9] pr-2">
                    A2 · Active Listening
                  </span>
                </div>

                {/* Exercise 1: Listen and Choose (Rohan) */}
                {activeListeningSubTab === 'ex1_choose' && (() => {
                  const ex1 = ACTIVE_LISTENING_LAB_DATA.exercise1;
                  const answeredCount = Object.keys(ex1SelectedAnswers).length;
                  const correctCount = ex1.questions.filter((q) => ex1SelectedAnswers[q.id] === q.correctIndex).length;

                  return (
                    <div className="flex-1 min-h-0 overflow-y-auto rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs space-y-6">
                      {/* Header + Audio Player Bar */}
                      <div className="space-y-4 pb-4 border-b border-[#e7e9ef]">
                        <div className="flex items-center justify-between">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="rounded-md bg-[#eeedff] px-2 py-0.5 text-[10px] font-bold text-[#5555d9]">
                                SPEAKER: ROHAN • A2
                              </span>
                              <span className="text-xs text-[#73798b]">{ex1.subtitle}</span>
                            </div>
                            <h2 className="text-lg font-bold text-[#202438]">{ex1.title}</h2>
                            <p className="text-xs text-[#73798b]">{ex1.instruction}</p>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setShowListeningTranscript(!showListeningTranscript)}
                              className="flex items-center gap-1.5 rounded-lg border border-[#e7e9ef] px-3 py-1.5 text-xs font-semibold text-[#73798b] hover:bg-slate-50 transition-colors"
                            >
                              {showListeningTranscript ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                              <span>{showListeningTranscript ? 'Hide Transcript' : 'Show Transcript'}</span>
                            </button>
                          </div>
                        </div>

                        {/* Audio Bar */}
                        <div className="rounded-xl border border-[#e7e9ef] bg-slate-50 p-3.5 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                if (isPlayingAudio) stopAudio();
                                else playAudio(ex1.passage);
                              }}
                              className="flex items-center gap-2 rounded-xl bg-[#5555d9] px-4 py-2 text-xs font-bold text-white hover:bg-[#4343c4] shadow-xs transition-all"
                            >
                              {isPlayingAudio ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                              <span>{isPlayingAudio ? 'Pause Narration' : 'Play Rohan\'s Audio'}</span>
                            </button>

                            <span className="text-xs text-[#73798b]">Listen carefully to Rohan describing his daily routine.</span>
                          </div>

                          <div className="flex items-center gap-1 rounded-lg bg-white border border-[#e7e9ef] p-0.5 text-[11px] font-semibold text-[#73798b]">
                            {(['0.75×', '1×', '1.25×'] as const).map((spd) => (
                              <button
                                key={spd}
                                type="button"
                                onClick={() => setAudioSpeed(spd)}
                                className={`rounded px-1.5 py-0.5 transition-all ${audioSpeed === spd ? 'bg-[#5555d9] font-bold text-white shadow-2xs' : 'hover:text-[#202438]'
                                  }`}
                              >
                                {spd}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Collapsible Transcript */}
                        {showListeningTranscript && (
                          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-900 space-y-1">
                            <span className="font-bold text-amber-950 block">Audio Transcript:</span>
                            <p className="leading-relaxed italic">"{ex1.passage}"</p>
                          </div>
                        )}
                      </div>

                      {/* 4 MCQ Questions */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {ex1.questions.map((q) => {
                          const chosen = ex1SelectedAnswers[q.id];
                          const isAnswered = typeof chosen === 'number';

                          return (
                            <div key={q.id} className="rounded-xl border border-[#e7e9ef] bg-white p-4 space-y-3 shadow-2xs">
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-bold uppercase text-[#5555d9]">Question {q.id}</span>
                                {isAnswered && (
                                  <span className={`text-[11px] font-bold ${chosen === q.correctIndex ? 'text-emerald-600' : 'text-rose-600'}`}>
                                    {chosen === q.correctIndex ? '✓ Correct' : '✗ Incorrect'}
                                  </span>
                                )}
                              </div>
                              <h4 className="text-sm font-bold text-[#202438]">{q.question}</h4>

                              <div className="space-y-2">
                                {q.options.map((opt, oIdx) => {
                                  const isSelected = chosen === oIdx;
                                  const isCorrect = oIdx === q.correctIndex;
                                  let style = 'border-[#e7e9ef] bg-slate-50/60 hover:border-[#5555d9]/60 text-[#202438]';
                                  if (isAnswered) {
                                    if (isCorrect) style = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-bold';
                                    else if (isSelected) style = 'border-rose-500 bg-rose-50 text-rose-950';
                                    else style = 'border-[#e7e9ef] bg-slate-50 text-slate-400 opacity-60';
                                  }

                                  return (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() => setEx1SelectedAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                                      className={`flex w-full items-center justify-between rounded-lg border p-2.5 text-xs text-left transition-all ${style}`}
                                    >
                                      <span>{opt}</span>
                                      {isAnswered && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                                      {isAnswered && isSelected && !isCorrect && <XCircle className="h-4 w-4 text-rose-600" />}
                                    </button>
                                  );
                                })}
                              </div>

                              {isAnswered && (
                                <p className="text-[11px] text-blue-900 bg-blue-50/70 p-2.5 rounded-lg border border-blue-200 leading-relaxed">
                                  💡 {q.explanation}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Footer Score Bar */}
                      <div className="rounded-xl border border-[#e7e9ef] bg-slate-50 p-4 flex items-center justify-between">
                        <div className="space-y-0.5">
                          <span className="text-xs font-bold text-[#202438]">
                            Progress: {answeredCount} of {ex1.questions.length} answered
                          </span>
                          {answeredCount > 0 && (
                            <p className="text-[11px] text-[#73798b]">
                              Score: {correctCount} / {ex1.questions.length} ({Math.round((correctCount / ex1.questions.length) * 100)}%)
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEx1SelectedAnswers({});
                              stopAudio();
                            }}
                            className="rounded-lg border border-[#e7e9ef] px-3 py-1.5 text-xs font-semibold text-[#73798b] hover:bg-white transition-colors"
                          >
                            Reset
                          </button>

                          <button
                            type="button"
                            disabled={answeredCount < ex1.questions.length}
                            onClick={handleSaveActiveListeningEx1}
                            className="flex items-center gap-1.5 rounded-xl bg-[#5555d9] px-5 py-2 text-xs font-bold text-white hover:bg-[#4343c4] disabled:opacity-40 shadow-xs transition-all"
                          >
                            <CheckCheck className="h-3.5 w-3.5" />
                            <span>Save to Student Records</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Exercise 2: Listen and Fill in the Blanks (Priya) */}
                {activeListeningSubTab === 'ex2_fill' && (() => {
                  const ex2 = ACTIVE_LISTENING_LAB_DATA.exercise2;
                  const correctCount = ex2.questions.filter((q) => {
                    const userAns = (ex2InputAnswers[q.id] || '').trim().toLowerCase();
                    return q.acceptedAnswers.some((ans) => ans.trim().toLowerCase() === userAns);
                  }).length;

                  return (
                    <div className="flex-1 min-h-0 overflow-y-auto rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs space-y-6">
                      {/* Header + Audio Player */}
                      <div className="space-y-4 pb-4 border-b border-[#e7e9ef]">
                        <div className="flex items-center justify-between">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="rounded-md bg-[#eeedff] px-2 py-0.5 text-[10px] font-bold text-[#5555d9]">
                                NARRATOR: PRIYA • A2 CLOZE
                              </span>
                              <span className="text-xs text-[#73798b]">{ex2.subtitle}</span>
                            </div>
                            <h2 className="text-lg font-bold text-[#202438]">{ex2.title}</h2>
                            <p className="text-xs text-[#73798b]">{ex2.instruction}</p>
                          </div>

                          <button
                            type="button"
                            onClick={() => setShowListeningTranscript(!showListeningTranscript)}
                            className="flex items-center gap-1.5 rounded-lg border border-[#e7e9ef] px-3 py-1.5 text-xs font-semibold text-[#73798b] hover:bg-slate-50 transition-colors"
                          >
                            {showListeningTranscript ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                            <span>{showListeningTranscript ? 'Hide Transcript' : 'Show Transcript'}</span>
                          </button>
                        </div>

                        {/* Audio Bar */}
                        <div className="rounded-xl border border-[#e7e9ef] bg-slate-50 p-3.5 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                if (isPlayingAudio) stopAudio();
                                else playAudio(ex2.passage);
                              }}
                              className="flex items-center gap-2 rounded-xl bg-[#5555d9] px-4 py-2 text-xs font-bold text-white hover:bg-[#4343c4] shadow-xs transition-all"
                            >
                              {isPlayingAudio ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                              <span>{isPlayingAudio ? 'Pause Narration' : 'Play Priya\'s Audio'}</span>
                            </button>

                            <span className="text-xs text-[#73798b]">Listen to Priya's Sunday story and type the exact missing words.</span>
                          </div>

                          <div className="flex items-center gap-1 rounded-lg bg-white border border-[#e7e9ef] p-0.5 text-[11px] font-semibold text-[#73798b]">
                            {(['0.75×', '1×', '1.25×'] as const).map((spd) => (
                              <button
                                key={spd}
                                type="button"
                                onClick={() => setAudioSpeed(spd)}
                                className={`rounded px-1.5 py-0.5 transition-all ${audioSpeed === spd ? 'bg-[#5555d9] font-bold text-white shadow-2xs' : 'hover:text-[#202438]'
                                  }`}
                              >
                                {spd}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Collapsible Transcript */}
                        {showListeningTranscript && (
                          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-900 space-y-1">
                            <span className="font-bold text-amber-950 block">Audio Transcript:</span>
                            <p className="leading-relaxed italic">"{ex2.passage}"</p>
                          </div>
                        )}
                      </div>

                      {/* 4 Fill-in-the-Blank Sentences */}
                      <div className="space-y-4 max-w-2xl mx-auto">
                        {ex2.questions.map((q, idx) => {
                          const userAns = ex2InputAnswers[q.id] || '';
                          const isCorrect = q.acceptedAnswers.some((ans) => ans.trim().toLowerCase() === userAns.trim().toLowerCase());

                          return (
                            <div key={q.id} className="rounded-xl border border-[#e7e9ef] bg-white p-4 space-y-2.5 shadow-2xs">
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-bold text-[#5555d9]">Blank #{idx + 1}</span>
                                {ex2Checked && (
                                  <span className={`font-bold flex items-center gap-1 ${isCorrect ? 'text-emerald-600' : 'text-rose-600'}`}>
                                    {isCorrect ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                                    {isCorrect ? 'Correct' : 'Needs Correction'}
                                  </span>
                                )}
                              </div>

                              <div className="text-sm text-[#202438] flex flex-wrap items-center gap-1.5 font-medium leading-relaxed">
                                <span>{q.promptPrefix}</span>
                                <input
                                  type="text"
                                  value={userAns}
                                  onChange={(e) => {
                                    setEx2Checked(false);
                                    setEx2InputAnswers((prev) => ({ ...prev, [q.id]: e.target.value }));
                                  }}
                                  placeholder="type word here..."
                                  className={`rounded-lg border px-3 py-1 text-sm font-semibold transition-all outline-hidden w-40 ${ex2Checked
                                      ? isCorrect
                                        ? 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-200'
                                        : 'border-rose-500 bg-rose-50 text-rose-950 ring-2 ring-rose-200'
                                      : 'border-[#e7e9ef] bg-slate-50 focus:border-[#5555d9] focus:bg-white'
                                    }`}
                                />
                                <span>{q.promptSuffix}</span>
                              </div>

                              {ex2Checked && (
                                <div className="rounded-lg bg-slate-50 p-2.5 border border-[#e7e9ef] text-xs text-[#73798b] space-y-0.5">
                                  <p>Expected: <strong className="text-emerald-700">{q.displayAnswer}</strong></p>
                                  <p className="text-[11px] text-slate-500">{q.explanation}</p>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Footer Actions */}
                      <div className="rounded-xl border border-[#e7e9ef] bg-slate-50 p-4 flex items-center justify-between max-w-2xl mx-auto">
                        <div>
                          {ex2Checked && (
                            <span className="text-xs font-bold text-[#202438]">
                              Score: {correctCount} / {ex2.questions.length} ({Math.round((correctCount / ex2.questions.length) * 100)}%)
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEx2InputAnswers({});
                              setEx2Checked(false);
                              stopAudio();
                            }}
                            className="rounded-lg border border-[#e7e9ef] px-3 py-1.5 text-xs font-semibold text-[#73798b] hover:bg-white transition-colors"
                          >
                            Clear All
                          </button>

                          <button
                            type="button"
                            onClick={handleCheckActiveListeningEx2}
                            className="flex items-center gap-1.5 rounded-xl bg-[#5555d9] px-6 py-2 text-xs font-bold text-white hover:bg-[#4343c4] shadow-xs transition-all"
                          >
                            <CheckCheck className="h-4 w-4" />
                            <span>Check Answers & Save Record</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Exercise 3: Listen, Remember and Retell */}
                {activeListeningSubTab === 'ex3_retell' && (() => {
                  const ex4 = ACTIVE_LISTENING_LAB_DATA.exercise4;
                  const wordCount = ex3RetellText.trim() ? ex3RetellText.trim().split(/\s+/).length : 0;
                  const sentenceCount = ex3RetellText.trim() ? ex3RetellText.split(/[.!?]+/).filter(Boolean).length : 0;
                  const wordStatusColor =
                    wordCount < ex4.recommendedWordsMin
                      ? 'text-amber-700 bg-amber-50 border-amber-200'
                      : wordCount > ex4.recommendedWordsMax
                        ? 'text-amber-700 bg-amber-50 border-amber-200'
                        : 'text-emerald-700 bg-emerald-50 border-emerald-200';

                  return (
                    <div className="flex-1 min-h-0 overflow-y-auto rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs space-y-6">
                      <div className="space-y-4 pb-4 border-b border-[#e7e9ef]">
                        <div className="space-y-1">
                          <span className="rounded-md bg-[#eeedff] px-2 py-0.5 text-[10px] font-bold text-[#5555d9]">
                            COMPREHENSIVE RETELLING • SPOKEN & WRITTEN RETENTION
                          </span>
                          <h2 className="text-lg font-bold text-[#202438]">{ex4.title}</h2>
                          <p className="text-xs text-[#73798b]">{ex4.instruction}</p>
                        </div>

                        {/* Audio Bar */}
                        <div className="rounded-xl border border-[#e7e9ef] bg-slate-50 p-3.5 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                if (isPlayingAudio) stopAudio();
                                else playAudio(ex4.passage);
                              }}
                              className="flex items-center gap-2 rounded-xl bg-[#5555d9] px-4 py-2 text-xs font-bold text-white hover:bg-[#4343c4] shadow-xs transition-all"
                            >
                              {isPlayingAudio ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                              <span>{isPlayingAudio ? 'Stop Recording' : 'Listen to Recording'}</span>
                            </button>
                            <span className="text-xs text-[#73798b]">Listen to the narrative once or twice without taking notes.</span>
                          </div>
                        </div>
                      </div>

                      {/* Prompt & Writing Box */}
                      <div className="max-w-3xl mx-auto space-y-4">
                        <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 text-xs text-blue-900 space-y-1">
                          <span className="font-bold text-blue-950 block">{ex4.activityTitle}</span>
                          <p>{ex4.activityPrompt}</p>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[#73798b] font-medium">Your Retelling</span>
                            <div className="flex items-center gap-2">
                              <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold border ${wordStatusColor}`}>
                                {wordCount} / {ex4.recommendedWordsMin}–{ex4.recommendedWordsMax} words
                              </span>
                              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-[#73798b]">
                                {sentenceCount} / {ex4.minSentences}–{ex4.maxSentences} sentences
                              </span>
                            </div>
                          </div>

                          <textarea
                            value={ex3RetellText}
                            onChange={(e) => setEx3RetellText(e.target.value)}
                            rows={6}
                            placeholder="In your own words, summarize Priya's trip to the market, who she met, and what they decided to do..."
                            className="w-full rounded-xl border border-[#e7e9ef] bg-[#fbfbfe] p-4 text-sm text-[#202438] focus:border-[#5555d9] focus:outline-hidden leading-relaxed"
                          />
                        </div>

                        {/* Interactive Key Points Checklist */}
                        <div className="rounded-xl border border-[#e7e9ef] bg-slate-50 p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-[#202438]">Key Points Checklist (Verify your retelling)</span>
                            <button
                              type="button"
                              onClick={() => setEx3ShowKeyPoints(!ex3ShowKeyPoints)}
                              className="text-xs text-[#5555d9] font-semibold hover:underline"
                            >
                              {ex3ShowKeyPoints ? 'Hide Points' : 'Show Points'}
                            </button>
                          </div>

                          {ex3ShowKeyPoints && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
                              {ex4.keyPoints.map((pt, pIdx) => {
                                const isChecked = !!ex3CheckedPoints[pIdx];
                                return (
                                  <label
                                    key={pt.id || pIdx}
                                    className="flex items-start gap-2.5 rounded-lg border border-[#e7e9ef] bg-white p-2.5 text-xs text-[#202438] cursor-pointer hover:bg-slate-50 transition-colors"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={isChecked}
                                      onChange={(e) => setEx3CheckedPoints((prev) => ({ ...prev, [pIdx]: e.target.checked }))}
                                      className="mt-0.5 h-4 w-4 rounded-sm border-gray-300 text-[#5555d9] focus:ring-[#5555d9]"
                                    />
                                    <span><strong>{pt.title}:</strong> {pt.description}</span>
                                  </label>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        {/* Sample Retelling Model Reveal */}
                        <div className="rounded-xl border border-[#e7e9ef] bg-white p-4 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-[#202438]">Benchmark Sample Retelling (Model Answer)</span>
                            <button
                              type="button"
                              onClick={() => setEx3ShowSample(!ex3ShowSample)}
                              className="text-xs text-[#5555d9] font-semibold hover:underline flex items-center gap-1"
                            >
                              {ex3ShowSample ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                              <span>{ex3ShowSample ? 'Hide Model' : 'Reveal Model'}</span>
                            </button>
                          </div>

                          {ex3ShowSample && (
                            <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-lg border border-[#e7e9ef] leading-relaxed italic">
                              "{ex4.sampleRetelling}"
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Masterclass Video */}
                {activeListeningSubTab === 'video' && (() => {
                  const video = ACTIVE_LISTENING_LAB_DATA.video;

                  return (
                    <div className="flex-1 min-h-0 overflow-y-auto rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs space-y-6">
                      <div className="space-y-1 pb-4 border-b border-[#e7e9ef]">
                        <span className="rounded-md bg-[#eeedff] px-2 py-0.5 text-[10px] font-bold text-[#5555d9]">
                          VIDEO MASTERCLASS
                        </span>
                        <h2 className="text-lg font-bold text-[#202438]">{video.title}</h2>
                        <p className="text-xs text-[#73798b]">{video.description}</p>
                      </div>

                      <div className="max-w-2xl mx-auto space-y-6">
                        {/* Video Player */}
                        <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black shadow-lg border border-slate-800 flex items-center justify-center relative">
                          <video
                            controls
                            className="w-full h-full object-cover"
                            poster={weekendPlansImg}
                          >
                            <source src={video.primarySrc} type="video/mp4" />
                            <source src={video.secondarySrc} type="video/mp4" />
                            <source src={video.fallbackSrc} type="video/mp4" />
                            Your browser does not support the video tag.
                          </video>
                        </div>

                        {/* Strategy Takeaway Cards */}
                        <div className="space-y-3">
                          <h4 className="text-sm font-bold text-[#202438]">Core Active Listening Disciplines</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div className="rounded-xl border border-[#e7e9ef] p-3.5 bg-slate-50 space-y-1">
                              <span className="text-xs font-bold text-[#5555d9]">1. Focused Attention</span>
                              <p className="text-[11px] text-[#73798b] leading-relaxed">
                                Resist external distractions and eliminate subvocalization while the speaker communicates.
                              </p>
                            </div>
                            <div className="rounded-xl border border-[#e7e9ef] p-3.5 bg-slate-50 space-y-1">
                              <span className="text-xs font-bold text-[#5555d9]">2. Distinguishing Core vs Filler</span>
                              <p className="text-[11px] text-[#73798b] leading-relaxed">
                                Identify high-value nouns, numbers, and key actions while letting small conversational fillers pass.
                              </p>
                            </div>
                            <div className="rounded-xl border border-[#e7e9ef] p-3.5 bg-slate-50 space-y-1">
                              <span className="text-xs font-bold text-[#5555d9]">3. Mental Chunking</span>
                              <p className="text-[11px] text-[#73798b] leading-relaxed">
                                Group incoming stream data into meaningful chronological clauses rather than isolated words.
                              </p>
                            </div>
                            <div className="rounded-xl border border-[#e7e9ef] p-3.5 bg-slate-50 space-y-1">
                              <span className="text-xs font-bold text-[#5555d9]">4. Accurate Retelling</span>
                              <p className="text-[11px] text-[#73798b] leading-relaxed">
                                Restructure core takeaways into your own words with correct CEFR grammar and sequence markers.
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </main>
        ) : (
          /* ── VIEW 2B: STANDARD ENGLISH LESSON WORKSPACE ───────────────────── */
          <main className="flex-1 overflow-hidden p-6 flex flex-col justify-between gap-4 h-full bg-[#f8f9fb]">
            {/* Top Subheader */}
            <div className="flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setActiveTab('dashboard');
                }}
                className="flex items-center gap-2 text-xs font-semibold text-[#73798b] hover:text-[#202438] transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to dashboard
              </button>
              <span className="text-xs text-[#73798b]">Your progress is saved automatically</span>
            </div>

            {/* Lesson Title Banner */}
            <div className="flex items-center justify-between rounded-xl border border-[#e7e9ef] bg-white px-5 py-3 shadow-2xs shrink-0">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-[#eeedff] px-2.5 py-0.5 text-[10px] font-bold text-[#5555d9]">
                    {currentSpace.tag.toUpperCase()}
                  </span>
                  <span className="text-xs font-medium text-[#73798b]">
                    {activeUnitTitle || currentSpace.pickup.unit}
                  </span>
                </div>
                <h1 className="text-lg font-bold tracking-tight text-[#202438]">
                  {activeLessonTitle || currentSpace.pickup.lesson}
                </h1>
              </div>

              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setActiveTab('dashboard');
                }}
                className="flex items-center gap-2 rounded-xl border border-[#e7e9ef] px-4 py-2 text-xs font-bold text-[#202438] hover:bg-slate-50 transition-colors"
              >
                <span>Save & exit</span>
              </button>
            </div>

            {/* 2-Column Lesson Workspace */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 flex-1 min-h-0">
              {/* Left 2 Cols: The Interactive Exercise */}
              <div className="lg:col-span-2 rounded-2xl border border-[#e7e9ef] bg-white p-5 shadow-2xs flex flex-col justify-between min-h-0">
                {/* Progress Header */}
                <div className="space-y-2 shrink-0">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <div className="flex items-center gap-2 text-[#5555d9]">
                      <Headphones className="h-4 w-4" />
                      <span className="tracking-wide">
                        {currentSpace.pickup.category.toUpperCase()}
                      </span>
                    </div>
                    <span className="text-[#73798b] font-medium text-xs">
                      {currentSpace.pickup.questionProgress}
                    </span>
                  </div>

                  {/* 10-Segment Progress Bar */}
                  <div className="grid grid-cols-10 gap-1.5">
                    <div className="h-2 rounded-full bg-[#31835f]" />
                    <div className="h-2 rounded-full bg-[#31835f]" />
                    <div className="h-2 rounded-full bg-[#31835f]" />
                    <div className="h-2 rounded-full bg-[#5555d9]" />
                    <div className="h-2 rounded-full bg-[#e7e9ef]" />
                    <div className="h-2 rounded-full bg-[#e7e9ef]" />
                    <div className="h-2 rounded-full bg-[#e7e9ef]" />
                    <div className="h-2 rounded-full bg-[#e7e9ef]" />
                    <div className="h-2 rounded-full bg-[#e7e9ef]" />
                    <div className="h-2 rounded-full bg-[#e7e9ef]" />
                  </div>
                </div>

                {/* Question Prompt */}
                <div className="shrink-0 my-1">
                  <h2 className="text-base font-bold text-[#202438]">{currentQuestion.prompt}</h2>
                  <p className="text-xs text-[#73798b]">{currentQuestion.subPrompt}</p>
                </div>

                {/* Audio Player Card */}
                <div className="rounded-xl border border-[#e7e9ef] bg-[#f8f9fb] p-3 space-y-2 shrink-0 my-1">
                  <div className="flex items-center gap-4">
                    {/* Play Button */}
                    <button
                      type="button"
                      onClick={() => setIsPlayingAudio(!isPlayingAudio)}
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-[#5555d9] text-white shadow-2xs hover:bg-[#4444c4] transition-all shrink-0"
                    >
                      {isPlayingAudio ? (
                        <Pause className="h-4 w-4 fill-white" />
                      ) : (
                        <Play className="h-4 w-4 fill-white ml-0.5" />
                      )}
                    </button>

                    {/* Waveform Visualization */}
                    <div className="flex-1 space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-[#73798b]">
                        <span>0:08</span>
                        <span>0:24</span>
                      </div>
                      <div className="flex h-5 items-center gap-[2px]">
                        {[
                          40, 65, 30, 85, 95, 60, 45, 90, 100, 75, 50, 80, 65, 90, 85, 70, 95,
                          60, 40, 75, 90, 100, 80, 60, 45, 70, 85, 90, 75, 60, 40, 55, 70, 85,
                          65, 50, 40, 30, 45, 60, 50, 40, 30, 20,
                        ].map((height, i) => (
                          <div
                            key={i}
                            className={`flex-1 rounded-full transition-all ${i < 16 ? 'bg-[#5555d9]' : 'bg-[#e7e9ef]'
                              }`}
                            style={{ height: `${height}%` }}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Speed & Volume Controls */}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setAudioSpeed(
                            audioSpeed === '1×' ? '0.75×' : audioSpeed === '0.75×' ? '1.25×' : '1×',
                          )
                        }
                        className="rounded-lg border border-[#e7e9ef] bg-white px-2.5 py-1 text-xs font-bold text-[#202438] hover:bg-slate-100"
                      >
                        {audioSpeed}
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsMuted(!isMuted)}
                        className="rounded-lg p-1.5 text-[#73798b] hover:bg-slate-200"
                      >
                        {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Sentence with blank */}
                <div className="rounded-xl border border-[#e7e9ef] bg-white p-3 text-center shrink-0">
                  <p className="text-sm font-medium text-[#202438]">
                    {currentQuestion.sentenceTemplate}
                    <span className="inline-block min-w-32 border-b-2 border-dashed border-[#5555d9] px-2 py-0.5 font-bold text-[#5555d9]">
                      {selectedAnswer
                        ? currentQuestion.options.find((o) => o.key === selectedAnswer)?.text ??
                        '________'
                        : '________'}
                    </span>
                    ”
                  </p>
                </div>

                {/* 4 MCQ Option Cards */}
                <div className="grid grid-cols-2 gap-2.5 my-1">
                  {currentQuestion.options.map((opt) => {
                    const isSelected = selectedAnswer === opt.key;
                    let style = 'border-[#e7e9ef] hover:border-slate-300 bg-white';
                    if (isSelected) {
                      if (answerChecked) {
                        style = opt.correct
                          ? 'border-[#31835f] bg-[#eaf5ed]'
                          : 'border-red-500 bg-red-50';
                      } else {
                        style = 'border-[#5555d9] bg-[#eeedff]/40 shadow-xs';
                      }
                    }

                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => {
                          setSelectedAnswer(opt.key);
                          setAnswerChecked(false);
                        }}
                        className={`flex items-center gap-3 rounded-xl border-2 p-3 text-left transition-all ${style}`}
                      >
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold ${isSelected
                              ? 'bg-[#5555d9] text-white'
                              : 'bg-slate-100 text-[#73798b]'
                            }`}
                        >
                          {opt.key}
                        </span>
                        <span className="text-xs font-bold text-[#202438]">{opt.text}</span>
                        {answerChecked && isSelected && (
                          <span className="ml-auto">
                            {opt.correct ? (
                              <CheckCircle2 className="h-4 w-4 text-[#31835f]" />
                            ) : (
                              <XCircle className="h-4 w-4 text-red-500" />
                            )}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Bottom Action Footer */}
                <div className="flex items-center justify-between border-t border-[#e7e9ef] pt-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowHint(!showHint)}
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#73798b] hover:text-[#5555d9]"
                  >
                    <Lightbulb className="h-4 w-4" />
                    <span>Need a hint?</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!selectedAnswer}
                      onClick={() => setAnswerChecked(true)}
                      className="rounded-xl bg-[#5555d9] px-5 py-2 text-xs font-bold text-white shadow-2xs hover:bg-[#4343c4] disabled:opacity-50 transition-all"
                    >
                      {answerChecked ? 'Next question →' : 'Check answer'}
                    </button>
                  </div>
                </div>

                {/* Hint dialog if requested */}
                {showHint && (
                  <div className="rounded-lg bg-amber-50 p-2.5 text-xs text-amber-900 border border-amber-200 mt-1">
                    <span className="font-bold">Grammar Hint: </span>
                    {currentQuestion.hint}
                  </div>
                )}
              </div>

              {/* Right 1 Col: Lesson Companion Panel */}
              <div className="flex flex-col justify-between gap-3 min-h-0">
                {/* Outline Card */}
                <div className="rounded-2xl border border-[#e7e9ef] bg-white p-4 space-y-2 shrink-0 shadow-2xs">
                  <h3 className="text-xs font-bold text-[#202438]">In this lesson</h3>
                  <div className="space-y-1">
                    {[
                      { title: '1. Warm-up & vocabulary', done: true },
                      { title: '2. Auditory comprehension check', done: true },
                      { title: '3. Form & syntax principles', done: true },
                      { title: '4. Practice conversation & drill', active: true },
                      { title: '5. Diagnostic benchmark quiz' },
                    ].map((step, i) => (
                      <div
                        key={i}
                        className={`flex items-center gap-2 text-xs rounded-lg px-2.5 py-1 ${step.active
                            ? 'bg-[#eeedff] text-[#5555d9] font-bold'
                            : step.done
                              ? 'text-[#31835f]'
                              : 'text-[#73798b]'
                          }`}
                      >
                        {step.done ? (
                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                        ) : step.active ? (
                          <Play className="h-2.5 w-2.5 fill-[#5555d9]" />
                        ) : (
                          <span className="h-1.5 w-1.5 rounded-full bg-slate-300 ml-1 mr-0.5" />
                        )}
                        <span>{step.title}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Listening Tip */}
                <div className="rounded-2xl border border-[#cbe8d7] bg-[#eaf5ed] p-3.5 space-y-1 shrink-0 shadow-2xs">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#31835f]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Listening tip</span>
                  </div>
                  <p className="text-[11px] text-[#31835f]/90 leading-snug">
                    {currentQuestion.listeningTip}
                  </p>
                </div>

                {/* Student Notebook */}
                <div className="rounded-2xl border border-[#e7e9ef] bg-white p-4 flex flex-col justify-between flex-1 min-h-0 shadow-2xs">
                  <div className="flex items-center justify-between shrink-0 pb-1">
                    <h3 className="text-xs font-bold text-[#202438]">My notebook</h3>
                    <button
                      type="button"
                      onClick={() => setIsAddingNote(true)}
                      className="flex items-center gap-1 text-xs font-bold text-[#5555d9] hover:underline"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add note</span>
                    </button>
                  </div>

                  <div className="flex-1 min-h-0 overflow-y-auto space-y-1.5 my-1 pr-1">
                    {notes.map((note, i) => (
                      <div
                        key={i}
                        className="rounded-lg bg-slate-50 p-2 text-xs text-[#202438] border border-[#e7e9ef]/60"
                      >
                        {note}
                      </div>
                    ))}
                    {isAddingNote && (
                      <div className="space-y-1.5">
                        <textarea
                          value={newNote}
                          onChange={(e) => setNewNote(e.target.value)}
                          placeholder="Type your study note..."
                          className="w-full rounded-md border border-[#5555d9] p-2 text-xs outline-hidden resize-none"
                          rows={2}
                          autoFocus
                        />
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setIsAddingNote(false)}
                            className="rounded px-2.5 py-1 text-xs text-slate-500"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (newNote.trim()) {
                                setNotes([...notes, newNote.trim()]);
                                setNewNote('');
                                setIsAddingNote(false);
                              }
                            }}
                            className="rounded bg-[#5555d9] px-2.5 py-1 text-xs font-bold text-white"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </main>
        )}
      </div>
    </div>
  );
}
