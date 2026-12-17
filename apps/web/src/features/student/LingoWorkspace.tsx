import { useState, useEffect, useLayoutEffect, useMemo, useRef, useCallback, Fragment } from 'react';
import { studentTelemetry } from '../../lib/student-telemetry';
import { stationApi } from '../../lib/station-api';
import {
  AssignmentNotificationRow,
  collectSeenNotificationKeys,
  countUnseenNotifications,
  sortAssignmentsForBell,
  type StudentAssignmentItem,
} from './AssignmentNotificationsList';
import {
  Languages,
  Home,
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
  PenTool,
  ChartNoAxesCombined,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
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
  Search,
  Layers,
  Mic,
  Edit3,
  History,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useStudentSession, type StudentSessionUser } from '../../stores/student-session-store';
import weekendPlansImg from '../../assets/weekend_plans.png';
import languageLabImg from '../../assets/language-lab.jpg';
import { BrandLogo } from '@/components/brand/BrandLogo';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
} from '@/components/ui/breadcrumb';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import {
  generateProceduralTenseExam,
  evaluateTenseExam,
  buildTenseErrors,
} from './proceduralTenseEngine';
// Content now comes from the database (loaded by content/LearningContentGate).
// Original import, kept for reference:
// import {
//   DATABASE_SYLLABUS_SPACES,
//   STUDENT_SCORE_RECORDS,
//   SENTENCE_READING_DATA,
//   PRE_A1_STORIES,
//   TENSE_WISE_QUIZZES_DATA,
//   TENSES_DATABASE,
//   getStudentOverallSummary,
//   type SyllabusSpace,
//   type SyllabusNodeItem,
//   type ReadingSentence,
//   type ReadingLevel,
//   type ParagraphStory,
//   type TenseQuizQuestion,
//   type TenseQuizSection,
//   type TenseReference,
// } from './syllabus-data';
// Content now comes from the database (loaded by content/LearningContentGate).
// Original import, kept for reference:
// import {
//   READ_UP_SPEED_UP_DATA,
//   ACTIVE_LISTENING_LAB_DATA,
//   type SpeedReadingExercise,
//   type SpeedReadingQuestion,
//   type ActiveListeningMCQQuestion,
//   type ActiveListeningClozeQuestion,
// } from './reading-listening-data';
// Content now comes from the database (loaded by content/LearningContentGate).
// Original import, kept for reference:
// import {
//   EXTENDED_ACTIVE_LISTENING_EXERCISES,
// } from './activeListeningExtendedData';
import { ActiveListeningExerciseView } from './ActiveListeningExerciseView';
import { UppercaseLowercaseLessonView } from './UppercaseLowercaseLessonView';
import { LetterNamesSoundsLessonView } from './LetterNamesSoundsLessonView';
import { VowelsConsonantsLessonView } from './VowelsConsonantsLessonView';
import { BasicPhonicsLessonView } from './BasicPhonicsLessonView';
import { SimpleWordReadingLessonView } from './SimpleWordReadingLessonView';
import { WordRecognitionLessonView } from './WordRecognitionLessonView';
import { PictureWordMatchingLessonView } from './PictureWordMatchingLessonView';
import { ListeningPracticeA1LessonView } from './ListeningPracticeA1LessonView';
import { InteractiveExercisesA1LessonView } from './InteractiveExercisesA1LessonView';
import { SubjectPronounsA1LessonView } from './SubjectPronounsA1LessonView';
import { AmIsAreA1LessonView } from './AmIsAreA1LessonView';
import { HaveAndHasA1LessonView } from './HaveAndHasA1LessonView';
import { ThereIsAreA1LessonView } from './ThereIsAreA1LessonView';
import { SingularPluralA1LessonView } from './SingularPluralA1LessonView';
import { BasicAdjectivesA1LessonView } from './BasicAdjectivesA1LessonView';
import { PrepositionsPlaceA1LessonView } from './PrepositionsPlaceA1LessonView';
import { GrammarPracticeA1LessonView } from './GrammarPracticeA1LessonView';
import { WhatWhoWhereA1LessonView } from './WhatWhoWhereA1LessonView';
import { YesNoQuestionsA1LessonView } from './YesNoQuestionsA1LessonView';
import { AskingInfoA1LessonView } from './AskingInfoA1LessonView';
import { SentenceWritingA1LessonView } from './SentenceWritingA1LessonView';
import { LetterWritingA1LessonView } from './LetterWritingA1LessonView';
import { ShortMessagesA1LessonView } from './ShortMessagesA1LessonView';
import { PersonalDetailsA1LessonView } from './PersonalDetailsA1LessonView';
import { DemonstrativesA1LessonView } from './DemonstrativesA1LessonView';
import { ArticlesA1LessonView } from './ArticlesA1LessonView';
import { FirstConversationsA1LessonView } from './FirstConversationsA1LessonView';
import { VocabularyBankDictionaryView } from './VocabularyBankDictionaryView';
import { ListeningQuestionBankView } from './ListeningQuestionBankView';
import { ReadingQuestionBankView } from './ReadingQuestionBankView';
import { SpeakingAssessmentView } from './SpeakingAssessmentView';
import { WritingAssessmentView } from './WritingAssessmentView';
import { DailyRoutinesLessonView } from './DailyRoutinesLessonView';
import { VerbFormsLessonView } from './VerbFormsLessonView';
import { TensesGrammarLessonView } from './TensesGrammarLessonView';
import { DescribingPeoplePlacesLessonView } from './DescribingPeoplePlacesLessonView';
import { ShoppingTravelLessonView } from './ShoppingTravelLessonView';
import { ConversationRoleplayLessonView } from './ConversationRoleplayLessonView';
import { ListeningReadingLessonView } from './ListeningReadingLessonView';
import { ParagraphWritingLessonView } from './ParagraphWritingLessonView';
import { NarrationExperiencesLessonView } from './NarrationExperiencesLessonView';
import { GroupDiscussionLessonView } from './GroupDiscussionLessonView';
import { InterviewListeningLessonView } from './InterviewListeningLessonView';
import { ReadingComprehensionB1LessonView } from './ReadingComprehensionB1LessonView';
import { EssayWritingLessonView } from './EssayWritingLessonView';
import { StressRhythmLessonView } from './StressRhythmLessonView';
import { PresentationLessonView } from './PresentationLessonView';
import { B2GrammarLessonView } from './B2GrammarLessonView';
import { AuthenticListeningB2LessonView } from './AuthenticListeningB2LessonView';
import { CriticalReadingB2LessonView } from './CriticalReadingB2LessonView';
import { FormalWritingB2LessonView } from './FormalWritingB2LessonView';
import { ConnectedSpeechB2LessonView } from './ConnectedSpeechB2LessonView';
import { DebatesDiscussionsB2LessonView } from './DebatesDiscussionsB2LessonView';
import { ProfessionalCommC1LessonView } from './ProfessionalCommC1LessonView';
import { AdvListeningReadingC1LessonView } from './AdvListeningReadingC1LessonView';
import { ReportsProposalsC1LessonView } from './ReportsProposalsC1LessonView';
import { NegotiationDebateC1LessonView } from './NegotiationDebateC1LessonView';
import { IntonationC1LessonView } from './IntonationC1LessonView';
import { AdvVocabC1LessonView } from './AdvVocabC1LessonView';
import { MinimalPairsLessonView } from './MinimalPairsLessonView';
import { WordPhrasalStressLessonView } from './WordPhrasalStressLessonView';
import { BackChainingLessonView } from './BackChainingLessonView';
import { IpaPhonemicLessonView } from './IpaPhonemicLessonView';
import { RhythmJokesLessonView } from './RhythmJokesLessonView';
import { RhythmPoemsLessonView } from './RhythmPoemsLessonView';
import { LessonSaveExitFooter, NextLessonButton } from './LessonSaveExitFooter';
import {
  AttemptHistoryBankView,
  WrittenSubmissionDetailsCard,
  isWrittenTaskSubmission,
} from './AttemptHistoryBankView';
import { LearningPathOverviewView, type DailyStudyBucket } from './LearningPathOverviewView';
import { VideoFavouriteAutoDecorator } from './VideoFavouriteAutoDecorator';
import { VideoFavouriteButton } from './VideoFavouriteButton';
import { computeSyllabusProgressMap, matchesSyllabusSpace } from './syllabusProgress';
import { buildStudyDayMap, computeConsecutiveDayStreak, toLocalDateKey } from './studyStreak';
import { speakOffline, stopOfflineSpeech } from './offlineSpeech';
import {
  getAttemptDurations,
  formatDurationCompact,
  startLessonTimer,
  stopLessonTimer,
  getActiveLessonDurationSeconds,
  type WrittenTaskSubmissionDetails,
} from './resultTracker';
import { HelpAndSupportModal } from './HelpAndSupportModal';
import { LanguageFlag } from './dashboard/LanguageFlag';
import { DesktopEnglishReader } from './desktop/DesktopEnglishReader';
import { DesktopHeader, type DesktopLessonChromeProps } from './desktop/DesktopHeader';
import { DATABASE_SYLLABUS_SPACES, STUDENT_SCORE_RECORDS, SENTENCE_READING_DATA, PRE_A1_STORIES, TENSE_WISE_QUIZZES_DATA, TENSES_DATABASE, getStudentOverallSummary, READ_UP_SPEED_UP_DATA, ACTIVE_LISTENING_LAB_DATA, EXTENDED_ACTIVE_LISTENING_EXERCISES } from './content/english-lab-content';
import type { SyllabusSpace, SyllabusNodeItem, ReadingSentence, ReadingLevel, ParagraphStory, TenseQuizQuestion, TenseQuizSection, TenseReference } from './content/types/syllabus-data';
import type { SpeedReadingExercise, SpeedReadingQuestion, ActiveListeningMCQQuestion, ActiveListeningClozeQuestion } from './content/types/reading-listening-data';

export const BellIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
    <path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.268 21a2 2 0 0 0 3.464 0m-10.47-5.674A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>
  </svg>
);

export const QuestionIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 32 32" {...props}>
    <path fill="currentColor" d="M16 4c-4.328 0-8 3.055-8 7v3h6v-3c0-.148.09-.363.438-.594c.347-.23.914-.406 1.562-.406c.652 0 1.219.176 1.563.406s.437.43.437.594c0 .578-.188.98-.563 1.438s-.957.93-1.593 1.468C14.566 14.988 13 16.496 13 19v1h6v-1c0-.34.125-.578.5-.969c.375-.39.996-.851 1.656-1.406C22.476 15.515 24 13.816 24 11c0-3.91-3.664-7-8-7m0 2c3.395 0 6 2.367 6 5c0 2.145-.977 3.102-2.156 4.094c-.59.496-1.219.98-1.782 1.562c-.347.36-.617.828-.812 1.344h-1.938c.313-1.012.922-1.781 1.844-2.563c.614-.515 1.282-1.054 1.844-1.75c.563-.695 1-1.605 1-2.687c0-.96-.57-1.758-1.313-2.25C17.945 8.258 17.005 8 16 8c-1.008 0-1.95.258-2.688.75C12.575 9.242 12 10.043 12 11v1h-2v-1c0-2.684 2.598-5 6-5m-3 16v6h6v-6zm2 2h2v2h-2z"/>
  </svg>
);

interface LingoWorkspaceProps {
  student: StudentSessionUser;
  /** This seat's station token — what authenticates the report-card telemetry. */
  stationToken?: string | null;
  seatText?: string | null;
  desktopChrome?: DesktopLessonChromeProps;
  onOpenDrawer?: () => void;
  onExit?: () => void;
  onSignOut?: () => void;
  onOpenDictionary?: () => void;
  onOpenAssignment?: (assignmentId: string) => void;
  onOpenAssignments?: () => void;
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
  lessonTimeSpentSeconds?: number;
  assessmentTimeSpentSeconds?: number;
  formattedLessonDuration?: string;
  formattedAssessmentDuration?: string;
  paperType?: 'standard' | 'procedural' | 'comprehension' | 'drill';
  attemptNumber?: number;
  sectionBreakdown?: StudentAttemptSection[];
  weakAreas?: string[];
  recommendations?: string;
  teacherNotes?: string;
  writtenSubmission?: WrittenTaskSubmissionDetails;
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
  desktopChrome,
  onOpenAssignment,
  onOpenAssignments,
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

  // Student Attempt History (live per student, persisted in localStorage, with server sync and seed fallback)
  const [studentAttempts, setStudentAttempts] = useState<StudentAttemptRecord[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        // Clean legacy global session key
        localStorage.removeItem('tq_active_exam_session');
        const raw = localStorage.getItem(`lab_student_attempts_${displayStudentId}`);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            // Filter out any bogus auto-restored 0/50 attempts where student didn't actually answer
            const valid = parsed.filter((a: StudentAttemptRecord) => {
              if (a.attemptId?.startsWith('tq_restored_')) return false;
              if (
                a.score === 0 &&
                a.total === 50 &&
                (a.category === 'Diagnostic Exam' || a.topicName?.includes('Tenses-Wise')) &&
                (!a.errors || a.errors.length === 0 || a.errors.every((err) => !err.given))
              ) {
                return false;
              }
              return true;
            });
            if (valid.length !== parsed.length) {
              localStorage.setItem(`lab_student_attempts_${displayStudentId}`, JSON.stringify(valid));
            }
            return valid;
          }
        }
      } catch (e) {
        console.error('Failed to load student attempts:', e);
      }
    }
    // Also include imported/seed records from STUDENT_SCORE_RECORDS if available
    const seedRecords: StudentAttemptRecord[] = STUDENT_SCORE_RECORDS.filter(
      (s) => s.studentId === displayStudentId || s.studentId === student.serviceNumber
    ).map((s) => {
      const durations = getAttemptDurations({
        timeSpentSeconds: s.timeSpentSeconds,
        topicName: s.testName,
        unitName: s.testName,
        total: s.total,
      });
      return {
        attemptId: s.attemptId,
        studentId: s.studentId,
        timestamp: new Date(s.timestamp).toISOString(),
        formattedDate: s.formattedDate,
        spaceId: s.folderId,
        spaceName: DATABASE_SYLLABUS_SPACES.find((sp) => sp.id === s.folderId)?.displayName || 'Grammar & Test Bank',
        unitName: s.testName,
        topicName: s.testName,
        category: s.testCategory,
        score: s.score,
        total: s.total,
        percentage: s.percentage,
        difficulty: s.difficulty,
        cefrLevel: 'B1',
        timeSpentSeconds: durations.totalSeconds,
        formattedDuration: durations.formattedTotalDuration,
        lessonTimeSpentSeconds: durations.lessonSeconds,
        assessmentTimeSpentSeconds: durations.assessmentSeconds,
        formattedLessonDuration: durations.formattedLessonDuration,
        formattedAssessmentDuration: durations.formattedAssessmentDuration,
        grade: s.grade,
        weakAreas: [],
        recommendations: s.recommendations,
        teacherNotes: s.teacherNotes,
        paperType: 'standard' as const,
      };
    });
    return seedRecords;
  });

  // ── Teacher report-card telemetry ─────────────────────────────────────────
  // Every attempt is queued for upload to the server (keyed by attemptId,
  // so a replay is a no-op), together with section diagnostics and questions
  // the student got wrong so the teacher portal report card reflects full analysis.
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
        writtenSubmission: a.writtenSubmission,
      },
    });
  };

  // Point the telemetry at this seat + student, then replay the local history
  // (the server skips attempts it already has).
  useEffect(() => {
    studentTelemetry.configure({ token: stationToken ?? null, serviceNumber: displayStudentId });
  }, [stationToken, displayStudentId]);

  const [serverActivityDates, setServerActivityDates] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(`lab.activity_dates_${displayStudentId}`);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((d): d is string => typeof d === 'string') : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(`lab.activity_dates_${displayStudentId}`);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      setServerActivityDates(Array.isArray(parsed) ? parsed.filter((d): d is string => typeof d === 'string') : []);
    } catch {
      setServerActivityDates([]);
    }
  }, [displayStudentId]);

  const backlogSentRef = useRef<string | null>(null);
  useEffect(() => {
    const syncToken = stationToken ?? useStudentSession.getState().token ?? null;
    const syncKey = `${displayStudentId}:${syncToken ?? 'local'}`;
    if (backlogSentRef.current === syncKey) return;
    backlogSentRef.current = syncKey;
    try {
      const raw = localStorage.getItem(`lab_student_attempts_${displayStudentId}`);
      const stored: unknown = raw ? JSON.parse(raw) : [];
      if (Array.isArray(stored)) {
        for (const a of stored as StudentAttemptRecord[]) if (a?.attemptId) uploadAttempt(a);
      }
    } catch {
      /* unreadable local history — nothing to replay */
    }

    // Also fetch any recorded activity events from the server to keep student and teacher portal synchronized
    stationApi.myActivityEvents(syncToken).then((serverEvents) => {
      if (!Array.isArray(serverEvents) || serverEvents.length === 0) return;
      const syncedDates = new Set<string>();
      for (const e of serverEvents) {
        if (e.kind === 'TEST_ABANDON') continue;
        const d = new Date(e.occurredAt);
        if (!Number.isNaN(d.getTime())) syncedDates.add(toLocalDateKey(d));
      }
      if (syncedDates.size > 0) {
        setServerActivityDates((prev) => {
          const merged = [...new Set([...prev, ...syncedDates])].sort();
          if (merged.length === prev.length) return prev;
          try {
            localStorage.setItem(`lab.activity_dates_${displayStudentId}`, JSON.stringify(merged));
          } catch { }
          return merged;
        });
      }
      const testAttempts = serverEvents.filter((e) => e.kind === 'TEST_ATTEMPT');
      if (testAttempts.length === 0) return;
      setStudentAttempts((prev) => {
        const existingIds = new Set(prev.map((a) => a.attemptId));
        const newRecords: StudentAttemptRecord[] = [];
        for (const e of testAttempts) {
          const clientId = e.clientId || e.id;
          if (existingIds.has(clientId)) continue;
          if (clientId?.startsWith('tq_restored_')) continue;
          if (
            e.score === 0 &&
            e.total === 50 &&
            (e.category === 'Diagnostic Exam' || e.title?.includes('Tenses-Wise'))
          ) {
            continue;
          }
          const p = (e.payload && typeof e.payload === 'object' ? e.payload : {}) as Record<string, any>;
          const total = e.total || 50;
          const score = e.score || 0;
          const pct = e.percentage ?? Math.round((score / total) * 100);
          const sec = e.durationSec || 60;
          newRecords.push({
            attemptId: clientId,
            studentId: e.studentId || displayStudentId,
            timestamp: e.occurredAt,
            formattedDate:
              new Date(e.occurredAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
              ' ' +
              new Date(e.occurredAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
            spaceId: p.spaceId || '10_grammar_and_test_bank',
            spaceName: p.spaceName || 'Grammar & Test Bank',
            unitName: p.unitName || 'Assessment',
            topicName: e.title || 'Assessment',
            category: e.category || 'Practice',
            score,
            total,
            percentage: pct,
            difficulty: p.difficulty || 'Normal',
            cefrLevel: p.cefrLevel || 'B1',
            timeSpentSeconds: sec,
            formattedDuration: `${Math.floor(sec / 60)}m ${sec % 60}s`,
            grade: p.grade || (pct >= 85 ? 'A (Mastery)' : pct >= 70 ? 'B (Proficient)' : pct >= 50 ? 'C (Developing)' : 'D (Needs Practice)'),
            sectionBreakdown: p.sections || [],
            weakAreas: p.weakAreas || [],
            recommendations: p.recommendations || '',
            teacherNotes: p.teacherNotes || '',
            paperType: p.paperType || 'procedural',
            attemptNumber: p.attemptNumber || 1,
            errors: p.errors || [],
            writtenSubmission: p.writtenSubmission,
          });
        }
        if (newRecords.length === 0) return prev;
        const merged = [...newRecords, ...prev];
        try {
          localStorage.setItem(`lab_student_attempts_${displayStudentId}`, JSON.stringify(merged));
        } catch { }
        return merged;
      });
    }).catch(() => {
      /* offline or unauthenticated station — relies on local queue */
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stationToken, displayStudentId]);

  // Track expanded attempt row in the Verified Assessments table
  const [expandedAttemptId, setExpandedAttemptId] = useState<string | null>(null);
  const scoresRowRefs = useRef<Map<string, HTMLTableRowElement>>(new Map());
  const scoresExpandedOriginsRef = useRef<Map<string, { viewportTop: number; scrollY: number }>>(new Map());
  const pendingScoresAnchorRef = useRef<{ id: string; targetViewportTop: number } | null>(null);

  const handleToggleScoresAttempt = (attemptId: string) => {
    const isClosing = expandedAttemptId === attemptId;
    const el = scoresRowRefs.current.get(attemptId);

    if (isClosing) {
      if (el) {
        const rect = el.getBoundingClientRect();
        const isHeaderInView = rect.top >= 100 && rect.top <= window.innerHeight - 120;
        let targetViewportTop: number;
        if (isHeaderInView) {
          targetViewportTop = rect.top;
        } else {
          const origin = scoresExpandedOriginsRef.current.get(attemptId);
          if (origin && origin.viewportTop >= 100 && origin.viewportTop <= window.innerHeight - 120) {
            targetViewportTop = origin.viewportTop;
          } else {
            targetViewportTop = 130;
          }
        }
        pendingScoresAnchorRef.current = { id: attemptId, targetViewportTop };
      } else {
        pendingScoresAnchorRef.current = null;
      }
      setExpandedAttemptId(null);
    } else {
      if (el) {
        const rect = el.getBoundingClientRect();
        const currentScrollY = window.scrollY || document.documentElement.scrollTop;
        scoresExpandedOriginsRef.current.set(attemptId, {
          viewportTop: rect.top,
          scrollY: currentScrollY,
        });
        const targetViewportTop = rect.top >= 100 && rect.top <= window.innerHeight - 180 ? rect.top : 130;
        pendingScoresAnchorRef.current = { id: attemptId, targetViewportTop };
      }
      setExpandedAttemptId(attemptId);
    }
  };

  useLayoutEffect(() => {
    if (!pendingScoresAnchorRef.current) return;
    const { id, targetViewportTop } = pendingScoresAnchorRef.current;
    pendingScoresAnchorRef.current = null;

    const el = scoresRowRefs.current.get(id);
    if (!el) return;

    const restorePosition = () => {
      const cardRect = el.getBoundingClientRect();
      const currentScrollY = window.scrollY || document.documentElement.scrollTop;
      const cardDocTop = cardRect.top + currentScrollY;
      const targetScrollY = Math.max(0, Math.round(cardDocTop - targetViewportTop));
      window.scrollTo({
        top: targetScrollY,
        behavior: 'instant' as ScrollBehavior,
      });
    };

    restorePosition();
    const rafId = requestAnimationFrame(() => {
      restorePosition();
    });
    return () => cancelAnimationFrame(rafId);
  }, [expandedAttemptId]);

  const [scoresFilterModule, setScoresFilterModule] = useState<string>('all');
  const [scoresSearchQuery, setScoresSearchQuery] = useState<string>('');

  // Lesson mode: 'study' opens lesson from the beginning; 'assessment' opens & scrolls to quiz/assessment
  const [lessonInitialMode, setLessonInitialMode] = useState<'study' | 'assessment'>('study');
  const [lessonResetKey, setLessonResetKey] = useState<number>(0);

  const openAttemptRecordInWorkspace = (record: StudentAttemptRecord, retake = false) => {
    stopAudio();
    const mode: 'study' | 'assessment' = retake ? 'assessment' : 'study';
    setLessonInitialMode(mode);
    setLessonResetKey(Date.now());

    const norm = (str?: string) => (str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const recAttemptId = (record.attemptId || '').toLowerCase();
    const recSpaceId = (record.spaceId || '').toLowerCase();
    const recSpaceName = norm(record.spaceName);
    const recUnitName = norm(record.unitName);
    const recTopicName = norm(record.topicName);
    const recCategory = norm(record.category);

    // ── 1. Pre-A1 Diagnostic Space ──
    if (
      recSpaceId === 'pre_a1' ||
      recSpaceName.includes('prea1') ||
      recAttemptId.startsWith('story_') ||
      recAttemptId.startsWith('01_pt_reading')
    ) {
      setSelectedSpaceId('pre_a1');
      if (
        recAttemptId.includes('01_pt_reading') ||
        recTopicName.includes('60progressive') ||
        recTopicName.includes('sentencereading')
      ) {
        setActiveUnitId('01_pt_reading');
        setActiveLessonTitle('Progressive Sentence Reading (60 Sentences)');
        setActiveUnitTitle('Pre-A1 Placement Diagnostic');
        setPreA1Mode('sentences');
        if (retake) {
          setPreA1SentenceAnswers({});
          setPreA1SelectedOption(null);
          setPreA1Checked(false);
          setPreA1QuizSubmitted(false);
          setPreA1SentenceIdx(0);
        }
      } else {
        const matchStoryIdx = PRE_A1_STORIES.findIndex((s) => {
          const sId = s.id.toLowerCase();
          const sTitle = norm(s.title);
          return (
            recAttemptId.includes(sId) ||
            recTopicName.includes(sTitle) ||
            recUnitName.includes(sTitle) ||
            recTopicName.includes(norm(s.hindiTitle))
          );
        });
        const resolvedStoryIdx = matchStoryIdx >= 0 ? matchStoryIdx : 0;
        const targetStory = PRE_A1_STORIES[resolvedStoryIdx];
        setActiveUnitId(`story_${targetStory.id}`);
        setActiveLessonTitle(targetStory.title);
        setActiveUnitTitle('Pre-A1 Placement Diagnostic: 5 Stories');
        setPreA1Mode('story');
        setSelectedStoryIdx(resolvedStoryIdx);
        if (retake) {
          setStoryQuizAnswers({});
          setStoryQuizSubmitted(false);
          setStoryQuizIdx(0);
        }
      }
      setActiveTab('lesson');
      return;
    }

    // ── 2. Reading & Listening Lab Space ──
    if (
      recSpaceId === '09_reading_and_listening_lab' ||
      recSpaceName.includes('readingandlistening') ||
      recSpaceName.includes('readinglistening')
    ) {
      setSelectedSpaceId('09_reading_and_listening_lab');
      if (
        recAttemptId.startsWith('ru_su') ||
        recUnitName.includes('readupspeedup') ||
        recTopicName.includes('readupspeedup') ||
        recCategory.includes('readingcomprehension')
      ) {
        setRlLabMode('read_up_speed_up');
        setActiveUnitId('09_read_up_speed_up');
        setActiveLessonTitle('Read Up Speed Up');
        setActiveUnitTitle('Read Up Speed Up');
        if (retake) {
          setSpeedReadingPhase('reading');
          setSpeedReadingSeconds(0);
          setSpeedQuizAnswers({});
          setIsReadingTimerActive(true);
        }
      } else {
        setRlLabMode('active_listening');
        setActiveUnitId('09_active_listening');
        setActiveLessonTitle('Active Listening');
        setActiveUnitTitle('Active Listening');
      }
      setActiveTab('lesson');
      return;
    }

    // ── 3. Grammar & Test Bank Space ──
    if (
      recSpaceId === '10_grammar_and_test_bank' ||
      recSpaceId === '04_grammer_and_test_bank' ||
      recSpaceName.includes('grammartestbank')
    ) {
      setSelectedSpaceId('10_grammar_and_test_bank');
      if (
        recAttemptId.startsWith('wr_task') ||
        recUnitName.includes('writingassessment') ||
        recTopicName.includes('writingtask') ||
        recCategory.includes('writingtask')
      ) {
        setActiveUnitId('10_wr_tasks');
        setActiveLessonTitle('Writing Assessment Tasks');
        setActiveUnitTitle('Writing Assessment Tasks');
      } else if (
        recAttemptId.startsWith('lis_bank') ||
        recUnitName.includes('listeningquestionbank') ||
        recTopicName.includes('listeningbank') ||
        recCategory.includes('listeninglab')
      ) {
        setActiveUnitId('10_lis_bank');
        setActiveLessonTitle('Listening Question Bank');
        setActiveUnitTitle('Listening Question Bank');
      } else if (
        recAttemptId.startsWith('vocab_bank') ||
        recUnitName.includes('vocabularyquestionbank') ||
        recTopicName.includes('vocabbank')
      ) {
        setActiveUnitId('10_vocab_bank');
        setActiveLessonTitle('Vocabulary Question Bank');
        setActiveUnitTitle('Vocabulary Question Bank');
      } else {
        setActiveUnitId('10_tense_quizzes');
        setActiveLessonTitle('Tense-Wise Quizzes');
        setActiveUnitTitle('Grammar & Test Bank');
        setTenseMode('quiz');
        if (retake) {
          handleGenerateFreshPaper();
        }
      }
      setActiveTab('lesson');
      return;
    }

    // ── 4. Search across all curriculum spaces & units/children (A1, A2, B1, B2, C1) ──
    let matchedSpace: SyllabusSpace | undefined;
    let matchedUnit: SyllabusNodeItem | undefined;
    let matchedChild: SyllabusNodeItem | undefined;

    // Collect all candidate leaves across all spaces
    const candidates: Array<{
      space: SyllabusSpace;
      unit: SyllabusNodeItem;
      child?: SyllabusNodeItem;
      leaf: SyllabusNodeItem;
    }> = [];

    for (const sp of DATABASE_SYLLABUS_SPACES) {
      if (sp.id === '13_scores_and_progress') continue;
      for (const u of sp.units) {
        if (u.children && u.children.length > 0) {
          for (const ch of u.children) {
            candidates.push({ space: sp, unit: u, child: ch, leaf: ch });
          }
        } else {
          candidates.push({ space: sp, unit: u, child: undefined, leaf: u });
        }
      }
    }

    // Pass 1: Match by leaf ID in attemptId
    const foundById = candidates.find((c) => {
      const lid = c.leaf.id.toLowerCase();
      return recAttemptId.includes(lid) || recAttemptId.startsWith(lid);
    });

    if (foundById) {
      matchedSpace = foundById.space;
      matchedUnit = foundById.unit;
      matchedChild = foundById.child;
    }

    // Pass 2: Match by exact names or displayNames
    if (!matchedSpace) {
      const foundByName = candidates.find((c) => {
        const lName = norm(c.leaf.name);
        const lDisp = norm(c.leaf.displayName);
        return (
          lName === recUnitName ||
          lDisp === recUnitName ||
          lName === recTopicName ||
          lDisp === recTopicName
        );
      });
      if (foundByName) {
        matchedSpace = foundByName.space;
        matchedUnit = foundByName.unit;
        matchedChild = foundByName.child;
      }
    }

    // Pass 3: Match by substring keywords in topicName or unitName
    if (!matchedSpace) {
      const foundBySubstring = candidates.find((c) => {
        const lDisp = norm(c.leaf.displayName);
        if (lDisp.length < 4) return false;
        return (
          recTopicName.includes(lDisp) ||
          recUnitName.includes(lDisp) ||
          lDisp.includes(recUnitName) ||
          lDisp.includes(recTopicName)
        );
      });
      if (foundBySubstring) {
        matchedSpace = foundBySubstring.space;
        matchedUnit = foundBySubstring.unit;
        matchedChild = foundBySubstring.child;
      }
    }

    // Pass 4: Specific topic aliases
    if (!matchedSpace) {
      const aliasMap: Array<{ pattern: RegExp; spaceId: string; unitId: string }> = [
        // A2 Elementary
        { pattern: /tense.*60|60.*question|tenses.*grammar|a2.*tense/i, spaceId: '03_level_a2_elementary', unitId: 'a2_u02_tenses_grammar' },
        { pattern: /tense.*50|50.*mcq|tense.*diagnostics/i, spaceId: '10_grammar_and_test_bank', unitId: '10_tense_quizzes' },
        { pattern: /tense/i, spaceId: '03_level_a2_elementary', unitId: 'a2_u02_tenses_grammar' },
        { pattern: /verb.*form|conjugation/i, spaceId: '03_level_a2_elementary', unitId: 'a2_verb_and_its_forms' },
        { pattern: /daily.*routine/i, spaceId: '03_level_a2_elementary', unitId: 'a2_u01_daily_routines' },
        { pattern: /describ/i, spaceId: '03_level_a2_elementary', unitId: 'a2_u03_describing_people' },
        { pattern: /shopping|travel/i, spaceId: '03_level_a2_elementary', unitId: 'a2_u04_shopping_travel' },
        { pattern: /conversation|role.*play/i, spaceId: '03_level_a2_elementary', unitId: 'a2_u05_conversation_roleplay' },
        { pattern: /listening.*reading/i, spaceId: '03_level_a2_elementary', unitId: 'a2_u06_listening_reading' },
        { pattern: /paragraph.*writing/i, spaceId: '03_level_a2_elementary', unitId: 'a2_u07_paragraph_writing' },
        { pattern: /revision.*assessment/i, spaceId: '03_level_a2_elementary', unitId: 'a2_u08_revision_assessment' },

        // Pronunciation Lab
        { pattern: /ipa|phonemic/i, spaceId: '07_pronunciation_lab', unitId: '07_ipa_alphabet' },
        { pattern: /minimal.*pair/i, spaceId: '07_pronunciation_lab', unitId: '07_minimal_pairs' },
        { pattern: /word.*stress|phrasal.*stress/i, spaceId: '07_pronunciation_lab', unitId: '07_word_stress' },
        { pattern: /back.*chain|chaining/i, spaceId: '07_pronunciation_lab', unitId: '07_back_chaining' },
        { pattern: /pronunciation/i, spaceId: '07_pronunciation_lab', unitId: '07_minimal_pairs' },

        // Rhythm Rain Land
        { pattern: /joke|jokes/i, spaceId: '08_rhythm_from_rain_land', unitId: '08_jokes' },
        { pattern: /poem|poems/i, spaceId: '08_rhythm_from_rain_land', unitId: '08_poems' },

        // A1 Foundation
        { pattern: /self.*intro/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u06_self_intro' },
        { pattern: /greeting.*goodbye/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u06_greetings_goodbyes' },
        { pattern: /everyday.*dialogue/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u06_dialogues' },
        { pattern: /simple.*spoken.*english|listening.*spoken/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u06_listening_spoken' },
        { pattern: /have.*has/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u07_have_has' },
        { pattern: /there.*(is|are)/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u07_there_is_are' },
        { pattern: /singular.*plural/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u07_singular_plural' },
        { pattern: /adjective/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u07_basic_adjectives' },
        { pattern: /preposition/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u07_prep_place' },
        { pattern: /grammar.*practice/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u07_grammar_practice' },
        { pattern: /wh.*question|what.*who.*where/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u05_what_who_where' },
        { pattern: /yes.*no/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u05_yes_no_questions' },
        { pattern: /asking.*(info|for information)/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u05_asking_info' },
        { pattern: /letter.*writing|formal.*informal.*letter/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u10_letter_writing' },
        { pattern: /short.*message|message.*writing/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u10_short_messages' },
        { pattern: /personal.*detail/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u10_personal_details' },
        { pattern: /sentence.*writing/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u10_sentence_writing' },
        { pattern: /article/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u04_articles' },
        { pattern: /demonstrative|this.*that/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u04_demonstratives' },
        { pattern: /am.*is.*are/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u04_am_is_are' },
        { pattern: /subject.*pronoun/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u04_subject_pronouns' },
        { pattern: /interactive.*exercise/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u02_interactive_exercises' },
        { pattern: /listening.*practice/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u02_listening_practice' },
        { pattern: /picture.*word/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u03_picture_word_matching' },
        { pattern: /word.*recognition/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u03_word_recognition' },
        { pattern: /simple.*word.*reading/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u03_simple_word_reading' },
        { pattern: /letter.*(name|sound)/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u01_letter_names_sounds' },
        { pattern: /vowel.*consonant/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u01_vowels_consonants' },
        { pattern: /basic.*phonics|phonics/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u01_basic_phonics' },
        { pattern: /uppercase.*lowercase|capital.*small/i, spaceId: '02_level_a1_foundation', unitId: 'a1_u01_uppercase_lowercase' },

        // B1 Intermediate
        { pattern: /narration|experience/i, spaceId: '05_level_b1_intermediate', unitId: 'b1_u01_narration' },
        { pattern: /group.*discussion/i, spaceId: '05_level_b1_intermediate', unitId: 'b1_u03_group_discussion' },
        { pattern: /interview/i, spaceId: '05_level_b1_intermediate', unitId: 'b1_u04_interviews_listening' },
        { pattern: /b1.*reading|reading.*comp/i, spaceId: '05_level_b1_intermediate', unitId: 'b1_u05_reading_comp' },
        { pattern: /essay/i, spaceId: '05_level_b1_intermediate', unitId: 'b1_u06_essay_writing' },
        { pattern: /stress.*rhythm/i, spaceId: '05_level_b1_intermediate', unitId: 'b1_u07_stress_rhythm' },

        // B2 Upper Intermediate
        { pattern: /presentation/i, spaceId: '07_level_b2_upper_intermediate', unitId: 'b2_u01_presentations' },
        { pattern: /b2.*grammar/i, spaceId: '07_level_b2_upper_intermediate', unitId: 'b2_u02_grammar' },
        { pattern: /authentic.*listening/i, spaceId: '07_level_b2_upper_intermediate', unitId: 'b2_u03_authentic_listening' },
        { pattern: /critical.*reading/i, spaceId: '07_level_b2_upper_intermediate', unitId: 'b2_u04_critical_reading' },
        { pattern: /formal.*writing/i, spaceId: '07_level_b2_upper_intermediate', unitId: 'b2_u05_formal_writing' },
        { pattern: /connected.*speech/i, spaceId: '07_level_b2_upper_intermediate', unitId: 'b2_u06_connected_speech' },
        { pattern: /debate/i, spaceId: '07_level_b2_upper_intermediate', unitId: 'b2_u07_debates' },

        // C1 Advanced
        { pattern: /professional.*comm/i, spaceId: '08_level_c1_advanced', unitId: 'c1_u01_prof_comm' },
        { pattern: /adv.*vocab/i, spaceId: '08_level_c1_advanced', unitId: 'c1_u02_adv_vocab' },
        { pattern: /adv.*listening/i, spaceId: '08_level_c1_advanced', unitId: 'c1_u03_adv_listening_reading' },
        { pattern: /report.*proposal/i, spaceId: '08_level_c1_advanced', unitId: 'c1_u04_reports_proposals' },
        { pattern: /negotiat/i, spaceId: '08_level_c1_advanced', unitId: 'c1_u05_negotiation_debate' },
        { pattern: /intonation/i, spaceId: '08_level_c1_advanced', unitId: 'c1_u06_intonation' },
      ];

      for (const alias of aliasMap) {
        if (alias.pattern.test(record.topicName) || alias.pattern.test(record.unitName) || alias.pattern.test(record.attemptId)) {
          const sp = DATABASE_SYLLABUS_SPACES.find((s) => s.id === alias.spaceId);
          if (sp) {
            for (const u of sp.units) {
              if (u.id === alias.unitId) {
                matchedSpace = sp;
                matchedUnit = u;
                break;
              }
              const ch = u.children?.find((c) => c.id === alias.unitId);
              if (ch) {
                matchedSpace = sp;
                matchedUnit = u;
                matchedChild = ch;
                break;
              }
            }
          }
          if (matchedSpace) break;
        }
      }
    }

    if (matchedSpace && matchedUnit) {
      const target = matchedChild ?? matchedUnit;
      setSelectedSpaceId(matchedSpace.id);
      setActiveUnitTitle(matchedUnit.displayName || matchedUnit.name);
      setActiveLessonTitle(target.displayName || target.name);
      setActiveUnitId(target.id);
    } else {
      // Fallback
      const targetSpace = DATABASE_SYLLABUS_SPACES.find(
        (s) =>
          s.id === record.spaceId ||
          s.slug === record.spaceId ||
          matchesSyllabusSpace(record, s) ||
          s.displayName.toLowerCase() === (record.spaceName || '').toLowerCase()
      );
      if (targetSpace) {
        setSelectedSpaceId(targetSpace.id);
      } else {
        setSelectedSpaceId(record.spaceId);
      }
      setActiveUnitId(record.unitName);
      setActiveLessonTitle(record.unitName);
      setActiveUnitTitle(record.spaceName);
    }

    setActiveTab('lesson');
  };

  // Helper to record a new attempt with live lesson duration tracking
  const recordStudentAttempt = (attempt: StudentAttemptRecord) => {
    const elapsedLessonSeconds =
      getActiveLessonDurationSeconds() ||
      (activeLessonStartedAtRef.current > 0
        ? Math.max(1, Math.round((Date.now() - activeLessonStartedAtRef.current) / 1000))
        : 0);

    const enrichedAttempt = { ...attempt };
    if (!enrichedAttempt.lessonTimeSpentSeconds || enrichedAttempt.lessonTimeSpentSeconds <= 0) {
      if (elapsedLessonSeconds > 0) {
        enrichedAttempt.lessonTimeSpentSeconds = elapsedLessonSeconds;
        enrichedAttempt.formattedLessonDuration = formatDurationCompact(elapsedLessonSeconds);
      }
    }
    const durations = getAttemptDurations(enrichedAttempt);
    enrichedAttempt.lessonTimeSpentSeconds = durations.lessonSeconds;
    enrichedAttempt.assessmentTimeSpentSeconds = durations.assessmentSeconds;
    enrichedAttempt.timeSpentSeconds = durations.totalSeconds;
    enrichedAttempt.formattedLessonDuration = durations.formattedLessonDuration;
    enrichedAttempt.formattedAssessmentDuration = durations.formattedAssessmentDuration;
    enrichedAttempt.formattedDuration = durations.formattedTotalDuration;

    uploadAttempt(enrichedAttempt);
    setStudentAttempts((prev) => {
      const filtered = prev.filter((a) => a.attemptId !== enrichedAttempt.attemptId);
      const updated = [enrichedAttempt, ...filtered];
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

  // Expose central resultTrackingManager on window for all lab modules & listen to custom event
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleRecord = (data: any) => {
      if (!data) return;
      const total = data.total || 5;
      const score = typeof data.score === 'number' ? data.score : 0;
      const pct = typeof data.percentage === 'number' ? data.percentage : Math.round((score / total) * 100);
      const sec = data.timeSpentSeconds || 60;
      const grade =
        data.grade ||
        (pct >= 85
          ? 'A (Mastery)'
          : pct >= 70
            ? 'B (Proficient)'
            : pct >= 50
              ? 'C (Developing)'
              : 'D (Needs Practice)');

      const elapsedLessonSeconds =
        getActiveLessonDurationSeconds() ||
        (activeLessonStartedAtRef.current > 0
          ? Math.max(1, Math.round((Date.now() - activeLessonStartedAtRef.current) / 1000))
          : 0);

      const durations = getAttemptDurations({
        timeSpentSeconds: data.timeSpentSeconds,
        lessonTimeSpentSeconds:
          data.lessonTimeSpentSeconds || (elapsedLessonSeconds > 0 ? elapsedLessonSeconds : undefined),
        assessmentTimeSpentSeconds: data.assessmentTimeSpentSeconds,
        formattedDuration: data.formattedDuration,
        formattedLessonDuration: data.formattedLessonDuration,
        formattedAssessmentDuration: data.formattedAssessmentDuration,
        topicName: data.topicName || data.testName,
        unitName: data.unitName,
        total,
      });

      const attemptRecord: StudentAttemptRecord = {
        attemptId: data.attemptId || `att_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        studentId: displayStudentId,
        timestamp: data.timestamp || new Date().toISOString(),
        formattedDate:
          new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
          ' ' +
          new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        spaceId: data.spaceId || '06_level_c1_advanced',
        spaceName: data.spaceName || 'Course Space',
        unitName: data.unitName || 'Exercise',
        topicName: data.topicName || data.testName || 'Practice Activity',
        category: data.category || data.testCategory || 'Assessment',
        score,
        total,
        percentage: pct,
        difficulty: data.difficulty || 'Standard',
        cefrLevel: data.cefrLevel || 'B2',
        timeSpentSeconds: durations.totalSeconds,
        formattedDuration: durations.formattedTotalDuration,
        lessonTimeSpentSeconds: durations.lessonSeconds,
        assessmentTimeSpentSeconds: durations.assessmentSeconds,
        formattedLessonDuration: durations.formattedLessonDuration,
        formattedAssessmentDuration: durations.formattedAssessmentDuration,
        grade,
        paperType: data.paperType || 'standard',
        weakAreas: data.weakAreas || [],
        recommendations:
          data.recommendations ||
          (pct >= 75
            ? 'Strong performance verified. Proceed to next topic.'
            : 'Targeted review recommended for flagged areas.'),
        teacherNotes: data.teacherNotes || `Completed in ${durations.formattedAssessmentDuration} (Lesson: ${durations.formattedLessonDuration}) with ${pct}% score.`,
        sectionBreakdown: data.sectionBreakdown,
        errors: data.errors || [],
        writtenSubmission: data.writtenSubmission,
      };

      recordStudentAttempt(attemptRecord);
    };

    (window as any).resultTrackingManager = {
      recordAttempt: handleRecord,
    };

    const onCustomEvent = (evt: Event) => {
      const customEvt = evt as CustomEvent;
      if (customEvt.detail) {
        handleRecord(customEvt.detail);
      }
    };

    const onOpenHistory = () => {
      stopOfflineSpeech();
      setSelectedSpaceId('10_grammar_and_test_bank');
      setActiveUnitId('10_attempt_history');
      setActiveLessonTitle('Attempt History');
      setActiveUnitTitle('Grammar & Test Bank — Attempt History');
      setActiveTab('lesson');
    };

    window.addEventListener('lab:record_attempt', onCustomEvent);
    window.addEventListener('lab:open_attempt_history', onOpenHistory);

    return () => {
      window.removeEventListener('lab:record_attempt', onCustomEvent);
      window.removeEventListener('lab:open_attempt_history', onOpenHistory);
    };
  }, [displayStudentId]);

  // Dynamic statistics placeholder removed — computed below with combinedActiveDates & liveStreakDays.

  // Filtered assessment attempts for Scores & Progress page
  const filteredStudentAttempts = useMemo(() => {
    return studentAttempts.filter((rec) => {
      if (scoresFilterModule !== 'all') {
        const sid = (rec.spaceId || '').toLowerCase();
        const sname = (rec.spaceName || '').toLowerCase();
        const f = scoresFilterModule.toLowerCase();

        if (f === 'c1' && !(sid.includes('c1') || sname.includes('c1'))) return false;
        else if (f === 'b2' && !(sid.includes('b2') || sname.includes('b2'))) return false;
        else if (f === 'b1' && !(sid.includes('b1') || sname.includes('b1'))) return false;
        else if (f === 'a2' && !(sid.includes('a2') || sname.includes('a2'))) return false;
        else if (f === 'a1' && !(sid.includes('a1') || sname.includes('a1'))) return false;
        else if (f === 'reading_listening' && !(sid.includes('09') || sid.includes('reading') || sname.includes('reading'))) return false;
        else if (f === 'grammar' && !(sid.includes('10') || sid.includes('grammar') || sname.includes('grammar'))) return false;
        else if (!['c1', 'b2', 'b1', 'a2', 'a1', 'reading_listening', 'grammar'].includes(f)) {
          if (!sid.includes(f) && !sname.includes(f)) return false;
        }
      }

      if (scoresSearchQuery.trim()) {
        const q = scoresSearchQuery.toLowerCase().trim();
        const match =
          (rec.topicName || '').toLowerCase().includes(q) ||
          (rec.unitName || '').toLowerCase().includes(q) ||
          (rec.spaceName || '').toLowerCase().includes(q) ||
          (rec.category || '').toLowerCase().includes(q) ||
          (rec.grade || '').toLowerCase().includes(q);
        if (!match) return false;
      }

      return true;
    });
  }, [studentAttempts, scoresFilterModule, scoresSearchQuery]);

  const [todayDateKey, setTodayDateKey] = useState(() => toLocalDateKey(new Date()));
  useEffect(() => {
    const syncDate = () => {
      const next = toLocalDateKey(new Date());
      setTodayDateKey((prev) => (prev === next ? prev : next));
    };
    const timer = window.setInterval(syncDate, 60_000);
    window.addEventListener('focus', syncDate);
    document.addEventListener('visibilitychange', syncDate);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', syncDate);
      document.removeEventListener('visibilitychange', syncDate);
    };
  }, []);

  // Navigation tabs: 'dashboard' | 'learning_path' | 'lesson'
  const [activeTab, setActiveTab] = useState<'dashboard' | 'learning_path' | 'lesson'>(() => {
    if (!desktopChrome || typeof window === 'undefined') return 'dashboard';
    try {
      const rawCompleted = localStorage.getItem(`lab.completed_stories_${displayStudentId}`);
      const parsed: unknown = rawCompleted ? JSON.parse(rawCompleted) : [];
      const done = new Set(Array.isArray(parsed) ? (parsed as string[]) : []);
      const hasIncompletePreA1Story = PRE_A1_STORIES.some((s) => !done.has(s.id) && !done.has(`story_${s.id}`));
      return hasIncompletePreA1Story ? 'lesson' : 'dashboard';
    } catch {
      return 'lesson';
    }
  });

  // Daily study-time log (per YYYY-MM-DD key) accumulated during active lesson sessions
  const [dailyStudyLog, setDailyStudyLog] = useState<Record<string, DailyStudyBucket>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = localStorage.getItem(`lab.study_log_${displayStudentId}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed as Record<string, DailyStudyBucket>;
      }
    } catch {
      /* ignore unreadable local study log */
    }
    return {};
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(`lab.study_log_${displayStudentId}`);
      setDailyStudyLog(raw ? (JSON.parse(raw) as Record<string, DailyStudyBucket>) : {});
    } catch {
      setDailyStudyLog({});
    }
  }, [displayStudentId]);

  const recordDailyStudySeconds = useCallback(
    (deltaSec: number, isReviewScope = false) => {
      const dateKey = toLocalDateKey(new Date());
      setDailyStudyLog((prev) => {
        const curr = prev[dateKey] ?? { lessonSec: 0, reviewSec: 0 };
        const updated: Record<string, DailyStudyBucket> = {
          ...prev,
          [dateKey]: isReviewScope
            ? { lessonSec: curr.lessonSec, reviewSec: curr.reviewSec + deltaSec }
            : { lessonSec: curr.lessonSec + deltaSec, reviewSec: curr.reviewSec },
        };
        try {
          localStorage.setItem(`lab.study_log_${displayStudentId}`, JSON.stringify(updated));
        } catch {
          /* ignore quota errors */
        }
        return updated;
      });
    },
    [displayStudentId],
  );

  // ── Teacher-sent assignments (Notification Bell + Learning Updates sync) ──
  const [assignedTasks, setAssignedTasks] = useState<StudentAssignmentItem[]>([]);
  const [isHeaderBellOpen, setIsHeaderBellOpen] = useState(false);
  const headerBellRef = useRef<HTMLDivElement>(null);

  const combinedActiveDates = useMemo(() => {
    const dates = new Set<string>(serverActivityDates);
    for (const row of assignedTasks) {
      const ts = row.latestAttempt?.submittedAt ?? row.latestAttempt?.startedAt;
      if (!ts) continue;
      const d = new Date(ts);
      if (!Number.isNaN(d.getTime())) dates.add(toLocalDateKey(d));
    }
    return [...dates];
  }, [serverActivityDates, assignedTasks]);

  const liveStreakDays = useMemo(() => {
    const dayMap = buildStudyDayMap(dailyStudyLog, studentAttempts, combinedActiveDates);
    return computeConsecutiveDayStreak(dayMap, new Date());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dailyStudyLog, studentAttempts, combinedActiveDates, todayDateKey]);

  // Dynamic statistics calculated from live student attempts + synced study streak
  const overallStats = useMemo(() => {
    const count = studentAttempts.length;
    if (count === 0) {
      return {
        totalAttempts: 0,
        averageScore: 0,
        totalTimeMinutes: 0,
        timeString: '0m',
        streakDays: liveStreakDays,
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
      streakDays: liveStreakDays,
      completedSpacesCount: distinctSpaces,
    };
  }, [studentAttempts, liveStreakDays]);

  const refreshAssignedTasks = useCallback(() => {
    if (!stationToken) return;
    void stationApi
      .myAssignments(stationToken)
      .then((rows) => setAssignedTasks(rows))
      .catch(() => {
        /* seat disconnected or signed out */
      });
  }, [stationToken]);

  useEffect(() => {
    if (!stationToken) {
      setAssignedTasks([]);
      return;
    }
    refreshAssignedTasks();
    const timer = window.setInterval(refreshAssignedTasks, 30_000);
    window.addEventListener('focus', refreshAssignedTasks);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refreshAssignedTasks);
    };
  }, [stationToken, student.id, refreshAssignedTasks]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (headerBellRef.current && !headerBellRef.current.contains(e.target as Node)) {
        setIsHeaderBellOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const sortedAssignedTasks = useMemo(
    () => sortAssignmentsForBell(assignedTasks),
    [assignedTasks],
  );
  const [seenNotificationKeys, setSeenNotificationKeys] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(`lab.seen_notifications_${displayStudentId}`);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((k): k is string => typeof k === 'string') : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(`lab.seen_notifications_${displayStudentId}`);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      setSeenNotificationKeys(Array.isArray(parsed) ? parsed.filter((k): k is string => typeof k === 'string') : []);
    } catch {
      setSeenNotificationKeys([]);
    }
  }, [displayStudentId]);

  const seenKeySet = useMemo(() => new Set(seenNotificationKeys), [seenNotificationKeys]);
  const unseenAssignedCount = useMemo(
    () => countUnseenNotifications(sortedAssignedTasks, seenKeySet),
    [sortedAssignedTasks, seenKeySet],
  );

  const markNotificationsSeen = useCallback(() => {
    const incoming = collectSeenNotificationKeys(sortedAssignedTasks);
    if (incoming.length === 0) return;
    setSeenNotificationKeys((prev) => {
      const prevSet = new Set(prev);
      if (incoming.every((k) => prevSet.has(k))) return prev;
      const merged = [...new Set([...prev, ...incoming])];
      try {
        localStorage.setItem(`lab.seen_notifications_${displayStudentId}`, JSON.stringify(merged));
      } catch { }
      return merged;
    });
  }, [sortedAssignedTasks, displayStudentId]);

  useEffect(() => {
    if (isHeaderBellOpen) markNotificationsSeen();
  }, [isHeaderBellOpen, markNotificationsSeen]);

  // ── Collapsible Navigation Sidebar (Collapsed by default, Hover-to-expand with smooth delay) ──
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      try {
        return localStorage.getItem('lab.lingo.sidebar.pinned') === '1';
      } catch {
        return false;
      }
    }
    return false;
  });

  const [isSidebarHovered, setIsSidebarHovered] = useState<boolean>(false);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const leaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isExpanded = isSidebarOpen || isSidebarHovered;

  const handleSidebarMouseEnter = () => {
    if (leaveTimerRef.current) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    if (!isSidebarOpen && !isSidebarHovered) {
      hoverTimerRef.current = setTimeout(() => {
        setIsSidebarHovered(true);
      }, 160); // 160ms intentional delay to avoid accidental triggers
    }
  };

  const handleSidebarMouseLeave = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    leaveTimerRef.current = setTimeout(() => {
      setIsSidebarHovered(false);
    }, 200); // 200ms smooth exit delay
  };

  const toggleSidebar = () => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current);
    if (isExpanded) {
      setIsSidebarOpen(false);
      setIsSidebarHovered(false);
      try {
        localStorage.setItem('lab.lingo.sidebar.pinned', '0');
      } catch { }
    } else {
      setIsSidebarOpen(true);
      try {
        localStorage.setItem('lab.lingo.sidebar.pinned', '1');
      } catch { }
    }
  };

  // Ctrl+B shortcut to slide sidebar open/close
  useEffect(() => {
    const handleGlobalShortcuts = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener('keydown', handleGlobalShortcuts);
    return () => window.removeEventListener('keydown', handleGlobalShortcuts);
  }, []);

  // Revert & remove dark theme overrides: ensure light theme is strictly enforced
  useEffect(() => {
    if (typeof window !== 'undefined') {
      document.documentElement.classList.remove('dark');
      try {
        localStorage.removeItem('lab_student_theme');
      } catch {}
    }
  }, []);

  // Selected syllabus module - default to first syllabus space ('pre_a1')
  const [selectedSpaceId, setSelectedSpaceId] = useState<string>(DATABASE_SYLLABUS_SPACES[0].id);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);

  useEffect(() => {
    if (activeTab !== 'lesson') return;
    const isReviewScope =
      selectedSpaceId === '10_grammar_and_test_bank' ||
      selectedSpaceId === '09_reading_and_listening_lab';
    const initialTick = window.setTimeout(() => recordDailyStudySeconds(3, isReviewScope), 3000);
    const interval = window.setInterval(() => recordDailyStudySeconds(15, isReviewScope), 15000);
    return () => {
      window.clearTimeout(initialTick);
      window.clearInterval(interval);
    };
  }, [activeTab, selectedSpaceId, recordDailyStudySeconds]);

  // Active lesson details if user clicks a specific unit child
  const [activeLessonTitle, setActiveLessonTitle] = useState<string | null>(null);
  const [activeUnitTitle, setActiveUnitTitle] = useState<string | null>(null);
  const [activeUnitId, setActiveUnitId] = useState<string | null>(null);

  // Auto-scroll to assessment section if retaking assessment, or scroll to top if reviewing topic
  useEffect(() => {
    if (activeTab === 'lesson' && lessonInitialMode === 'assessment') {
      const timer = setTimeout(() => {
        const el =
          document.getElementById('assessment-section') ||
          document.getElementById('quiz-section') ||
          document.querySelector('[data-assessment-section="true"]');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 200);
      return () => clearTimeout(timer);
    } else if (activeTab === 'lesson' && lessonInitialMode === 'study') {
      const timer = setTimeout(() => {
        const scrollable = document.querySelector('main.overflow-y-auto, .overflow-y-auto');
        if (scrollable) {
          scrollable.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [activeTab, lessonInitialMode, lessonResetKey, activeUnitId]);

  const currentSpace: SyllabusSpace =
    DATABASE_SYLLABUS_SPACES.find(
      (s) =>
        s.id === selectedSpaceId ||
        s.sidebarLabel === selectedSpaceId ||
        s.slug === selectedSpaceId ||
        s.id.toLowerCase() === selectedSpaceId.toLowerCase() ||
        s.sidebarLabel.toLowerCase() === selectedSpaceId.toLowerCase()
    ) ?? DATABASE_SYLLABUS_SPACES[0];

  const isBackChainingLesson = Boolean(
    (
      currentSpace.id === '07_pronunciation_lab' ||
      currentSpace.sidebarLabel === 'Pronunciation_Lab' ||
      currentSpace.slug === 'pronunciation_lab' ||
      currentSpace.displayName?.toLowerCase()?.includes('pronunciation')
    ) &&
    (
      activeUnitId === '07_back_chaining' ||
      activeUnitId?.toLowerCase()?.includes('chaining') ||
      activeLessonTitle?.toLowerCase()?.includes('chaining') ||
      activeUnitTitle?.toLowerCase()?.includes('chaining')
    )
  );

  const isWordPhrasalStressLesson = Boolean(
    !isBackChainingLesson &&
    (
      currentSpace.id === '07_pronunciation_lab' ||
      currentSpace.sidebarLabel === 'Pronunciation_Lab' ||
      currentSpace.slug === 'pronunciation_lab' ||
      currentSpace.displayName?.toLowerCase()?.includes('pronunciation')
    ) &&
    (
      activeUnitId === '07_word_stress' ||
      activeUnitId?.toLowerCase()?.includes('stress') ||
      activeLessonTitle?.toLowerCase()?.includes('stress') ||
      activeUnitTitle?.toLowerCase()?.includes('stress')
    )
  );

  const isMinimalPairsLesson = Boolean(
    !isBackChainingLesson &&
    !isWordPhrasalStressLesson &&
    (
      currentSpace.id === '07_pronunciation_lab' ||
      currentSpace.sidebarLabel === 'Pronunciation_Lab' ||
      currentSpace.slug === 'pronunciation_lab' ||
      currentSpace.displayName?.toLowerCase()?.includes('pronunciation')
    ) &&
    (
      activeUnitId === '07_minimal_pairs' ||
      activeUnitId?.toLowerCase()?.includes('minimal') ||
      activeLessonTitle?.toLowerCase()?.includes('minimal') ||
      activeUnitTitle?.toLowerCase()?.includes('minimal')
    )
  );

  const isIpaAlphabetLesson = Boolean(
    !isBackChainingLesson &&
    !isWordPhrasalStressLesson &&
    !isMinimalPairsLesson &&
    (
      currentSpace.id === '07_pronunciation_lab' ||
      currentSpace.sidebarLabel === 'Pronunciation_Lab' ||
      currentSpace.slug === 'pronunciation_lab' ||
      currentSpace.displayName?.toLowerCase()?.includes('pronunciation')
    ) &&
    (
      activeUnitId === '07_ipa_alphabet' ||
      activeUnitId?.toLowerCase()?.includes('ipa') ||
      activeLessonTitle?.toLowerCase()?.includes('ipa') ||
      activeUnitTitle?.toLowerCase()?.includes('ipa') ||
      activeUnitId?.toLowerCase()?.includes('phonemic') ||
      activeLessonTitle?.toLowerCase()?.includes('phonemic') ||
      activeUnitTitle?.toLowerCase()?.includes('phonemic')
    )
  );

  const isRhythmJokesLesson = Boolean(
    (
      currentSpace.id === '08_rhythm_from_rain_land' ||
      currentSpace.sidebarLabel === 'Rhythm_Rain_Land' ||
      currentSpace.slug === 'rhythm_from_rain_land' ||
      currentSpace.displayName?.toLowerCase()?.includes('rhythm') ||
      currentSpace.displayName?.toLowerCase()?.includes('rain land')
    ) &&
    (
      activeUnitId === '08_jokes' ||
      activeUnitId?.toLowerCase()?.includes('joke') ||
      activeLessonTitle?.toLowerCase()?.includes('joke') ||
      activeUnitTitle?.toLowerCase()?.includes('joke')
    )
  );

  const isRhythmPoemsLesson = Boolean(
    !isRhythmJokesLesson &&
    (
      currentSpace.id === '08_rhythm_from_rain_land' ||
      currentSpace.sidebarLabel === 'Rhythm_Rain_Land' ||
      currentSpace.slug === 'rhythm_from_rain_land' ||
      currentSpace.displayName?.toLowerCase()?.includes('rhythm') ||
      currentSpace.displayName?.toLowerCase()?.includes('rain land')
    ) &&
    (
      activeUnitId === '08_poems' ||
      activeUnitId?.toLowerCase()?.includes('poem') ||
      activeLessonTitle?.toLowerCase()?.includes('poem') ||
      activeUnitTitle?.toLowerCase()?.includes('poem')
    )
  );

  const isB2PresentationLesson = Boolean(
    (
      currentSpace.id === '05_level_b2_upper_intermediate' ||
      currentSpace.sidebarLabel === 'Level_B2_Upper_Inter.' ||
      currentSpace.sidebarLabel === 'Level_B2_Upper_Intermediate' ||
      currentSpace.slug === 'level_b2_upper_intermediate' ||
      currentSpace.id?.toLowerCase()?.includes('b2') ||
      currentSpace.sidebarLabel?.toLowerCase()?.includes('b2')
    ) &&
    (
      activeUnitId === 'b2_u01_presentations' ||
      activeUnitId?.toLowerCase()?.includes('presentation') ||
      activeLessonTitle?.toLowerCase()?.includes('presentation') ||
      activeUnitTitle?.toLowerCase()?.includes('presentation')
    )
  );

  const isB2GrammarLesson = Boolean(
    !isB2PresentationLesson &&
    (
      currentSpace.id === '05_level_b2_upper_intermediate' ||
      currentSpace.sidebarLabel === 'Level_B2_Upper_Inter.' ||
      currentSpace.sidebarLabel === 'Level_B2_Upper_Intermediate' ||
      currentSpace.slug === 'level_b2_upper_intermediate' ||
      currentSpace.id?.toLowerCase()?.includes('b2') ||
      currentSpace.sidebarLabel?.toLowerCase()?.includes('b2')
    ) &&
    (
      activeUnitId === 'b2_u02_grammar' ||
      activeUnitId?.toLowerCase()?.includes('grammar') ||
      activeUnitId?.toLowerCase()?.includes('grammer') ||
      activeLessonTitle?.toLowerCase()?.includes('grammar') ||
      activeLessonTitle?.toLowerCase()?.includes('grammer') ||
      activeUnitTitle?.toLowerCase()?.includes('grammar') ||
      activeUnitTitle?.toLowerCase()?.includes('grammer')
    )
  );

  const isB2AuthenticListeningLesson = Boolean(
    !isB2PresentationLesson &&
    !isB2GrammarLesson &&
    (
      currentSpace.id === '05_level_b2_upper_intermediate' ||
      currentSpace.sidebarLabel === 'Level_B2_Upper_Inter.' ||
      currentSpace.sidebarLabel === 'Level_B2_Upper_Intermediate' ||
      currentSpace.slug === 'level_b2_upper_intermediate' ||
      currentSpace.id?.toLowerCase()?.includes('b2') ||
      currentSpace.sidebarLabel?.toLowerCase()?.includes('b2')
    ) &&
    (
      activeUnitId === 'b2_u03_authentic_listening' ||
      activeUnitId?.toLowerCase()?.includes('authentic_listening') ||
      activeUnitId?.toLowerCase()?.includes('authentic') ||
      activeLessonTitle?.toLowerCase()?.includes('authentic listening') ||
      activeLessonTitle?.toLowerCase()?.includes('authentic') ||
      activeUnitTitle?.toLowerCase()?.includes('authentic listening') ||
      activeUnitTitle?.toLowerCase()?.includes('authentic')
    )
  );

  const isB2CriticalReadingLesson = Boolean(
    !isB2PresentationLesson &&
    !isB2GrammarLesson &&
    !isB2AuthenticListeningLesson &&
    (
      currentSpace.id === '05_level_b2_upper_intermediate' ||
      currentSpace.sidebarLabel === 'Level_B2_Upper_Inter.' ||
      currentSpace.sidebarLabel === 'Level_B2_Upper_Intermediate' ||
      currentSpace.slug === 'level_b2_upper_intermediate' ||
      currentSpace.id?.toLowerCase()?.includes('b2') ||
      currentSpace.sidebarLabel?.toLowerCase()?.includes('b2')
    ) &&
    (
      activeUnitId === 'b2_u04_critical_reading' ||
      activeUnitId?.toLowerCase()?.includes('critical_reading') ||
      activeUnitId?.toLowerCase()?.includes('critical') ||
      activeLessonTitle?.toLowerCase()?.includes('critical reading') ||
      activeLessonTitle?.toLowerCase()?.includes('critical') ||
      activeUnitTitle?.toLowerCase()?.includes('critical reading') ||
      activeUnitTitle?.toLowerCase()?.includes('critical')
    )
  );

  const isB2FormalWritingLesson = Boolean(
    !isB2PresentationLesson &&
    !isB2GrammarLesson &&
    !isB2AuthenticListeningLesson &&
    !isB2CriticalReadingLesson &&
    (
      currentSpace.id === '05_level_b2_upper_intermediate' ||
      currentSpace.sidebarLabel === 'Level_B2_Upper_Inter.' ||
      currentSpace.sidebarLabel === 'Level_B2_Upper_Intermediate' ||
      currentSpace.slug === 'level_b2_upper_intermediate' ||
      currentSpace.id?.toLowerCase()?.includes('b2') ||
      currentSpace.sidebarLabel?.toLowerCase()?.includes('b2')
    ) &&
    (
      activeUnitId === 'b2_u05_formal_writing' ||
      activeUnitId?.toLowerCase()?.includes('formal_writing') ||
      activeUnitId?.toLowerCase()?.includes('formal') ||
      activeLessonTitle?.toLowerCase()?.includes('formal writing') ||
      activeLessonTitle?.toLowerCase()?.includes('formal') ||
      activeUnitTitle?.toLowerCase()?.includes('formal writing') ||
      activeUnitTitle?.toLowerCase()?.includes('formal')
    )
  );

  const isB2ConnectedSpeechLesson = Boolean(
    !isB2PresentationLesson &&
    !isB2GrammarLesson &&
    !isB2AuthenticListeningLesson &&
    !isB2CriticalReadingLesson &&
    !isB2FormalWritingLesson &&
    (
      currentSpace.id === '05_level_b2_upper_intermediate' ||
      currentSpace.sidebarLabel === 'Level_B2_Upper_Inter.' ||
      currentSpace.sidebarLabel === 'Level_B2_Upper_Intermediate' ||
      currentSpace.slug === 'level_b2_upper_intermediate' ||
      currentSpace.id?.toLowerCase()?.includes('b2') ||
      currentSpace.sidebarLabel?.toLowerCase()?.includes('b2')
    ) &&
    (
      activeUnitId === 'b2_u06_connected_speech' ||
      activeUnitId?.toLowerCase()?.includes('connected_speech') ||
      activeUnitId?.toLowerCase()?.includes('connected') ||
      activeLessonTitle?.toLowerCase()?.includes('connected speech') ||
      activeLessonTitle?.toLowerCase()?.includes('connected') ||
      activeUnitTitle?.toLowerCase()?.includes('connected speech') ||
      activeUnitTitle?.toLowerCase()?.includes('connected')
    )
  );

  const isB2DebatesLesson = Boolean(
    !isB2PresentationLesson &&
    !isB2GrammarLesson &&
    !isB2AuthenticListeningLesson &&
    !isB2CriticalReadingLesson &&
    !isB2FormalWritingLesson &&
    !isB2ConnectedSpeechLesson &&
    (
      currentSpace.id === '05_level_b2_upper_intermediate' ||
      currentSpace.sidebarLabel === 'Level_B2_Upper_Inter.' ||
      currentSpace.sidebarLabel === 'Level_B2_Upper_Intermediate' ||
      currentSpace.slug === 'level_b2_upper_intermediate' ||
      currentSpace.id?.toLowerCase()?.includes('b2') ||
      currentSpace.sidebarLabel?.toLowerCase()?.includes('b2')
    ) &&
    (
      activeUnitId === 'b2_u07_debates' ||
      activeUnitId?.toLowerCase()?.includes('debates') ||
      activeUnitId?.toLowerCase()?.includes('debate') ||
      activeLessonTitle?.toLowerCase()?.includes('debate') ||
      activeLessonTitle?.toLowerCase()?.includes('debates') ||
      activeUnitTitle?.toLowerCase()?.includes('debate') ||
      activeUnitTitle?.toLowerCase()?.includes('debates') ||
      activeLessonTitle?.toLowerCase()?.includes('discussion') ||
      activeUnitTitle?.toLowerCase()?.includes('discussion')
    )
  );

  const isC1ProfCommLesson = Boolean(
    (
      currentSpace.id === '06_level_c1_advanced' ||
      currentSpace.sidebarLabel === 'Level_C1_Advanced' ||
      currentSpace.sidebarLabel?.toLowerCase()?.includes('c1') ||
      currentSpace.slug === 'level_c1_advanced' ||
      currentSpace.id?.toLowerCase()?.includes('c1')
    ) &&
    (
      activeUnitId === 'c1_u01_prof_comm' ||
      activeUnitId?.toLowerCase()?.includes('prof_comm') ||
      activeUnitId?.toLowerCase()?.includes('professional') ||
      activeLessonTitle?.toLowerCase()?.includes('professional communication') ||
      activeLessonTitle?.toLowerCase()?.includes('professional') ||
      activeUnitTitle?.toLowerCase()?.includes('professional communication') ||
      activeUnitTitle?.toLowerCase()?.includes('professional')
    )
  );

  const isC1AdvListeningReadingLesson = Boolean(
    !isC1ProfCommLesson &&
    (
      currentSpace.id === '06_level_c1_advanced' ||
      currentSpace.sidebarLabel === 'Level_C1_Advanced' ||
      currentSpace.sidebarLabel?.toLowerCase()?.includes('c1') ||
      currentSpace.slug === 'level_c1_advanced' ||
      currentSpace.id?.toLowerCase()?.includes('c1')
    ) &&
    (
      activeUnitId === 'c1_u03_adv_listening_reading' ||
      activeUnitId?.toLowerCase()?.includes('adv_listening_reading') ||
      activeUnitId?.toLowerCase()?.includes('listening_reading') ||
      (activeUnitId?.toLowerCase()?.includes('listening') && activeUnitId?.toLowerCase()?.includes('reading')) ||
      (activeLessonTitle?.toLowerCase()?.includes('listening') && activeLessonTitle?.toLowerCase()?.includes('reading')) ||
      (activeUnitTitle?.toLowerCase()?.includes('listening') && activeUnitTitle?.toLowerCase()?.includes('reading'))
    )
  );

  const isC1ReportsProposalsLesson = Boolean(
    !isC1ProfCommLesson &&
    !isC1AdvListeningReadingLesson &&
    (
      currentSpace.id === '06_level_c1_advanced' ||
      currentSpace.sidebarLabel === 'Level_C1_Advanced' ||
      currentSpace.sidebarLabel?.toLowerCase()?.includes('c1') ||
      currentSpace.slug === 'level_c1_advanced' ||
      currentSpace.id?.toLowerCase()?.includes('c1')
    ) &&
    (
      activeUnitId === 'c1_u04_reports_proposals' ||
      activeUnitId?.toLowerCase()?.includes('reports_proposals') ||
      activeUnitId?.toLowerCase()?.includes('report') ||
      activeUnitId?.toLowerCase()?.includes('proposal') ||
      activeLessonTitle?.toLowerCase()?.includes('report') ||
      activeLessonTitle?.toLowerCase()?.includes('proposal') ||
      activeUnitTitle?.toLowerCase()?.includes('report') ||
      activeUnitTitle?.toLowerCase()?.includes('proposal')
    )
  );

  const isC1NegotiationDebateLesson = Boolean(
    !isC1ProfCommLesson &&
    !isC1AdvListeningReadingLesson &&
    !isC1ReportsProposalsLesson &&
    (
      currentSpace.id === '06_level_c1_advanced' ||
      currentSpace.sidebarLabel === 'Level_C1_Advanced' ||
      currentSpace.sidebarLabel?.toLowerCase()?.includes('c1') ||
      currentSpace.slug === 'level_c1_advanced' ||
      currentSpace.id?.toLowerCase()?.includes('c1')
    ) &&
    (
      activeUnitId === 'c1_u05_negotiation_debate' ||
      activeUnitId?.toLowerCase()?.includes('negotiat') ||
      activeUnitId?.toLowerCase()?.includes('negociation') ||
      activeLessonTitle?.toLowerCase()?.includes('negotiat') ||
      activeLessonTitle?.toLowerCase()?.includes('negociation') ||
      activeUnitTitle?.toLowerCase()?.includes('negotiat') ||
      activeUnitTitle?.toLowerCase()?.includes('negociation')
    )
  );

  const isC1IntonationLesson = Boolean(
    !isC1ProfCommLesson &&
    !isC1AdvListeningReadingLesson &&
    !isC1ReportsProposalsLesson &&
    !isC1NegotiationDebateLesson &&
    (
      currentSpace.id === '06_level_c1_advanced' ||
      currentSpace.sidebarLabel === 'Level_C1_Advanced' ||
      currentSpace.sidebarLabel?.toLowerCase()?.includes('c1') ||
      currentSpace.slug === 'level_c1_advanced' ||
      currentSpace.id?.toLowerCase()?.includes('c1')
    ) &&
    (
      activeUnitId === 'c1_u06_intonation' ||
      activeUnitId?.toLowerCase()?.includes('intonation') ||
      activeLessonTitle?.toLowerCase()?.includes('intonation') ||
      activeUnitTitle?.toLowerCase()?.includes('intonation')
    )
  );

  const isC1AdvVocabLesson = Boolean(
    !isC1ProfCommLesson &&
    !isC1AdvListeningReadingLesson &&
    !isC1ReportsProposalsLesson &&
    !isC1NegotiationDebateLesson &&
    !isC1IntonationLesson &&
    (
      currentSpace.id === '06_level_c1_advanced' ||
      currentSpace.sidebarLabel === 'Level_C1_Advanced' ||
      currentSpace.sidebarLabel?.toLowerCase()?.includes('c1') ||
      currentSpace.slug === 'level_c1_advanced' ||
      currentSpace.id?.toLowerCase()?.includes('c1')
    ) &&
    (
      activeUnitId === 'c1_u02_adv_vocab' ||
      activeUnitId?.toLowerCase()?.includes('adv_vocab') ||
      activeUnitId?.toLowerCase()?.includes('vocab') ||
      activeLessonTitle?.toLowerCase()?.includes('vocab') ||
      activeUnitTitle?.toLowerCase()?.includes('vocab')
    )
  );

  const isB1StressRhythmLesson = Boolean(
    (
      currentSpace.id === '04_level_b1_intermediate' ||
      currentSpace.sidebarLabel === 'Level_B1_Intermediate' ||
      currentSpace.slug === 'level_b1_intermediate' ||
      currentSpace.id?.toLowerCase()?.includes('b1') ||
      currentSpace.sidebarLabel?.toLowerCase()?.includes('b1')
    ) &&
    (
      activeUnitId === 'b1_u07_stress_rhythm' ||
      activeUnitId?.toLowerCase()?.includes('stress_rhythm') ||
      activeUnitId?.toLowerCase()?.includes('stress') ||
      activeUnitId?.toLowerCase()?.includes('rhythm') ||
      activeLessonTitle?.toLowerCase()?.includes('stress') ||
      activeUnitTitle?.toLowerCase()?.includes('stress') ||
      activeLessonTitle?.toLowerCase()?.includes('rhythm') ||
      activeUnitTitle?.toLowerCase()?.includes('rhythm')
    )
  );

  const isB1EssayWritingLesson = Boolean(
    !isB1StressRhythmLesson &&
    (
      currentSpace.id === '04_level_b1_intermediate' ||
      currentSpace.sidebarLabel === 'Level_B1_Intermediate' ||
      currentSpace.slug === 'level_b1_intermediate' ||
      currentSpace.id?.toLowerCase()?.includes('b1') ||
      currentSpace.sidebarLabel?.toLowerCase()?.includes('b1')
    ) &&
    (
      activeUnitId === 'b1_u06_essay_writing' ||
      activeUnitId?.toLowerCase()?.includes('essay_writing') ||
      activeUnitId?.toLowerCase()?.includes('essay') ||
      activeLessonTitle?.toLowerCase()?.includes('essay writing') ||
      activeUnitTitle?.toLowerCase()?.includes('essay writing') ||
      activeLessonTitle?.toLowerCase()?.includes('essay') ||
      activeUnitTitle?.toLowerCase()?.includes('essay')
    )
  );

  const isB1ReadingCompLesson = Boolean(
    !isB1StressRhythmLesson &&
    !isB1EssayWritingLesson &&
    (
      currentSpace.id === '04_level_b1_intermediate' ||
      currentSpace.sidebarLabel === 'Level_B1_Intermediate' ||
      currentSpace.slug === 'level_b1_intermediate' ||
      currentSpace.id?.toLowerCase()?.includes('b1') ||
      currentSpace.sidebarLabel?.toLowerCase()?.includes('b1')
    ) &&
    (
      activeUnitId === 'b1_u05_reading_comp' ||
      activeUnitId?.toLowerCase()?.includes('reading_comp') ||
      activeUnitId?.toLowerCase()?.includes('reading') ||
      activeLessonTitle?.toLowerCase()?.includes('reading comprehension') ||
      activeUnitTitle?.toLowerCase()?.includes('reading comprehension') ||
      activeLessonTitle?.toLowerCase()?.includes('reading') ||
      activeUnitTitle?.toLowerCase()?.includes('reading')
    )
  );

  const isB1InterviewLesson = Boolean(
    !isB1StressRhythmLesson &&
    !isB1EssayWritingLesson &&
    !isB1ReadingCompLesson &&
    (
      currentSpace.id === '04_level_b1_intermediate' ||
      currentSpace.sidebarLabel === 'Level_B1_Intermediate' ||
      currentSpace.slug === 'level_b1_intermediate' ||
      currentSpace.id?.toLowerCase()?.includes('b1') ||
      currentSpace.sidebarLabel?.toLowerCase()?.includes('b1')
    ) &&
    (
      activeUnitId === 'b1_u04_interviews_listening' ||
      activeUnitId?.toLowerCase()?.includes('interviews_listening') ||
      activeUnitId?.toLowerCase()?.includes('interview') ||
      activeLessonTitle?.toLowerCase()?.includes('interview') ||
      activeUnitTitle?.toLowerCase()?.includes('interview')
    )
  );

  const isB1GroupDiscussionLesson = Boolean(
    !isB1StressRhythmLesson &&
    !isB1EssayWritingLesson &&
    !isB1ReadingCompLesson &&
    !isB1InterviewLesson &&
    (
      currentSpace.id === '04_level_b1_intermediate' ||
      currentSpace.sidebarLabel === 'Level_B1_Intermediate' ||
      currentSpace.slug === 'level_b1_intermediate' ||
      currentSpace.id?.toLowerCase()?.includes('b1') ||
      currentSpace.sidebarLabel?.toLowerCase()?.includes('b1')
    ) &&
    (
      activeUnitId === 'b1_u03_group_discussion' ||
      activeUnitId?.toLowerCase()?.includes('group_discussion') ||
      activeUnitId?.toLowerCase()?.includes('discussion') ||
      activeLessonTitle?.toLowerCase()?.includes('group discussion') ||
      activeUnitTitle?.toLowerCase()?.includes('group discussion') ||
      activeLessonTitle?.toLowerCase()?.includes('discussion') ||
      activeUnitTitle?.toLowerCase()?.includes('discussion')
    )
  );

  const isB1NarrationLesson = Boolean(
    !isB1StressRhythmLesson &&
    !isB1EssayWritingLesson &&
    !isB1ReadingCompLesson &&
    !isB1InterviewLesson &&
    !isB1GroupDiscussionLesson &&
    (
      currentSpace.id === '04_level_b1_intermediate' ||
      currentSpace.sidebarLabel === 'Level_B1_Intermediate' ||
      currentSpace.slug === 'level_b1_intermediate' ||
      currentSpace.id?.toLowerCase()?.includes('b1') ||
      currentSpace.sidebarLabel?.toLowerCase()?.includes('b1')
    ) &&
    (
      activeUnitId === 'b1_u01_narration' ||
      activeUnitId?.toLowerCase()?.includes('narration') ||
      activeUnitId?.toLowerCase()?.includes('experiences') ||
      activeLessonTitle?.toLowerCase()?.includes('narration') ||
      activeUnitTitle?.toLowerCase()?.includes('narration') ||
      activeLessonTitle?.toLowerCase()?.includes('experiences') ||
      activeUnitTitle?.toLowerCase()?.includes('experiences')
    )
  );

  const isA2ParagraphWritingLesson = Boolean(
    (currentSpace.id === '03_level_a2_elementary' || currentSpace.sidebarLabel === 'Level_A2_Elementary') &&
    (
      activeUnitId === 'a2_u07_paragraph_writing' ||
      activeUnitId?.toLowerCase()?.includes('paragraph') ||
      activeLessonTitle?.toLowerCase()?.includes('paragraph writing') ||
      activeUnitTitle?.toLowerCase()?.includes('paragraph writing') ||
      activeLessonTitle?.toLowerCase()?.includes('paragraph_writing') ||
      activeUnitTitle?.toLowerCase()?.includes('paragraph_writing')
    )
  );

  const isA2ListeningReadingLesson = Boolean(
    !isA2ParagraphWritingLesson &&
    (currentSpace.id === '03_level_a2_elementary' || currentSpace.sidebarLabel === 'Level_A2_Elementary') &&
    (
      activeUnitId === 'a2_u06_listening_reading' ||
      activeUnitId?.toLowerCase()?.includes('listening_reading') ||
      activeLessonTitle?.toLowerCase()?.includes('listening and reading') ||
      activeUnitTitle?.toLowerCase()?.includes('listening and reading') ||
      activeLessonTitle?.toLowerCase()?.includes('listening & reading') ||
      activeUnitTitle?.toLowerCase()?.includes('listening & reading') ||
      activeLessonTitle?.toLowerCase()?.includes('listening_and_reading') ||
      activeUnitTitle?.toLowerCase()?.includes('listening_and_reading')
    )
  );

  const isA2ConversationRoleplayLesson = Boolean(
    !isA2ListeningReadingLesson &&
    (currentSpace.id === '03_level_a2_elementary' || currentSpace.sidebarLabel === 'Level_A2_Elementary') &&
    (
      activeUnitId === 'a2_u05_conversation_roleplay' ||
      activeUnitId?.toLowerCase()?.includes('conversation') ||
      activeUnitId?.toLowerCase()?.includes('roleplay') ||
      activeLessonTitle?.toLowerCase()?.includes('conversation') ||
      activeUnitTitle?.toLowerCase()?.includes('conversation') ||
      activeLessonTitle?.toLowerCase()?.includes('roleplay') ||
      activeUnitTitle?.toLowerCase()?.includes('roleplay')
    )
  );

  const isA2ShoppingTravelLesson = Boolean(
    !isA2ConversationRoleplayLesson &&
    (currentSpace.id === '03_level_a2_elementary' || currentSpace.sidebarLabel === 'Level_A2_Elementary') &&
    (
      activeUnitId === 'a2_u04_shopping_travel' ||
      activeUnitId?.toLowerCase()?.includes('shopping') ||
      activeUnitId?.toLowerCase()?.includes('travel') ||
      activeLessonTitle?.toLowerCase()?.includes('shopping') ||
      activeUnitTitle?.toLowerCase()?.includes('shopping') ||
      activeLessonTitle?.toLowerCase()?.includes('travel') ||
      activeUnitTitle?.toLowerCase()?.includes('travel')
    )
  );

  const isA2DescribingPeopleLesson = Boolean(
    !isA2ShoppingTravelLesson &&
    (currentSpace.id === '03_level_a2_elementary' || currentSpace.sidebarLabel === 'Level_A2_Elementary') &&
    (
      activeUnitId === 'a2_u03_describing_people' ||
      activeUnitId?.toLowerCase()?.includes('describing') ||
      activeLessonTitle?.toLowerCase()?.includes('describing') ||
      activeUnitTitle?.toLowerCase()?.includes('describing') ||
      activeLessonTitle?.toLowerCase()?.includes('people and places') ||
      activeUnitTitle?.toLowerCase()?.includes('people and places')
    )
  );

  const isListeningBankLesson = Boolean(
    activeUnitId === '10_lis_bank' ||
    (currentSpace.id === '10_grammar_and_test_bank' &&
      (activeUnitId === '10_lis_bank' ||
        activeUnitId?.toLowerCase()?.includes('lis_bank') ||
        activeLessonTitle?.toLowerCase()?.includes('listening question bank') ||
        activeUnitTitle?.toLowerCase()?.includes('listening question bank')))
  );

  const isReadingBankLesson = Boolean(
    activeUnitId === '10_rd_bank' ||
    (currentSpace.id === '10_grammar_and_test_bank' &&
      (activeUnitId === '10_rd_bank' ||
        activeUnitId?.toLowerCase()?.includes('rd_bank') ||
        activeLessonTitle?.toLowerCase()?.includes('reading question bank') ||
        activeUnitTitle?.toLowerCase()?.includes('reading question bank')))
  );

  const isSpeakingTasksLesson = Boolean(
    activeUnitId === '10_spk_tasks' ||
    (currentSpace.id === '10_grammar_and_test_bank' &&
      (activeUnitId === '10_spk_tasks' ||
        activeUnitId?.toLowerCase()?.includes('spk_task') ||
        activeLessonTitle?.toLowerCase()?.includes('speaking assessment') ||
        activeUnitTitle?.toLowerCase()?.includes('speaking assessment')))
  );

  const isVocabBankLesson = Boolean(
    activeUnitId === '10_vocab_bank' ||
    (currentSpace.id === '10_grammar_and_test_bank' &&
      (activeUnitId === '10_vocab_bank' ||
        activeUnitId?.toLowerCase()?.includes('vocab') ||
        activeLessonTitle?.toLowerCase()?.includes('vocabulary') ||
        activeUnitTitle?.toLowerCase()?.includes('vocabulary')))
  );

  const isWritingAssessmentLesson = Boolean(
    activeUnitId === '10_wr_tasks' ||
    (currentSpace.id === '10_grammar_and_test_bank' &&
      (activeUnitId === '10_wr_tasks' ||
        activeUnitId?.toLowerCase()?.includes('wr_task') ||
        activeLessonTitle?.toLowerCase()?.includes('writing assessment') ||
        activeUnitTitle?.toLowerCase()?.includes('writing assessment')))
  );

  const isAttemptHistoryLesson = Boolean(
    activeUnitId === '10_attempt_history' ||
    (currentSpace.id === '10_grammar_and_test_bank' &&
      (activeUnitId === '10_attempt_history' ||
        activeUnitId?.toLowerCase()?.includes('attempt_history') ||
        activeLessonTitle?.toLowerCase()?.includes('attempt history') ||
        activeUnitTitle?.toLowerCase()?.includes('attempt history')))
  );

  const isA2RevisionAssessmentLesson = Boolean(
    (currentSpace.id === '03_level_a2_elementary' || currentSpace.sidebarLabel === 'Level_A2_Elementary') &&
    (
      activeUnitId === 'a2_u08_revision_assessment' ||
      activeUnitId?.toLowerCase()?.includes('revision') ||
      activeLessonTitle?.toLowerCase()?.includes('revision') ||
      activeUnitTitle?.toLowerCase()?.includes('revision')
    )
  );

  const isA2TensesGrammarLesson = Boolean(
    !isA2RevisionAssessmentLesson &&
    !isA2DescribingPeopleLesson &&
    (currentSpace.id === '03_level_a2_elementary' || currentSpace.sidebarLabel === 'Level_A2_Elementary') &&
    (
      activeUnitId === 'a2_u02_tenses_grammar' ||
      activeUnitId?.toLowerCase()?.includes('tense') ||
      activeUnitId?.toLowerCase()?.includes('tenses_grammar') ||
      activeLessonTitle?.toLowerCase()?.includes('tense') ||
      activeUnitTitle?.toLowerCase()?.includes('tense') ||
      activeLessonTitle?.toLowerCase()?.includes('tenses and grammer') ||
      activeUnitTitle?.toLowerCase()?.includes('tenses and grammer')
    )
  );

  const isVerbFormsLesson = Boolean(
    !isA2RevisionAssessmentLesson &&
    !isA2TensesGrammarLesson &&
    (
      activeUnitId === 'a2_verb_and_its_forms' ||
      activeUnitId?.toLowerCase()?.includes('verb') ||
      activeLessonTitle?.toLowerCase()?.includes('verb') ||
      activeUnitTitle?.toLowerCase()?.includes('verb') ||
      ((currentSpace.id === '03_level_a2_elementary' || currentSpace.sidebarLabel === 'Level_A2_Elementary') &&
        Boolean(
          currentSpace.pickup?.unit?.toLowerCase()?.includes('verb') ||
          currentSpace.pickup?.lesson?.toLowerCase()?.includes('verb')
        )
      )
    )
  );

  const isDailyRoutinesLesson = Boolean(
    !isA2RevisionAssessmentLesson &&
    !isA2TensesGrammarLesson &&
    !isVerbFormsLesson && (
      activeUnitId === 'a2_u01_daily_routines' ||
      activeUnitId?.toLowerCase()?.includes('daily') ||
      activeLessonTitle?.toLowerCase()?.includes('daily') ||
      activeLessonTitle?.toLowerCase()?.includes('routine') ||
      activeUnitTitle?.toLowerCase()?.includes('daily') ||
      activeUnitTitle?.toLowerCase()?.includes('routine') ||
      ((currentSpace.id.toLowerCase().includes('a2') ||
        currentSpace.sidebarLabel.toLowerCase().includes('a2') ||
        currentSpace.slug?.toLowerCase()?.includes('a2') ||
        currentSpace.displayName.toLowerCase().includes('a2')) &&
        (!activeUnitId || activeUnitId === 'a2_u01_daily_routines' || activeLessonTitle?.toLowerCase()?.includes('daily')))
    )
  );

  const isSubjectPronounsLesson = Boolean(
    activeUnitId === 'a1_u04_subject_pronouns' ||
    activeUnitId === 'a1_u04_sp_singular' ||
    activeUnitId === 'a1_u04_sp_plural' ||
    activeUnitId?.toLowerCase()?.includes('subject_pronoun') ||
    activeUnitId?.toLowerCase()?.includes('subject pronoun') ||
    activeUnitId?.toLowerCase()?.includes('pronoun') ||
    activeLessonTitle?.toLowerCase()?.includes('subject pronoun') ||
    activeLessonTitle?.toLowerCase()?.includes('subject_pronoun') ||
    activeUnitTitle?.toLowerCase()?.includes('subject pronoun') ||
    (activeLessonTitle?.toLowerCase()?.includes('pronoun') &&
      (currentSpace.id === '02_level_a1_foundation' ||
        currentSpace.sidebarLabel === 'Level_A1_Foundation' ||
        currentSpace.slug?.toLowerCase()?.includes('a1_foundation') ||
        currentSpace.displayName?.toLowerCase()?.includes('a1 foundation')))
  );

  const isHaveAndHasLesson = Boolean(
    activeUnitId === 'a1_u07_have_has' ||
    activeUnitId?.toLowerCase()?.includes('have_and_has') ||
    activeUnitId?.toLowerCase()?.includes('have_has') ||
    activeLessonTitle?.toLowerCase()?.includes('have and has') ||
    activeLessonTitle?.toLowerCase()?.includes('have_and_has') ||
    (activeLessonTitle?.toLowerCase()?.includes('have') &&
      activeLessonTitle?.toLowerCase()?.includes('has') &&
      (currentSpace.id === '02_level_a1_foundation' ||
        currentSpace.sidebarLabel === 'Level_A1_Foundation' ||
        currentSpace.slug?.toLowerCase()?.includes('a1_foundation') ||
        currentSpace.displayName?.toLowerCase()?.includes('a1 foundation'))),
  );

  const isA1SelfIntroLesson = Boolean(
    activeUnitId === 'a1_u06_self_intro' ||
    activeUnitId?.toLowerCase()?.includes('self_intro') ||
    ((activeLessonTitle?.toLowerCase()?.includes('self introduction') ||
      activeLessonTitle?.toLowerCase()?.includes('self_introduction') ||
      activeLessonTitle?.toLowerCase()?.includes('self-introduction')) &&
      (currentSpace.id === '02_level_a1_foundation' ||
        currentSpace.sidebarLabel === 'Level_A1_Foundation' ||
        currentSpace.slug?.toLowerCase()?.includes('a1_foundation') ||
        currentSpace.displayName?.toLowerCase()?.includes('a1 foundation'))),
  );

  const isA1GreetingsGoodbyesLesson = Boolean(
    activeUnitId === 'a1_u06_greetings_goodbyes' ||
    activeUnitId?.toLowerCase()?.includes('greetings_goodbyes') ||
    ((activeLessonTitle?.toLowerCase()?.includes('greeting') &&
      activeLessonTitle?.toLowerCase()?.includes('goodbye')) &&
      (currentSpace.id === '02_level_a1_foundation' ||
        currentSpace.sidebarLabel === 'Level_A1_Foundation' ||
        currentSpace.slug?.toLowerCase()?.includes('a1_foundation') ||
        currentSpace.displayName?.toLowerCase()?.includes('a1 foundation'))),
  );

  const isA1DialoguesLesson = Boolean(
    activeUnitId === 'a1_u06_dialogues' ||
    activeUnitId?.toLowerCase()?.includes('a1_u06_dialogues') ||
    ((activeLessonTitle?.toLowerCase()?.includes('everyday dialogue') ||
      activeLessonTitle?.toLowerCase()?.includes('everyday_dialogues') ||
      (activeLessonTitle?.toLowerCase()?.includes('dialogue') && !activeLessonTitle?.toLowerCase()?.includes('b2'))) &&
      (currentSpace.id === '02_level_a1_foundation' ||
        currentSpace.sidebarLabel === 'Level_A1_Foundation' ||
        currentSpace.slug?.toLowerCase()?.includes('a1_foundation') ||
        currentSpace.displayName?.toLowerCase()?.includes('a1 foundation'))),
  );

  const isA1ListeningSpokenLesson = Boolean(
    activeUnitId === 'a1_u06_listening_spoken' ||
    activeUnitId?.toLowerCase()?.includes('listening_spoken') ||
    ((activeLessonTitle?.toLowerCase()?.includes('listening to simple spoken english') ||
      activeLessonTitle?.toLowerCase()?.includes('simple spoken english') ||
      activeLessonTitle?.toLowerCase()?.includes('simple_spoken_english')) &&
      (currentSpace.id === '02_level_a1_foundation' ||
        currentSpace.sidebarLabel === 'Level_A1_Foundation' ||
        currentSpace.slug?.toLowerCase()?.includes('a1_foundation') ||
        currentSpace.displayName?.toLowerCase()?.includes('a1 foundation'))),
  );

  const isShortMessagesA1Lesson = Boolean(
    activeUnitId === 'a1_u10_short_messages' ||
    activeUnitId?.toLowerCase()?.includes('short_messages') ||
    ((activeLessonTitle?.toLowerCase()?.includes('short message') ||
      activeLessonTitle?.toLowerCase()?.includes('short_messages') ||
      activeLessonTitle?.toLowerCase()?.includes('short message writing')) &&
      (currentSpace.id === '02_level_a1_foundation' ||
        currentSpace.sidebarLabel === 'Level_A1_Foundation' ||
        currentSpace.slug?.toLowerCase()?.includes('a1_foundation') ||
        currentSpace.displayName?.toLowerCase()?.includes('a1 foundation'))),
  );

  const isLetterWritingA1Lesson = Boolean(
    activeUnitId === 'a1_u10_letter_writing' ||
    activeUnitId?.toLowerCase()?.includes('letter_writing') ||
    ((activeLessonTitle?.toLowerCase()?.includes('letter writing') ||
      activeLessonTitle?.toLowerCase()?.includes('letter_writing') ||
      activeLessonTitle?.toLowerCase()?.includes('formal and informal letter')) &&
      (currentSpace.id === '02_level_a1_foundation' ||
        currentSpace.sidebarLabel === 'Level_A1_Foundation' ||
        currentSpace.slug?.toLowerCase()?.includes('a1_foundation') ||
        currentSpace.displayName?.toLowerCase()?.includes('a1 foundation'))),
  );

  const isSentenceWritingA1Lesson = Boolean(
    activeUnitId === 'a1_u10_sentence_writing' ||
    activeUnitId?.toLowerCase()?.includes('sentence_writing') ||
    ((activeLessonTitle?.toLowerCase()?.includes('sentence writing') ||
      activeLessonTitle?.toLowerCase()?.includes('sentence_writing')) &&
      (currentSpace.id === '02_level_a1_foundation' ||
        currentSpace.sidebarLabel === 'Level_A1_Foundation' ||
        currentSpace.slug?.toLowerCase()?.includes('a1_foundation') ||
        currentSpace.displayName?.toLowerCase()?.includes('a1 foundation'))),
  );

  const isPersonalDetailsA1Lesson = Boolean(
    activeUnitId === 'a1_u10_personal_details' ||
    activeUnitId?.toLowerCase()?.includes('personal_details') ||
    activeUnitId?.toLowerCase()?.includes('personal_detail') ||
    ((activeLessonTitle?.toLowerCase()?.includes('personal detail') ||
      activeLessonTitle?.toLowerCase()?.includes('personal details') ||
      activeLessonTitle?.toLowerCase()?.includes('personal_details') ||
      activeLessonTitle?.toLowerCase()?.includes('व्यक्तिगत जानकारी')) &&
      (currentSpace.id === '02_level_a1_foundation' ||
        currentSpace.sidebarLabel === 'Level_A1_Foundation' ||
        currentSpace.slug?.toLowerCase()?.includes('a1_foundation') ||
        currentSpace.displayName?.toLowerCase()?.includes('a1 foundation'))),
  );

  const isAskingInfoLesson = Boolean(
    activeUnitId === 'a1_u05_asking_info' ||
    activeUnitId?.toLowerCase()?.includes('asking_info') ||
    activeLessonTitle?.toLowerCase()?.includes('asking for information') ||
    activeLessonTitle?.toLowerCase()?.includes('asking_for_information') ||
    (activeLessonTitle?.toLowerCase()?.includes('asking') &&
      activeLessonTitle?.toLowerCase()?.includes('information') &&
      (currentSpace.id === '02_level_a1_foundation' ||
        currentSpace.sidebarLabel === 'Level_A1_Foundation' ||
        currentSpace.slug?.toLowerCase()?.includes('a1_foundation') ||
        currentSpace.displayName?.toLowerCase()?.includes('a1 foundation'))),
  );

  const isYesNoQuestionsLesson = Boolean(
    activeUnitId === 'a1_u05_yes_no_questions' ||
    activeUnitId?.toLowerCase()?.includes('yes_no_questions') ||
    activeLessonTitle?.toLowerCase()?.includes('yes and no questions') ||
    activeLessonTitle?.toLowerCase()?.includes('yes_and_no_questions') ||
    activeLessonTitle?.toLowerCase()?.includes('yes/no questions') ||
    (activeLessonTitle?.toLowerCase()?.includes('yes') &&
      activeLessonTitle?.toLowerCase()?.includes('no') &&
      activeLessonTitle?.toLowerCase()?.includes('question') &&
      (currentSpace.id === '02_level_a1_foundation' ||
        currentSpace.sidebarLabel === 'Level_A1_Foundation' ||
        currentSpace.slug?.toLowerCase()?.includes('a1_foundation') ||
        currentSpace.displayName?.toLowerCase()?.includes('a1 foundation'))),
  );

  const isWhatWhoWhereLesson = Boolean(
    activeUnitId === 'a1_u05_what_who_where' ||
    activeUnitId?.toLowerCase()?.includes('what_who_where') ||
    activeLessonTitle?.toLowerCase()?.includes('what who where') ||
    activeLessonTitle?.toLowerCase()?.includes('what_who_where') ||
    ((activeLessonTitle?.toLowerCase()?.includes('wh questions') ||
      (activeLessonTitle?.toLowerCase()?.includes('what') &&
        activeLessonTitle?.toLowerCase()?.includes('who') &&
        activeLessonTitle?.toLowerCase()?.includes('where'))) &&
      (currentSpace.id === '02_level_a1_foundation' ||
        currentSpace.sidebarLabel === 'Level_A1_Foundation' ||
        currentSpace.slug?.toLowerCase()?.includes('a1_foundation') ||
        currentSpace.displayName?.toLowerCase()?.includes('a1 foundation'))),
  );

  const isGrammarPracticeLesson = Boolean(
    activeUnitId === 'a1_u07_grammar_practice' ||
    activeUnitId?.toLowerCase()?.includes('grammar_practice') ||
    ((activeLessonTitle?.toLowerCase()?.includes('grammar practice') ||
      activeLessonTitle?.toLowerCase()?.includes('grammar_practice')) &&
      (currentSpace.id === '02_level_a1_foundation' ||
        currentSpace.sidebarLabel === 'Level_A1_Foundation' ||
        currentSpace.slug?.toLowerCase()?.includes('a1_foundation') ||
        currentSpace.displayName?.toLowerCase()?.includes('a1 foundation'))),
  );

  const isPrepositionsPlaceLesson = Boolean(
    activeUnitId === 'a1_u07_prep_place' ||
    activeUnitId?.toLowerCase()?.includes('prep_place') ||
    activeLessonTitle?.toLowerCase()?.includes('prepositions of place') ||
    activeLessonTitle?.toLowerCase()?.includes('prepositions_of_place') ||
    (activeLessonTitle?.toLowerCase()?.includes('preposition') &&
      (currentSpace.id === '02_level_a1_foundation' ||
        currentSpace.sidebarLabel === 'Level_A1_Foundation' ||
        currentSpace.slug?.toLowerCase()?.includes('a1_foundation') ||
        currentSpace.displayName?.toLowerCase()?.includes('a1 foundation'))),
  );

  const isBasicAdjectivesLesson = Boolean(
    activeUnitId === 'a1_u07_basic_adjectives' ||
    activeUnitId?.toLowerCase()?.includes('basic_adjectives') ||
    activeLessonTitle?.toLowerCase()?.includes('basic adjectives') ||
    activeLessonTitle?.toLowerCase()?.includes('basic_adjectives') ||
    (activeLessonTitle?.toLowerCase()?.includes('adjective') &&
      (currentSpace.id === '02_level_a1_foundation' ||
        currentSpace.sidebarLabel === 'Level_A1_Foundation' ||
        currentSpace.slug?.toLowerCase()?.includes('a1_foundation') ||
        currentSpace.displayName?.toLowerCase()?.includes('a1 foundation'))),
  );

  const isSingularPluralLesson = Boolean(
    activeUnitId === 'a1_u07_singular_plural' ||
    activeUnitId?.toLowerCase()?.includes('singular_and_plural') ||
    activeUnitId?.toLowerCase()?.includes('singular_plural') ||
    activeLessonTitle?.toLowerCase()?.includes('singular and plural') ||
    activeLessonTitle?.toLowerCase()?.includes('singular_and_plural') ||
    (activeLessonTitle?.toLowerCase()?.includes('singular') &&
      activeLessonTitle?.toLowerCase()?.includes('plural') &&
      (currentSpace.id === '02_level_a1_foundation' ||
        currentSpace.sidebarLabel === 'Level_A1_Foundation' ||
        currentSpace.slug?.toLowerCase()?.includes('a1_foundation') ||
        currentSpace.displayName?.toLowerCase()?.includes('a1 foundation'))),
  );
  const isThereIsAreLesson = Boolean(
    activeUnitId === 'a1_u07_there_is_are' ||
    activeUnitId?.toLowerCase()?.includes('there_is_and_there_are') ||
    activeUnitId?.toLowerCase()?.includes('there_is_are') ||
    activeLessonTitle?.toLowerCase()?.includes('there is and there are') ||
    activeLessonTitle?.toLowerCase()?.includes('there_is_and_there_are') ||
    (activeLessonTitle?.toLowerCase()?.includes('there is') &&
      activeLessonTitle?.toLowerCase()?.includes('there are') &&
      (currentSpace.id === '02_level_a1_foundation' ||
        currentSpace.sidebarLabel === 'Level_A1_Foundation' ||
        currentSpace.slug?.toLowerCase()?.includes('a1_foundation') ||
        currentSpace.displayName?.toLowerCase()?.includes('a1 foundation'))),
  );

  const isAmIsAreLesson = Boolean(
    activeUnitId === 'a1_u04_am_is_are' ||
    activeUnitId?.toLowerCase()?.includes('am_is_are') ||
    activeUnitId?.toLowerCase()?.includes('am is are') ||
    activeLessonTitle?.toLowerCase()?.includes('am is are') ||
    activeLessonTitle?.toLowerCase()?.includes('am_is_are') ||
    activeLessonTitle?.toLowerCase()?.includes('is, am, are') ||
    activeUnitTitle?.toLowerCase()?.includes('am is are') ||
    ((activeLessonTitle?.toLowerCase()?.includes('am') || activeLessonTitle?.toLowerCase()?.includes('is') || activeLessonTitle?.toLowerCase()?.includes('are')) &&
      activeLessonTitle?.toLowerCase()?.includes('are') &&
      (currentSpace.id === '02_level_a1_foundation' ||
        currentSpace.sidebarLabel === 'Level_A1_Foundation' ||
        currentSpace.slug?.toLowerCase()?.includes('a1_foundation') ||
        currentSpace.displayName?.toLowerCase()?.includes('a1 foundation')))
  );

  const isArticlesLesson = Boolean(
    activeUnitId === 'a1_u04_articles' ||
    activeUnitId?.toLowerCase()?.includes('article') ||
    activeLessonTitle?.toLowerCase()?.includes('articles') ||
    activeLessonTitle?.toLowerCase()?.includes('a, an, the') ||
    activeLessonTitle?.toLowerCase()?.includes('a an the') ||
    activeUnitTitle?.toLowerCase()?.includes('articles') ||
    (activeLessonTitle?.toLowerCase()?.includes('article') &&
      (currentSpace.id === '02_level_a1_foundation' ||
        currentSpace.sidebarLabel === 'Level_A1_Foundation' ||
        currentSpace.slug?.toLowerCase()?.includes('a1_foundation') ||
        currentSpace.displayName?.toLowerCase()?.includes('a1 foundation')))
  );

  const isDemonstrativesLesson = Boolean(
    activeUnitId === 'a1_u04_demonstratives' ||
    activeUnitId?.toLowerCase()?.includes('demonstrative') ||
    activeUnitId?.toLowerCase()?.includes('this_that') ||
    activeUnitId?.toLowerCase()?.includes('this that') ||
    activeLessonTitle?.toLowerCase()?.includes('this that these those') ||
    activeLessonTitle?.toLowerCase()?.includes('this, that') ||
    activeLessonTitle?.toLowerCase()?.includes('demonstrative') ||
    activeUnitTitle?.toLowerCase()?.includes('this that') ||
    (activeLessonTitle?.toLowerCase()?.includes('this') &&
      activeLessonTitle?.toLowerCase()?.includes('that') &&
      (currentSpace.id === '02_level_a1_foundation' ||
        currentSpace.sidebarLabel === 'Level_A1_Foundation' ||
        currentSpace.slug?.toLowerCase()?.includes('a1_foundation') ||
        currentSpace.displayName?.toLowerCase()?.includes('a1 foundation')))
  );

  const isA1InteractiveExercisesLesson = Boolean(
    activeUnitId === 'a1_u02_interactive_exercises' ||
    activeUnitId?.toLowerCase()?.includes('interactive_exercises') ||
    (activeLessonTitle?.toLowerCase()?.includes('interactive exercise') &&
      (activeUnitTitle?.toLowerCase()?.includes('phonic') ||
        activeUnitId?.toLowerCase()?.includes('a1') ||
        currentSpace.id === '02_level_a1_foundation' ||
        currentSpace.sidebarLabel === 'Level_A1_Foundation' ||
        currentSpace.slug?.toLowerCase()?.includes('a1_foundation') ||
        currentSpace.displayName?.toLowerCase()?.includes('a1 foundation')))
  );

  const isA1ListeningPracticeLesson = Boolean(
    !isA1InteractiveExercisesLesson && (
      activeUnitId === 'a1_u02_listening_practice' ||
      activeUnitId?.toLowerCase()?.includes('listening_practice') ||
      (activeLessonTitle?.toLowerCase()?.includes('listening practice') &&
        (activeUnitTitle?.toLowerCase()?.includes('phonic') ||
          activeUnitId?.toLowerCase()?.includes('a1') ||
          currentSpace.id === '02_level_a1_foundation' ||
          currentSpace.sidebarLabel === 'Level_A1_Foundation' ||
          currentSpace.slug?.toLowerCase()?.includes('a1_foundation') ||
          currentSpace.displayName?.toLowerCase()?.includes('a1 foundation')))
    )
  );

  const isPictureWordMatchingLesson = Boolean(
    !isA1ListeningPracticeLesson && (
      activeUnitId === 'a1_u02_picture_word_matching' ||
      activeUnitId?.toLowerCase()?.includes('picture_word') ||
      activeUnitId?.toLowerCase()?.includes('picture_and_word') ||
      activeLessonTitle?.toLowerCase()?.includes('picture and word') ||
      activeLessonTitle?.toLowerCase()?.includes('picture & word') ||
      activeLessonTitle?.toLowerCase()?.includes('picture_and_word') ||
      activeLessonTitle?.toLowerCase()?.includes('picture word')
    )
  );

  const isWordRecognitionLesson = Boolean(
    !isPictureWordMatchingLesson && (
      activeUnitId === 'a1_u02_word_recognition' ||
      activeUnitId?.toLowerCase()?.includes('word_recognition') ||
      activeLessonTitle?.toLowerCase()?.includes('word recognition') ||
      activeLessonTitle?.toLowerCase()?.includes('word_recognition')
    )
  );

  const isSimpleWordReadingLesson = Boolean(
    !isWordRecognitionLesson && (
      activeUnitId === 'a1_u02_simple_word_reading' ||
      activeUnitId?.toLowerCase()?.includes('simple_word') ||
      activeLessonTitle?.toLowerCase()?.includes('simple word') ||
      (activeLessonTitle?.toLowerCase()?.includes('word reading') && !activeLessonTitle?.toLowerCase()?.includes('recognition'))
    )
  );

  const isBasicPhonicsLesson = Boolean(
    activeUnitId === 'a1_u01_basic_phonics' ||
    activeUnitId?.toLowerCase()?.includes('basic_phonics') ||
    activeLessonTitle?.toLowerCase()?.includes('basic phonics') ||
    (activeLessonTitle?.toLowerCase()?.includes('phonics') && !activeLessonTitle?.toLowerCase()?.includes('advanced')) ||
    (activeUnitId?.toLowerCase()?.includes('phonics') && !activeUnitId?.toLowerCase()?.includes('advanced'))
  );

  const isVowelsConsonantsLesson = Boolean(
    !isBasicPhonicsLesson && (
      activeUnitId === 'a1_u01_vowels_consonants' ||
      activeUnitId?.toLowerCase()?.includes('vowel') ||
      activeLessonTitle?.toLowerCase()?.includes('vowel') ||
      activeLessonTitle?.toLowerCase()?.includes('consonant')
    )
  );

  const isLetterNamesSoundsLesson = Boolean(
    activeUnitId === 'a1_u01_letter_names_sounds' ||
    activeUnitId?.toLowerCase()?.includes('letter_name') ||
    activeLessonTitle?.toLowerCase()?.includes('letter name') ||
    activeLessonTitle?.toLowerCase()?.includes('letter sound') ||
    activeLessonTitle?.toLowerCase()?.includes('names and sound')
  );

  const isUppercaseLowercaseLesson = Boolean(
    !isWritingAssessmentLesson &&
    !isListeningBankLesson &&
    !isVocabBankLesson &&
    !isArticlesLesson &&
    !isA1SelfIntroLesson &&
    !isA1GreetingsGoodbyesLesson &&
    !isA1DialoguesLesson &&
    !isA1ListeningSpokenLesson &&
    !isDemonstrativesLesson &&
    !isSentenceWritingA1Lesson &&
    !isAskingInfoLesson &&
    !isYesNoQuestionsLesson &&
    !isWhatWhoWhereLesson &&
    !isGrammarPracticeLesson &&
    !isPrepositionsPlaceLesson &&
    !isBasicAdjectivesLesson &&
    !isSingularPluralLesson &&
    !isThereIsAreLesson &&
    !isHaveAndHasLesson &&
    !isAmIsAreLesson &&
    !isSubjectPronounsLesson &&
    !isA1InteractiveExercisesLesson &&
    !isA1ListeningPracticeLesson &&
    !isPictureWordMatchingLesson &&
    !isWordRecognitionLesson &&
    !isSimpleWordReadingLesson &&
    !isLetterNamesSoundsLesson &&
    !isVowelsConsonantsLesson &&
    !isBasicPhonicsLesson && (
      activeUnitId === 'a1_u01_uppercase_lowercase' ||
      activeUnitId?.toLowerCase()?.includes('uppercase') ||
      activeLessonTitle?.toLowerCase()?.includes('uppercase') ||
      activeLessonTitle?.toLowerCase()?.includes('alphabet')
    )
  );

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

  // Expanded units accordion state in Dashboard (contracted/collapsed by default)
  const [expandedUnitId, setExpandedUnitId] = useState<string | null>(null);
  useEffect(() => {
    setExpandedUnitId(null);
  }, [selectedSpaceId]);

  // ── Pre-A1 State: Mode ('story' vs 'sentences') + Persisted Resume Position ──
  const initialPreA1Resume = useMemo(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem(`lab.prea1_resume_${displayStudentId}`);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, [displayStudentId]);

  const [preA1Mode, setPreA1Mode] = useState<'story' | 'sentences'>('story');
  const [selectedStoryIdx, setSelectedStoryIdx] = useState<number>(() => {
    if (typeof initialPreA1Resume?.selectedStoryIdx === 'number') {
      return initialPreA1Resume.selectedStoryIdx;
    }
    if (desktopChrome && typeof window !== 'undefined') {
      try {
        const rawCompleted = localStorage.getItem(`lab.completed_stories_${displayStudentId}`);
        const parsed: unknown = rawCompleted ? JSON.parse(rawCompleted) : [];
        const done = new Set(Array.isArray(parsed) ? (parsed as string[]) : []);
        const idx = PRE_A1_STORIES.findIndex((s) => !done.has(s.id) && !done.has(`story_${s.id}`));
        if (idx >= 0) return idx;
      } catch {
        /* fallback to first story */
      }
    }
    return 0;
  }); // 0 = The Tortoise and the Hare
  const prevStoryIdxRef = useRef<number>(selectedStoryIdx);
  const [speedShowHindi, setSpeedShowHindi] = useState<boolean>(true);
  const [playingParagraphIdx, setPlayingParagraphIdx] = useState<number | null>(null);
  const [playingAudioKey, setPlayingAudioKey] = useState<string | null>(null);

  // Track completed stories per student in localStorage
  const [completedStories, setCompletedStories] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const stored = localStorage.getItem(`lab.completed_stories_${displayStudentId}`);
      if (stored) return JSON.parse(stored);
    } catch {
      // ignore
    }
    return [];
  });

  const prevCompletedTrackRef = useRef<{ student: string; count: number }>({
    student: displayStudentId,
    count: completedStories.length,
  });
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(`lab.completed_stories_${displayStudentId}`, JSON.stringify(completedStories));
    } catch {
      // ignore
    }
    const prev = prevCompletedTrackRef.current;
    if (prev.student === displayStudentId && completedStories.length > prev.count) {
      recordDailyStudySeconds(5, false);
    }
    prevCompletedTrackRef.current = { student: displayStudentId, count: completedStories.length };
  }, [completedStories, displayStudentId, recordDailyStudySeconds]);

  // Unified sequential syllabus & lesson progression (only Pre-A1 and Scores & Progress open initially)
  const syllabusProgress = useMemo(
    () => computeSyllabusProgressMap(completedStories, studentAttempts),
    [completedStories, studentAttempts]
  );
  const overallCurrentSpaceProgress =
    syllabusProgress.orderedLearningSpaces.find((s) => s.unlocked && !s.allCompleted) ??
    syllabusProgress.orderedLearningSpaces[syllabusProgress.orderedLearningSpaces.length - 1] ??
    syllabusProgress.bySpaceId['pre_a1'];
  const currentSpaceProgress = syllabusProgress.bySpaceId[currentSpace.id];
  const pickupSpaceState =
    !currentSpaceProgress ||
      currentSpace.id === '13_scores_and_progress' ||
      currentSpaceProgress.allCompleted
      ? overallCurrentSpaceProgress
      : currentSpaceProgress;

  // On initial mount, land on the student's active in-progress space rather than resetting to Story 1 of completed Pre-A1
  const didInitActiveSpaceRef = useRef<boolean>(false);
  useEffect(() => {
    if (didInitActiveSpaceRef.current) return;
    didInitActiveSpaceRef.current = true;
    const activeSpaceId = overallCurrentSpaceProgress?.space.id;
    if (activeSpaceId && activeSpaceId !== selectedSpaceId) {
      setSelectedSpaceId(activeSpaceId);
    }
    if (desktopChrome) {
      if (!activeSpaceId || activeSpaceId === 'pre_a1') {
        setPreA1Mode('story');
        setActiveTab('lesson');
      } else {
        setActiveTab('dashboard');
      }
    }
  }, [overallCurrentSpaceProgress, selectedSpaceId, desktopChrome]);

  // Ensure the student cannot remain positioned inside a locked syllabus space
  useEffect(() => {
    const sp = syllabusProgress.bySpaceId[selectedSpaceId];
    if (sp && !sp.unlocked) {
      setSelectedSpaceId(overallCurrentSpaceProgress?.space.id || 'pre_a1');
      setActiveLessonTitle(null);
      setActiveUnitTitle(null);
      setActiveUnitId(null);
    }
  }, [selectedSpaceId, syllabusProgress, overallCurrentSpaceProgress]);

  // Active lesson timing: Starts when student clicks "Start lesson" (activeTab === 'lesson')
  // and calculates elapsed time untill student clicks "Save & Quit"
  const activeLessonStartedAtRef = useRef<number>(0);

  useEffect(() => {
    if (activeTab === 'lesson') {
      const now = Date.now();
      activeLessonStartedAtRef.current = now;
      const topicId = activeUnitId || activeLessonTitle || 'active_lesson';
      startLessonTimer(topicId);
    }
  }, [activeTab, activeUnitId, activeLessonTitle]);

  // Mark a unit Done and record calculated lesson duration (from Start Lesson until Save & Quit)
  const markA2LessonDoneAndExit = (unitId: string, ...aliases: string[]) => {
    stopOfflineSpeech();
    stopAudio();

    // 1. Calculate duration from when "Start lesson" was clicked until "Save & Quit" was clicked
    const elapsedLessonSeconds =
      stopLessonTimer() ||
      (activeLessonStartedAtRef.current > 0
        ? Math.max(1, Math.round((Date.now() - activeLessonStartedAtRef.current) / 1000))
        : 60);
    const formattedLessonDuration = formatDurationCompact(elapsedLessonSeconds);

    // 2. Mark unit done in completedStories
    setCompletedStories((prev) => {
      const next = new Set(prev);
      next.add(unitId);
      next.add(`lesson_${unitId}`);
      aliases.forEach((alias) => {
        if (alias) next.add(alias);
      });
      return Array.from(next);
    });

    // 3. Finalize/record attempt with exact tracked lesson duration in studentAttempts
    setStudentAttempts((prev) => {
      const uId = unitId.toLowerCase();
      const existingIdx = prev.findIndex((rec) => {
        const matchUnit =
          (rec.unitName && rec.unitName.toLowerCase().includes(uId)) ||
          (rec.topicName && rec.topicName.toLowerCase().includes(uId)) ||
          (rec.attemptId && rec.attemptId.toLowerCase().includes(uId)) ||
          aliases.some(
            (a) =>
              a &&
              ((rec.unitName && rec.unitName.toLowerCase().includes(a.toLowerCase())) ||
                (rec.topicName && rec.topicName.toLowerCase().includes(a.toLowerCase())))
          );
        const isRecent = Date.now() - new Date(rec.timestamp).getTime() < 3 * 3600 * 1000;
        return matchUnit && isRecent;
      });

      if (existingIdx >= 0) {
        const existing = prev[existingIdx];
        const durations = getAttemptDurations({
          ...existing,
          lessonTimeSpentSeconds: elapsedLessonSeconds,
          formattedLessonDuration: formattedLessonDuration,
        });
        const updatedRec: StudentAttemptRecord = {
          ...existing,
          lessonTimeSpentSeconds: elapsedLessonSeconds,
          formattedLessonDuration: formattedLessonDuration,
          timeSpentSeconds: durations.totalSeconds,
          formattedDuration: durations.formattedTotalDuration,
          teacherNotes: `Completed in ${durations.formattedAssessmentDuration} (Lesson: ${formattedLessonDuration}) with ${existing.percentage}% score.`,
        };
        uploadAttempt(updatedRec);
        const updatedList = [...prev];
        updatedList[existingIdx] = updatedRec;
        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem(`lab_student_attempts_${displayStudentId}`, JSON.stringify(updatedList));
          } catch (e) {
            console.error('Failed saving attempt on Save & Quit:', e);
          }
        }
        return updatedList;
      } else {
        const now = new Date();
        const topic = activeLessonTitle || unitId.replace(/_/g, ' ');
        const unit = activeUnitTitle || currentSpace.displayName;
        const newRec: StudentAttemptRecord = {
          attemptId: `att_${unitId}_${Date.now()}`,
          studentId: displayStudentId,
          timestamp: now.toISOString(),
          formattedDate:
            now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
            ' ' +
            now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          spaceId: currentSpace.id,
          spaceName: currentSpace.displayName,
          unitName: unit,
          topicName: topic,
          category: 'Lesson Study & Completion',
          score: 0,
          total: 0,
          percentage: 0,
          grade: 'Completed',
          difficulty: currentSpace.cefr || 'Standard',
          cefrLevel: currentSpace.cefr || 'A2',
          lessonTimeSpentSeconds: elapsedLessonSeconds,
          formattedLessonDuration: formattedLessonDuration,
          assessmentTimeSpentSeconds: 0,
          formattedAssessmentDuration: '0s',
          timeSpentSeconds: elapsedLessonSeconds,
          formattedDuration: formattedLessonDuration,
          paperType: 'comprehension',
          attemptNumber: 1,
          teacherNotes: `Lesson study completed in ${formattedLessonDuration} from Start Lesson to Save & Quit.`,
        };
        uploadAttempt(newRec);
        const updatedList = [newRec, ...prev];
        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem(`lab_student_attempts_${displayStudentId}`, JSON.stringify(updatedList));
          } catch (e) {
            console.error('Failed saving attempt on Save & Quit:', e);
          }
        }
        return updatedList;
      }
    });

    // 4. Record study streak
    recordDailyStudySeconds(elapsedLessonSeconds);

    finishLessonAndNavigate();
  };

  // Handler for Level A1 First Conversations (4 lessons) to mark done & save to dashboard
  const handleA1FirstConversationCompleted = (
    unitId: string,
    lessonTitle: string,
    score: number,
    total: number,
    category: string
  ) => {
    stopOfflineSpeech();
    stopAudio();
    const elapsedLessonSeconds =
      stopLessonTimer() ||
      (activeLessonStartedAtRef.current > 0
        ? Math.max(1, Math.round((Date.now() - activeLessonStartedAtRef.current) / 1000))
        : 360);
    const formattedLessonDuration = formatDurationCompact(elapsedLessonSeconds);
    const assessmentSec = Math.max(60, Math.round(total * 25));
    const formattedAssessment = formatDurationCompact(assessmentSec);

    // 1. Mark unit done in completedStories with all relevant aliases so Re-attempt shows on dashboard
    setCompletedStories((prev) => {
      const next = new Set(prev);
      next.add(unitId);
      next.add(`lesson_${unitId}`);
      next.add(unitId.replace('a1_u06_', ''));
      if (unitId === 'a1_u06_self_intro') {
        next.add('Self_Introduction');
        next.add('Self Introduction');
        next.add('lesson_Self_Introduction');
      } else if (unitId === 'a1_u06_greetings_goodbyes') {
        next.add('Greetings_And_Goodbyes');
        next.add('Greetings And Goodbyes');
        next.add('lesson_Greetings_And_Goodbyes');
      } else if (unitId === 'a1_u06_dialogues') {
        next.add('Everyday_Dialogues');
        next.add('Everyday Dialogues');
        next.add('lesson_Everyday_Dialogues');
      } else if (unitId === 'a1_u06_listening_spoken') {
        next.add('Listening_To_Simple_Spoken_English');
        next.add('Listening To Simple Spoken English');
        next.add('lesson_Listening_To_Simple_Spoken_English');
      }
      return Array.from(next);
    });

    // 2. Record student attempt with accurate dual durations
    const pct = Math.round((score / total) * 100);
    const grade = pct >= 80 ? 'A (Mastery)' : pct >= 60 ? 'B (Proficient)' : 'C (Developing)';
    const now = new Date();
    const newRec: StudentAttemptRecord = {
      attemptId: `${unitId}_${Date.now()}`,
      studentId: displayStudentId,
      timestamp: now.toISOString(),
      formattedDate:
        now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
        ' ' +
        now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      spaceId: '02_level_a1_foundation',
      spaceName: 'A1 Foundation',
      unitName: 'First Conversations',
      topicName: lessonTitle,
      category,
      score,
      total,
      percentage: pct,
      grade,
      difficulty: 'A1 Beginner',
      cefrLevel: 'A1',
      lessonTimeSpentSeconds: elapsedLessonSeconds,
      formattedLessonDuration: formattedLessonDuration,
      assessmentTimeSpentSeconds: assessmentSec,
      formattedAssessmentDuration: formattedAssessment,
      timeSpentSeconds: elapsedLessonSeconds + assessmentSec,
      formattedDuration: formatDurationCompact(elapsedLessonSeconds + assessmentSec),
      paperType: 'comprehension',
      attemptNumber: 1,
      teacherNotes: `Masterclass & practice completed in ${formattedLessonDuration} (Assessment: ${formattedAssessment}) with ${pct}% score.`,
    };

    recordStudentAttempt(newRec);
    recordDailyStudySeconds(elapsedLessonSeconds);
    finishLessonAndNavigate();
  };

  const handleLaunchFromLearningPath = (
    space: SyllabusSpace,
    unit: SyllabusNodeItem,
    child?: SyllabusNodeItem
  ) => {
    const spState = syllabusProgress.bySpaceId[space.id];
    if (spState && !spState.unlocked) return;

    const target = child ?? unit;
    const flatEntry = spState?.flatLessons.find(
      (f) => f.leaf.id === target.id || (f.unit.id === unit.id && !child)
    );
    if (flatEntry && !flatEntry.unlocked) return;

    stopAudio();
    setSelectedSpaceId(space.id);
    setActiveLessonTitle(target.displayName || target.name);
    setActiveUnitTitle(unit.displayName || unit.name);
    setActiveUnitId(target.id || unit.id);

    if (space.id === 'pre_a1') {
      const isReattempt = Boolean(flatEntry?.done);
      if (unit.id === '01_pt_reading' || unit.action?.type === 'sentence_reading') {
        setPreA1Mode('sentences');
        if (isReattempt || preA1QuizSubmitted) {
          setPreA1LevelIdx(0);
          setPreA1SentenceIdx(0);
          setPreA1SentenceAnswers({});
          setPreA1SelectedOption(null);
          setPreA1Checked(false);
          setPreA1QuizSubmitted(false);
        }
        preA1SentencesStartRef.current = Date.now();
      } else {
        setPreA1Mode('story');
        const matchStoryIdx = PRE_A1_STORIES.findIndex(
          (s) =>
            unit.action?.storyId === s.id ||
            unit.id === `story_${s.id}` ||
            unit.name.toLowerCase().includes(s.id.split('_')[0] ?? '')
        );
        const resolvedIdx = matchStoryIdx >= 0 ? matchStoryIdx : 0;
        const isSameInProgressStory =
          resolvedIdx === selectedStoryIdx && !isReattempt && !storyQuizSubmitted;
        if (!isSameInProgressStory) {
          setStoryQuizIdx(0);
          setStoryQuizAnswers({});
          setStoryQuizSubmitted(false);
        }
        setSelectedStoryIdx(resolvedIdx);
      }
    } else if (
      space.id === '07_pronunciation_lab' ||
      space.sidebarLabel === 'Pronunciation_Lab' ||
      space.slug === 'pronunciation_lab'
    ) {
      if (
        unit.id.includes('chain') ||
        target.id.includes('chain') ||
        unit.name.toLowerCase().includes('chain') ||
        target.name.toLowerCase().includes('chain') ||
        target.displayName?.toLowerCase()?.includes('chain')
      ) {
        setActiveUnitId('07_back_chaining');
        setActiveLessonTitle('Back Chaining');
        setActiveUnitTitle('Back Chaining');
      } else if (
        unit.id.includes('stress') ||
        target.id.includes('stress') ||
        unit.name.toLowerCase().includes('stress') ||
        target.name.toLowerCase().includes('stress') ||
        target.displayName?.toLowerCase()?.includes('stress')
      ) {
        setActiveUnitId('07_word_stress');
        setActiveLessonTitle('Word And Phrasal Stress');
        setActiveUnitTitle('Word And Phrasal Stress');
      } else if (
        unit.id.includes('ipa') ||
        target.id.includes('ipa') ||
        unit.name.toLowerCase().includes('ipa') ||
        target.name.toLowerCase().includes('ipa') ||
        target.displayName?.toLowerCase()?.includes('ipa') ||
        unit.id.includes('phonemic') ||
        target.id.includes('phonemic') ||
        unit.name.toLowerCase().includes('phonemic') ||
        target.name.toLowerCase().includes('phonemic')
      ) {
        setActiveUnitId('07_ipa_alphabet');
        setActiveLessonTitle('IPA Phonemic Alphabet');
        setActiveUnitTitle('IPA Phonemic Alphabet');
      } else {
        setActiveUnitId('07_minimal_pairs');
        setActiveLessonTitle('Minimal Pairs');
        setActiveUnitTitle('Minimal Pairs');
      }
    } else if (
      space.id === '08_rhythm_from_rain_land' ||
      space.slug === 'rhythm_from_rain_land' ||
      space.sidebarLabel === 'Rhythm_Rain_Land' ||
      space.displayName?.toLowerCase()?.includes('rhythm')
    ) {
      if (
        unit.id.includes('joke') ||
        target.id.includes('joke') ||
        unit.name.toLowerCase().includes('joke') ||
        target.name.toLowerCase().includes('joke') ||
        target.displayName?.toLowerCase()?.includes('joke')
      ) {
        setActiveUnitId('08_jokes');
        setActiveLessonTitle('Jokes');
        setActiveUnitTitle('Jokes');
      } else if (
        unit.id.includes('poem') ||
        target.id.includes('poem') ||
        unit.name.toLowerCase().includes('poem') ||
        target.name.toLowerCase().includes('poem') ||
        target.displayName?.toLowerCase()?.includes('poem')
      ) {
        setActiveUnitId('08_poems');
        setActiveLessonTitle('Poems');
        setActiveUnitTitle('Poems');
      }
    } else if (
      space.id === '09_reading_and_listening_lab' ||
      space.sidebarLabel === 'Reading_Listening_Lab'
    ) {
      if (unit.id.includes('active_listening') || unit.name.toLowerCase().includes('active')) {
        setRlLabMode('active_listening');
        setActiveUnitId('09_active_listening');
        setActiveLessonTitle('Active Listening');
        setActiveUnitTitle('Active Listening');
      } else {
        setRlLabMode('read_up_speed_up');
        setActiveUnitId('09_read_up_speed_up');
        setActiveLessonTitle('Read Up Speed Up');
        setActiveUnitTitle('Read Up Speed Up');
      }
    } else if (space.id === '10_grammar_and_test_bank') {
      const lowId = (target.id || '').toLowerCase();
      const lowName = (target.name || '').toLowerCase();
      const lowDisp = (target.displayName || '').toLowerCase();
      if (target.id === '10_vocab_bank' || lowName.includes('vocab') || lowDisp.includes('vocab')) {
        setActiveUnitId('10_vocab_bank');
        setActiveLessonTitle('Vocabulary Question Bank');
        setActiveUnitTitle('Vocabulary Question Bank');
      } else if (target.id === '10_lis_bank' || lowId.includes('lis') || lowDisp.includes('listening')) {
        setActiveUnitId('10_lis_bank');
        setActiveLessonTitle('Listening Question Bank');
        setActiveUnitTitle('Listening Question Bank');
      } else if (target.id === '10_rd_bank' || lowId.includes('rd_bank') || lowDisp.includes('reading')) {
        setActiveUnitId('10_rd_bank');
        setActiveLessonTitle('Reading Question Bank');
        setActiveUnitTitle('Reading Question Bank');
      } else if (target.id === '10_spk_tasks' || lowId.includes('spk') || lowDisp.includes('speaking')) {
        setActiveUnitId('10_spk_tasks');
        setActiveLessonTitle('Speaking Assessment Tasks');
        setActiveUnitTitle('Speaking Assessment Tasks');
      } else if (target.id === '10_wr_tasks' || lowName.includes('wr_task') || lowDisp.includes('writing')) {
        setActiveUnitId('10_wr_tasks');
        setActiveLessonTitle('Writing Assessment Tasks');
        setActiveUnitTitle('Writing Assessment Tasks');
      } else if (target.id === '10_attempt_history' || lowName.includes('attempt_history') || lowDisp.includes('attempt history')) {
        setActiveUnitId('10_attempt_history');
        setActiveLessonTitle('Attempt History');
        setActiveUnitTitle('Grammar & Test Bank — Attempt History');
      } else {
        setTenseMode('quiz');
      }
    }

    setActiveTab('lesson');
  };

  const handleA2RevisionCompleted = (score: number, total: number) => {
    stopAudio();
    const unitId = 'a2_u08_revision_assessment';
    const pct = Math.round((score / total) * 100);
    const grade = pct >= 80 ? 'A (Mastery)' : pct >= 60 ? 'B (Proficient)' : 'C (Developing)';
    const now = new Date();
    const newRec: StudentAttemptRecord = {
      attemptId: `a2_revision_${Date.now()}`,
      studentId: displayStudentId,
      timestamp: now.toISOString(),
      formattedDate:
        now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
        ' ' +
        now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      spaceId: '03_level_a2_elementary',
      spaceName: 'A2 Elementary',
      unitName: 'Revision And Assessment',
      topicName: 'A2 Revision & Writing Assessment Portfolio',
      category: 'Writing Task',
      score,
      total,
      percentage: pct,
      grade,
      difficulty: 'A2 Elementary',
      cefrLevel: 'A2',
      timeSpentSeconds: 420,
      formattedDuration: '7m 00s',
      paperType: 'comprehension',
      attemptNumber: 1,
      teacherNotes: `Completed A2 Revision & Assessment Writing Studio (${score}/${total}, ${pct}%). Individual written tasks are archived with full details in Attempt History.`,
    };
    recordStudentAttempt(newRec);
    markA2LessonDoneAndExit(unitId, 'Revision_And_Assessment');
  };

  // Pre-A1 Story Quiz State: Attempt all questions first, then Submit, then Save & Exit
  const [storyQuizIdx, setStoryQuizIdx] = useState<number>(() =>
    typeof initialPreA1Resume?.storyQuizIdx === 'number' ? initialPreA1Resume.storyQuizIdx : 0
  );
  const [storyQuizAnswers, setStoryQuizAnswers] = useState<Record<number, number>>(() =>
    initialPreA1Resume?.storyQuizAnswers && typeof initialPreA1Resume.storyQuizAnswers === 'object'
      ? initialPreA1Resume.storyQuizAnswers
      : {}
  );
  const [storyQuizSubmitted, setStoryQuizSubmitted] = useState<boolean>(false);
  // What was actually picked per question (option text) — for the report card.
  const storyQuizGivenRef = useRef<Record<string, string>>({});

  const activeStory: ParagraphStory =
    PRE_A1_STORIES[selectedStoryIdx] ?? PRE_A1_STORIES[0];
  const activeQuizQuestion = activeStory?.quiz[storyQuizIdx] ?? activeStory?.quiz[0];
  const totalQuizQuestions = activeStory?.quiz?.length || 5;
  const answeredQuizCount = Object.keys(storyQuizAnswers).filter(
    (k) => storyQuizAnswers[Number(k)] !== undefined && storyQuizAnswers[Number(k)] !== null
  ).length;
  const allQuizAttempted = answeredQuizCount >= totalQuizQuestions;

  // Reset quiz answers only when the user actually switches to a different story
  useEffect(() => {
    if (prevStoryIdxRef.current !== selectedStoryIdx) {
      prevStoryIdxRef.current = selectedStoryIdx;
      setStoryQuizIdx(0);
      setStoryQuizAnswers({});
      setStoryQuizSubmitted(false);
    }
  }, [selectedStoryIdx]);

  const recordStoryQuizAttempt = (): { score: number; total: number; percentage: number } => {
    const storyId = activeStory.id;
    const matchingUnitId = `story_${storyId}`;

    // 1. Evaluate all questions in this story's quiz
    const total = activeStory.quiz.length;
    let correctCount = 0;
    const finalScores: Record<number, boolean> = {};

    activeStory.quiz.forEach((q, qi) => {
      const selectedOption = storyQuizAnswers[qi];
      const isCorrect = selectedOption !== undefined && selectedOption === q.correctIndex;
      finalScores[qi] = isCorrect;
      if (isCorrect) correctCount++;
      storyQuizGivenRef.current[`${activeStory.id}:${qi}`] =
        selectedOption !== undefined && selectedOption !== null && q.options[selectedOption]
          ? q.options[selectedOption]
          : 'No answer selected';
    });

    // 2. Mark as completed in state & localStorage
    setCompletedStories((prev) => {
      const next = new Set(prev);
      next.add(storyId);
      next.add(matchingUnitId);
      return Array.from(next);
    });

    // 3. Compute final test score accurately
    const pct = Math.round((correctCount / total) * 100);
    const grade =
      pct >= 80
        ? 'A (Mastery)'
        : pct >= 60
          ? 'B (Proficient)'
          : pct >= 40
            ? 'C (Developing)'
            : 'Needs Practice';

    const now = new Date();
    const newRec: StudentAttemptRecord = {
      attemptId: `story_${storyId}_${Date.now()}`,
      studentId: displayStudentId,
      timestamp: now.toISOString(),
      formattedDate:
        now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
        ' ' +
        now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      spaceId: 'pre_a1',
      spaceName: 'Pre-A1 Placement Diagnostic',
      unitName: `${activeStory.title} (${activeStory.hindiTitle})`,
      topicName: `${activeStory.title} — Comprehension Quiz`,
      category: 'Diagnostic Exam',
      score: correctCount,
      total,
      percentage: pct,
      grade,
      difficulty: 'Pre-A1 Elementary',
      cefrLevel: 'Pre-A1',
      timeSpentSeconds: 150,
      formattedDuration: '2m 30s',
      paperType: 'comprehension',
      attemptNumber: 1,
      errors: activeStory.quiz.flatMap((q, qi) =>
        finalScores[qi] !== true
          ? [
            {
              prompt: q.question,
              given: storyQuizGivenRef.current[`${activeStory.id}:${qi}`] || 'No answer selected',
              correct: q.options[q.correctIndex] ?? null,
              section: activeStory.title,
              explanation: q.explanation,
            },
          ]
          : [],
      ),
      weakAreas: pct < 100 ? ['Story Detail Recall', 'Reading Comprehension'] : [],
      recommendations:
        pct >= 80
          ? 'Excellent narrative comprehension. Proceed to the next bilingual story.'
          : 'Re-read the story paragraphs to solidify key narrative vocabulary and retake.',
      teacherNotes: `Comprehension quiz submitted on "${activeStory.title}". Verified test score: ${correctCount}/${total} (${pct}%).`,
    };

    recordStudentAttempt(newRec);
    return { score: correctCount, total, percentage: pct };
  };

  const handleSaveAndQuitStory = () => {
    stopAudio();
    recordStoryQuizAttempt();
    setStoryQuizIdx(0);
    setStoryQuizAnswers({});
    setStoryQuizSubmitted(false);
    finishLessonAndNavigate();
  };

  // ── Pre-A1 Sentence Reading State (for sentences mode) ────────────────────
  const [preA1LevelIdx, setPreA1LevelIdx] = useState<number>(() =>
    typeof initialPreA1Resume?.preA1LevelIdx === 'number' ? initialPreA1Resume.preA1LevelIdx : 0
  );
  const [preA1SentenceIdx, setPreA1SentenceIdx] = useState<number>(() =>
    typeof initialPreA1Resume?.preA1SentenceIdx === 'number' ? initialPreA1Resume.preA1SentenceIdx : 0
  );
  const [preA1SelectedOption, setPreA1SelectedOption] = useState<number | null>(null);
  const [preA1Checked, setPreA1Checked] = useState<boolean>(false);
  const [preA1SentenceAnswers, setPreA1SentenceAnswers] = useState<Record<number, number>>(() =>
    initialPreA1Resume?.preA1SentenceAnswers && typeof initialPreA1Resume.preA1SentenceAnswers === 'object'
      ? initialPreA1Resume.preA1SentenceAnswers
      : {}
  );
  const [preA1QuizSubmitted, setPreA1QuizSubmitted] = useState<boolean>(false);
  const preA1SentencesStartRef = useRef<number>(Date.now());

  // Persist Pre-A1 in-progress story & sentence position per student so "Continue lesson" resumes exactly where left
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(
        `lab.prea1_resume_${displayStudentId}`,
        JSON.stringify({
          selectedStoryIdx,
          storyQuizIdx,
          storyQuizAnswers,
          preA1LevelIdx,
          preA1SentenceIdx,
          preA1SentenceAnswers,
        })
      );
    } catch {
      /* ignore localStorage quota errors */
    }
  }, [
    displayStudentId,
    selectedStoryIdx,
    storyQuizIdx,
    storyQuizAnswers,
    preA1LevelIdx,
    preA1SentenceIdx,
    preA1SentenceAnswers,
  ]);

  const activeReadingLevel: ReadingLevel =
    SENTENCE_READING_DATA.SENTENCE_READING_LEVELS[preA1LevelIdx] ??
    SENTENCE_READING_DATA.SENTENCE_READING_LEVELS[0];

  const activeSentence: ReadingSentence =
    activeReadingLevel?.sentences[preA1SentenceIdx] ??
    activeReadingLevel?.sentences[0];

  const totalPreA1Sentences = SENTENCE_READING_DATA.ALL_SENTENCES.length;
  const preA1AnsweredCount = Object.keys(preA1SentenceAnswers).filter(
    (k) => preA1SentenceAnswers[Number(k)] !== undefined && preA1SentenceAnswers[Number(k)] !== null
  ).length;
  const preA1CorrectCount = SENTENCE_READING_DATA.ALL_SENTENCES.filter(
    (s) => preA1SentenceAnswers[s.id] === s.id
  ).length;
  const isLastReadingLevel =
    preA1LevelIdx >= SENTENCE_READING_DATA.SENTENCE_READING_LEVELS.length - 1;
  const isLastSentenceInLevel =
    preA1SentenceIdx >= (activeReadingLevel?.sentences.length ?? 1) - 1;
  const isFinal60thSentence = isLastReadingLevel && isLastSentenceInLevel;
  const currentPreA1Selection = activeSentence
    ? (preA1SentenceAnswers[activeSentence.id] ?? preA1SelectedOption)
    : preA1SelectedOption;

  const handleSaveAndQuitSentences = () => {
    stopAudio();
    const allSentences = SENTENCE_READING_DATA.ALL_SENTENCES;
    const total = allSentences.length;
    let correctCount = 0;
    const errors: NonNullable<StudentAttemptRecord['errors']> = [];

    for (const s of allSentences) {
      const selectedId = preA1SentenceAnswers[s.id];
      const isCorrect = selectedId !== undefined && selectedId === s.id;
      if (isCorrect) {
        correctCount++;
      } else {
        const givenSentence =
          selectedId !== undefined
            ? allSentences.find((item) => item.id === selectedId)
            : undefined;
        errors.push({
          prompt: `${s.en} — Select matching Hindi translation`,
          given: givenSentence ? givenSentence.hi : 'No answer selected',
          correct: s.hi,
          section: s.levelTitle,
          explanation: `"${s.en}" translates in Hindi to "${s.hi}".`,
        });
      }
    }

    setCompletedStories((prev) => {
      const next = new Set(prev);
      next.add('01_pt_reading');
      next.add('sentence_reading');
      return Array.from(next);
    });

    const pct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const grade =
      pct >= 80
        ? 'A (Mastery)'
        : pct >= 60
          ? 'B (Proficient)'
          : pct >= 40
            ? 'C (Developing)'
            : 'Needs Practice';

    const elapsedSec = Math.max(
      30,
      Math.round((Date.now() - preA1SentencesStartRef.current) / 1000)
    );
    const mins = Math.floor(elapsedSec / 60);
    const secs = elapsedSec % 60;
    const prevSentenceAttempts = studentAttempts.filter(
      (a) =>
        a.spaceId === 'pre_a1' &&
        (a.attemptId.startsWith('01_pt_reading_') ||
          a.topicName.toLowerCase().includes('60 progressive'))
    ).length;

    const now = new Date();
    const newRec: StudentAttemptRecord = {
      attemptId: `01_pt_reading_sentences_${Date.now()}`,
      studentId: displayStudentId,
      timestamp: now.toISOString(),
      formattedDate:
        now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
        ' ' +
        now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      spaceId: 'pre_a1',
      spaceName: 'Pre-A1 Placement Diagnostic',
      unitName: '60 Progressive Bilingual Sentences (5 Levels)',
      topicName: '60 Progressive Bilingual Sentences (5 Levels) — Quiz',
      category: 'Diagnostic Exam',
      score: correctCount,
      total,
      percentage: pct,
      grade,
      difficulty: 'Pre-A1 Elementary',
      cefrLevel: 'Pre-A1',
      timeSpentSeconds: elapsedSec,
      formattedDuration: `${mins}m ${secs.toString().padStart(2, '0')}s`,
      paperType: 'comprehension',
      attemptNumber: prevSentenceAttempts + 1,
      errors,
      weakAreas: pct < 100 ? ['Bilingual Sentence Comprehension', 'Hindi-English Mapping'] : [],
      recommendations:
        pct >= 80
          ? `Mastery achieved across all 5 bilingual sentence levels (${correctCount} / 60 marks). Ready for Level A1 Foundation.`
          : `Scored ${correctCount} / 60 marks (${pct}%). Review missed bilingual sentences across Levels 1–5 and re-attempt to strengthen recall.`,
      teacherNotes: `Completed 60 Progressive Bilingual Sentences quiz. Evaluated score: ${correctCount} / 60 marks (60 questions, 1 mark per question, ${pct}%).`,
    };

    recordStudentAttempt(newRec);
    setPreA1QuizSubmitted(false);
    setPreA1SentenceAnswers({});
    setPreA1SelectedOption(null);
    setPreA1Checked(false);
    setPreA1LevelIdx(0);
    setPreA1SentenceIdx(0);
    finishLessonAndNavigate();
  };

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

  // ── Unified Next Lesson Navigation System ──────────────────────────────────
  const pendingNextLessonRef = useRef<boolean>(false);

  const allCurriculumLessons = useMemo(() => {
    const list: {
      space: SyllabusSpace;
      unit: SyllabusNodeItem;
      child?: SyllabusNodeItem;
      leaf: SyllabusNodeItem;
      id: string;
      title: string;
    }[] = [];

    for (const spState of syllabusProgress.orderedLearningSpaces) {
      if (spState.space.id === '13_scores_and_progress') continue;
      for (const fl of spState.flatLessons) {
        list.push({
          space: spState.space,
          unit: fl.unit,
          child: fl.child,
          leaf: fl.leaf,
          id: fl.leaf.id || fl.unit.id,
          title: fl.leaf.displayName || fl.leaf.name,
        });
      }
    }
    return list;
  }, [syllabusProgress.orderedLearningSpaces]);

  const getCurrentLessonIndex = useCallback(() => {
    const targetId = (activeUnitId || '').toLowerCase();
    const targetTitle = (activeLessonTitle || '').toLowerCase();

    // 1. If in Pre-A1:
    if (currentSpace.id === 'pre_a1') {
      if (preA1Mode === 'story') {
        const storyId = PRE_A1_STORIES[selectedStoryIdx]?.id;
        if (storyId) {
          const sIdx = allCurriculumLessons.findIndex(
            (item) => item.id.includes(storyId) || item.unit.action?.storyId === storyId
          );
          if (sIdx >= 0) return sIdx;
        }
      } else {
        const pIdx = allCurriculumLessons.findIndex(
          (item) => item.id === '01_pt_reading' || item.unit.action?.type === 'sentence_reading'
        );
        if (pIdx >= 0) return pIdx;
      }
    }

    // 2. Direct exact ID match
    let idx = allCurriculumLessons.findIndex(
      (item) => item.id.toLowerCase() === targetId || item.unit.id.toLowerCase() === targetId
    );
    if (idx >= 0) return idx;

    // 3. Normalized ID match
    idx = allCurriculumLessons.findIndex((item) => {
      const itemId = item.id.toLowerCase();
      const uId = item.unit.id.toLowerCase();
      return (
        itemId.includes(targetId) ||
        targetId.includes(itemId) ||
        uId.includes(targetId) ||
        targetId.includes(uId)
      );
    });
    if (idx >= 0) return idx;

    // 4. Title match
    if (targetTitle) {
      idx = allCurriculumLessons.findIndex((item) => {
        const itemTitle = item.title.toLowerCase();
        const uName = item.unit.name.toLowerCase();
        const uDisp = (item.unit.displayName || '').toLowerCase();
        return (
          itemTitle === targetTitle ||
          uName === targetTitle ||
          uDisp === targetTitle ||
          itemTitle.includes(targetTitle) ||
          targetTitle.includes(itemTitle)
        );
      });
      if (idx >= 0) return idx;
    }

    return -1;
  }, [allCurriculumLessons, activeUnitId, activeLessonTitle, currentSpace.id, selectedStoryIdx, preA1Mode]);

  const getNextUpcomingLesson = useCallback(() => {
    const curIdx = getCurrentLessonIndex();
    if (curIdx >= 0 && curIdx < allCurriculumLessons.length - 1) {
      return allCurriculumLessons[curIdx + 1];
    }
    return null;
  }, [allCurriculumLessons, getCurrentLessonIndex]);

  const handleLaunchNextLesson = useCallback(() => {
    const nextLesson = getNextUpcomingLesson();
    if (nextLesson) {
      handleLaunchFromLearningPath(nextLesson.space, nextLesson.unit, nextLesson.child);
    } else {
      setActiveTab('dashboard');
    }
  }, [getNextUpcomingLesson, handleLaunchFromLearningPath]);

  const finishLessonAndNavigate = useCallback(() => {
    if (pendingNextLessonRef.current) {
      pendingNextLessonRef.current = false;
      handleLaunchNextLesson();
    } else {
      setActiveTab('dashboard');
    }
  }, [handleLaunchNextLesson]);

  useEffect(() => {
    (window as any).labLessonNavigation = {
      getNextLesson: () => {
        const next = getNextUpcomingLesson();
        return next ? { title: next.title, id: next.id } : null;
      },
      triggerNextLesson: () => {
        pendingNextLessonRef.current = true;
      },
      goToNextLesson: (customSave?: () => void) => {
        pendingNextLessonRef.current = true;
        if (customSave) {
          customSave();
        } else {
          finishLessonAndNavigate();
        }
      },
    };
  }, [getNextUpcomingLesson, finishLessonAndNavigate]);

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
        const raw = localStorage.getItem(`tq_active_exam_session_${displayStudentId}`);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.studentId === displayStudentId && parsed.questions && Array.isArray(parsed.questions) && parsed.questions.length === 50) {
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
        const raw = localStorage.getItem(`tq_active_exam_session_${displayStudentId}`);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.studentId === displayStudentId && parsed.targetEndTime && typeof parsed.targetEndTime === 'number') {
            return parsed.targetEndTime;
          }
        }
      } catch (e) { }
    }
    return Date.now() + 1500 * 1000;
  });

  const [tenseTimerSeconds, setTenseTimerSeconds] = useState<number>(1500);
  const [tenseTimerActive, setTenseTimerActive] = useState<boolean>(false);

  // 12 Tenses Masterclass State
  const [selectedTenseGuideId, setSelectedTenseGuideId] = useState<string>('simple_present');
  const [tenseGuideSubTab, setTenseGuideSubTab] = useState<'rules' | 'quiz'>('rules');
  const [guideQuizAnswers, setGuideQuizAnswers] = useState<Record<string, string>>({});
  const [guideQuizChecked, setGuideQuizChecked] = useState<Record<string, boolean>>({});

  // ── Reading & Listening Lab State (Ser 3 Comprehension Studio) ──────────────
  const [rlLabMode, setRlLabMode] = useState<'read_up_speed_up' | 'active_listening'>('read_up_speed_up');

  // Read Up Speed Up State
  const [speedLevelIdx, setSpeedLevelIdx] = useState<number>(0); // 0=Task 1, 1=Task 2, ...
  const [unlockedSpeedTaskMax, setUnlockedSpeedTaskMax] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(`lab_read_up_unlocked_${displayStudentId}`);
        if (stored !== null) {
          const parsed = parseInt(stored, 10);
          if (!isNaN(parsed) && parsed >= 0) return parsed;
        }
      } catch (e) {}
    }
    return 0; // Lock tasks 2 to 10 initially, only Task 1 is unlocked
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const stored = localStorage.getItem(`lab_read_up_unlocked_${displayStudentId}`);
      if (stored !== null) {
        const parsed = parseInt(stored, 10);
        if (!isNaN(parsed) && parsed >= 0) {
          setUnlockedSpeedTaskMax(parsed);
          return;
        }
      }
      let maxFound = 0;
      studentAttempts.forEach((att) => {
        if (att.studentId === displayStudentId && att.attemptId && att.attemptId.startsWith('read_up_')) {
          const match = att.attemptId.match(/read_up_ex(\d+)_/);
          if (match && match[1]) {
            const exNum = parseInt(match[1], 10);
            if (!isNaN(exNum) && exNum >= 1) {
              maxFound = Math.max(maxFound, exNum);
            }
          }
        }
      });
      setUnlockedSpeedTaskMax(maxFound);
    } catch (e) {}
  }, [displayStudentId, studentAttempts]);
  const [speedReadingPhase, setSpeedReadingPhase] = useState<'reading' | 'quiz' | 'results'>('reading');
  const [speedReadingSeconds, setSpeedReadingSeconds] = useState<number>(0);
  const [isReadingTimerActive, setIsReadingTimerActive] = useState<boolean>(true);
  const [speedQuizAnswers, setSpeedQuizAnswers] = useState<Record<number, number>>({});
  const [speedQuizCurrentQ, setSpeedQuizCurrentQ] = useState<number>(0);
  const [calculatedWpm, setCalculatedWpm] = useState<number | null>(null);
  const [showHindi, setShowHindi] = useState<boolean>(true);

  // Custom Speedometer Level State
  const [customText, setCustomText] = useState<string>(READ_UP_SPEED_UP_DATA.customLevel.defaultSampleText);
  const [customStopwatchSeconds, setCustomStopwatchSeconds] = useState<number>(0);
  const [isCustomStopwatchRunning, setIsCustomStopwatchRunning] = useState<boolean>(false);
  const [customWpmResult, setCustomWpmResult] = useState<number | null>(null);

  // Active Listening Studio State
  const [activeListeningSubTab, setActiveListeningSubTab] = useState<string>('ex1_choose');
  const [unlockedListeningExMax, setUnlockedListeningExMax] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(`lab_active_listening_unlocked_${displayStudentId}`);
        if (stored !== null) {
          const parsed = parseInt(stored, 10);
          if (!isNaN(parsed) && parsed >= 0) return parsed;
        }
      } catch (e) {}
    }
    return 0; // Lock exercises 2 to 13 initially, only Exercise 1 is unlocked
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const stored = localStorage.getItem(`lab_active_listening_unlocked_${displayStudentId}`);
      if (stored !== null) {
        const parsed = parseInt(stored, 10);
        if (!isNaN(parsed) && parsed >= 0) {
          setUnlockedListeningExMax(parsed);
          return;
        }
      }
      let maxFound = 0;
      studentAttempts.forEach((att) => {
        if (att.studentId === displayStudentId) {
          const match = (att.attemptId || '').match(/al_ex(\d+)_/);
          if (match && match[1]) {
            const exNum = parseInt(match[1], 10);
            if (!isNaN(exNum) && exNum >= 1) {
              maxFound = Math.max(maxFound, exNum);
            }
          }
          if (att.attemptId && att.attemptId.startsWith('active_listening_ex1')) {
            maxFound = Math.max(maxFound, 1);
          }
          if (att.attemptId && att.attemptId.startsWith('active_listening_ex2')) {
            maxFound = Math.max(maxFound, 2);
          }
          if (att.attemptId && att.attemptId.startsWith('active_listening_ex3')) {
            maxFound = Math.max(maxFound, 3);
          }
        }
      });
      setUnlockedListeningExMax(maxFound);
    } catch (e) {}
  }, [displayStudentId, studentAttempts]);
  const [showListeningTranscript, setShowListeningTranscript] = useState<boolean>(false);
  const [ex1SelectedAnswers, setEx1SelectedAnswers] = useState<Record<number, number>>({});
  const [ex1Submitted, setEx1Submitted] = useState<boolean>(false);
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
      speedLevelIdx < READ_UP_SPEED_UP_DATA.exercises.length
    ) {
      interval = setInterval(() => {
        setSpeedReadingSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeTab, currentSpace.id, currentSpace.sidebarLabel, rlLabMode, speedReadingPhase, isReadingTimerActive, speedLevelIdx]);

  // Stopwatch for Custom Level
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (
      activeTab === 'lesson' &&
      (currentSpace.id === '09_reading_and_listening_lab' || currentSpace.sidebarLabel === 'Reading_Listening_Lab') &&
      rlLabMode === 'read_up_speed_up' &&
      speedLevelIdx === READ_UP_SPEED_UP_DATA.exercises.length &&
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
    if (idx < READ_UP_SPEED_UP_DATA.exercises.length && idx > unlockedSpeedTaskMax) {
      return;
    }
    if (idx >= READ_UP_SPEED_UP_DATA.exercises.length && unlockedSpeedTaskMax < READ_UP_SPEED_UP_DATA.exercises.length - 1) {
      return;
    }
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

    // Progression: Unlock the next task upon submission of current task
    const nextTaskIdx = Math.min(READ_UP_SPEED_UP_DATA.exercises.length - 1, speedLevelIdx + 1);
    setUnlockedSpeedTaskMax((prev) => {
      const updated = Math.max(prev, nextTaskIdx);
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(`lab_read_up_unlocked_${displayStudentId}`, String(updated));
        } catch (e) {}
      }
      return updated;
    });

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
    setEx1Submitted(true);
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
    setUnlockedListeningExMax((prev) => {
      const updated = Math.max(prev, 1);
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(`lab_active_listening_unlocked_${displayStudentId}`, String(updated));
        } catch (e) {}
      }
      return updated;
    });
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
    setUnlockedListeningExMax((prev) => {
      const updated = Math.max(prev, 2);
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(`lab_active_listening_unlocked_${displayStudentId}`, String(updated));
        } catch (e) {}
      }
      return updated;
    });
  }

  // Session Hydration from localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      // Clean legacy unscoped key
      localStorage.removeItem('tq_active_exam_session');
      const raw = localStorage.getItem(`tq_active_exam_session_${displayStudentId}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          parsed &&
          parsed.studentId === displayStudentId &&
          parsed.questions &&
          Array.isArray(parsed.questions) &&
          parsed.questions.length === 50
        ) {
          setTenseQuestions(parsed.questions);
          setTenseSelectedAnswers(parsed.selectedAnswers || {});
          setTenseCurrentQIdx(parsed.currentQIdx || 0);
          setTenseAttemptCount(parsed.attemptCount || 1);
          setCurrentPaperType(parsed.paperType || 'standard');
          setIsTestSubmitted(!!parsed.isSubmitted);

          if (parsed.isSubmitted) {
            setTenseTimerActive(false);
            setTenseTimerSeconds(0);
          } else if (parsed.targetEndTime) {
            setTargetEndTime(parsed.targetEndTime);
            const remaining = Math.max(0, Math.ceil((parsed.targetEndTime - Date.now()) / 1000));
            setTenseTimerSeconds(remaining);
            if (remaining <= 0) {
              const answeredCount = Object.keys(parsed.selectedAnswers || {}).length;
              if (answeredCount > 0) {
                setIsTestSubmitted(true);
                setTenseTimerActive(false);
              } else {
                localStorage.removeItem(`tq_active_exam_session_${displayStudentId}`);
                setIsTestSubmitted(false);
                setTenseTimerActive(false);
                setTenseTimerSeconds(1500);
              }
            } else if (activeTab === 'lesson' && currentSpace.id === '10_grammar_and_test_bank' && parsed.timerActive) {
              setTenseTimerActive(true);
            }
          }
        } else {
          // Stale or foreign session — clear it
          localStorage.removeItem(`tq_active_exam_session_${displayStudentId}`);
        }
      }
    } catch (e) {
      console.error('Failed to restore exam session:', e);
    }
  }, [displayStudentId, activeTab, currentSpace.id]);

  // Save active session
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      if (!tenseTimerActive && Object.keys(tenseSelectedAnswers).length === 0 && !isTestSubmitted) {
        localStorage.removeItem(`tq_active_exam_session_${displayStudentId}`);
        return;
      }
      const sessionPayload = {
        studentId: displayStudentId,
        attemptCount: tenseAttemptCount,
        paperType: currentPaperType,
        questions: tenseQuestions,
        selectedAnswers: tenseSelectedAnswers,
        currentQIdx: tenseCurrentQIdx,
        targetEndTime,
        isSubmitted: isTestSubmitted,
        timerActive: tenseTimerActive,
        timeSpentSeconds: Math.max(0, 1500 - tenseTimerSeconds),
      };
      localStorage.setItem(`tq_active_exam_session_${displayStudentId}`, JSON.stringify(sessionPayload));
    } catch (e) {
      console.error('Failed to save exam session:', e);
    }
  }, [displayStudentId, tenseAttemptCount, currentPaperType, tenseQuestions, tenseSelectedAnswers, tenseCurrentQIdx, targetEndTime, isTestSubmitted, tenseTimerSeconds, tenseTimerActive]);

  // Finish Test Action: locks answers, stops timer, evaluates results, records student attempt
  const handleFinishTest = () => {
    stopAudio();
    setIsTestSubmitted(true);
    setTenseTimerActive(false);
    setShowFinishConfirmModal(false);
    setTenseMode('summary');
    try {
      localStorage.removeItem(`tq_active_exam_session_${displayStudentId}`);
      localStorage.removeItem('tq_active_exam_session');
    } catch (e) { }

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
    setCompletedStories((prev) => {
      const next = new Set(prev);
      next.add('10_tense_quizzes');
      next.add('lesson_10_tense_quizzes');
      return Array.from(next);
    });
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
    setTenseTimerActive(false);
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

  // Pre-load speech synthesis voices for English & Hindi
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      const onVoicesChanged = () => {
        window.speechSynthesis.getVoices();
      };
      window.speechSynthesis.addEventListener('voiceschanged', onVoicesChanged);
      return () => {
        window.speechSynthesis.removeEventListener('voiceschanged', onVoicesChanged);
      };
    }
  }, []);

  // Offline neural TTS (Piper English en_US & Hindi hi_IN) with local OS fallback
  function playAudio(text: string, pIdx?: number, lang: 'en' | 'hi' = 'en', audioKey?: string) {
    const activeKey = audioKey ?? (pIdx !== undefined ? `para-${pIdx}-${lang}` : `audio-${lang}`);
    const speedNum = audioSpeed === '0.75×' ? 0.75 : audioSpeed === '1.25×' ? 1.25 : 1.0;

    void speakOffline({
      text,
      lang,
      rate: speedNum,
      muted: isMuted,
      stationToken,
      onStart: () => {
        setIsPlayingAudio(true);
        setPlayingAudioKey(activeKey);
        if (pIdx !== undefined) setPlayingParagraphIdx(pIdx);
      },
      onEnd: () => {
        setIsPlayingAudio(false);
        setPlayingAudioKey(null);
        setPlayingParagraphIdx(null);
      },
      onError: () => {
        setIsPlayingAudio(false);
        setPlayingAudioKey(null);
        setPlayingParagraphIdx(null);
      },
    });
  }

  function stopAudio() {
    stopOfflineSpeech();
    setIsPlayingAudio(false);
    setPlayingAudioKey(null);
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
        if (!tenseTimerActive && !isTestSubmitted) {
          return;
        }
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

  
  const activeLessonDisplayName = useMemo(() => {
    if (currentSpace.id === 'pre_a1') {
      return preA1Mode === 'story' ? activeStory.title : activeReadingLevel.title;
    }
    if (currentSpace.id === '09_reading_and_listening_lab' || currentSpace.sidebarLabel === 'Reading_Listening_Lab') {
      if (rlLabMode === 'read_up_speed_up') {
        return speedLevelIdx === READ_UP_SPEED_UP_DATA.exercises.length
          ? 'Custom Speedometer'
          : READ_UP_SPEED_UP_DATA.exercises[speedLevelIdx]?.title || 'Read Up & Speed Up';
      }
      if (activeListeningSubTab === 'ex1_choose') return 'Listen & Choose (Rohan)';
      if (activeListeningSubTab === 'ex2_fill') return 'Listen & Fill Blanks (Priya)';
      if (activeListeningSubTab === 'ex3_retell') return 'Listen, Remember & Retell';
      return 'Video Masterclass';
    }
    if (isC1ProfCommLesson) return 'Professional Communication';
    if (isC1AdvListeningReadingLesson) return 'Advanced Listening and Reading';
    if (isC1ReportsProposalsLesson) return 'Reports and Proposals';
    if (isC1NegotiationDebateLesson) return 'Negotiation Skills';
    if (isC1IntonationLesson) return 'Intonation';
    if (isC1AdvVocabLesson) return 'Advanced Vocabulary';
    if (isB2PresentationLesson) return 'Presentations';
    if (isB2GrammarLesson) return 'Grammar';
    if (isB2AuthenticListeningLesson) return 'Authentic Listening';
    if (isB2CriticalReadingLesson) return 'Critical Reading';
    if (isB2FormalWritingLesson) return 'Formal Writing';
    if (isB2ConnectedSpeechLesson) return 'Connected Speech';
    if (isWritingAssessmentLesson) return 'Writing Assessment Tasks (10 Tasks)';
    if (isSpeakingTasksLesson) return 'Speaking Assessment Tasks';
    if (isReadingBankLesson) return 'Reading Question Bank (9 Passages)';
    if (isListeningBankLesson) return 'Listening Question Bank (10 Audios · 30 Qs)';
    if (isVocabBankLesson) return 'Vocabulary Question Bank (Dictionary)';
    if (isB2DebatesLesson) return 'Debates and Discussions';
    if (isB1StressRhythmLesson) return 'Stress and Rhythm';
    if (isB1EssayWritingLesson) return 'Essay Writing';
    if (isB1ReadingCompLesson) return 'Reading Comprehension';
    if (isB1InterviewLesson) return 'Interviews and Listening';
    if (isB1GroupDiscussionLesson) return 'Group Discussion';
    if (isB1NarrationLesson) return 'Narration and Experiences';
    if (isA2ParagraphWritingLesson) return 'Paragraph Writing';
    if (isA2ListeningReadingLesson) return 'Listening and Reading';
    if (isA2ConversationRoleplayLesson) return 'Conversation and Roleplay';
    if (isA2ShoppingTravelLesson) return 'Shopping and Travel';
    if (isA2DescribingPeopleLesson) return 'Describing People and Places';
    if (isA2TensesGrammarLesson) return 'Tenses and Grammar';
    if (isVerbFormsLesson) return 'Verb and Its Forms';
    if (isDailyRoutinesLesson) return 'Daily Routines';
    if (isArticlesLesson) return 'Articles (A, An, The)';
    if (isDemonstrativesLesson) return 'This That These Those';
    if (isSentenceWritingA1Lesson) return 'Sentence Writing';
    if (isAskingInfoLesson) return 'Asking for Information';
    if (isYesNoQuestionsLesson) return 'Yes/No Questions';
    if (isWhatWhoWhereLesson) return 'WH Questions – What, Who, Where';
    if (isGrammarPracticeLesson) return 'Grammar Practice';
    if (isPrepositionsPlaceLesson) return 'Prepositions of Place';
    if (isBasicAdjectivesLesson) return 'Basic Adjectives';
    if (isSingularPluralLesson) return 'Singular and Plural Nouns';
    if (isThereIsAreLesson) return 'There Is and There Are';
    if (isHaveAndHasLesson) return 'Have and Has';
    if (isAmIsAreLesson) return 'Am Is Are';
    if (isSubjectPronounsLesson) return 'Subject Pronouns';
    if (isA1InteractiveExercisesLesson) return 'Interactive Exercises';
    if (isA1ListeningPracticeLesson) return 'Listening Practice';
    if (isPictureWordMatchingLesson) return 'Picture and Word Matching';
    if (isWordRecognitionLesson) return 'Word Recognition';
    if (isSimpleWordReadingLesson) return 'Simple Word Reading';
    if (isBasicPhonicsLesson) return 'Basic Phonics';
    if (isVowelsConsonantsLesson) return 'Vowels and Consonants';
    if (isLetterNamesSoundsLesson) return 'Letter Names and Sounds';
    if (isUppercaseLowercaseLesson) return 'Uppercase and Lowercase';
    return activeLessonTitle || activeUnitTitle || currentSpace.pickup?.unit?.split(' · ')[0] || '';
  }, [
    currentSpace,
    preA1Mode,
    activeStory,
    activeReadingLevel,
    rlLabMode,
    speedLevelIdx,
    activeListeningSubTab,
    isC1ProfCommLesson,
    isC1AdvListeningReadingLesson,
    isC1ReportsProposalsLesson,
    isC1NegotiationDebateLesson,
    isC1IntonationLesson,
    isC1AdvVocabLesson,
    isB2PresentationLesson,
    isB2GrammarLesson,
    isB2AuthenticListeningLesson,
    isB2CriticalReadingLesson,
    isB2FormalWritingLesson,
    isB2ConnectedSpeechLesson,
    isWritingAssessmentLesson,
    isSpeakingTasksLesson,
    isReadingBankLesson,
    isListeningBankLesson,
    isVocabBankLesson,
    isB2DebatesLesson,
    isB1StressRhythmLesson,
    isB1EssayWritingLesson,
    isB1ReadingCompLesson,
    isB1InterviewLesson,
    isB1GroupDiscussionLesson,
    isB1NarrationLesson,
    isA2ParagraphWritingLesson,
    isA2ListeningReadingLesson,
    isA2ConversationRoleplayLesson,
    isA2ShoppingTravelLesson,
    isA2DescribingPeopleLesson,
    isA2TensesGrammarLesson,
    isVerbFormsLesson,
    isDailyRoutinesLesson,
    isArticlesLesson,
    isDemonstrativesLesson,
    isSentenceWritingA1Lesson,
    isAskingInfoLesson,
    isYesNoQuestionsLesson,
    isWhatWhoWhereLesson,
    isGrammarPracticeLesson,
    isPrepositionsPlaceLesson,
    isBasicAdjectivesLesson,
    isSingularPluralLesson,
    isThereIsAreLesson,
    isHaveAndHasLesson,
    isAmIsAreLesson,
    isSubjectPronounsLesson,
    isA1InteractiveExercisesLesson,
    isA1ListeningPracticeLesson,
    isPictureWordMatchingLesson,
    isWordRecognitionLesson,
    isSimpleWordReadingLesson,
    isBasicPhonicsLesson,
    isVowelsConsonantsLesson,
    isLetterNamesSoundsLesson,
    isUppercaseLowercaseLesson,
    activeLessonTitle,
    activeUnitTitle,
  ]);

  const desktopSavedStoryAttempt = useMemo(() => {
    if (!activeStory) return undefined;
    const expectedUnit = `${activeStory.title} (${activeStory.hindiTitle})`;
    const match = studentAttempts.find(
      (a) => a.spaceId === 'pre_a1' && a.unitName === expectedUnit,
    );
    return match
      ? {
          score: match.score,
          total: match.total,
          percentage: match.percentage,
          grade: match.grade,
        }
      : undefined;
  }, [activeStory, studentAttempts]);

  if (
    desktopChrome &&
    activeTab === 'lesson' &&
    currentSpace.id === 'pre_a1' &&
    preA1Mode === 'story' &&
    activeStory
  ) {
    return (
      <>
        <VideoFavouriteAutoDecorator
          selectedSpaceId={selectedSpaceId}
          activeUnitId={activeUnitId || undefined}
          activeLessonTitle={activeLessonTitle}
        />
        <DesktopEnglishReader
          studentId={displayStudentId}
          desktopChrome={desktopChrome}
          story={activeStory}
          allStories={PRE_A1_STORIES}
          storyIndex={selectedStoryIdx}
          completedStories={completedStories}
          savedAttempt={desktopSavedStoryAttempt}
          onSelectStory={(idx) => {
            stopAudio();
            setSelectedStoryIdx(idx);
          }}
          onBackHome={() => {
            stopAudio();
            onExit?.();
          }}
          onOpenSyllabus={() => {
            stopAudio();
            setSelectedSpaceId('pre_a1');
            setActiveTab('dashboard');
          }}
          onOpenDictionary={() => onOpenDictionary?.()}
          showHindi={showHindi}
          onToggleHindi={() => setShowHindi((h) => !h)}
          isPlayingAudio={isPlayingAudio}
          playingAudioKey={playingAudioKey}
          audioSpeed={audioSpeed}
          onCycleAudioSpeed={() =>
            setAudioSpeed((s) => (s === '1×' ? '1.25×' : s === '1.25×' ? '0.75×' : '1×'))
          }
          onPlayAudio={(text, passageIdx, lang, audioKey) =>
            playAudio(text, passageIdx, lang, audioKey)
          }
          onStopAudio={stopAudio}
          quizAnswers={storyQuizAnswers}
          onSelectQuizAnswer={(qIdx, oIdx) =>
            setStoryQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
          }
          onSubmitQuizAttempt={() => {
            stopAudio();
            return recordStoryQuizAttempt();
          }}
          onResetQuiz={() => {
            setStoryQuizAnswers({});
            setStoryQuizSubmitted(false);
          }}
        />
        <HelpAndSupportModal
          isOpen={isHelpModalOpen}
          onClose={() => setIsHelpModalOpen(false)}
        />
      </>
    );
  }

  return (
    <div
      className={
        desktopChrome
          ? 'student-desktop sd-lesson-shell flex flex-col h-full w-full overflow-hidden font-sans antialiased select-none'
          : 'student-shell flex flex-col h-screen w-screen max-h-screen overflow-hidden bg-student-canvas text-student-ink font-sans antialiased select-none'
      }
    >
      {/* ── GLOBAL VIDEO FAVOURITE AUTO-DECORATOR ── */}
      <VideoFavouriteAutoDecorator
        selectedSpaceId={selectedSpaceId}
        activeUnitId={activeUnitId || undefined}
        activeLessonTitle={activeLessonTitle}
      />

      {/* ── TOP HEADER (FULL PAGE LENGTH / WIDTH) ─────────────────────────── */}
      {desktopChrome ? (
        <DesktopHeader
          mode="lesson"
          onBackHome={() => {
            stopAudio();
            onExit?.();
          }}
          breadcrumb={{
            language: 'English',
            flag: <LanguageFlag code="en" className="h-full w-full" />,
            lessonTitle:
              activeTab === 'lesson'
                ? activeLessonTitle || currentSpace.displayName
                : currentSpace.displayName,
            onLanguageClick:
              activeTab !== 'dashboard' || activeLessonTitle
                ? () => {
                    stopAudio();
                    setActiveLessonTitle(null);
                    setActiveUnitTitle(null);
                    setActiveUnitId(null);
                    setActiveTab('dashboard');
                  }
                : undefined,
          }}
          {...desktopChrome}
        />
      ) : (
      <header className="flex h-16 w-full items-center justify-between border-b border-student-sidebar-border bg-student-sidebar text-student-sidebar-ink px-4 sm:px-6 shrink-0 z-30">
        {/* Navigation / Mobile Menu Hamburger + Language Lab Brand Logo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenDrawer ? onOpenDrawer : toggleSidebar}
            aria-label="Open menu"
            className="flex h-9 w-9 items-center justify-center -ml-1.5 rounded-control text-student-sidebar-muted hover:bg-student-sidebar-hover hover:text-student-sidebar-ink active:scale-95 transition-all cursor-pointer"
            title="Open navigation menu"
          >
            <Menu className="h-[22px] w-[22px] stroke-[2.2] text-student-sidebar-ink" />
          </button>

          <div className="flex items-center gap-2.5 select-none ml-1">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-student-soft">
              <BrandLogo variant="mark" className="h-7 w-7 object-contain shrink-0" decorative />
            </span>
            <span className="text-lg sm:text-xl font-bold tracking-tight text-student-sidebar-ink">Language Lab</span>
          </div>
        </div>

        {/* Account Controls */}
          <div className="flex items-center gap-3 sm:gap-4">

            {/* Notification Bell */}
            <div ref={headerBellRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  const next = !isHeaderBellOpen;
                  setIsHeaderBellOpen(next);
                  if (next) {
                    markNotificationsSeen();
                    refreshAssignedTasks();
                  }
                }}
                aria-label="Notifications"
                className="relative rounded-full p-2 text-student-sidebar-ink hover:bg-student-sidebar-hover hover:text-student-soft transition-colors cursor-pointer"
                title="Teacher assignments & notifications"
              >
                <BellIcon className="h-[22px] w-[22px]" />
                {unseenAssignedCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-student-primary ring-1 ring-white/25 px-1 text-[10px] font-bold text-white">
                    {unseenAssignedCount}
                  </span>
                )}
              </button>

              {isHeaderBellOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-card border border-student-border bg-student-card text-student-ink p-3 shadow-lg z-50 space-y-2.5 max-h-96 overflow-y-auto">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-bold text-student-ink">
                      Notifications
                      {unseenAssignedCount > 0 ? ` (${unseenAssignedCount} new)` : ''}
                    </span>
                    {onOpenAssignments && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsHeaderBellOpen(false);
                          onOpenAssignments();
                        }}
                        className="text-[11px] font-semibold text-student-primary hover:underline cursor-pointer"
                      >
                        Open Assignments
                      </button>
                    )}
                  </div>
                  {sortedAssignedTasks.length === 0 ? (
                    <div className="rounded-control border border-dashed border-student-border bg-student-canvas px-3 py-4 text-center text-xs text-student-muted">
                      No assignments from your teacher yet.
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {sortedAssignedTasks.map((row) => (
                        <AssignmentNotificationRow
                          key={row.assignment.id}
                          row={row}
                          variant="emerald"
                          onSelect={() => {
                            markNotificationsSeen();
                            setIsHeaderBellOpen(false);
                            if (onOpenAssignment) onOpenAssignment(row.assignment.id);
                            else onOpenAssignments?.();
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Help & Learning Support Modal Trigger */}
            <button
              type="button"
              onClick={() => setIsHelpModalOpen(true)}
              aria-label="Help & learning support"
              className="rounded-full p-1.5 text-student-sidebar-ink hover:bg-student-sidebar-hover hover:text-student-soft transition-colors cursor-pointer"
              title="Help & learning support (Syllabus, Rules & Features)"
            >
              <QuestionIcon className="h-6 w-6" />
            </button>

            <div className="h-5 w-[1px] bg-student-sidebar-border" />

            {/* Student Profile & Station Info HoverCard */}
            <HoverCard>
              <HoverCardTrigger
                delay={10}
                closeDelay={100}
                render={
                  <button
                    type="button"
                    className="flex h-9 w-9 items-center justify-center rounded-full ring-2 ring-white/15 hover:ring-student-soft/60 hover:shadow-xs transition-all cursor-pointer focus:outline-none"
                    title="Student Profile & Station Info"
                  >
                    <Avatar className="h-9 w-9">
                      <AvatarImage src="" alt={displayStudentId} />
                      <AvatarFallback className="bg-student-sidebar-active text-student-soft font-bold text-xs">
                        <User className="h-4.5 w-4.5" />
                      </AvatarFallback>
                    </Avatar>
                  </button>
                }
              />
              <HoverCardContent align="end" className="flex w-64 flex-col gap-2.5 border-student-border bg-student-card text-student-ink">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src="" alt={displayStudentId} />
                    <AvatarFallback className="bg-student-primary text-white font-bold text-xs">
                      <User className="h-5 w-5" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col min-w-0">
                    <div className="font-bold text-sm text-student-ink truncate">{displayStudentId}</div>
                    <div className="text-xs font-semibold text-student-primary bg-student-soft px-2 py-0.5 rounded-md w-fit mt-0.5">
                      {displaySystemNo}
                    </div>
                  </div>
                </div>

                <div className="h-px bg-student-border my-0.5" />

                <div className="flex flex-col gap-1.5">
                  {onExit && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={onExit}
                      className="flex w-full items-center justify-center gap-2 h-8 px-2.5 text-xs text-student-ink hover:bg-student-soft hover:text-student-primary cursor-pointer text-center"
                    >
                      <ArrowLeft className="h-3.5 w-3.5 text-student-muted" />
                      <span>Exit Lab</span>
                    </Button>
                  )}

                  {onSignOut && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={onSignOut}
                      className="flex w-full items-center justify-center gap-2 h-8 px-2.5 text-xs font-semibold text-red-600 border-red-200 bg-red-50/50 hover:bg-red-100 hover:text-red-700 cursor-pointer text-center"
                    >
                      <LogOut className="h-3.5 w-3.5 text-red-500" />
                      <span>Sign out</span>
                    </Button>
                  )}
                </div>
              </HoverCardContent>
            </HoverCard>
          </div>
      </header>
      )}

      {/* ── BODY ROW: SIDEBAR + MAIN CONTENT AREA ─────────────────────────── */}
      <div className="flex flex-1 min-h-0 overflow-hidden relative">
        <aside
          onMouseEnter={handleSidebarMouseEnter}
          onMouseLeave={handleSidebarMouseLeave}
          style={{
            width: isExpanded ? '288px' : '68px',
            minWidth: isExpanded ? '288px' : '68px',
          }}
          className="relative flex flex-col justify-between border-r border-student-sidebar-border bg-student-sidebar text-student-sidebar-ink select-none shrink-0 h-full z-20 px-2.5 py-3 transition-[width,min-width] duration-300 ease-in-out overflow-x-hidden"
        >
          <div className="space-y-3 flex flex-col min-h-0 flex-1">
            {/* Primary Navigation */}
            <nav className="space-y-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setActiveLessonTitle(null);
                  setActiveUnitTitle(null);
                  setActiveUnitId(null);
                  if (
                    currentSpace.id === '13_scores_and_progress' ||
                    currentSpaceProgress?.allCompleted
                  ) {
                    setSelectedSpaceId(overallCurrentSpaceProgress.space.id);
                  }
                  setActiveTab('dashboard');
                }}
                title="My dashboard"
                className={`relative flex items-center h-10 w-full rounded-control transition-colors cursor-pointer ${
                  activeTab === 'dashboard'
                    ? 'bg-student-sidebar-active text-student-sidebar-ink font-semibold'
                    : 'text-student-sidebar-muted hover:bg-student-sidebar-hover hover:text-student-sidebar-ink font-medium'
                }`}
              >
                {activeTab === 'dashboard' && isExpanded && (
                  <span className="absolute inset-y-1.5 left-0 w-[3px] rounded-r-pill bg-student-soft" aria-hidden />
                )}
                <div className="relative flex shrink-0 items-center justify-center h-10 w-10">
                  <LayoutDashboard className={`h-5 w-5 ${activeTab === 'dashboard' ? 'text-student-soft' : ''}`} />
                </div>
                <span
                  className={`truncate text-sm font-semibold transition-all duration-200 ${
                    isExpanded ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2 pointer-events-none'
                  }`}
                >
                  My dashboard
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setActiveLessonTitle(null);
                  setActiveUnitTitle(null);
                  setActiveUnitId(null);
                  setActiveTab('learning_path');
                }}
                title="My learning path"
                className={`relative flex items-center h-10 w-full rounded-control transition-colors cursor-pointer ${
                  activeTab === 'learning_path'
                    ? 'bg-student-sidebar-active text-student-sidebar-ink font-semibold'
                    : 'text-student-sidebar-muted hover:bg-student-sidebar-hover hover:text-student-sidebar-ink font-medium'
                }`}
              >
                {activeTab === 'learning_path' && isExpanded && (
                  <span className="absolute inset-y-1.5 left-0 w-[3px] rounded-r-pill bg-student-soft" aria-hidden />
                )}
                <div className="relative flex shrink-0 items-center justify-center h-10 w-10">
                  <Route className={`h-5 w-5 ${activeTab === 'learning_path' ? 'text-student-soft' : ''}`} />
                </div>
                <span
                  className={`truncate text-sm font-semibold transition-all duration-200 ${
                    isExpanded ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2 pointer-events-none'
                  }`}
                >
                  My learning path
                </span>
              </button>
            </nav>

            {/* Syllabus Heading & Scrollable Module List */}
            <div className="flex-1 min-h-0 flex flex-col pt-1">
              <div className="h-6 shrink-0 flex items-center px-1 overflow-hidden">
                <div
                  className={`flex w-full items-center justify-between text-[10px] font-semibold uppercase tracking-[0.08em] text-student-sidebar-muted transition-opacity duration-200 ${
                    isExpanded ? 'opacity-100' : 'opacity-0 pointer-events-none'
                  }`}
                >
                  <span>YOUR SYLLABUS</span>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-student-sidebar-muted">
                    11 spaces
                  </span>
                </div>
              </div>

              {/* Syllabus Module List from PostgreSQL database */}
              <div className="sidebar-scroll flex-1 min-h-0 overflow-y-auto space-y-1 pr-0.5 overflow-x-hidden">
                {DATABASE_SYLLABUS_SPACES.map((mod) => {
                  const isActive = mod.id === currentSpace.id;
                  const Icon = getSpaceIcon(mod.iconType);
                  const spaceProg = syllabusProgress.bySpaceId[mod.id];
                  const isSpaceOpen =
                    mod.id === '13_scores_and_progress' ||
                    mod.id === 'pre_a1' ||
                    Boolean(spaceProg?.unlocked);
                  const cleanLabel = mod.sidebarLabel.replace(/^\d+[\s_-]*/, '');

                  let progressText =
                    spaceProg && spaceProg.totalLessons > 0
                      ? `${spaceProg.doneLessons} of ${spaceProg.totalLessons} completed`
                      : `${mod.completedCount} of ${mod.totalItems} lessons`;
                  let percentText =
                    spaceProg && spaceProg.totalLessons > 0
                      ? `${Math.round(spaceProg.percent)}%`
                      : `${mod.progressPercent}%`;

                  if (mod.id === '13_scores_and_progress') {
                    progressText = `${studentAttempts.length} assessments`;
                    percentText = 'Overview';
                  } else if (mod.id === '10_grammar_and_test_bank') {
                    const tenseAttempts = studentAttempts.filter(
                      (a) => a.spaceId === '10_grammar_and_test_bank' || a.spaceId === '04_grammer_and_test_bank'
                    );
                    if (isTestSubmitted || tenseAttempts.length > 0) {
                      const dispCount = tenseAttempts.length || tenseAttemptCount || 1;
                      progressText = `Attempt #${dispCount} · Completed`;
                    } else if (spaceProg) {
                      progressText = `${spaceProg.doneLessons} of ${spaceProg.totalLessons} completed`;
                    }
                  }

                  const tooltipTitle = !isSpaceOpen
                    ? spaceProg?.lockedReason || `Locked: ${mod.displayName}`
                    : `${mod.displayName} (${percentText === 'Overview' ? 'Scores & Progress' : percentText})`;

                  return (
                    <div key={mod.id} className="relative">
                      <button
                        type="button"
                        disabled={!isSpaceOpen}
                        title={tooltipTitle}
                        onClick={() => {
                          if (!isSpaceOpen) return;
                          stopAudio();
                          setSelectedSpaceId(mod.id);
                          setActiveLessonTitle(null);
                          setActiveUnitTitle(null);
                          setActiveUnitId(null);
                          setActiveTab('dashboard');
                        }}
                        className={`relative flex items-center h-10 w-full rounded-control transition-colors text-left ${
                          !isSpaceOpen
                            ? 'text-student-sidebar-muted/50 opacity-55 cursor-not-allowed font-medium'
                            : isActive
                              ? 'bg-student-sidebar-active text-student-sidebar-ink font-semibold cursor-pointer'
                              : 'text-student-sidebar-muted hover:bg-student-sidebar-hover hover:text-student-sidebar-ink font-medium cursor-pointer'
                        }`}
                      >
                        {isActive && isSpaceOpen && isExpanded && (
                          <span className="absolute inset-y-1.5 left-0 w-[3px] rounded-r-pill bg-student-soft" aria-hidden />
                        )}
                        <div className="relative flex shrink-0 items-center justify-center h-10 w-10">
                          <Icon className={`h-5 w-5 shrink-0 ${isActive && isSpaceOpen ? 'text-student-soft' : ''}`} />
                          {!isSpaceOpen && (
                            <span className="absolute bottom-1 right-1 flex h-3 w-3 items-center justify-center rounded-full bg-white/15">
                              <Lock className="h-2 w-2 text-student-sidebar-ink" />
                            </span>
                          )}
                          {isSpaceOpen && spaceProg?.allCompleted && mod.id !== '13_scores_and_progress' && (
                            <span className="absolute bottom-1 right-1 flex h-3 w-3 items-center justify-center rounded-full bg-status-online/30">
                              <CheckCircle2 className="h-2.5 w-2.5 text-student-soft" />
                            </span>
                          )}
                        </div>

                        <div
                          className={`flex flex-1 items-center justify-between min-w-0 pr-2 transition-all duration-200 ${
                            isExpanded ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2 pointer-events-none'
                          }`}
                        >
                          <span className="truncate text-[13px] font-medium">{cleanLabel}</span>
                          <div className="flex items-center gap-1.5 shrink-0 ml-1.5">
                            {isActive && percentText && (
                              <span className="text-[11px] font-bold text-student-soft">
                                {percentText}
                              </span>
                            )}
                            {!isSpaceOpen ? (
                              <Lock className="h-3.5 w-3.5 shrink-0 text-student-sidebar-muted" />
                            ) : spaceProg?.allCompleted && mod.id !== '13_scores_and_progress' ? (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-student-soft" />
                            ) : null}
                          </div>
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Learner Support Cards & Controls */}
          <div className="pt-2 shrink-0 space-y-1.5 border-t border-student-sidebar-border">
            <div
              className={`overflow-hidden transition-all duration-300 ease-in-out ${
                isExpanded ? 'max-h-20 opacity-100' : 'max-h-0 opacity-0 pointer-events-none'
              }`}
            >
              <div className="w-[262px] rounded-control border border-white/10 bg-student-sidebar-active/90 p-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-student-soft">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-student-soft" />
                  <span className="truncate">Small steps, big progress.</span>
                </div>
                <p className="mt-1 text-[11px] text-student-sidebar-muted leading-snug">
                  A little English every day goes a long way.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsHelpModalOpen(true)}
              className="relative flex h-10 w-full items-center rounded-control text-student-sidebar-muted hover:text-student-sidebar-ink hover:bg-student-sidebar-hover transition-colors cursor-pointer"
              title="Help & learning support (Syllabus, Rules & Features)"
            >
              <div className="relative flex h-10 w-10 shrink-0 items-center justify-center">
                <QuestionIcon className="h-5 w-5" />
              </div>
              <span
                className={`truncate text-xs font-medium transition-all duration-200 ${
                  isExpanded ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2 pointer-events-none'
                }`}
              >
                Help & learning support
              </span>
            </button>
          </div>
        </aside>

      {/* ── MAIN CONTENT AREA ──────────────────────────────────────────────── */}
      <div className="flex flex-1 flex-col min-h-0 overflow-hidden h-full bg-student-canvas">
        {/* Workspace Top Breadcrumbs */}
        {/* ── BREADCRUMBS (Clean address text, no background, using Breadcrumb UI components) ── */}
        <div className="px-4 sm:px-6 lg:px-8 pt-4 pb-1 shrink-0 select-none">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink
                  onClick={() => {
                    stopAudio();
                    setActiveLessonTitle(null);
                    setActiveUnitTitle(null);
                    setActiveUnitId(null);
                    setActiveTab('dashboard');
                  }}
                  className="font-medium text-student-muted hover:text-student-primary transition-colors"
                  title="Go to Home / Dashboard"
                >
                  Home
                </BreadcrumbLink>
              </BreadcrumbItem>

              <BreadcrumbSeparator />

              {/* Quick jump to any syllabus space via ellipsis menu */}
              <BreadcrumbItem>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <button
                        type="button"
                        className="flex h-5 w-5 items-center justify-center rounded text-student-muted hover:bg-slate-100 hover:text-student-ink cursor-pointer"
                        title="Jump to any syllabus space"
                      >
                        <BreadcrumbEllipsis />
                        <span className="sr-only">Toggle syllabus spaces</span>
                      </button>
                    }
                  />
                  <DropdownMenuContent align="start">
                    <DropdownMenuGroup>
                      {DATABASE_SYLLABUS_SPACES.map((mod) => (
                        <DropdownMenuItem
                          key={mod.id}
                          onClick={() => {
                            stopAudio();
                            setSelectedSpaceId(mod.id);
                            setActiveLessonTitle(null);
                            setActiveUnitTitle(null);
                            setActiveUnitId(null);
                            setActiveTab('dashboard');
                          }}
                        >
                          {mod.displayName}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </BreadcrumbItem>

              <BreadcrumbSeparator />

              {activeTab === 'dashboard' ? (
                <>
                  <BreadcrumbItem>
                    <BreadcrumbLink
                      onClick={() => {
                        stopAudio();
                        setActiveLessonTitle(null);
                        setActiveUnitTitle(null);
                        setActiveUnitId(null);
                        setActiveTab('dashboard');
                      }}
                      className="font-medium text-student-muted hover:text-student-primary transition-colors"
                      title="Dashboard"
                    >
                      Dashboard
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage
                      onClick={() => {
                        stopAudio();
                        setActiveLessonTitle(null);
                        setActiveUnitTitle(null);
                        setActiveUnitId(null);
                        setActiveTab('dashboard');
                      }}
                      className="font-semibold text-student-ink"
                      title={`${currentSpace.displayName} Dashboard`}
                    >
                      {currentSpace.displayName}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </>
              ) : activeTab === 'learning_path' ? (
                <>
                  <BreadcrumbItem>
                    <BreadcrumbLink
                      onClick={() => {
                        stopAudio();
                        setActiveLessonTitle(null);
                        setActiveUnitTitle(null);
                        setActiveUnitId(null);
                        setActiveTab('learning_path');
                      }}
                      className="font-medium text-student-muted hover:text-student-primary transition-colors"
                      title="View Learning Path"
                    >
                      My Learning Path
                    </BreadcrumbLink>
                  </BreadcrumbItem>

                  <BreadcrumbSeparator />

                  <BreadcrumbItem>
                    <BreadcrumbPage
                      onClick={() => {
                        stopAudio();
                        setSelectedSpaceId(currentSpace.id);
                        setActiveLessonTitle(null);
                        setActiveUnitTitle(null);
                        setActiveUnitId(null);
                        setActiveTab('learning_path');
                      }}
                      className="font-semibold text-student-ink"
                      title={currentSpace.displayName}
                    >
                      {currentSpace.id === '13_scores_and_progress' ? 'All Courses' : currentSpace.displayName}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </>
              ) : (
                /* activeTab === 'lesson' */
                <>
                  <BreadcrumbItem>
                    <BreadcrumbLink
                      onClick={() => {
                        stopAudio();
                        setSelectedSpaceId(currentSpace.id);
                        setActiveLessonTitle(null);
                        setActiveUnitTitle(null);
                        setActiveUnitId(null);
                        setActiveTab('learning_path');
                      }}
                      className="text-student-muted hover:text-student-primary transition-colors truncate max-w-[220px]"
                      title={`View syllabus: ${currentSpace.displayName}`}
                    >
                      {currentSpace.displayName}
                    </BreadcrumbLink>
                  </BreadcrumbItem>

                  {/* Distinct Unit if present and different from space displayName and lesson displayName */}
                  {activeUnitTitle &&
                    activeUnitTitle.trim().toLowerCase() !== currentSpace.displayName.trim().toLowerCase() &&
                    activeUnitTitle.trim().toLowerCase() !== activeLessonDisplayName.trim().toLowerCase() && (
                      <>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                          <BreadcrumbLink
                            onClick={() => {
                              stopAudio();
                              setSelectedSpaceId(currentSpace.id);
                              setActiveLessonTitle(null);
                              setActiveTab('learning_path');
                            }}
                            className="text-student-muted hover:text-student-primary transition-colors truncate max-w-[200px]"
                            title={`View unit: ${activeUnitTitle}`}
                          >
                            {activeUnitTitle}
                          </BreadcrumbLink>
                        </BreadcrumbItem>
                      </>
                    )}

                  <BreadcrumbSeparator />

                  <BreadcrumbItem className="min-w-0">
                    <BreadcrumbPage
                      onClick={() => {
                        stopAudio();
                        setActiveTab('lesson');
                      }}
                      className="font-semibold text-student-ink truncate max-w-[320px] sm:max-w-md xl:max-w-xl"
                      title={activeLessonDisplayName}
                    >
                      {activeLessonDisplayName || 'Lesson'}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </>
              )}
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        {/* ── VIEW 1: LEARNER DASHBOARD ──────────────────────────────────────── */}
        {activeTab === 'dashboard' ? (
          <main className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 flex flex-col justify-start gap-5 sm:gap-6 bg-student-canvas">
            {/* Welcome Greeting Row */}
            <div className="flex items-center justify-between shrink-0">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-student-ink">
                  A little practice. A lot of possibility.
                </h1>
                <p className="mt-1 text-sm text-student-muted">
                  Welcome back, {displayStudentId}. Let’s keep your English growing.
                </p>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-student-border bg-white px-4 py-2 shadow-card">
                <GraduationCap className="h-4 w-4 text-student-primary" />
                <span className="text-xs font-bold text-student-ink">{currentSpace.tag}</span>
              </div>
            </div>

            {/* Continue Learning Banner (hidden on Scores & Progress gradebook) */}
            {currentSpace.id !== '13_scores_and_progress' && (() => {
              const nextLeaf = pickupSpaceState?.nextUnlockedLesson;
              const displayTitle =
                nextLeaf?.leaf.displayName || nextLeaf?.leaf.name || pickupSpaceState.space.pickup.lesson;
              const displayUnit = nextLeaf
                ? nextLeaf.child
                  ? `${pickupSpaceState.space.displayName} · ${nextLeaf.unit.displayName || nextLeaf.unit.name}`
                  : `${pickupSpaceState.space.displayName} · Lesson ${nextLeaf.flatIndex + 1} of ${pickupSpaceState.totalLessons}`
                : pickupSpaceState.space.pickup.unit;

              let resumeProgressText =
                pickupSpaceState.totalLessons > 0
                  ? `Lesson ${(nextLeaf?.flatIndex ?? 0) + 1} of ${pickupSpaceState.totalLessons} · ${pickupSpaceState.doneLessons}/${pickupSpaceState.totalLessons} completed`
                  : pickupSpaceState.space.pickup.questionProgress;

              if (nextLeaf?.leaf.id === '01_pt_reading' && preA1AnsweredCount > 0) {
                const flatSentenceNum = preA1LevelIdx * 12 + preA1SentenceIdx + 1;
                resumeProgressText = `Sentence ${flatSentenceNum} of ${totalPreA1Sentences} (${preA1AnsweredCount} answered)`;
              } else if (
                pickupSpaceState.space.id === 'pre_a1' &&
                nextLeaf &&
                nextLeaf.leaf.id !== '01_pt_reading' &&
                answeredQuizCount > 0
              ) {
                resumeProgressText = `Quiz Q${storyQuizIdx + 1} of ${totalQuizQuestions} (${answeredQuizCount} answered)`;
              } else if (nextLeaf?.leaf.id === '10_tense_quizzes') {
                const tenseAtts = studentAttempts.filter(
                  (a) => a.spaceId === '10_grammar_and_test_bank' || a.spaceId === '04_grammer_and_test_bank'
                );
                if (isTestSubmitted || tenseAtts.length > 0) {
                  resumeProgressText = `Attempt #${tenseAtts.length || tenseAttemptCount || 1} · Completed`;
                } else {
                  resumeProgressText = `Question ${tenseCurrentQIdx + 1} of 50 (${examEvaluation.answeredCount} answered)`;
                }
              }

              return (
                <div className="shrink-0 rounded-card border border-student-border bg-white p-6 shadow-card flex items-center justify-between relative overflow-hidden">
                  <div className="space-y-3 flex-1 pr-6">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-student-primary">
                      PICK UP WHERE YOU LEFT OFF
                    </span>
                    <div>
                      <h2 className="text-xl font-bold text-student-ink">{displayTitle}</h2>
                      <p className="text-xs text-student-muted mt-0.5">{displayUnit}</p>
                    </div>
                    <div className="flex items-center gap-4 text-xs">
                      <span className="font-semibold text-student-primary">
                        {pickupSpaceState.space.tag}
                      </span>
                      <span className="text-student-muted">{pickupSpaceState.space.pickup.timeEstimate}</span>
                    </div>
                    <div className="pt-2 flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          if (pickupSpaceState && nextLeaf) {
                            handleLaunchFromLearningPath(pickupSpaceState.space, nextLeaf.unit, nextLeaf.child);
                          } else {
                            setActiveTab('learning_path');
                          }
                        }}
                        className="flex items-center gap-2 rounded-xl bg-student-primary px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover transition-all cursor-pointer"
                      >
                        <span>Continue lesson</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <span className="text-xs font-bold text-student-primary">
                        {resumeProgressText}
                      </span>
                    </div>
                  </div>

                  {/* Learning illustration */}
                  <div className="shrink-0 flex items-center justify-center">
                    <img
                      src={languageLabImg}
                      alt={displayTitle}
                      className="h-44 w-auto max-w-[260px] object-cover rounded-2xl select-none pointer-events-none shadow-xs border border-slate-100"
                    />
                  </div>
                </div>
              );
            })()}

            {/* ── COURSE UNITS & LESSONS BROWSER (INTEGRATED DIRECTLY FROM DATABASE) ── */}
            {currentSpace.id === '13_scores_and_progress' ? (
              /* ── FIGMA: SCORES & PROGRESS — COMPACT DASHBOARD (#57:2) ── */
              <div className="rounded-2xl border border-student-border bg-student-canvas p-6 sm:p-7 shadow-card space-y-6">
                {/* Page heading (#57:3) */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-student-border pb-4">
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight text-student-ink">
                      Scores &amp; Progress
                    </h2>
                    <p className="text-[13px] text-student-muted mt-0.5">
                      Course curriculum &amp; lessons · Student gradebook and analytics
                    </p>
                  </div>
                  <div className="flex flex-col items-start sm:items-end gap-1.5 shrink-0">
                    <span className="inline-flex items-center gap-1.5 rounded-[7px] bg-student-soft border border-student-border px-3 py-1 text-xs font-semibold text-student-primary">
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                      <span>Synced with Teacher Reports</span>
                    </span>
                    <span className="text-xs text-student-muted font-medium">
                      Student: {displayStudentId} ({displaySystemNo})
                    </span>
                  </div>
                </div>

                {/* Skill summary (#57:4) */}
                {studentAttempts.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    {[
                      { label: 'Grammar & Syntax', filter: 'grammar', icon: Layers },
                      { label: 'Vocabulary Nuance', filter: 'vocab', icon: Sparkles },
                      { label: 'Listening Lab', filter: 'listening', icon: Headphones },
                      { label: 'Critical Reading', filter: 'reading', icon: BookOpen },
                      { label: 'Speech & Pitch', filter: 'intonat', icon: Mic },
                      { label: 'Formal Writing', filter: 'writing', icon: Edit3 },
                    ].map((skill) => {
                      const skillAtts = studentAttempts.filter(
                        (a) =>
                          (a.category || '').toLowerCase().includes(skill.filter) ||
                          (a.topicName || '').toLowerCase().includes(skill.filter) ||
                          (a.unitName || '').toLowerCase().includes(skill.filter)
                      );
                      const avg =
                        skillAtts.length > 0
                          ? Math.round(skillAtts.reduce((s, a) => s + a.percentage, 0) / skillAtts.length)
                          : null;
                      return (
                        <div
                          key={skill.label}
                          className="p-3.5 rounded-xl border border-student-border bg-white shadow-card flex flex-col justify-between h-[100px] space-y-2 hover:border-student-primary/40 transition-colors"
                        >
                          <div className="text-[13px] font-medium text-student-muted truncate" title={skill.label}>
                            {skill.label}
                          </div>
                          <div className="flex items-baseline justify-between gap-1">
                            <span className="text-[26px] font-bold text-student-ink leading-none">
                              {avg !== null ? `${avg}%` : '—'}
                            </span>
                            <span className="text-xs text-student-muted font-medium shrink-0">
                              {skillAtts.length} tests
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Assessment controls (#57:5) */}
                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <h3 className="text-lg font-semibold text-student-ink">
                        Assessment history
                      </h3>
                      <span className="rounded-[7px] bg-student-soft border border-student-primary/20 px-2.5 py-0.5 text-xs font-semibold text-student-primary">
                        {filteredStudentAttempts.length} verified attempts
                      </span>
                    </div>
                    <div className="relative w-full sm:w-72">
                      <Search className="absolute left-3 top-2.5 h-4 w-4 text-student-muted" />
                      <input
                        type="text"
                        placeholder="Search attempts by topic…"
                        value={scoresSearchQuery}
                        onChange={(e) => setScoresSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-white border border-student-border rounded-lg text-[13px] font-normal text-student-ink placeholder-student-muted focus:outline-hidden focus:ring-2 focus:ring-student-primary/30 focus:border-student-primary shadow-card transition-all"
                      />
                    </div>
                  </div>

                  {/* Syllabus module filters (#57:51) */}
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    {[
                      { id: 'all', label: `All Modules (${studentAttempts.length})` },
                      { id: 'c1', label: 'C1 Advanced' },
                      { id: 'b2', label: 'B2 Upper Int' },
                      { id: 'b1', label: 'B1 Intermediate' },
                      { id: 'a2', label: 'A2 Elementary' },
                      { id: 'a1', label: 'A1 Foundation' },
                      { id: 'reading_listening', label: 'Reading & Listening' },
                      { id: 'grammar', label: 'Grammar Bank' },
                    ].map((mod) => (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => setScoresFilterModule(mod.id)}
                        className={`rounded-[7px] px-3 py-1.5 text-xs font-semibold transition-all ${
                          scoresFilterModule === mod.id
                            ? 'bg-student-primary text-white shadow-card'
                            : 'bg-student-canvas text-student-muted hover:bg-[#dde2ec]'
                        }`}
                      >
                        {mod.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Assessment History Table (#57:6) */}
                {studentAttempts.length === 0 ? (
                  /* Clean Empty State Card - zero dummy entries */
                  <div className="rounded-xl border border-dashed border-student-border bg-white p-10 text-center space-y-4">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-student-soft text-student-primary">
                      <Award className="h-7 w-7" />
                    </div>
                    <div className="max-w-md mx-auto space-y-1">
                      <h4 className="text-sm font-bold text-student-ink">No Verified Assessment Attempts on Record</h4>
                      <p className="text-xs text-student-muted leading-relaxed">
                        Exercises, diagnostic exams, and reading quizzes attempted across the syllabus will be tracked here with comprehensive section analytics, CEFR grading, and weak area diagnostics.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      {syllabusProgress.bySpaceId['10_grammar_and_test_bank']?.unlocked && (
                        <button
                          type="button"
                          onClick={() => {
                            const gSpace = syllabusProgress.bySpaceId['10_grammar_and_test_bank'];
                            const firstUnit = gSpace?.units[0]?.unit;
                            if (gSpace && firstUnit) {
                              handleLaunchFromLearningPath(gSpace.space, firstUnit);
                            }
                          }}
                          className="flex items-center gap-2 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs transition-all"
                        >
                          <Target className="h-4 w-4" />
                          <span>Launch Tense-Wise Quiz (50 Questions)</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          const preA1 = syllabusProgress.bySpaceId['pre_a1'];
                          const nextFlat = preA1?.nextUnlockedLesson;
                          if (preA1 && nextFlat) {
                            handleLaunchFromLearningPath(preA1.space, nextFlat.unit, nextFlat.child);
                          } else {
                            setSelectedSpaceId('pre_a1');
                            setActiveTab('dashboard');
                          }
                        }}
                        className="flex items-center gap-2 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover transition-all shadow-card"
                      >
                        <BookOpen className="h-4 w-4" />
                        <span>Start Pre-A1 Learning Path</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-student-border bg-white shadow-card overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs min-w-[1050px]">
                        <thead className="bg-student-canvas text-student-muted text-xs font-semibold uppercase tracking-wider border-b border-student-border h-11">
                          <tr>
                            <th className="px-3 py-3 w-10 text-center"></th>
                            <th className="px-4 py-3 w-32">DATE &amp; TIME</th>
                            <th className="px-4 py-3 min-w-[280px]">ASSESSMENT / TOPIC</th>
                            <th className="px-4 py-3 w-52">SYLLABUS MODULE</th>
                            <th className="px-4 py-3 w-28">RESULT</th>
                            <th className="px-4 py-3 w-36">GRADE</th>
                            <th className="px-4 py-3 w-40">TIME SPENT</th>
                            <th className="px-4 py-3 w-32 text-right pr-6">DIAGNOSTICS</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-student-border">
                          {filteredStudentAttempts.length === 0 ? (
                            <tr>
                              <td colSpan={8} className="py-8 text-center text-gray-500 font-medium">
                                No assessment records match your filter criteria. Try resetting the module filter or search box.
                              </td>
                            </tr>
                          ) : (
                            filteredStudentAttempts.map((record, rIdx) => {
                              const isExpanded = expandedAttemptId === record.attemptId;
                              const durations = getAttemptDurations(record);
                              const isEven = rIdx % 2 === 0;

                              let datePart = record.formattedDate;
                              let timePart = '';
                              const dateMatch = (record.formattedDate || '').match(/^([A-Za-z]+s+\d{1,2},\s+\d{4})(?:\s+(.*))?$/);
                              if (dateMatch) {
                                datePart = dateMatch[1];
                                timePart = dateMatch[2] || '';
                              }

                              const rowBg = isExpanded
                                ? 'bg-student-soft/30'
                                : isEven
                                  ? 'bg-white hover:bg-student-soft'
                                  : 'bg-student-canvas hover:bg-student-soft';

                              return (
                                <Fragment key={record.attemptId}>
                                  <tr
                                    ref={(node) => {
                                      if (node) scoresRowRefs.current.set(record.attemptId, node);
                                      else scoresRowRefs.current.delete(record.attemptId);
                                    }}
                                    onClick={() => handleToggleScoresAttempt(record.attemptId)}
                                    style={{ overflowAnchor: 'none' }}
                                    className={`cursor-pointer transition-colors ${rowBg}`}
                                  >
                                    <td className="px-3 py-3.5 text-center font-bold text-student-muted">
                                      <button
                                        type="button"
                                        className={`p-1 rounded-md transition-transform ${
                                          isExpanded
                                            ? 'bg-student-primary text-white rotate-90'
                                            : 'text-student-muted hover:text-student-ink'
                                        }`}
                                        aria-label={isExpanded ? 'Collapse' : 'Expand'}
                                      >
                                        <ChevronRight className="h-4 w-4" />
                                      </button>
                                    </td>

                                    {/* DATE & TIME (Column 2) */}
                                    <td className="px-4 py-3.5 whitespace-nowrap">
                                      <div className="text-[13px] font-medium text-student-ink">{datePart}</div>
                                      {timePart && (
                                        <div className="text-xs text-student-muted">{timePart}</div>
                                      )}
                                    </td>

                                    {/* ASSESSMENT / TOPIC (Column 3) */}
                                    <td className="px-4 py-3.5">
                                      <div className="font-semibold text-[13px] text-student-ink leading-snug">
                                        {record.topicName}
                                      </div>
                                      {record.unitName && (
                                        <div className="text-xs text-student-muted truncate max-w-sm mt-0.5">
                                          {record.unitName}
                                        </div>
                                      )}
                                      {record.category && (
                                        <div className="text-[11px] font-medium text-student-primary mt-0.5">
                                          {record.category}
                                        </div>
                                      )}
                                    </td>

                                    {/* SYLLABUS MODULE (Column 4) */}
                                    <td className="px-4 py-3.5 whitespace-nowrap">
                                      <span className="text-[13px] font-medium text-student-ink">
                                        {record.spaceName}
                                      </span>
                                    </td>

                                    {/* RESULT (Column 5) */}
                                    <td className="px-4 py-3.5 whitespace-nowrap">
                                      <div className="font-semibold text-[13px] text-student-ink">
                                        {record.score} / {record.total}
                                      </div>
                                      <div
                                        className={`font-semibold text-[13px] ${
                                          record.percentage >= 70 ? 'text-[#126C55]' : 'text-[#B1304E]'
                                        }`}
                                      >
                                        {record.percentage}%
                                      </div>
                                    </td>

                                    {/* GRADE (Column 6) */}
                                    <td className="px-4 py-3.5 whitespace-nowrap font-medium text-[13px] text-student-ink">
                                      {record.grade}
                                    </td>

                                    {/* TIME SPENT (Column 7) */}
                                    <td className="px-4 py-3.5 whitespace-nowrap">
                                      <div className="text-xs text-student-muted">
                                        <span className="text-slate-400 font-medium inline-block w-12">Lesson</span>{' '}
                                        <span className="font-medium text-student-ink">{durations.formattedLessonDuration}</span>
                                      </div>
                                      <div className="text-xs text-student-muted mt-0.5">
                                        <span className="text-slate-400 font-medium inline-block w-12">Test</span>{' '}
                                        <span className="font-medium text-student-ink">{durations.formattedAssessmentDuration}</span>
                                      </div>
                                    </td>

                                    {/* DIAGNOSTICS (Column 8) */}
                                    <td className="px-4 py-3.5 text-right pr-6 whitespace-nowrap">
                                      <span className="text-[13px] font-semibold text-student-primary hover:underline cursor-pointer inline-flex items-center gap-1">
                                        {isExpanded ? 'Hide Details' : 'Breakdown →'}
                                      </span>
                                    </td>
                                  </tr>

{/* Expandable Accordion Drawer with Full Subject, Topic & Diagnostic Info */}
                                  {isExpanded && (
                                    <tr className="bg-gradient-to-b from-student-canvas to-student-canvas border-y border-student-primary/30">
                                      <td colSpan={8} className="p-2.5 sm:p-3">
                                        <div className="rounded-xl border border-student-border bg-white p-3.5 sm:p-4 shadow-card space-y-3">
                                          {/* Header Banner */}
                                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 pb-2.5 border-b border-student-border">
                                            <div className="space-y-0.5">
                                              <div className="flex flex-wrap items-center gap-1.5">
                                                <span className="rounded-md bg-student-soft px-2 py-0.5 text-[10px] font-bold text-student-primary">
                                                  {record.spaceName}
                                                </span>
                                                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-student-muted">
                                                  {record.category}
                                                </span>
                                                {record.paperType && (
                                                  <span className="rounded-md bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                                                    {record.paperType === 'procedural'
                                                      ? 'Procedural Synthesized Exam'
                                                      : record.paperType === 'standard'
                                                        ? 'Standard Baseline Paper'
                                                        : 'Interactive Comprehension'}
                                                  </span>
                                                )}
                                                {record.attemptNumber && (
                                                  <span className="rounded-md bg-emerald-50 text-emerald-800 px-1.5 py-0.5 text-[10px] font-bold">
                                                    Attempt #{record.attemptNumber}
                                                  </span>
                                                )}
                                              </div>
                                              <h4 className="text-sm font-bold text-student-ink">
                                                {record.topicName}
                                              </h4>
                                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-student-muted">
                                                <span>
                                                  Curriculum: <strong className="text-student-ink">{record.unitName}</strong> · Completed on <span className="font-semibold">{record.formattedDate}</span>
                                                </span>
                                                <span className="hidden sm:inline text-slate-300">•</span>
                                                <span className="inline-flex items-center gap-1 font-semibold text-student-primary bg-student-soft px-1.5 py-0.5 rounded text-[10px]">
                                                  📖 1. Lesson: {durations.formattedLessonDuration}
                                                </span>
                                                <span className="inline-flex items-center gap-1 font-semibold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded text-[10px]">
                                                  ⏱️ 2. Test: {durations.formattedAssessmentDuration}
                                                </span>
                                              </div>
                                            </div>

                                            <div className="flex items-center gap-2 shrink-0">
                                              <button
                                                type="button"
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  openAttemptRecordInWorkspace(record, false);
                                                }}
                                                className="flex items-center gap-1.5 rounded-lg border border-student-primary bg-student-soft px-2.5 py-1.5 text-[11px] font-bold text-student-primary hover:bg-student-primary hover:text-white transition-all shadow-card"
                                              >
                                                <BookOpen className="h-3 w-3" />
                                                <span>Review Topic</span>
                                              </button>
                                              <button
                                                type="button"
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  openAttemptRecordInWorkspace(record, true);
                                                }}
                                                className="flex items-center gap-1.5 rounded-lg bg-student-primary px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-student-primary-hover transition-all shadow-xs"
                                              >
                                                <RotateCcw className="h-3 w-3" />
                                                <span>Retake</span>
                                              </button>
                                            </div>
                                          </div>

                                          {record.writtenSubmission && (
                                            <WrittenSubmissionDetailsCard written={record.writtenSubmission} />
                                          )}

                                          {/* Metrics Grid (Score, Accuracy, 1. Lesson Duration, 2. Assessment Duration, Total Time) */}
                                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                                            <div className="rounded-lg border border-student-border bg-slate-50/60 p-2 sm:p-2.5">
                                              <span className="text-[10px] font-bold uppercase tracking-wider text-student-muted">
                                                Final Score
                                              </span>
                                              <div className="mt-0.5 flex items-baseline gap-1">
                                                <span className="text-lg font-black text-student-ink">
                                                  {record.score}
                                                </span>
                                                <span className="text-[10px] font-bold text-student-muted">
                                                  / {record.total} pts
                                                </span>
                                              </div>
                                              <div className="mt-0.5">
                                                <span className="inline-flex items-center rounded bg-student-soft px-1.5 py-0.5 text-[10px] font-bold text-student-primary">
                                                  Grade {record.grade} ({record.difficulty || 'Standard'})
                                                </span>
                                              </div>
                                            </div>

                                            <div className="rounded-lg border border-student-border bg-slate-50/60 p-2 sm:p-2.5">
                                              <span className="text-[10px] font-bold uppercase tracking-wider text-student-muted">
                                                Accuracy
                                              </span>
                                              <div className="mt-0.5 flex items-baseline gap-1">
                                                <span className={`text-lg font-black ${record.percentage >= 80 ? 'text-student-primary' : record.percentage >= 60 ? 'text-blue-700' : 'text-amber-700'}`}>
                                                  {record.percentage}%
                                                </span>
                                              </div>
                                              <div className="mt-0.5">
                                                <span className="text-[10px] font-semibold text-student-muted">
                                                  {record.percentage >= 75 ? 'Benchmark Met' : 'Practice Needed'}
                                                </span>
                                              </div>
                                            </div>

                                            <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-2 sm:p-2.5">
                                              <div className="flex items-center justify-between">
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-900">
                                                  1. Lesson
                                                </span>
                                                <span className="text-xs" aria-hidden="true">📖</span>
                                              </div>
                                              <div className="mt-0.5 flex items-baseline gap-1">
                                                <span className="text-lg font-black text-blue-950">
                                                  {durations.formattedLessonDuration}
                                                </span>
                                              </div>
                                              <div className="mt-0.5">
                                                <span className="text-[10px] font-medium text-blue-800">
                                                  Lesson study time
                                                </span>
                                              </div>
                                            </div>

                                            <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-2 sm:p-2.5">
                                              <div className="flex items-center justify-between">
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-900">
                                                  2. Test
                                                </span>
                                                <span className="text-xs" aria-hidden="true">⏱️</span>
                                              </div>
                                              <div className="mt-0.5 flex items-baseline gap-1">
                                                <span className="text-lg font-black text-emerald-950">
                                                  {durations.formattedAssessmentDuration}
                                                </span>
                                              </div>
                                              <div className="mt-0.5">
                                                <span className="text-[10px] font-medium text-emerald-800">
                                                  Exam completion
                                                </span>
                                              </div>
                                            </div>

                                            <div className="rounded-lg border border-student-border bg-slate-50/60 p-2 sm:p-2.5 col-span-2 sm:col-span-1">
                                              <div className="flex items-center justify-between">
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-student-muted">
                                                  Total Time
                                                </span>
                                                <span className="text-xs" aria-hidden="true">⌛</span>
                                              </div>
                                              <div className="mt-0.5 flex items-baseline gap-1">
                                                <span className="text-lg font-black text-student-ink">
                                                  {durations.formattedTotalDuration}
                                                </span>
                                              </div>
                                              <div className="mt-0.5">
                                                <span className="text-[10px] font-medium text-student-muted">
                                                  Lesson + test total
                                                </span>
                                              </div>
                                            </div>
                                          </div>

                                          {/* Curricular Section Breakdown (if available) */}
                                          {record.sectionBreakdown && record.sectionBreakdown.length > 0 && (
                                            <div className="space-y-1.5">
                                              <h5 className="text-[11px] font-bold uppercase tracking-wider text-student-ink flex items-center gap-1.5">
                                                <Target className="h-3.5 w-3.5 text-student-primary" />
                                                <span>Curricular Section Diagnostics</span>
                                              </h5>
                                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                                {record.sectionBreakdown.map((sec, sIdx) => (
                                                  <div
                                                    key={sIdx}
                                                    className="rounded-lg border border-student-border bg-[#fbfcfd] p-2 space-y-1"
                                                  >
                                                    <div className="flex items-center justify-between text-[11px]">
                                                      <span className="font-bold text-student-ink">{sec.name}</span>
                                                      <span className="font-extrabold text-student-primary">
                                                        {sec.score} / {sec.total} ({sec.percentage}%)
                                                      </span>
                                                    </div>
                                                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                                                      <div
                                                        className={`h-full transition-all rounded-full ${sec.percentage >= 80
                                                          ? 'bg-student-primary'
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
                                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                                            {/* Diagnostic Weak Areas */}
                                            <div className="rounded-lg border border-student-border bg-slate-50/70 p-2.5 sm:p-3 space-y-1">
                                              <span className="text-[10px] font-extrabold uppercase tracking-wider text-student-muted flex items-center gap-1">
                                                <AlertCircle className="h-3 w-3 text-amber-500" />
                                                <span>Identified Weak Areas / Grammar Aspects</span>
                                              </span>
                                              {record.weakAreas && record.weakAreas.length > 0 ? (
                                                <div className="flex flex-wrap gap-1 pt-0.5">
                                                  {record.weakAreas.map((w, wIdx) => (
                                                    <span
                                                      key={wIdx}
                                                      className="inline-flex items-center rounded-md bg-red-50 border border-red-200 px-2 py-0.5 text-[11px] font-semibold text-red-700"
                                                    >
                                                      {w}
                                                    </span>
                                                  ))}
                                                </div>
                                              ) : (
                                                <div className="flex items-center gap-1.5 pt-0.5 text-[11px] font-bold text-student-primary">
                                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                                  <span>No critical gaps detected. High proficiency across all tested items.</span>
                                                </div>
                                              )}
                                            </div>

                                            {/* Pedagogical Guidance */}
                                            <div className="rounded-lg border border-student-border bg-slate-50/70 p-2.5 sm:p-3 space-y-1">
                                              <span className="text-[10px] font-extrabold uppercase tracking-wider text-student-muted flex items-center gap-1">
                                                <Lightbulb className="h-3 w-3 text-amber-500" />
                                                <span>Pedagogical Action & Recommendations</span>
                                              </span>
                                              <p className="text-[11px] text-student-ink leading-relaxed font-medium">
                                                {record.recommendations || 'Continue scheduled syllabus exercises to maintain recall velocity and mastery.'}
                                              </p>
                                            </div>
                                          </div>

                                          {/* Teacher Evaluation & Audit Notes */}
                                          <div className="rounded-lg border border-student-border bg-student-canvas p-2 sm:p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                                            <div className="space-y-0.5">
                                              <span className="font-bold text-student-muted uppercase tracking-wider text-[9px]">
                                                Instructor / Institutional Evaluation
                                              </span>
                                              <p className="font-semibold text-student-ink text-[11px]">
                                                {record.teacherNotes || 'Verified against institutional CEFR proficiency criteria.'}
                                              </p>
                                            </div>
                                            <div className="shrink-0 text-[10px] text-student-muted text-right">
                                              <div>Candidate ID: <strong className="text-student-ink">{record.studentId}</strong></div>
                                              <div>Station: <span className="font-semibold text-student-ink">{displaySystemNo}</span></div>
                                            </div>
                                          </div>

                                          <div className="flex items-center justify-between border-t border-student-border pt-2">
                                            <p className="text-[11px] text-student-muted">
                                              Finished reviewing this attempt breakdown?
                                            </p>
                                            <button
                                              type="button"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                handleToggleScoresAttempt(record.attemptId);
                                              }}
                                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-student-border bg-white text-[11px] font-bold text-student-primary hover:bg-student-soft transition-colors"
                                            >
                                              <ChevronUp className="h-3 w-3" />
                                              <span>Collapse details</span>
                                            </button>
                                          </div>
                                        </div>
                                      </td>
                                    </tr>
                                  )}
                                
                                </Fragment>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Table footer (#57:261) */}
                    <div className="h-14 px-4 sm:px-6 bg-white border-t border-student-border flex items-center justify-between">
                      <div className="text-[13px] text-student-muted font-medium">
                        Showing {filteredStudentAttempts.length} of {studentAttempts.length} verified attempts
                      </div>
                      {(scoresFilterModule !== 'all' || scoresSearchQuery.trim() !== '') && (
                        <button
                          type="button"
                          onClick={() => {
                            setScoresFilterModule('all');
                            setScoresSearchQuery('');
                          }}
                          className="inline-flex items-center gap-1 rounded-[7px] bg-student-soft hover:bg-student-soft px-3.5 py-1.5 text-[13px] font-semibold text-student-primary transition-colors"
                        >
                          <span>View all {studentAttempts.length} attempts →</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Standard Curriculum View: Units & Lessons List */
              <div className="rounded-2xl border border-student-border bg-white p-6 shadow-card space-y-4">
                <div className="flex items-center justify-between border-b border-student-border pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-student-soft text-student-primary">
                      <FolderOpen className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-student-ink">
                        {currentSpace.displayName} — Course Curriculum & Lessons
                      </h3>
                      <p className="text-xs text-student-muted">{currentSpace.description}</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-student-canvas px-3 py-1 text-xs font-bold text-student-primary border border-student-border">
                    {currentSpace.totalItems} items
                  </span>
                </div>

                <div className="space-y-3">
                  {currentSpace.units.map((unit, uIdx) => {
                    const isUnitFolder =
                      unit.type === 'folder' && unit.children && unit.children.length > 0;
                    const isExpanded = expandedUnitId === unit.id;
                    const unitProg = currentSpaceProgress?.units[uIdx];

                    if (isUnitFolder) {
                      const folderLocked = Boolean(unitProg && !unitProg.unlocked);
                      const folderDone = Boolean(unitProg?.done);
                      return (
                        <div
                          key={unit.id}
                          className={`rounded-xl border overflow-hidden ${folderLocked
                            ? 'border-slate-200 bg-slate-50/70'
                            : 'border-student-border bg-student-card'
                            }`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedUnitId((prev) => (prev === unit.id ? null : unit.id))
                            }
                            className="flex w-full items-center justify-between px-4 py-3 bg-student-canvas hover:bg-slate-100 transition-colors text-left"
                          >
                            <div className="flex items-center gap-2.5 flex-wrap">
                              <span
                                className={`flex h-6 w-6 items-center justify-center rounded-md text-[11px] font-bold text-white ${folderDone
                                  ? 'bg-student-primary'
                                  : folderLocked
                                    ? 'bg-slate-400'
                                    : 'bg-student-primary'
                                  }`}
                              >
                                {uIdx + 1}
                              </span>
                              <span className="text-sm font-bold text-student-ink">
                                {unit.displayName || unit.name}
                              </span>
                              <span className="text-xs text-student-muted">
                                ({unitProg ? `${unitProg.doneLessons}/${unitProg.totalLessons}` : `${unit.children?.length ?? 0} lessons & exercises`})
                              </span>
                              {folderDone ? (
                                <span className="inline-flex items-center gap-1 rounded-md bg-student-soft border border-student-border px-2 py-0.5 text-[10px] font-bold text-student-primary">
                                  <CheckCircle2 className="h-3 w-3" />
                                  Done
                                </span>
                              ) : folderLocked ? (
                                <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 border border-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                                  <Lock className="h-3 w-3" />
                                  Locked
                                </span>
                              ) : null}
                            </div>
                            <ChevronDown
                              className={`h-4 w-4 text-student-muted transition-transform ${isExpanded ? 'rotate-180' : ''
                                }`}
                            />
                          </button>

                          {isExpanded && unit.children && (
                            <div className="p-3 grid grid-cols-1 md:grid-cols-2 gap-2">
                              {unit.children.map((child, cIdx) => {
                                const childProg = unitProg?.children?.[cIdx];
                                const isChildUnlocked = childProg ? childProg.unlocked : true;
                                const isChildDone =
                                  isChildUnlocked &&
                                  (childProg
                                    ? childProg.done
                                    : completedStories.includes(child.id) ||
                                    completedStories.includes(`lesson_${child.id}`) ||
                                    studentAttempts.some(
                                      (a) =>
                                        (a.spaceId === currentSpace.id || a.spaceId === '02_level_a1_foundation') &&
                                        (a.attemptId.includes(child.id) ||
                                          a.topicName.toLowerCase().includes(child.name.toLowerCase()) ||
                                          a.unitName.toLowerCase().includes((child.displayName || child.name).toLowerCase()))
                                    ));

                                return (
                                  <div
                                    key={child.id}
                                    className={`flex items-center justify-between rounded-lg border p-3 transition-all ${!isChildUnlocked
                                      ? 'border-slate-200 bg-slate-50/75 opacity-75'
                                      : 'border-student-border bg-white hover:border-student-primary/60 hover:shadow-card'
                                      }`}
                                  >
                                    <div className="space-y-0.5 pr-2">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span
                                          className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${child.type === 'exercise'
                                            ? 'bg-amber-100 text-amber-800'
                                            : 'bg-student-soft text-student-primary'
                                            }`}
                                        >
                                          {child.type}
                                        </span>
                                        <h4 className={`text-xs font-bold ${!isChildUnlocked ? 'text-slate-500' : 'text-student-ink'}`}>
                                          {child.displayName || child.name}
                                        </h4>
                                        {isChildDone && (
                                          <span className="inline-flex items-center gap-1 rounded-md bg-student-soft border border-student-border px-1.5 py-0.5 text-[10px] font-bold text-student-primary">
                                            <CheckCircle2 className="h-2.5 w-2.5" />
                                            Done
                                          </span>
                                        )}
                                        {!isChildUnlocked && (
                                          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 border border-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">
                                            <Lock className="h-2.5 w-2.5" />
                                            Locked
                                          </span>
                                        )}
                                      </div>
                                      {!isChildUnlocked && childProg?.lockedReason ? (
                                        <p className="text-[11px] text-slate-500 line-clamp-1">
                                          {childProg.lockedReason}
                                        </p>
                                      ) : child.description ? (
                                        <p className="text-[11px] text-student-muted line-clamp-1">
                                          {child.description}
                                        </p>
                                      ) : null}
                                    </div>

                                    <button
                                      type="button"
                                      disabled={!isChildUnlocked}
                                      title={!isChildUnlocked ? childProg?.lockedReason || 'Complete previous lesson first' : undefined}
                                      onClick={() => {
                                        if (!isChildUnlocked) return;
                                        setActiveLessonTitle(child.displayName || child.name);
                                        setActiveUnitTitle(unit.displayName || unit.name);
                                        setActiveUnitId(child.id || unit.id);
                                        if (child.id === 'b2_u01_presentations' || child.name.toLowerCase().includes('presentation') || (child.displayName && child.displayName.toLowerCase().includes('presentation'))) {
                                          setActiveLessonTitle('Presentations');
                                          setActiveUnitTitle('Presentations');
                                          setActiveUnitId('b2_u01_presentations');
                                        }
                                        if (child.id === 'b2_u02_grammar' || child.name.toLowerCase().includes('grammar') || child.name.toLowerCase().includes('grammer') || (child.displayName && (child.displayName.toLowerCase().includes('grammar') || child.displayName.toLowerCase().includes('grammer')))) {
                                          setActiveLessonTitle('Grammar');
                                          setActiveUnitTitle('Grammar');
                                          setActiveUnitId('b2_u02_grammar');
                                        }
                                        if (child.id === 'b2_u03_authentic_listening' || child.name.toLowerCase().includes('authentic') || (child.displayName && child.displayName.toLowerCase().includes('authentic'))) {
                                          setActiveLessonTitle('Authentic Listening');
                                          setActiveUnitTitle('Authentic Listening');
                                          setActiveUnitId('b2_u03_authentic_listening');
                                        }
                                        if (child.id === 'b2_u04_critical_reading' || child.name.toLowerCase().includes('critical') || (child.displayName && child.displayName.toLowerCase().includes('critical'))) {
                                          setActiveLessonTitle('Critical Reading');
                                          setActiveUnitTitle('Critical Reading');
                                          setActiveUnitId('b2_u04_critical_reading');
                                        }
                                        if (child.id === 'b2_u05_formal_writing' || child.name.toLowerCase().includes('formal') || (child.displayName && child.displayName.toLowerCase().includes('formal'))) {
                                          setActiveLessonTitle('Formal Writing');
                                          setActiveUnitTitle('Formal Writing');
                                          setActiveUnitId('b2_u05_formal_writing');
                                        }
                                        if (child.id === 'b2_u06_connected_speech' || child.name.toLowerCase().includes('connected') || (child.displayName && child.displayName.toLowerCase().includes('connected'))) {
                                          setActiveLessonTitle('Connected Speech');
                                          setActiveUnitTitle('Connected Speech');
                                          setActiveUnitId('b2_u06_connected_speech');
                                        }
                                        if (child.id === 'c1_u01_prof_comm' || child.name.toLowerCase().includes('prof') || (child.displayName && child.displayName.toLowerCase().includes('prof'))) {
                                          setActiveLessonTitle('Professional Communication');
                                          setActiveUnitTitle('Professional Communication');
                                          setActiveUnitId('c1_u01_prof_comm');
                                        }
                                        if (child.id === 'c1_u02_adv_vocab' || child.name.toLowerCase().includes('vocab') || (child.displayName && child.displayName.toLowerCase().includes('vocab'))) {
                                          setActiveLessonTitle('Advanced Vocabulary');
                                          setActiveUnitTitle('Advanced Vocabulary');
                                          setActiveUnitId('c1_u02_adv_vocab');
                                        }
                                        if (child.id === 'c1_u03_adv_listening_reading' || (child.name.toLowerCase().includes('listening') && child.name.toLowerCase().includes('reading')) || (child.displayName && child.displayName.toLowerCase().includes('listening') && child.displayName.toLowerCase().includes('reading'))) {
                                          setActiveLessonTitle('Advanced Listening and Reading');
                                          setActiveUnitTitle('Advanced Listening and Reading');
                                          setActiveUnitId('c1_u03_adv_listening_reading');
                                        }
                                        if (child.id === 'c1_u04_reports_proposals' || child.name.toLowerCase().includes('report') || child.name.toLowerCase().includes('proposal') || (child.displayName && (child.displayName.toLowerCase().includes('report') || child.displayName.toLowerCase().includes('proposal')))) {
                                          setActiveLessonTitle('Reports and Proposals');
                                          setActiveUnitTitle('Reports and Proposals');
                                          setActiveUnitId('c1_u04_reports_proposals');
                                        }
                                        if (child.id === 'c1_u05_negotiation_debate' || child.name.toLowerCase().includes('negotiat') || (child.displayName && child.displayName.toLowerCase().includes('negotiat'))) {
                                          setActiveLessonTitle('Negotiation Skills');
                                          setActiveUnitTitle('Negotiation Skills');
                                          setActiveUnitId('c1_u05_negotiation_debate');
                                        }
                                        if (child.id === 'c1_u06_intonation' || child.name.toLowerCase().includes('intonation') || (child.displayName && child.displayName.toLowerCase().includes('intonation'))) {
                                          setActiveLessonTitle('Intonation');
                                          setActiveUnitTitle('Intonation');
                                          setActiveUnitId('c1_u06_intonation');
                                        }
                                        if (child.id === 'b2_u07_debates' || child.name.toLowerCase().includes('debate') || (child.displayName && child.displayName.toLowerCase().includes('debate'))) {
                                          setActiveLessonTitle('Debates and Discussions');
                                          setActiveUnitTitle('Debates and Discussions');
                                          setActiveUnitId('b2_u07_debates');
                                        }
                                        if (child.id === 'b1_u07_stress_rhythm' || child.name.toLowerCase().includes('stress') || (child.displayName && child.displayName.toLowerCase().includes('stress')) || child.name.toLowerCase().includes('rhythm') || (child.displayName && child.displayName.toLowerCase().includes('rhythm'))) {
                                          setActiveLessonTitle('Stress and Rhythm');
                                          setActiveUnitTitle('Stress and Rhythm');
                                          setActiveUnitId('b1_u07_stress_rhythm');
                                        }
                                        if (child.id === 'b1_u06_essay_writing' || child.name.toLowerCase().includes('essay') || (child.displayName && child.displayName.toLowerCase().includes('essay'))) {
                                          setActiveLessonTitle('Essay Writing');
                                          setActiveUnitTitle('Essay Writing');
                                          setActiveUnitId('b1_u06_essay_writing');
                                        }
                                        if (child.id === 'b1_u05_reading_comp' || child.name.toLowerCase().includes('reading_comp') || child.name.toLowerCase().includes('reading') || (child.displayName && child.displayName.toLowerCase().includes('reading'))) {
                                          setActiveLessonTitle('Reading Comprehension');
                                          setActiveUnitTitle('Reading Comprehension');
                                          setActiveUnitId('b1_u05_reading_comp');
                                        }
                                        if (child.id === 'b1_u04_interviews_listening' || child.name.toLowerCase().includes('interview') || (child.displayName && child.displayName.toLowerCase().includes('interview'))) {
                                          setActiveLessonTitle('Interviews and Listening');
                                          setActiveUnitTitle('Interviews and Listening');
                                          setActiveUnitId('b1_u04_interviews_listening');
                                        }
                                        if (child.id === 'b1_u03_group_discussion' || child.name.toLowerCase().includes('group_discussion') || child.name.toLowerCase().includes('discussion') || (child.displayName && child.displayName.toLowerCase().includes('discussion'))) {
                                          setActiveLessonTitle('Group Discussion');
                                          setActiveUnitTitle('Group Discussion');
                                          setActiveUnitId('b1_u03_group_discussion');
                                        }
                                        if (child.id === 'b1_u01_narration' || child.name.toLowerCase().includes('narration') || (child.displayName && child.displayName.toLowerCase().includes('narration')) || child.name.toLowerCase().includes('experiences') || (child.displayName && child.displayName.toLowerCase().includes('experiences'))) {
                                          setActiveLessonTitle('Narration and Experiences');
                                          setActiveUnitTitle('Narration and Experiences');
                                          setActiveUnitId('b1_u01_narration');
                                        }
                                        if (child.id === 'a2_u07_paragraph_writing' || child.name.toLowerCase().includes('paragraph') || (child.displayName && child.displayName.toLowerCase().includes('paragraph'))) {
                                          setActiveLessonTitle('Paragraph Writing');
                                          setActiveUnitTitle('Paragraph Writing');
                                          setActiveUnitId('a2_u07_paragraph_writing');
                                        }
                                        if (child.id === 'a2_u06_listening_reading' || child.name.toLowerCase().includes('listening_and_reading') || (child.displayName && child.displayName.toLowerCase().includes('listening and reading')) || child.name.toLowerCase().includes('listening & reading') || (child.displayName && child.displayName.toLowerCase().includes('listening & reading'))) {
                                          setActiveLessonTitle('Listening and Reading');
                                          setActiveUnitTitle('Listening and Reading');
                                          setActiveUnitId('a2_u06_listening_reading');
                                        }
                                        if (child.id === 'a2_u05_conversation_roleplay' || child.name.toLowerCase().includes('conversation') || (child.displayName && child.displayName.toLowerCase().includes('conversation')) || child.name.toLowerCase().includes('roleplay') || (child.displayName && child.displayName.toLowerCase().includes('roleplay'))) {
                                          setActiveLessonTitle('Conversation and Roleplay');
                                          setActiveUnitTitle('Conversation and Roleplay');
                                          setActiveUnitId('a2_u05_conversation_roleplay');
                                        }
                                        if (child.id === 'a2_u04_shopping_travel' || child.name.toLowerCase().includes('shopping') || (child.displayName && child.displayName.toLowerCase().includes('shopping')) || child.name.toLowerCase().includes('travel') || (child.displayName && child.displayName.toLowerCase().includes('travel'))) {
                                          setActiveLessonTitle('Shopping and Travel');
                                          setActiveUnitTitle('Shopping and Travel');
                                          setActiveUnitId('a2_u04_shopping_travel');
                                        }
                                        if (child.id === 'a2_u03_describing_people' || child.name.toLowerCase().includes('describing') || (child.displayName && child.displayName.toLowerCase().includes('describing'))) {
                                          setActiveLessonTitle('Describing People and Places');
                                          setActiveUnitTitle('Describing People and Places');
                                          setActiveUnitId('a2_u03_describing_people');
                                        }
                                        if (child.id === 'a2_u02_tenses_grammar' || child.name.toLowerCase().includes('tense') || (child.displayName && child.displayName.toLowerCase().includes('tense'))) {
                                          setActiveLessonTitle('Tenses and Grammar');
                                          setActiveUnitTitle('Tenses and Grammar');
                                          setActiveUnitId('a2_u02_tenses_grammar');
                                        }
                                        if (child.id === 'a2_verb_and_its_forms' || child.name.toLowerCase().includes('verb') || (child.displayName && child.displayName.toLowerCase().includes('verb'))) {
                                          setActiveLessonTitle('Verb and Its Forms');
                                          setActiveUnitTitle('Verb and Its Forms');
                                          setActiveUnitId('a2_verb_and_its_forms');
                                        }
                                        if (child.id === 'a2_u01_daily_routines' || child.name.toLowerCase().includes('daily') || (child.displayName && child.displayName.toLowerCase().includes('daily'))) {
                                          setActiveLessonTitle('Daily Routines');
                                          setActiveUnitTitle('Daily Routines');
                                          setActiveUnitId('a2_u01_daily_routines');
                                        }
                                        if (currentSpace.id === '02_level_a1_foundation' || currentSpace.sidebarLabel === 'Level_A1_Foundation' || currentSpace.slug === 'level_a1_foundation') {
                                          if (
                                            child.id === 'a1_u04_articles' ||
                                            child.name?.toLowerCase()?.includes('article') ||
                                            child.displayName?.toLowerCase()?.includes('article') ||
                                            child.name?.toLowerCase()?.includes('a_an_the') ||
                                            child.displayName?.toLowerCase()?.includes('a an the')
                                          ) {
                                            setActiveUnitId('a1_u04_articles');
                                            setActiveLessonTitle('Articles A An The');
                                            setActiveUnitTitle('Building First Sentences');
                                          } else if (
                                            child.id === 'a1_u04_demonstratives' ||
                                            child.name?.toLowerCase()?.includes('demonstrative') ||
                                            child.displayName?.toLowerCase()?.includes('this that') ||
                                            child.name?.toLowerCase()?.includes('this_that') ||
                                            child.name?.toLowerCase()?.includes('this that')
                                          ) {
                                            setActiveUnitId('a1_u04_demonstratives');
                                            setActiveLessonTitle('This That These Those');
                                            setActiveUnitTitle('Building First Sentences');
                                          } else if (
                                            child.id === 'a1_u06_self_intro' ||
                                            child.name?.toLowerCase()?.includes('self_intro') ||
                                            child.displayName?.toLowerCase()?.includes('self introduction')
                                          ) {
                                            setActiveUnitId('a1_u06_self_intro');
                                            setActiveLessonTitle('Self Introduction');
                                            setActiveUnitTitle('First Conversations');
                                          } else if (
                                            child.id === 'a1_u06_greetings_goodbyes' ||
                                            child.name?.toLowerCase()?.includes('greetings_goodbyes') ||
                                            child.displayName?.toLowerCase()?.includes('greetings and goodbyes') ||
                                            child.displayName?.toLowerCase()?.includes('greetings & goodbyes')
                                          ) {
                                            setActiveUnitId('a1_u06_greetings_goodbyes');
                                            setActiveLessonTitle('Greetings And Goodbyes');
                                            setActiveUnitTitle('First Conversations');
                                          } else if (
                                            child.id === 'a1_u06_dialogues' ||
                                            child.name?.toLowerCase()?.includes('everyday_dialogues') ||
                                            child.displayName?.toLowerCase()?.includes('everyday dialogues')
                                          ) {
                                            setActiveUnitId('a1_u06_dialogues');
                                            setActiveLessonTitle('Everyday Dialogues');
                                            setActiveUnitTitle('First Conversations');
                                          } else if (
                                            child.id === 'a1_u06_listening_spoken' ||
                                            child.name?.toLowerCase()?.includes('listening_to_simple_spoken') ||
                                            child.displayName?.toLowerCase()?.includes('listening to simple spoken english')
                                          ) {
                                            setActiveUnitId('a1_u06_listening_spoken');
                                            setActiveLessonTitle('Listening To Simple Spoken English');
                                            setActiveUnitTitle('First Conversations');
                                          } else if (
                                            child.id === 'a1_u10_short_messages' ||
                                            child.name?.toLowerCase()?.includes('short_messages') ||
                                            child.displayName?.toLowerCase()?.includes('short messages')
                                          ) {
                                            setActiveUnitId('a1_u10_short_messages');
                                            setActiveLessonTitle('Short Messages');
                                            setActiveUnitTitle('Basic Writing');
                                          } else if (
                                            child.id === 'a1_u10_letter_writing' ||
                                            child.name?.toLowerCase()?.includes('letter_writing') ||
                                            child.displayName?.toLowerCase()?.includes('letter writing')
                                          ) {
                                            setActiveUnitId('a1_u10_letter_writing');
                                            setActiveLessonTitle('Letter Writing Practice');
                                            setActiveUnitTitle('Basic Writing');
                                          } else if (
                                            child.id === 'a1_u10_sentence_writing' ||
                                            child.name?.toLowerCase()?.includes('sentence_writing') ||
                                            child.displayName?.toLowerCase()?.includes('sentence writing')
                                          ) {
                                            setActiveUnitId('a1_u10_sentence_writing');
                                            setActiveLessonTitle('Sentence Writing');
                                            setActiveUnitTitle('Basic Writing');
                                          } else if (
                                            child.id === 'a1_u05_asking_info' ||
                                            child.name?.toLowerCase()?.includes('asking_for_information') ||
                                            child.displayName?.toLowerCase()?.includes('asking for information')
                                          ) {
                                            setActiveUnitId('a1_u05_asking_info');
                                            setActiveLessonTitle('Asking For Information');
                                            setActiveUnitTitle('Questions And Answers');
                                          } else if (
                                            child.id === 'a1_u05_yes_no_questions' ||
                                            child.name?.toLowerCase()?.includes('yes_and_no_questions') ||
                                            child.displayName?.toLowerCase()?.includes('yes and no questions')
                                          ) {
                                            setActiveUnitId('a1_u05_yes_no_questions');
                                            setActiveLessonTitle('Yes And No Questions');
                                            setActiveUnitTitle('Questions And Answers');
                                          } else if (
                                            child.id === 'a1_u05_what_who_where' ||
                                            child.name?.toLowerCase()?.includes('what_who_where') ||
                                            child.displayName?.toLowerCase()?.includes('what who where')
                                          ) {
                                            setActiveUnitId('a1_u05_what_who_where');
                                            setActiveLessonTitle('What Who Where');
                                            setActiveUnitTitle('Questions And Answers');
                                          } else if (
                                            child.id === 'a1_u07_grammar_practice' ||
                                            child.name?.toLowerCase()?.includes('grammar_practice') ||
                                            child.displayName?.toLowerCase()?.includes('grammar practice')
                                          ) {
                                            setActiveUnitId('a1_u07_grammar_practice');
                                            setActiveLessonTitle('Grammar Practice');
                                            setActiveUnitTitle('Daily Life And Basic Grammar');
                                          } else if (
                                            child.id === 'a1_u07_prep_place' ||
                                            child.name?.toLowerCase()?.includes('prepositions_of_place') ||
                                            child.displayName?.toLowerCase()?.includes('prepositions of place')
                                          ) {
                                            setActiveUnitId('a1_u07_prep_place');
                                            setActiveLessonTitle('Prepositions Of Place');
                                            setActiveUnitTitle('Daily Life And Basic Grammar');
                                          } else if (
                                            child.id === 'a1_u07_basic_adjectives' ||
                                            child.name?.toLowerCase()?.includes('basic_adjectives') ||
                                            child.displayName?.toLowerCase()?.includes('basic adjectives')
                                          ) {
                                            setActiveUnitId('a1_u07_basic_adjectives');
                                            setActiveLessonTitle('Basic Adjectives');
                                            setActiveUnitTitle('Daily Life And Basic Grammar');
                                          } else if (
                                            child.id === 'a1_u07_singular_plural' ||
                                            child.name?.toLowerCase()?.includes('singular_and_plural') ||
                                            child.displayName?.toLowerCase()?.includes('singular and plural')
                                          ) {
                                            setActiveUnitId('a1_u07_singular_plural');
                                            setActiveLessonTitle('Singular And Plural Nouns');
                                            setActiveUnitTitle('Daily Life And Basic Grammar');
                                          } else if (
                                            child.id === 'a1_u07_there_is_are' ||
                                            child.name?.toLowerCase()?.includes('there_is_and_there_are') ||
                                            child.displayName?.toLowerCase()?.includes('there is and there are')
                                          ) {
                                            setActiveUnitId('a1_u07_there_is_are');
                                            setActiveLessonTitle('There Is And There Are');
                                            setActiveUnitTitle('Daily Life And Basic Grammar');
                                          } else if (
                                            child.id === 'a1_u07_have_has' ||
                                            child.name?.toLowerCase()?.includes('have_and_has') ||
                                            child.displayName?.toLowerCase()?.includes('have and has')
                                          ) {
                                            setActiveUnitId('a1_u07_have_has');
                                            setActiveLessonTitle('Have And Has');
                                            setActiveUnitTitle('Daily Life And Basic Grammar');
                                          } else if (
                                            child.id === 'a1_u04_am_is_are' ||
                                            child.name?.toLowerCase()?.includes('am_is_are') ||
                                            child.displayName?.toLowerCase()?.includes('am is are') ||
                                            child.name?.toLowerCase()?.includes('am is are')
                                          ) {
                                            setActiveUnitId('a1_u04_am_is_are');
                                            setActiveLessonTitle('Am Is Are');
                                            setActiveUnitTitle('Building First Sentences');
                                          } else if (
                                            child.id === 'a1_u04_subject_pronouns' ||
                                            child.id === 'a1_u04_sp_singular' ||
                                            child.id === 'a1_u04_sp_plural' ||
                                            child.name?.toLowerCase()?.includes('pronoun') ||
                                            child.displayName?.toLowerCase()?.includes('pronoun')
                                          ) {
                                            setActiveUnitId('a1_u04_subject_pronouns');
                                            setActiveLessonTitle('Subject Pronouns');
                                            setActiveUnitTitle('Building First Sentences');
                                          } else if (child.id === 'a1_u02_interactive_exercises' || child.name?.toLowerCase()?.includes('interactive') || child.displayName?.toLowerCase()?.includes('interactive')) {
                                            setActiveUnitId('a1_u02_interactive_exercises');
                                            setActiveLessonTitle('Interactive Exercises');
                                            setActiveUnitTitle('Phonic And First words');
                                          } else if (child.id === 'a1_u02_listening_practice' || child.name?.toLowerCase()?.includes('listening_practice') || child.displayName?.toLowerCase()?.includes('listening practice')) {
                                            setActiveUnitId('a1_u02_listening_practice');
                                            setActiveLessonTitle('Listening Practice');
                                            setActiveUnitTitle('Phonic And First words');
                                          } else if (child.id === 'a1_u02_picture_word_matching' || child.name?.toLowerCase()?.includes('picture') || child.displayName?.toLowerCase()?.includes('picture')) {
                                            setActiveUnitId('a1_u02_picture_word_matching');
                                            setActiveLessonTitle('Picture And Word Matching');
                                            setActiveUnitTitle('Phonic And First words');
                                          } else if (child.id === 'a1_u02_word_recognition' || child.name?.toLowerCase()?.includes('word_recognition') || child.displayName?.toLowerCase()?.includes('word recognition')) {
                                            setActiveUnitId('a1_u02_word_recognition');
                                            setActiveLessonTitle('Word Recognition');
                                            setActiveUnitTitle('Phonic And First words');
                                          } else if (child.id === 'a1_u02_simple_word_reading' || child.name?.toLowerCase()?.includes('simple_word') || child.displayName?.toLowerCase()?.includes('simple word')) {
                                            setActiveUnitId('a1_u02_simple_word_reading');
                                            setActiveLessonTitle('Simple Word Reading');
                                            setActiveUnitTitle('Phonic And First words');
                                          } else if (child.id === 'a1_u01_basic_phonics' || child.name?.toLowerCase()?.includes('phonics') || child.displayName?.toLowerCase()?.includes('phonics')) {
                                            setActiveUnitId('a1_u01_basic_phonics');
                                            setActiveLessonTitle('Basic Phonics');
                                            setActiveUnitTitle('Alphabet and Basic Sounds');
                                          } else if (child.id === 'a1_u01_vowels_consonants' || child.name?.toLowerCase()?.includes('vowels') || child.displayName?.toLowerCase()?.includes('vowels')) {
                                            setActiveUnitId('a1_u01_vowels_consonants');
                                            setActiveLessonTitle('Vowels and Consonants');
                                            setActiveUnitTitle('Alphabet and Basic Sounds');
                                          } else if (child.id === 'a1_u01_letter_names_sounds' || child.name?.toLowerCase()?.includes('letter_names') || child.displayName?.toLowerCase()?.includes('letter names')) {
                                            setActiveUnitId('a1_u01_letter_names_sounds');
                                            setActiveLessonTitle('Letter Names and Letter Sounds');
                                            setActiveUnitTitle('Alphabet and Basic Sounds');
                                          } else if (
                                            child.id === 'a1_u01_uppercase_lowercase' ||
                                            child.name?.toLowerCase()?.includes('uppercase') ||
                                            child.displayName?.toLowerCase()?.includes('uppercase')
                                          ) {
                                            setActiveUnitId('a1_u01_uppercase_lowercase');
                                            setActiveLessonTitle('Uppercase and Lowercase');
                                            setActiveUnitTitle('Alphabet and Basic Sounds');
                                          } else {
                                            setActiveUnitId(child.id);
                                            setActiveLessonTitle(child.displayName || child.name);
                                            setActiveUnitTitle(unit.displayName || unit.name);
                                          }
                                        }
                                        if (currentSpace.id === '10_grammar_and_test_bank') {
                                          if (child.id === '10_vocab_bank' || child.name?.toLowerCase()?.includes('vocab') || child.displayName?.toLowerCase()?.includes('vocab')) {
                                            setActiveUnitId('10_vocab_bank');
                                            setActiveLessonTitle('Vocabulary Question Bank');
                                            setActiveUnitTitle('Vocabulary Question Bank');
                                          } else if (child.id === '10_lis_bank' || child.name?.toLowerCase()?.includes('lis') || child.displayName?.toLowerCase()?.includes('listening')) {
                                            setActiveUnitId('10_lis_bank');
                                            setActiveLessonTitle('Listening Question Bank');
                                            setActiveUnitTitle('Listening Question Bank');
                                          } else if (child.id === '10_rd_bank' || child.name?.toLowerCase()?.includes('rd_bank') || child.displayName?.toLowerCase()?.includes('reading')) {
                                            setActiveUnitId('10_rd_bank');
                                            setActiveLessonTitle('Reading Question Bank');
                                            setActiveUnitTitle('Reading Question Bank');
                                          } else if (child.id === '10_spk_tasks' || child.name?.toLowerCase()?.includes('spk_task') || child.displayName?.toLowerCase()?.includes('speaking')) {
                                            setActiveUnitId('10_spk_tasks');
                                            setActiveLessonTitle('Speaking Assessment Tasks');
                                            setActiveUnitTitle('Speaking Assessment Tasks');
                                          } else if (child.id === '10_wr_tasks' || child.name?.toLowerCase()?.includes('wr_task') || child.displayName?.toLowerCase()?.includes('writing')) {
                                            setActiveUnitId('10_wr_tasks');
                                            setActiveLessonTitle('Writing Assessment Tasks');
                                            setActiveUnitTitle('Writing Assessment Tasks');
                                          } else if (child.id === '10_attempt_history' || child.name?.toLowerCase()?.includes('attempt_history') || child.displayName?.toLowerCase()?.includes('attempt history')) {
                                            setActiveUnitId('10_attempt_history');
                                            setActiveLessonTitle('Attempt History');
                                            setActiveUnitTitle('Grammar & Test Bank — Attempt History');
                                          } else {
                                            setActiveUnitId(child.id);
                                            setActiveLessonTitle(child.displayName || child.name);
                                            setActiveUnitTitle(child.displayName || child.name);
                                            setTenseMode('quiz');
                                          }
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
                                      className={`shrink-0 flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-all shadow-card ${!isChildUnlocked
                                        ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                                        : isChildDone
                                          ? 'border border-student-primary bg-student-soft text-student-primary hover:bg-student-primary hover:text-white'
                                          : 'bg-student-primary text-white hover:bg-student-primary-hover'
                                        }`}
                                    >
                                      {!isChildUnlocked ? (
                                        <>
                                          <Lock className="h-3 w-3" />
                                          <span>Locked</span>
                                        </>
                                      ) : (
                                        <>
                                          <span>{isChildDone ? 'Re-attempt' : 'Open'}</span>
                                          <ArrowRight className="h-3 w-3" />
                                        </>
                                      )}
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    }

                    // Direct lesson or exercise item (e.g. Pre_A1 Stories, Reading, A2, Pronunciation, Grammar bank)
                    const isPreA1Story =
                      currentSpace.id === 'pre_a1' &&
                      (unit.action?.type === 'story_reading' ||
                        unit.id.startsWith('story_') ||
                        PRE_A1_STORIES.some((s) => unit.name.toLowerCase().includes(s.id.split('_')[0] ?? '')));

                    const matchedStory = isPreA1Story
                      ? PRE_A1_STORIES.find(
                        (s) =>
                          unit.action?.storyId === s.id ||
                          unit.id === `story_${s.id}` ||
                          unit.name.toLowerCase().includes(s.id.split('_')[0] ?? '')
                      )
                      : null;

                    const isPreA1Sentences =
                      currentSpace.id === 'pre_a1' &&
                      (unit.id === '01_pt_reading' || unit.action?.type === 'sentence_reading');

                    const isSentencesDone = isPreA1Sentences
                      ? completedStories.includes('01_pt_reading') ||
                      completedStories.includes('sentence_reading') ||
                      studentAttempts.some(
                        (a) =>
                          a.spaceId === 'pre_a1' &&
                          (a.attemptId.startsWith('01_pt_reading_') ||
                            a.topicName.toLowerCase().includes('60 progressive'))
                      )
                      : false;

                    const sentencesAttempt = isPreA1Sentences
                      ? studentAttempts.find(
                        (a) =>
                          a.spaceId === 'pre_a1' &&
                          (a.attemptId.startsWith('01_pt_reading_') ||
                            a.topicName.toLowerCase().includes('60 progressive'))
                      )
                      : null;

                    const isTrackedLevel =
                      currentSpace.id === '03_level_a2_elementary' ||
                      currentSpace.sidebarLabel === 'Level_A2_Elementary' ||
                      currentSpace.id === '04_level_b1_intermediate' ||
                      currentSpace.sidebarLabel === 'Level_B1_Intermediate' ||
                      currentSpace.id === '05_level_b2_upper_intermediate' ||
                      currentSpace.sidebarLabel === 'Level_B2_Upper_Inter.' ||
                      currentSpace.sidebarLabel === 'Level_B2_Upper_Intermediate' ||
                      currentSpace.id === '06_level_c1_advanced' ||
                      currentSpace.sidebarLabel === 'Level_C1_Advanced' ||
                      currentSpace.id === '09_reading_and_listening_lab' ||
                      currentSpace.sidebarLabel === 'Reading_Listening_Lab';

                    const isTrackedUnitDone =
                      isTrackedLevel &&
                      (completedStories.includes(unit.id) ||
                        completedStories.includes(`lesson_${unit.id}`));

                    const trackedUnitLabel = (unit.displayName || unit.name).toLowerCase();
                    const trackedUnitAttempt = isTrackedUnitDone
                      ? studentAttempts.find(
                        (a) =>
                          (a.spaceId === currentSpace.id || a.spaceId === currentSpace.slug) &&
                          (a.unitName.toLowerCase() === trackedUnitLabel ||
                            a.unitName.toLowerCase().includes(trackedUnitLabel) ||
                            trackedUnitLabel.includes(a.unitName.toLowerCase()))
                      )
                      : null;

                    const isStoryDone =
                      (isPreA1Story && matchedStory
                        ? completedStories.includes(matchedStory.id) ||
                        completedStories.includes(`story_${matchedStory.id}`) ||
                        completedStories.includes(unit.id) ||
                        studentAttempts.some(
                          (a) =>
                            a.spaceId === 'pre_a1' &&
                            (a.attemptId.includes(matchedStory.id) ||
                              a.topicName.toLowerCase().includes(matchedStory.title.toLowerCase()) ||
                              a.unitName.toLowerCase().includes(matchedStory.title.toLowerCase()))
                        )
                        : false) || isSentencesDone || isTrackedUnitDone;

                    const storyAttempt =
                      (isPreA1Story && matchedStory
                        ? studentAttempts.find(
                          (a) =>
                            a.spaceId === 'pre_a1' &&
                            (a.attemptId.includes(matchedStory.id) ||
                              a.topicName.toLowerCase().includes(matchedStory.title.toLowerCase()) ||
                              a.unitName.toLowerCase().includes(matchedStory.title.toLowerCase()))
                        )
                        : null) || sentencesAttempt || trackedUnitAttempt;

                    const isUnitUnlocked = unitProg ? unitProg.unlocked : true;
                    const isUnitDone = isUnitUnlocked && (isStoryDone || Boolean(unitProg?.done));

                    return (
                      <div
                        key={unit.id}
                        className={`flex items-center justify-between rounded-xl border p-4 transition-all ${!isUnitUnlocked
                          ? 'border-slate-200 bg-slate-50/75 opacity-75'
                          : 'border-student-border bg-white hover:border-student-primary/60 hover:shadow-card'
                          }`}
                      >
                        <div className="space-y-1 pr-4">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${unit.type === 'exercise'
                                ? 'bg-amber-100 text-amber-800'
                                : unit.type === 'resource'
                                  ? 'bg-slate-100 text-slate-700'
                                  : 'bg-student-soft text-student-primary'
                                }`}
                            >
                              {unit.type}
                            </span>
                            <h4 className={`text-sm font-bold ${!isUnitUnlocked ? 'text-slate-500' : 'text-student-ink'}`}>
                              {unit.displayName || unit.name}
                            </h4>
                            {unit.id === '10_attempt_history' && (
                              <span className="inline-flex items-center gap-1 rounded-md bg-student-soft border border-student-primary/30 px-2 py-0.5 text-[11px] font-bold text-student-primary">
                                {studentAttempts.filter(isWrittenTaskSubmission).length} writing tasks stored
                              </span>
                            )}
                            {!isUnitUnlocked ? (
                              <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 border border-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-500">
                                <Lock className="h-3 w-3" />
                                Locked
                              </span>
                            ) : isUnitDone ? (
                              <span className="inline-flex items-center gap-1 rounded-md bg-student-soft border border-student-border px-2 py-0.5 text-[11px] font-bold text-student-primary">
                                <CheckCircle2 className="h-3 w-3" />
                                Done
                              </span>
                            ) : null}
                          </div>
                          {!isUnitUnlocked && unitProg?.lockedReason ? (
                            <p className="text-xs text-slate-500">
                              {unitProg.lockedReason}
                            </p>
                          ) : unit.description ? (
                            <p className="text-xs text-student-muted line-clamp-2">
                              {unit.description}
                            </p>
                          ) : null}
                        </div>

                        <button
                          type="button"
                          disabled={!isUnitUnlocked}
                          onClick={() => {
                            if (!isUnitUnlocked) return;
                            setActiveLessonTitle(unit.displayName || unit.name);
                            setActiveUnitTitle(unit.displayName || unit.name);
                            setActiveUnitId(unit.id);
                            if (unit.id === 'b2_u01_presentations' || unit.name.toLowerCase().includes('presentation') || (unit.displayName && unit.displayName.toLowerCase().includes('presentation'))) {
                              setActiveLessonTitle('Presentations');
                              setActiveUnitTitle('Presentations');
                              setActiveUnitId('b2_u01_presentations');
                            }
                            if (unit.id === 'b2_u02_grammar' || unit.name.toLowerCase().includes('grammar') || unit.name.toLowerCase().includes('grammer') || (unit.displayName && (unit.displayName.toLowerCase().includes('grammar') || unit.displayName.toLowerCase().includes('grammer')))) {
                              setActiveLessonTitle('Grammar');
                              setActiveUnitTitle('Grammar');
                              setActiveUnitId('b2_u02_grammar');
                            }
                            if (unit.id === 'b2_u03_authentic_listening' || unit.name.toLowerCase().includes('authentic') || (unit.displayName && unit.displayName.toLowerCase().includes('authentic'))) {
                              setActiveLessonTitle('Authentic Listening');
                              setActiveUnitTitle('Authentic Listening');
                              setActiveUnitId('b2_u03_authentic_listening');
                            }
                            if (unit.id === 'b2_u04_critical_reading' || unit.name.toLowerCase().includes('critical') || (unit.displayName && unit.displayName.toLowerCase().includes('critical'))) {
                              setActiveLessonTitle('Critical Reading');
                              setActiveUnitTitle('Critical Reading');
                              setActiveUnitId('b2_u04_critical_reading');
                            }
                            if (unit.id === 'b2_u05_formal_writing' || unit.name.toLowerCase().includes('formal') || (unit.displayName && unit.displayName.toLowerCase().includes('formal'))) {
                              setActiveLessonTitle('Formal Writing');
                              setActiveUnitTitle('Formal Writing');
                              setActiveUnitId('b2_u05_formal_writing');
                            }
                            if (unit.id === 'b2_u06_connected_speech' || unit.name.toLowerCase().includes('connected') || (unit.displayName && unit.displayName.toLowerCase().includes('connected'))) {
                              setActiveLessonTitle('Connected Speech');
                              setActiveUnitTitle('Connected Speech');
                              setActiveUnitId('b2_u06_connected_speech');
                            }
                            if (unit.id === 'c1_u01_prof_comm' || unit.name.toLowerCase().includes('prof') || (unit.displayName && unit.displayName.toLowerCase().includes('prof'))) {
                              setActiveLessonTitle('Professional Communication');
                              setActiveUnitTitle('Professional Communication');
                              setActiveUnitId('c1_u01_prof_comm');
                            }
                            if (unit.id === 'c1_u02_adv_vocab' || unit.name.toLowerCase().includes('vocab') || (unit.displayName && unit.displayName.toLowerCase().includes('vocab'))) {
                              setActiveLessonTitle('Advanced Vocabulary');
                              setActiveUnitTitle('Advanced Vocabulary');
                              setActiveUnitId('c1_u02_adv_vocab');
                            }
                            if (unit.id === 'c1_u03_adv_listening_reading' || (unit.name.toLowerCase().includes('listening') && unit.name.toLowerCase().includes('reading')) || (unit.displayName && unit.displayName.toLowerCase().includes('listening') && unit.displayName.toLowerCase().includes('reading'))) {
                              setActiveLessonTitle('Advanced Listening and Reading');
                              setActiveUnitTitle('Advanced Listening and Reading');
                              setActiveUnitId('c1_u03_adv_listening_reading');
                            }
                            if (unit.id === 'c1_u04_reports_proposals' || unit.name.toLowerCase().includes('report') || unit.name.toLowerCase().includes('proposal') || (unit.displayName && (unit.displayName.toLowerCase().includes('report') || unit.displayName.toLowerCase().includes('proposal')))) {
                              setActiveLessonTitle('Reports and Proposals');
                              setActiveUnitTitle('Reports and Proposals');
                              setActiveUnitId('c1_u04_reports_proposals');
                            }
                            if (unit.id === 'c1_u05_negotiation_debate' || unit.name.toLowerCase().includes('negotiat') || (unit.displayName && unit.displayName.toLowerCase().includes('negotiat'))) {
                              setActiveLessonTitle('Negotiation Skills');
                              setActiveUnitTitle('Negotiation Skills');
                              setActiveUnitId('c1_u05_negotiation_debate');
                            }
                            if (unit.id === 'c1_u06_intonation' || unit.name.toLowerCase().includes('intonation') || (unit.displayName && unit.displayName.toLowerCase().includes('intonation'))) {
                              setActiveLessonTitle('Intonation');
                              setActiveUnitTitle('Intonation');
                              setActiveUnitId('c1_u06_intonation');
                            }
                            if (
                              unit.id === '08_jokes' ||
                              unit.id?.includes('joke') ||
                              unit.name.toLowerCase().includes('joke') ||
                              (unit.displayName && unit.displayName.toLowerCase().includes('joke'))
                            ) {
                              setActiveLessonTitle('Jokes');
                              setActiveUnitTitle('Jokes');
                              setActiveUnitId('08_jokes');
                            }
                            if (
                              unit.id === '08_poems' ||
                              unit.id?.includes('poem') ||
                              unit.name.toLowerCase().includes('poem') ||
                              (unit.displayName && unit.displayName.toLowerCase().includes('poem'))
                            ) {
                              setActiveLessonTitle('Poems');
                              setActiveUnitTitle('Poems');
                              setActiveUnitId('08_poems');
                            }
                            if (unit.id === 'b2_u07_debates' || unit.name.toLowerCase().includes('debate') || (unit.displayName && unit.displayName.toLowerCase().includes('debate'))) {
                              setActiveLessonTitle('Debates and Discussions');
                              setActiveUnitTitle('Debates and Discussions');
                              setActiveUnitId('b2_u07_debates');
                            }
                            if (unit.id === 'b1_u07_stress_rhythm' || unit.name.toLowerCase().includes('stress') || (unit.displayName && unit.displayName.toLowerCase().includes('stress')) || unit.name.toLowerCase().includes('rhythm') || (unit.displayName && unit.displayName.toLowerCase().includes('rhythm'))) {
                              setActiveLessonTitle('Stress and Rhythm');
                              setActiveUnitTitle('Stress and Rhythm');
                              setActiveUnitId('b1_u07_stress_rhythm');
                            }
                            if (unit.id === 'b1_u06_essay_writing' || unit.name.toLowerCase().includes('essay') || (unit.displayName && unit.displayName.toLowerCase().includes('essay'))) {
                              setActiveLessonTitle('Essay Writing');
                              setActiveUnitTitle('Essay Writing');
                              setActiveUnitId('b1_u06_essay_writing');
                            }
                            if (
                              unit.id === 'b1_u05_reading_comp' ||
                              (!unit.id?.startsWith('b2_') &&
                                !unit.id?.startsWith('c1_') &&
                                !unit.id?.startsWith('a2_') &&
                                (unit.name.toLowerCase().includes('reading_comp') ||
                                  (unit.displayName &&
                                    unit.displayName.toLowerCase().includes('reading comprehension'))))
                            ) {
                              setActiveLessonTitle('Reading Comprehension');
                              setActiveUnitTitle('Reading Comprehension');
                              setActiveUnitId('b1_u05_reading_comp');
                            }
                            if (unit.id === 'b1_u04_interviews_listening' || unit.name.toLowerCase().includes('interview') || (unit.displayName && unit.displayName.toLowerCase().includes('interview'))) {
                              setActiveLessonTitle('Interviews and Listening');
                              setActiveUnitTitle('Interviews and Listening');
                              setActiveUnitId('b1_u04_interviews_listening');
                            }
                            if (unit.id === 'b1_u03_group_discussion' || unit.name.toLowerCase().includes('group_discussion') || unit.name.toLowerCase().includes('discussion') || (unit.displayName && unit.displayName.toLowerCase().includes('discussion'))) {
                              setActiveLessonTitle('Group Discussion');
                              setActiveUnitTitle('Group Discussion');
                              setActiveUnitId('b1_u03_group_discussion');
                            }
                            if (unit.id === 'b1_u01_narration' || unit.name.toLowerCase().includes('narration') || (unit.displayName && unit.displayName.toLowerCase().includes('narration')) || unit.name.toLowerCase().includes('experiences') || (unit.displayName && unit.displayName.toLowerCase().includes('experiences'))) {
                              setActiveLessonTitle('Narration and Experiences');
                              setActiveUnitTitle('Narration and Experiences');
                              setActiveUnitId('b1_u01_narration');
                            }
                            if (unit.id === 'a2_u08_revision_assessment' || unit.name.toLowerCase().includes('revision') || (unit.displayName && unit.displayName.toLowerCase().includes('revision')) || (currentSpace.id === '03_level_a2_elementary' && unit.action?.type === 'writing_unit')) {
                              setActiveLessonTitle('Revision And Assessment');
                              setActiveUnitTitle('Revision And Assessment');
                              setActiveUnitId('a2_u08_revision_assessment');
                            }
                            if (unit.id === 'a2_u07_paragraph_writing' || unit.name.toLowerCase().includes('paragraph') || (unit.displayName && unit.displayName.toLowerCase().includes('paragraph'))) {
                              setActiveLessonTitle('Paragraph Writing');
                              setActiveUnitTitle('Paragraph Writing');
                              setActiveUnitId('a2_u07_paragraph_writing');
                            }
                            if (unit.id === 'a2_u06_listening_reading' || unit.name.toLowerCase().includes('listening_and_reading') || (unit.displayName && unit.displayName.toLowerCase().includes('listening and reading')) || unit.name.toLowerCase().includes('listening & reading') || (unit.displayName && unit.displayName.toLowerCase().includes('listening & reading'))) {
                              setActiveLessonTitle('Listening and Reading');
                              setActiveUnitTitle('Listening and Reading');
                              setActiveUnitId('a2_u06_listening_reading');
                            }
                            if (unit.id === 'a2_u05_conversation_roleplay' || unit.name.toLowerCase().includes('conversation') || (unit.displayName && unit.displayName.toLowerCase().includes('conversation')) || unit.name.toLowerCase().includes('roleplay') || (unit.displayName && unit.displayName.toLowerCase().includes('roleplay'))) {
                              setActiveLessonTitle('Conversation and Roleplay');
                              setActiveUnitTitle('Conversation and Roleplay');
                              setActiveUnitId('a2_u05_conversation_roleplay');
                            }
                            if (unit.id === 'a2_u04_shopping_travel' || unit.name.toLowerCase().includes('shopping') || (unit.displayName && unit.displayName.toLowerCase().includes('shopping')) || unit.name.toLowerCase().includes('travel') || (unit.displayName && unit.displayName.toLowerCase().includes('travel'))) {
                              setActiveLessonTitle('Shopping and Travel');
                              setActiveUnitTitle('Shopping and Travel');
                              setActiveUnitId('a2_u04_shopping_travel');
                            }
                            if (unit.id === 'a2_u03_describing_people' || unit.name.toLowerCase().includes('describing') || (unit.displayName && unit.displayName.toLowerCase().includes('describing'))) {
                              setActiveLessonTitle('Describing People and Places');
                              setActiveUnitTitle('Describing People and Places');
                              setActiveUnitId('a2_u03_describing_people');
                            }
                            if (unit.id === 'a2_u02_tenses_grammar' || unit.name.toLowerCase().includes('tense') || (unit.displayName && unit.displayName.toLowerCase().includes('tense'))) {
                              setActiveLessonTitle('Tenses and Grammar');
                              setActiveUnitTitle('Tenses and Grammar');
                              setActiveUnitId('a2_u02_tenses_grammar');
                            }
                            if (unit.id === 'a2_verb_and_its_forms' || unit.name.toLowerCase().includes('verb') || (unit.displayName && unit.displayName.toLowerCase().includes('verb'))) {
                              setActiveLessonTitle('Verb and Its Forms');
                              setActiveUnitTitle('Verb and Its Forms');
                              setActiveUnitId('a2_verb_and_its_forms');
                            }
                            if (unit.id === 'a2_u01_daily_routines' || unit.name.toLowerCase().includes('daily') || (unit.displayName && unit.displayName.toLowerCase().includes('daily'))) {
                              setActiveLessonTitle('Daily Routines');
                              setActiveUnitTitle('Daily Routines');
                              setActiveUnitId('a2_u01_daily_routines');
                            }
                            if (unit.id === 'a1_u06' || unit.name?.toLowerCase()?.includes('first_conversations') || unit.displayName?.toLowerCase()?.includes('first conversations')) {
                              setActiveUnitId('a1_u06_self_intro');
                              setActiveLessonTitle('Self Introduction');
                              setActiveUnitTitle('First Conversations');
                            }
                            if (currentSpace.id === 'pre_a1') {
                              if (unit.id === '01_pt_reading') {
                                setPreA1Mode('sentences');
                                if (isUnitDone || preA1QuizSubmitted) {
                                  setPreA1LevelIdx(0);
                                  setPreA1SentenceIdx(0);
                                  setPreA1SentenceAnswers({});
                                  setPreA1SelectedOption(null);
                                  setPreA1Checked(false);
                                  setPreA1QuizSubmitted(false);
                                }
                                preA1SentencesStartRef.current = Date.now();
                              } else {
                                setPreA1Mode('story');
                                const matchStoryIdx = PRE_A1_STORIES.findIndex((s) =>
                                  unit.name.toLowerCase().includes(s.id.split('_')[0] ?? '')
                                );
                                const resolvedIdx = matchStoryIdx >= 0 ? matchStoryIdx : 0;
                                const isSameInProgressStory =
                                  resolvedIdx === selectedStoryIdx && !isUnitDone && !storyQuizSubmitted;
                                if (!isSameInProgressStory) {
                                  setStoryQuizIdx(0);
                                  setStoryQuizAnswers({});
                                  setStoryQuizSubmitted(false);
                                }
                                setSelectedStoryIdx(resolvedIdx);
                              }
                            }
                            if (currentSpace.id === '02_level_a1_foundation' || currentSpace.sidebarLabel === 'Level_A1_Foundation' || currentSpace.slug === 'level_a1_foundation') {
                              if (
                                unit.id === 'a1_u04_articles' ||
                                unit.name?.toLowerCase()?.includes('article') ||
                                unit.displayName?.toLowerCase()?.includes('article') ||
                                unit.name?.toLowerCase()?.includes('a_an_the') ||
                                unit.displayName?.toLowerCase()?.includes('a an the')
                              ) {
                                setActiveUnitId('a1_u04_articles');
                                setActiveLessonTitle('Articles A An The');
                                setActiveUnitTitle('Building First Sentences');
                              } else if (
                                unit.id === 'a1_u04_demonstratives' ||
                                unit.name?.toLowerCase()?.includes('demonstrative') ||
                                unit.displayName?.toLowerCase()?.includes('this that') ||
                                unit.name?.toLowerCase()?.includes('this_that') ||
                                unit.name?.toLowerCase()?.includes('this that')
                              ) {
                                setActiveUnitId('a1_u04_demonstratives');
                                setActiveLessonTitle('This That These Those');
                                setActiveUnitTitle('Building First Sentences');
                              } else if (
                                unit.id === 'a1_u10_short_messages' ||
                                unit.name?.toLowerCase()?.includes('short_messages') ||
                                unit.displayName?.toLowerCase()?.includes('short messages')
                              ) {
                                setActiveUnitId('a1_u10_short_messages');
                                setActiveLessonTitle('Short Messages');
                                setActiveUnitTitle('Basic Writing');
                              } else if (
                                unit.id === 'a1_u10_letter_writing' ||
                                unit.name?.toLowerCase()?.includes('letter_writing') ||
                                unit.displayName?.toLowerCase()?.includes('letter writing')
                              ) {
                                setActiveUnitId('a1_u10_letter_writing');
                                setActiveLessonTitle('Letter Writing Practice');
                                setActiveUnitTitle('Basic Writing');
                              } else if (
                                unit.id === 'a1_u10_sentence_writing' ||
                                unit.name?.toLowerCase()?.includes('sentence_writing') ||
                                unit.displayName?.toLowerCase()?.includes('sentence writing')
                              ) {
                                setActiveUnitId('a1_u10_sentence_writing');
                                setActiveLessonTitle('Sentence Writing');
                                setActiveUnitTitle('Basic Writing');
                              } else if (
                                unit.id === 'a1_u05_asking_info' ||
                                unit.name?.toLowerCase()?.includes('asking_for_information') ||
                                unit.displayName?.toLowerCase()?.includes('asking for information')
                              ) {
                                setActiveUnitId('a1_u05_asking_info');
                                setActiveLessonTitle('Asking For Information');
                                setActiveUnitTitle('Questions And Answers');
                              } else if (
                                unit.id === 'a1_u05_yes_no_questions' ||
                                unit.name?.toLowerCase()?.includes('yes_and_no_questions') ||
                                unit.displayName?.toLowerCase()?.includes('yes and no questions')
                              ) {
                                setActiveUnitId('a1_u05_yes_no_questions');
                                setActiveLessonTitle('Yes And No Questions');
                                setActiveUnitTitle('Questions And Answers');
                              } else if (
                                unit.id === 'a1_u05_what_who_where' ||
                                unit.name?.toLowerCase()?.includes('what_who_where') ||
                                unit.displayName?.toLowerCase()?.includes('what who where')
                              ) {
                                setActiveUnitId('a1_u05_what_who_where');
                                setActiveLessonTitle('What Who Where');
                                setActiveUnitTitle('Questions And Answers');
                              } else if (
                                unit.id === 'a1_u07_grammar_practice' ||
                                unit.name?.toLowerCase()?.includes('grammar_practice') ||
                                unit.displayName?.toLowerCase()?.includes('grammar practice')
                              ) {
                                setActiveUnitId('a1_u07_grammar_practice');
                                setActiveLessonTitle('Grammar Practice');
                                setActiveUnitTitle('Daily Life And Basic Grammar');
                              } else if (
                                unit.id === 'a1_u07_prep_place' ||
                                unit.name?.toLowerCase()?.includes('prepositions_of_place') ||
                                unit.displayName?.toLowerCase()?.includes('prepositions of place')
                              ) {
                                setActiveUnitId('a1_u07_prep_place');
                                setActiveLessonTitle('Prepositions Of Place');
                                setActiveUnitTitle('Daily Life And Basic Grammar');
                              } else if (
                                unit.id === 'a1_u07_basic_adjectives' ||
                                unit.name?.toLowerCase()?.includes('basic_adjectives') ||
                                unit.displayName?.toLowerCase()?.includes('basic adjectives')
                              ) {
                                setActiveUnitId('a1_u07_basic_adjectives');
                                setActiveLessonTitle('Basic Adjectives');
                                setActiveUnitTitle('Daily Life And Basic Grammar');
                              } else if (
                                unit.id === 'a1_u07_singular_plural' ||
                                unit.name?.toLowerCase()?.includes('singular_and_plural') ||
                                unit.displayName?.toLowerCase()?.includes('singular and plural')
                              ) {
                                setActiveUnitId('a1_u07_singular_plural');
                                setActiveLessonTitle('Singular And Plural Nouns');
                                setActiveUnitTitle('Daily Life And Basic Grammar');
                              } else if (
                                unit.id === 'a1_u07_there_is_are' ||
                                unit.name?.toLowerCase()?.includes('there_is_and_there_are') ||
                                unit.displayName?.toLowerCase()?.includes('there is and there are')
                              ) {
                                setActiveUnitId('a1_u07_there_is_are');
                                setActiveLessonTitle('There Is And There Are');
                                setActiveUnitTitle('Daily Life And Basic Grammar');
                              } else if (
                                unit.id === 'a1_u07_have_has' ||
                                unit.name?.toLowerCase()?.includes('have_and_has') ||
                                unit.displayName?.toLowerCase()?.includes('have and has')
                              ) {
                                setActiveUnitId('a1_u07_have_has');
                                setActiveLessonTitle('Have And Has');
                                setActiveUnitTitle('Daily Life And Basic Grammar');
                              } else if (
                                unit.id === 'a1_u04_am_is_are' ||
                                unit.name?.toLowerCase()?.includes('am_is_are') ||
                                unit.displayName?.toLowerCase()?.includes('am is are') ||
                                unit.name?.toLowerCase()?.includes('am is are')
                              ) {
                                setActiveUnitId('a1_u04_am_is_are');
                                setActiveLessonTitle('Am Is Are');
                                setActiveUnitTitle('Building First Sentences');
                              } else if (
                                unit.id === 'a1_u04_subject_pronouns' ||
                                unit.id === 'a1_u04_sp_singular' ||
                                unit.id === 'a1_u04_sp_plural' ||
                                unit.name?.toLowerCase()?.includes('pronoun') ||
                                unit.displayName?.toLowerCase()?.includes('pronoun')
                              ) {
                                setActiveUnitId('a1_u04_subject_pronouns');
                                setActiveLessonTitle('Subject Pronouns');
                                setActiveUnitTitle('Building First Sentences');
                              } else if (unit.id === 'a1_u02_interactive_exercises' || unit.name?.toLowerCase()?.includes('interactive') || unit.displayName?.toLowerCase()?.includes('interactive')) {
                                setActiveUnitId('a1_u02_interactive_exercises');
                                setActiveLessonTitle('Interactive Exercises');
                                setActiveUnitTitle('Phonic And First words');
                              } else if (unit.id === 'a1_u02_listening_practice' || unit.name?.toLowerCase()?.includes('listening_practice') || unit.displayName?.toLowerCase()?.includes('listening practice')) {
                                setActiveUnitId('a1_u02_listening_practice');
                                setActiveLessonTitle('Listening Practice');
                                setActiveUnitTitle('Phonic And First words');
                              } else if (unit.id === 'a1_u02_picture_word_matching' || unit.name?.toLowerCase()?.includes('picture') || unit.displayName?.toLowerCase()?.includes('picture')) {
                                setActiveUnitId('a1_u02_picture_word_matching');
                                setActiveLessonTitle('Picture And Word Matching');
                                setActiveUnitTitle('Phonic And First words');
                              } else if (unit.id === 'a1_u02_word_recognition' || unit.name?.toLowerCase()?.includes('word_recognition') || unit.displayName?.toLowerCase()?.includes('word recognition')) {
                                setActiveUnitId('a1_u02_word_recognition');
                                setActiveLessonTitle('Word Recognition');
                                setActiveUnitTitle('Phonic And First words');
                              } else if (unit.id === 'a1_u02_simple_word_reading' || unit.name?.toLowerCase()?.includes('simple_word') || unit.displayName?.toLowerCase()?.includes('simple word')) {
                                setActiveUnitId('a1_u02_simple_word_reading');
                                setActiveLessonTitle('Simple Word Reading');
                                setActiveUnitTitle('Phonic And First words');
                              } else if (unit.id === 'a1_u01_basic_phonics' || unit.name?.toLowerCase()?.includes('phonics') || unit.displayName?.toLowerCase()?.includes('phonics')) {
                                setActiveUnitId('a1_u01_basic_phonics');
                                setActiveLessonTitle('Basic Phonics');
                                setActiveUnitTitle('Alphabet and Basic Sounds');
                              } else if (unit.id === 'a1_u01_vowels_consonants' || unit.name?.toLowerCase()?.includes('vowels') || unit.displayName?.toLowerCase()?.includes('vowels')) {
                                setActiveUnitId('a1_u01_vowels_consonants');
                                setActiveLessonTitle('Vowels and Consonants');
                                setActiveUnitTitle('Alphabet and Basic Sounds');
                              } else if (unit.id === 'a1_u01_letter_names_sounds' || unit.name?.toLowerCase()?.includes('letter_names') || unit.displayName?.toLowerCase()?.includes('letter names')) {
                                setActiveUnitId('a1_u01_letter_names_sounds');
                                setActiveLessonTitle('Letter Names and Letter Sounds');
                                setActiveUnitTitle('Alphabet and Basic Sounds');
                              } else {
                                setActiveUnitId('a1_u01_uppercase_lowercase');
                                setActiveLessonTitle('Uppercase and Lowercase');
                                setActiveUnitTitle('Alphabet and Basic Sounds');
                              }
                            }
                            if (currentSpace.id === '10_grammar_and_test_bank') {
                              if (unit.id === '10_vocab_bank' || unit.name?.toLowerCase()?.includes('vocab') || unit.displayName?.toLowerCase()?.includes('vocab')) {
                                setActiveUnitId('10_vocab_bank');
                                setActiveLessonTitle('Vocabulary Question Bank');
                                setActiveUnitTitle('Vocabulary Question Bank');
                              } else if (unit.id === '10_lis_bank' || unit.name?.toLowerCase()?.includes('lis') || unit.displayName?.toLowerCase()?.includes('listening')) {
                                setActiveUnitId('10_lis_bank');
                                setActiveLessonTitle('Listening Question Bank');
                                setActiveUnitTitle('Listening Question Bank');
                              } else if (unit.id === '10_rd_bank' || unit.name?.toLowerCase()?.includes('rd_bank') || unit.displayName?.toLowerCase()?.includes('reading')) {
                                setActiveUnitId('10_rd_bank');
                                setActiveLessonTitle('Reading Question Bank');
                                setActiveUnitTitle('Reading Question Bank');
                              } else if (unit.id === '10_spk_tasks' || unit.name?.toLowerCase()?.includes('spk_task') || unit.displayName?.toLowerCase()?.includes('speaking')) {
                                setActiveUnitId('10_spk_tasks');
                                setActiveLessonTitle('Speaking Assessment Tasks');
                                setActiveUnitTitle('Speaking Assessment Tasks');
                              } else if (unit.id === '10_wr_tasks' || unit.name?.toLowerCase()?.includes('wr_task') || unit.displayName?.toLowerCase()?.includes('writing')) {
                                setActiveUnitId('10_wr_tasks');
                                setActiveLessonTitle('Writing Assessment Tasks');
                                setActiveUnitTitle('Writing Assessment Tasks');
                              } else if (unit.id === '10_attempt_history' || unit.name?.toLowerCase()?.includes('attempt_history') || unit.displayName?.toLowerCase()?.includes('attempt history')) {
                                setActiveUnitId('10_attempt_history');
                                setActiveLessonTitle('Attempt History');
                                setActiveUnitTitle('Grammar & Test Bank — Attempt History');
                              } else {
                                setActiveUnitId(unit.id);
                                setActiveLessonTitle(unit.displayName || unit.name);
                                setActiveUnitTitle(unit.displayName || unit.name);
                                setTenseMode('quiz');
                              }
                            }
                            if (currentSpace.id === '09_reading_and_listening_lab' || currentSpace.sidebarLabel === 'Reading_Listening_Lab') {
                              if (unit.id.includes('active_listening') || unit.name.toLowerCase().includes('active')) {
                                setRlLabMode('active_listening');
                                setActiveUnitId('09_active_listening');
                                setActiveLessonTitle('Active Listening');
                                setActiveUnitTitle('Active Listening');
                              } else {
                                setRlLabMode('read_up_speed_up');
                                setActiveUnitId('09_read_up_speed_up');
                                setActiveLessonTitle('Read Up Speed Up');
                                setActiveUnitTitle('Read Up Speed Up');
                              }
                            }
                            if (currentSpace.id === '07_pronunciation_lab' || currentSpace.sidebarLabel === 'Pronunciation_Lab' || currentSpace.slug === 'pronunciation_lab') {
                              if (unit.id.includes('chain') || unit.name.toLowerCase().includes('chain') || (unit.displayName && unit.displayName.toLowerCase().includes('chain'))) {
                                setActiveUnitId('07_back_chaining');
                                setActiveLessonTitle('Back Chaining');
                                setActiveUnitTitle('Back Chaining');
                              } else if (unit.id.includes('stress') || unit.name.toLowerCase().includes('stress') || (unit.displayName && unit.displayName.toLowerCase().includes('stress'))) {
                                setActiveUnitId('07_word_stress');
                                setActiveLessonTitle('Word And Phrasal Stress');
                                setActiveUnitTitle('Word And Phrasal Stress');
                              } else if (unit.id.includes('minimal') || unit.name.toLowerCase().includes('minimal') || (unit.displayName && unit.displayName.toLowerCase().includes('minimal'))) {
                                setActiveUnitId('07_minimal_pairs');
                                setActiveLessonTitle('Minimal Pairs');
                                setActiveUnitTitle('Minimal Pairs');
                              } else if (unit.id.includes('ipa') || unit.name.toLowerCase().includes('ipa') || (unit.displayName && unit.displayName.toLowerCase().includes('ipa')) || unit.id.includes('phonemic') || unit.name.toLowerCase().includes('phonemic')) {
                                setActiveUnitId('07_ipa_alphabet');
                                setActiveLessonTitle('IPA Phonemic Alphabet');
                                setActiveUnitTitle('IPA Phonemic Alphabet');
                              }
                            }
                            if (
                              currentSpace.id === '08_rhythm_from_rain_land' ||
                              currentSpace.sidebarLabel === 'Rhythm_Rain_Land' ||
                              currentSpace.slug === 'rhythm_from_rain_land' ||
                              currentSpace.displayName?.toLowerCase()?.includes('rhythm')
                            ) {
                              if (
                                unit.id.includes('joke') ||
                                unit.name.toLowerCase().includes('joke') ||
                                (unit.displayName && unit.displayName.toLowerCase().includes('joke'))
                              ) {
                                setActiveUnitId('08_jokes');
                                setActiveLessonTitle('Jokes');
                                setActiveUnitTitle('Jokes');
                              } else if (
                                unit.id.includes('poem') ||
                                unit.name.toLowerCase().includes('poem') ||
                                (unit.displayName && unit.displayName.toLowerCase().includes('poem'))
                              ) {
                                setActiveUnitId('08_poems');
                                setActiveLessonTitle('Poems');
                                setActiveUnitTitle('Poems');
                              }
                            }
                            setActiveTab('lesson');
                          }}
                          className={`shrink-0 flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all shadow-card ${!isUnitUnlocked
                            ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                            : isUnitDone
                              ? 'border-2 border-student-primary bg-student-soft text-student-primary hover:bg-student-primary hover:text-white'
                              : 'bg-student-primary text-white hover:bg-student-primary-hover'
                            }`}
                          title={
                            !isUnitUnlocked
                              ? unitProg?.lockedReason || 'Save & mark previous lesson as Done to unlock'
                              : isUnitDone
                                ? isPreA1Sentences
                                  ? 'Re-attempt 60 progressive sentences'
                                  : isTrackedUnitDone
                                    ? `Re-attempt ${unit.displayName || unit.name}`
                                    : 'Re-attempt this lesson'
                                : 'Start lesson'
                          }
                        >
                          {!isUnitUnlocked ? (
                            <>
                              <Lock className="h-3.5 w-3.5" />
                              <span>Locked</span>
                            </>
                          ) : isUnitDone ? (
                            <>
                              <RotateCcw className="h-3.5 w-3.5" />
                              <span>Re-attempt</span>
                            </>
                          ) : unit.id === '10_attempt_history' ? (
                            <>
                              <History className="h-3.5 w-3.5" />
                              <span>View History</span>
                            </>
                          ) : (
                            <>
                              <span>Start lesson</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </main>
        ) : activeTab === 'learning_path' ? (
          <LearningPathOverviewView
            selectedSpaceId={selectedSpaceId}
            activeUnitId={activeUnitId}
            completedStories={completedStories}
            studentAttempts={studentAttempts}
            dailyStudyLog={dailyStudyLog}
            extraActiveDates={combinedActiveDates}
            assignedTasks={sortedAssignedTasks}
            unseenNotificationCount={unseenAssignedCount}
            onMarkNotificationsSeen={markNotificationsSeen}
            onSelectCourseScope={(spaceId) => {
              setSelectedSpaceId(spaceId);
            }}
            onLaunchUnit={handleLaunchFromLearningPath}
            onOpenScorebook={() => {
              setSelectedSpaceId('13_scores_and_progress');
              setActiveTab('dashboard');
            }}
            onOpenAssignment={onOpenAssignment}
            onOpenAssignments={onOpenAssignments}
            onRefreshAssignments={refreshAssignedTasks}
          />
        ) : isBackChainingLesson ? (
          /* ── VIEW BC: PRONUNCIATION LAB - BACK CHAINING LESSON ── */
          <BackChainingLessonView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() => {
              pendingNextLessonRef.current = false;
              markA2LessonDoneAndExit(
                '07_back_chaining',
                'Back_Chaining',
                '07_pronunciation_lab',
                'Pronunciation_Lab'
              );
            }}
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                '07_back_chaining',
                'Back_Chaining',
                '07_pronunciation_lab',
                'Pronunciation_Lab'
              );
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isWordPhrasalStressLesson ? (
          /* ── VIEW WPS: PRONUNCIATION LAB - WORD AND PHRASAL STRESS LESSON ── */
          <WordPhrasalStressLessonView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() => {
              pendingNextLessonRef.current = false;
              markA2LessonDoneAndExit(
                '07_word_stress',
                'Word_And_Phrasal_Stress',
                '07_pronunciation_lab',
                'Pronunciation_Lab'
              );
            }}
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                '07_word_stress',
                'Word_And_Phrasal_Stress',
                '07_pronunciation_lab',
                'Pronunciation_Lab'
              );
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isMinimalPairsLesson ? (
          /* ── VIEW MP: PRONUNCIATION LAB - MINIMAL PAIRS LESSON ── */
          <MinimalPairsLessonView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() => {
              pendingNextLessonRef.current = false;
              markA2LessonDoneAndExit(
                '07_minimal_pairs',
                'Minimal_Pairs',
                '07_pronunciation_lab',
                'Pronunciation_Lab'
              );
            }}
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                '07_minimal_pairs',
                'Minimal_Pairs',
                '07_pronunciation_lab',
                'Pronunciation_Lab'
              );
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isIpaAlphabetLesson ? (
          /* ── VIEW IPA: PRONUNCIATION LAB - IPA PHONEMIC ALPHABET LESSON ── */
          <IpaPhonemicLessonView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() => {
              pendingNextLessonRef.current = false;
              markA2LessonDoneAndExit(
                '07_ipa_alphabet',
                'IPA_Phonemic_Alphabet',
                '07_pronunciation_lab',
                'Pronunciation_Lab'
              );
            }}
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                '07_ipa_alphabet',
                'IPA_Phonemic_Alphabet',
                '07_pronunciation_lab',
                'Pronunciation_Lab'
              );
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isRhythmJokesLesson ? (
          /* ── VIEW RJ: RHYTHM RAIN LAND - JOKES LESSON ── */
          <RhythmJokesLessonView
            key={`08_jokes_${lessonResetKey}`}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() => {
              pendingNextLessonRef.current = false;
              markA2LessonDoneAndExit(
                '08_jokes',
                'Jokes',
                '08_rhythm_from_rain_land',
                'Rhythm_Rain_Land'
              );
            }}
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                '08_jokes',
                'Jokes',
                '08_rhythm_from_rain_land',
                'Rhythm_Rain_Land'
              );
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isRhythmPoemsLesson ? (
          /* ── VIEW RP: RHYTHM RAIN LAND - POEMS LESSON ── */
          <RhythmPoemsLessonView
            key={`08_poems_${lessonResetKey}`}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() => {
              pendingNextLessonRef.current = false;
              markA2LessonDoneAndExit(
                '08_poems',
                'Poems',
                '08_rhythm_from_rain_land',
                'Rhythm_Rain_Land'
              );
            }}
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                '08_poems',
                'Poems',
                '08_rhythm_from_rain_land',
                'Rhythm_Rain_Land'
              );
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isB2PresentationLesson ? (
          /* ── VIEW B2: LEVEL B2 UPPER INTERMEDIATE - PRESENTATION LESSON ── */
          <PresentationLessonView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('b2_u01_presentations', 'Presentations')
            }
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                'b2_u01_presentations',
                'Presentations',
                '05_level_b2_upper_intermediate',
                'Grammer'
              );
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isB2GrammarLesson ? (
          /* ── VIEW B2G: LEVEL B2 UPPER INTERMEDIATE - GRAMMAR LESSON ── */
          <B2GrammarLessonView
            key={`b2_u02_grammar_${lessonResetKey}`}
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('b2_u02_grammar', 'Grammer', 'Grammar')
            }
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                'b2_u02_grammar',
                'Grammer',
                '05_level_b2_upper_intermediate',
                'Authentic_Listening'
              );
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isB2AuthenticListeningLesson ? (
          /* ── VIEW B2AL: LEVEL B2 UPPER INTERMEDIATE - AUTHENTIC LISTENING LESSON ── */
          <AuthenticListeningB2LessonView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('b2_u03_authentic_listening', 'Authentic_Listening')
            }
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isB2CriticalReadingLesson ? (
          /* ── VIEW B2CR: LEVEL B2 UPPER INTERMEDIATE - CRITICAL READING LESSON ── */
          <CriticalReadingB2LessonView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('b2_u04_critical_reading', 'Critical_Reading')
            }
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                'b2_u04_critical_reading',
                'Critical_Reading',
                '05_level_b2_upper_intermediate',
                'Formal_Writing'
              );
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isB2FormalWritingLesson ? (
          /* ── VIEW B2FW: LEVEL B2 UPPER INTERMEDIATE - FORMAL WRITING LESSON ── */
          <FormalWritingB2LessonView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('b2_u05_formal_writing', 'Formal_Writing')
            }
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                'b2_u05_formal_writing',
                'Formal_Writing',
                '05_level_b2_upper_intermediate',
                'Connected_Speech'
              );
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isB2ConnectedSpeechLesson ? (
          /* ── VIEW B2CS: LEVEL B2 UPPER INTERMEDIATE - CONNECTED SPEECH LESSON ── */
          <ConnectedSpeechB2LessonView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('b2_u06_connected_speech', 'Connected_Speech')
            }
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                'b2_u06_connected_speech',
                'Connected_Speech',
                '05_level_b2_upper_intermediate',
                'Debates_And_Discussions'
              );
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isB2DebatesLesson ? (
          /* ── VIEW B2DD: LEVEL B2 UPPER INTERMEDIATE - DEBATES AND DISCUSSIONS LESSON ── */
          <DebatesDiscussionsB2LessonView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('b2_u07_debates', 'Debates_And_Discussions')
            }
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                'b2_u07_debates',
                'Debates_And_Discussions',
                '06_level_c1_advanced',
                'Professional_Communication'
              );
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isC1ProfCommLesson ? (
          /* ── VIEW C1PC: LEVEL C1 ADVANCED - PROFESSIONAL COMMUNICATION LESSON ── */
          <ProfessionalCommC1LessonView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('c1_u01_prof_comm', 'Professional_Communication')
            }
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                'c1_u01_prof_comm',
                'Professional_Communication',
                '06_level_c1_advanced',
                'Advanced_Vocabulary'
              );
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isC1AdvListeningReadingLesson ? (
          /* ── VIEW C1ALR: LEVEL C1 ADVANCED - ADVANCED LISTENING AND READING LESSON ── */
          <AdvListeningReadingC1LessonView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('c1_u03_adv_listening_reading', 'Advanced_Listening_And_Reading')
            }
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isC1ReportsProposalsLesson ? (
          /* ── VIEW C1RP: LEVEL C1 ADVANCED - REPORTS AND PROPOSALS LESSON ── */
          <ReportsProposalsC1LessonView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('c1_u04_reports_proposals', 'Reports_And_Proposals')
            }
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isC1NegotiationDebateLesson ? (
          /* ── VIEW C1ND: LEVEL C1 ADVANCED - NEGOTIATION AND DEBATE LESSON ── */
          <NegotiationDebateC1LessonView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('c1_u05_negotiation_debate', 'Negotiation_And_Debate')
            }
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isC1IntonationLesson ? (
          /* ── VIEW C1IN: LEVEL C1 ADVANCED - INTONATION LESSON ── */
          <IntonationC1LessonView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('c1_u06_intonation', 'Intonation')
            }
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isC1AdvVocabLesson ? (
          /* ── VIEW C1AV: LEVEL C1 ADVANCED - ADVANCED VOCABULARY LESSON ── */
          <AdvVocabC1LessonView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('c1_u02_adv_vocab', 'Advanced_Vocabulary')
            }
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isB1StressRhythmLesson ? (
          /* ── VIEW 3F: LEVEL B1 INTERMEDIATE - STRESS AND RHYTHM LESSON ── */
          <StressRhythmLessonView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('b1_u07_stress_rhythm', 'Stress_And_Rhythm')
            }
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                'b1_u07_stress_rhythm',
                'Stress_And_Rhythm',
                '04_level_b1_intermediate',
                'B2_Vocabulary'
              );
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isB1EssayWritingLesson ? (
          /* ── VIEW 3E: LEVEL B1 INTERMEDIATE - ESSAY WRITING LESSON ── */
          <EssayWritingLessonView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('b1_u06_essay_writing', 'Essay_Writing')
            }
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                'b1_u06_essay_writing',
                'Essay_Writing',
                '04_level_b1_intermediate',
                'Stress_And_Rhythm'
              );
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isB1ReadingCompLesson ? (
          /* ── VIEW 3D: LEVEL B1 INTERMEDIATE - READING COMPREHENSION LESSON ── */
          <ReadingComprehensionB1LessonView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('b1_u05_reading_comp', 'Reading_Comprehension')
            }
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                'b1_u05_reading_comp',
                'Reading_Comprehension',
                '04_level_b1_intermediate',
                'Essay_Writing'
              );
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isB1InterviewLesson ? (
          /* ── VIEW 3C: LEVEL B1 INTERMEDIATE - INTERVIEWS AND LISTENING LESSON ── */
          <InterviewListeningLessonView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('b1_u04_interviews_listening', 'Interviews_And_Listening')
            }
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                'b1_u04_interviews_listening',
                'Interviews_And_Listening',
                '04_level_b1_intermediate',
                'Reading_Comprehension'
              );
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isB1GroupDiscussionLesson ? (
          /* ── VIEW 3B: LEVEL B1 INTERMEDIATE - GROUP DISCUSSION LESSON ── */
          <GroupDiscussionLessonView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('b1_u03_group_discussion', 'Group_Discussion')
            }
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isB1NarrationLesson ? (
          /* ── VIEW 3A: LEVEL B1 INTERMEDIATE - NARRATION AND EXPERIENCES LESSON ── */
          <NarrationExperiencesLessonView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('b1_u01_narration', 'Narration_And_Experiences')
            }
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                'b1_u01_narration',
                'Narration_And_Experiences',
                '04_level_b1_intermediate',
                'Group_Discussion'
              );
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isA2ParagraphWritingLesson ? (
          /* ── VIEW 2L: LEVEL A2 ELEMENTARY - PARAGRAPH WRITING LESSON ── */
          <ParagraphWritingLessonView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('a2_u07_paragraph_writing', 'Paragraph_Writing')
            }
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                'a2_u07_paragraph_writing',
                'Paragraph_Writing',
                '03_level_a2_elementary',
                'A2_Vocabulary'
              );
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isA2ListeningReadingLesson ? (
          /* ── VIEW 2K: LEVEL A2 ELEMENTARY - LISTENING AND READING LESSON ── */
          <ListeningReadingLessonView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('a2_u06_listening_reading', 'Listening_And_Reading')
            }
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                'a2_u06_listening_reading',
                'Listening_And_Reading',
                '03_level_a2_elementary',
                'A2_Vocabulary'
              );
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isA2ConversationRoleplayLesson ? (
          /* ── VIEW 2J: LEVEL A2 ELEMENTARY - CONVERSATION AND ROLEPLAY LESSON ── */
          <ConversationRoleplayLessonView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('a2_u05_conversation_roleplay', 'Conversation_And_Roleplay')
            }
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                'a2_u05_conversation_roleplay',
                'Conversation_And_Roleplay',
                '03_level_a2_elementary',
                'A2_Speaking'
              );
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isA2ShoppingTravelLesson ? (
          /* ── VIEW 2I: LEVEL A2 ELEMENTARY - SHOPPING AND TRAVEL LESSON ── */
          <ShoppingTravelLessonView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('a2_u04_shopping_travel', 'Shopping_And_Travel')
            }
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                'a2_u04_shopping_travel',
                'Shopping_And_Travel',
                '03_level_a2_elementary',
                'A2_Vocabulary'
              );
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isA2DescribingPeopleLesson ? (
          /* ── VIEW 2H: LEVEL A2 ELEMENTARY - DESCRIBING PEOPLE AND PLACES LESSON ── */
          <DescribingPeoplePlacesLessonView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('a2_u03_describing_people', 'Describing_People_And_Places')
            }
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                'a2_u03_describing_people',
                'Describing_People_And_Places',
                '03_level_a2_elementary',
                'A2_Vocabulary'
              );
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isA2TensesGrammarLesson ? (
          /* ── VIEW 2G: LEVEL A2 ELEMENTARY - TENSES AND GRAMMAR LESSON ── */
          <TensesGrammarLessonView
            key={`a2_u02_tenses_grammar_${lessonResetKey}`}
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('a2_u02_tenses_grammar', 'Tenses_And_Grammar')
            }
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                'a2_u02_tenses_grammar',
                'Tenses_And_Grammar',
                '03_level_a2_elementary',
                'A2_Grammar'
              );
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isVerbFormsLesson ? (
          /* ── VIEW 2F: LEVEL A2 ELEMENTARY - VERB AND ITS FORMS LESSON ── */
          <VerbFormsLessonView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('a2_verb_and_its_forms', 'Verb_And_Its_Forms')
            }
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                'a2_verb_and_its_forms',
                'Verb_And_Its_Forms',
                '03_level_a2_elementary',
                'A2_Grammar'
              );
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isA1SelfIntroLesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - SELF INTRODUCTION MASTERCLASS ── */
          <FirstConversationsA1LessonView
            key={`a1_u06_self_intro_${lessonResetKey}`}
            lessonType="self_intro"
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={(score, total) =>
              handleA1FirstConversationCompleted(
                'a1_u06_self_intro',
                'Self Introduction',
                score,
                total,
                'Conversation Practice'
              )
            }
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isA1GreetingsGoodbyesLesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - GREETINGS AND GOODBYES MASTERCLASS ── */
          <FirstConversationsA1LessonView
            key={`a1_u06_greetings_goodbyes_${lessonResetKey}`}
            lessonType="greetings_goodbyes"
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={(score, total) =>
              handleA1FirstConversationCompleted(
                'a1_u06_greetings_goodbyes',
                'Greetings And Goodbyes',
                score,
                total,
                'Social English'
              )
            }
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isA1DialoguesLesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - EVERYDAY DIALOGUES MASTERCLASS ── */
          <FirstConversationsA1LessonView
            key={`a1_u06_dialogues_${lessonResetKey}`}
            lessonType="dialogues"
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={(score, total) =>
              handleA1FirstConversationCompleted(
                'a1_u06_dialogues',
                'Everyday Dialogues',
                score,
                total,
                'Conversational English'
              )
            }
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isA1ListeningSpokenLesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - LISTENING TO SIMPLE SPOKEN ENGLISH MASTERCLASS ── */
          <FirstConversationsA1LessonView
            key={`a1_u06_listening_spoken_${lessonResetKey}`}
            lessonType="listening_spoken"
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={(score, total) =>
              handleA1FirstConversationCompleted(
                'a1_u06_listening_spoken',
                'Listening To Simple Spoken English',
                score,
                total,
                'Listening Comprehension'
              )
            }
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isShortMessagesA1Lesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - BASIC WRITING - SHORT MESSAGES ── */
          <ShortMessagesA1LessonView
            key={`a1_u10_short_messages_${lessonResetKey}`}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() => {
              pendingNextLessonRef.current = false;
              markA2LessonDoneAndExit(
                'a1_u10_short_messages',
                'Short_Messages',
                '02_level_a1_foundation',
                'Basic_Writing'
              );
            }}
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                'a1_u10_short_messages',
                'Short_Messages',
                '02_level_a1_foundation',
                'Basic_Writing'
              );
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isLetterWritingA1Lesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - BASIC WRITING - LETTER WRITING PRACTICE ── */
          <LetterWritingA1LessonView
            key={`a1_u10_letter_writing_${lessonResetKey}`}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() => {
              pendingNextLessonRef.current = false;
              markA2LessonDoneAndExit(
                'a1_u10_letter_writing',
                'Letter_Writing_Practice',
                '02_level_a1_foundation',
                'Basic_Writing'
              );
            }}
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                'a1_u10_letter_writing',
                'Letter_Writing_Practice',
                '02_level_a1_foundation',
                'Basic_Writing'
              );
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isSentenceWritingA1Lesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - BASIC WRITING - SENTENCE WRITING ── */
          <SentenceWritingA1LessonView
            key={`a1_u10_sentence_writing_${lessonResetKey}`}
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSubmitScores={({ score, total, errors }) => {
              const unitId = 'a1_u10_sentence_writing';
              setCompletedStories((prev) => {
                const next = new Set(prev);
                next.add(unitId);
                next.add(`lesson_${unitId}`);
                next.add('Sentence_Writing');
                return Array.from(next);
              });

              const pct = Math.round((score / total) * 100);
              const grade = pct >= 80 ? 'A (Mastery)' : pct >= 60 ? 'B (Proficient)' : 'C (Developing)';
              const now = new Date();
              const elapsedSeconds =
                getActiveLessonDurationSeconds() ||
                (activeLessonStartedAtRef.current > 0
                  ? Math.max(1, Math.round((Date.now() - activeLessonStartedAtRef.current) / 1000))
                  : 300);
              const formattedDuration = formatDurationCompact(elapsedSeconds);

              const newRec: StudentAttemptRecord = {
                attemptId: `a1_u10_sentence_writing_${Date.now()}`,
                studentId: displayStudentId,
                timestamp: now.toISOString(),
                formattedDate:
                  now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                  ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                spaceId: '02_level_a1_foundation',
                spaceName: 'A1 Foundation',
                unitName: 'Sentence Writing',
                topicName: 'Sentence Writing Practice & Assessment',
                category: 'Basic Writing',
                score,
                total,
                percentage: pct,
                grade,
                difficulty: 'A1 Beginner',
                cefrLevel: 'A1',
                timeSpentSeconds: elapsedSeconds,
                formattedDuration,
                paperType: 'comprehension',
                attemptNumber: 1,
                errors,
              };
              recordStudentAttempt(newRec);
            }}
            onLessonCompleted={({ score, total, errors }) => {
              stopAudio();
              const unitId = 'a1_u10_sentence_writing';
              setCompletedStories((prev) => {
                const next = new Set(prev);
                next.add(unitId);
                next.add(`lesson_${unitId}`);
                next.add('Sentence_Writing');
                return Array.from(next);
              });

              const pct = Math.round((score / total) * 100);
              const grade = pct >= 80 ? 'A (Mastery)' : pct >= 60 ? 'B (Proficient)' : 'C (Developing)';
              const now = new Date();
              const newRec: StudentAttemptRecord = {
                attemptId: `a1_u10_sentence_writing_${Date.now()}`,
                studentId: displayStudentId,
                timestamp: now.toISOString(),
                formattedDate:
                  now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                  ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                spaceId: '02_level_a1_foundation',
                spaceName: 'A1 Foundation',
                unitName: 'Sentence Writing',
                topicName: 'Sentence Writing Practice & Assessment',
                category: 'Basic Writing',
                score,
                total,
                percentage: pct,
                grade,
                difficulty: 'A1 Beginner',
                cefrLevel: 'A1',
                timeSpentSeconds: 300,
                formattedDuration: '5m 00s',
                paperType: 'comprehension',
                attemptNumber: 1,
                errors,
              };
              recordStudentAttempt(newRec);
              finishLessonAndNavigate();
            }}
          />
        ) : isPersonalDetailsA1Lesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - BASIC WRITING - PERSONAL DETAILS ── */
          <PersonalDetailsA1LessonView
            key={`a1_u10_personal_details_${lessonResetKey}`}
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() => {
              pendingNextLessonRef.current = false;
              markA2LessonDoneAndExit(
                'a1_u10_personal_details',
                'Personal_Details',
                '02_level_a1_foundation',
                'Basic_Writing'
              );
            }}
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                'a1_u10_personal_details',
                'Personal_Details',
                '02_level_a1_foundation',
                'Basic_Writing'
              );
            }}
            onSubmitScores={({ score, total, answers }) => {
              const unitId = 'a1_u10_personal_details';
              setCompletedStories((prev) => {
                const next = new Set(prev);
                next.add(unitId);
                next.add(`lesson_${unitId}`);
                next.add('Personal_Details');
                return Array.from(next);
              });

              const pct = Math.round((score / total) * 100);
              const grade = pct >= 80 ? 'A (Mastery)' : pct >= 60 ? 'B (Proficient)' : 'C (Developing)';
              const now = new Date();
              const elapsedSeconds =
                getActiveLessonDurationSeconds() ||
                (activeLessonStartedAtRef.current > 0
                  ? Math.max(1, Math.round((Date.now() - activeLessonStartedAtRef.current) / 1000))
                  : 300);
              const formattedDuration = formatDurationCompact(elapsedSeconds);

              const newRec: StudentAttemptRecord = {
                attemptId: `a1_u10_personal_details_${Date.now()}`,
                studentId: displayStudentId,
                timestamp: now.toISOString(),
                formattedDate:
                  now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                  ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                spaceId: '02_level_a1_foundation',
                spaceName: 'A1 Foundation',
                unitName: 'Personal Details',
                topicName: 'Personal Details & Self-Introduction Practice',
                category: 'Basic Writing',
                score,
                total,
                percentage: pct,
                grade,
                difficulty: 'A1 Beginner',
                cefrLevel: 'A1',
                timeSpentSeconds: elapsedSeconds,
                formattedDuration,
                paperType: 'comprehension',
                attemptNumber: 1,
              };
              recordStudentAttempt(newRec);
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isAskingInfoLesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - ASKING FOR INFORMATION ── */
          <AskingInfoA1LessonView
            key={`a1_u05_asking_info_${lessonResetKey}`}
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onLessonCompleted={({ score, total, errors }) => {
              stopAudio();
              const unitId = 'a1_u05_asking_info';
              setCompletedStories((prev) => {
                const next = new Set(prev);
                next.add(unitId);
                next.add(`lesson_${unitId}`);
                next.add('Asking_For_Information');
                return Array.from(next);
              });

              const pct = Math.round((score / total) * 100);
              const grade = pct >= 80 ? 'A (Mastery)' : pct >= 60 ? 'B (Proficient)' : 'C (Developing)';
              const now = new Date();
              const newRec: StudentAttemptRecord = {
                attemptId: `a1_u05_asking_info_${Date.now()}`,
                studentId: displayStudentId,
                timestamp: now.toISOString(),
                formattedDate:
                  now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                  ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                spaceId: '02_level_a1_foundation',
                spaceName: 'A1 Foundation',
                unitName: 'Asking For Information',
                topicName: 'Asking for Information Practice & Speaking Activity',
                category: 'Questions And Answers',
                score,
                total,
                percentage: pct,
                grade,
                difficulty: 'A1 Beginner',
                cefrLevel: 'A1',
                timeSpentSeconds: 300,
                formattedDuration: '5m 00s',
                paperType: 'comprehension',
                attemptNumber: 1,
                errors,
              };
              recordStudentAttempt(newRec);
              finishLessonAndNavigate();
            }}
          />
        ) : isYesNoQuestionsLesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - YES AND NO QUESTIONS ── */
          <YesNoQuestionsA1LessonView
            key={`a1_u05_yes_no_questions_${lessonResetKey}`}
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onLessonCompleted={({ score, total, errors }) => {
              stopAudio();
              const unitId = 'a1_u05_yes_no_questions';
              setCompletedStories((prev) => {
                const next = new Set(prev);
                next.add(unitId);
                next.add(`lesson_${unitId}`);
                next.add('Yes_And_No_Questions');
                return Array.from(next);
              });

              const pct = Math.round((score / total) * 100);
              const grade = pct >= 80 ? 'A (Mastery)' : pct >= 60 ? 'B (Proficient)' : 'C (Developing)';
              const now = new Date();
              const newRec: StudentAttemptRecord = {
                attemptId: `a1_u05_yes_no_questions_${Date.now()}`,
                studentId: displayStudentId,
                timestamp: now.toISOString(),
                formattedDate:
                  now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                  ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                spaceId: '02_level_a1_foundation',
                spaceName: 'A1 Foundation',
                unitName: 'Yes And No Questions',
                topicName: 'Yes/No Questions Practice Test (20 MCQs)',
                category: 'Questions And Answers',
                score,
                total,
                percentage: pct,
                grade,
                difficulty: 'A1 Beginner',
                cefrLevel: 'A1',
                timeSpentSeconds: 300,
                formattedDuration: '5m 00s',
                paperType: 'comprehension',
                attemptNumber: 1,
                errors,
              };
              recordStudentAttempt(newRec);
              finishLessonAndNavigate();
            }}
          />
        ) : isWhatWhoWhereLesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - WH QUESTIONS (WHAT, WHO, WHERE) ── */
          <WhatWhoWhereA1LessonView
            key={`a1_u05_what_who_where_${lessonResetKey}`}
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onLessonCompleted={({ score, total, errors }) => {
              stopAudio();
              const unitId = 'a1_u05_what_who_where';
              setCompletedStories((prev) => {
                const next = new Set(prev);
                next.add(unitId);
                next.add(`lesson_${unitId}`);
                next.add('What_Who_Where');
                return Array.from(next);
              });

              const pct = Math.round((score / total) * 100);
              const grade = pct >= 80 ? 'A (Mastery)' : pct >= 60 ? 'B (Proficient)' : 'C (Developing)';
              const now = new Date();
              const newRec: StudentAttemptRecord = {
                attemptId: `a1_u05_what_who_where_${Date.now()}`,
                studentId: displayStudentId,
                timestamp: now.toISOString(),
                formattedDate:
                  now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                  ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                spaceId: '02_level_a1_foundation',
                spaceName: 'A1 Foundation',
                unitName: 'What Who Where',
                topicName: 'WH Questions – What, Who, Where',
                category: 'Questions And Answers',
                score,
                total,
                percentage: pct,
                grade,
                difficulty: 'A1 Beginner',
                cefrLevel: 'A1',
                timeSpentSeconds: 240,
                formattedDuration: '4m 00s',
                paperType: 'comprehension',
                attemptNumber: 1,
                errors,
              };
              recordStudentAttempt(newRec);
              finishLessonAndNavigate();
            }}
          />
        ) : isGrammarPracticeLesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - GRAMMAR PRACTICE (35 QUESTIONS) ── */
          <GrammarPracticeA1LessonView
            key={`a1_u07_grammar_practice_${lessonResetKey}`}
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onLessonCompleted={({ score, total, errors }) => {
              stopAudio();
              const unitId = 'a1_u07_grammar_practice';
              setCompletedStories((prev) => {
                const next = new Set(prev);
                next.add(unitId);
                next.add(`lesson_${unitId}`);
                next.add('Grammar_Practice');
                return Array.from(next);
              });

              const pct = Math.round((score / total) * 100);
              const grade = pct >= 80 ? 'A (Mastery)' : pct >= 60 ? 'B (Proficient)' : 'C (Developing)';
              const now = new Date();
              const newRec: StudentAttemptRecord = {
                attemptId: `a1_u07_grammar_practice_${Date.now()}`,
                studentId: displayStudentId,
                timestamp: now.toISOString(),
                formattedDate:
                  now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                  ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                spaceId: '02_level_a1_foundation',
                spaceName: 'A1 Foundation',
                unitName: 'Grammar Practice',
                topicName: 'Grammar Practice 35-Question Assessment',
                category: 'Daily Life And Basic Grammar',
                score,
                total,
                percentage: pct,
                grade,
                difficulty: 'A1 Beginner',
                cefrLevel: 'A1',
                timeSpentSeconds: 360,
                formattedDuration: '6m 00s',
                paperType: 'comprehension',
                attemptNumber: 1,
                errors,
              };
              recordStudentAttempt(newRec);
              finishLessonAndNavigate();
            }}
          />
        ) : isPrepositionsPlaceLesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - PREPOSITIONS OF PLACE MASTERCLASS ── */
          <PrepositionsPlaceA1LessonView
            key={`a1_u07_prep_place_${lessonResetKey}`}
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onLessonCompleted={({ score, total, errors }) => {
              stopAudio();
              const unitId = 'a1_u07_prep_place';
              setCompletedStories((prev) => {
                const next = new Set(prev);
                next.add(unitId);
                next.add(`lesson_${unitId}`);
                next.add('Prepositions_Of_Place');
                return Array.from(next);
              });

              const pct = Math.round((score / total) * 100);
              const grade = pct >= 80 ? 'A (Mastery)' : pct >= 60 ? 'B (Proficient)' : 'C (Developing)';
              const now = new Date();
              const newRec: StudentAttemptRecord = {
                attemptId: `a1_u07_prep_place_${Date.now()}`,
                studentId: displayStudentId,
                timestamp: now.toISOString(),
                formattedDate:
                  now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                  ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                spaceId: '02_level_a1_foundation',
                spaceName: 'A1 Foundation',
                unitName: 'Prepositions Of Place',
                topicName: 'Prepositions of Place Masterclass & Exercises',
                category: 'Daily Life And Basic Grammar',
                score,
                total,
                percentage: pct,
                grade,
                difficulty: 'A1 Beginner',
                cefrLevel: 'A1',
                timeSpentSeconds: 300,
                formattedDuration: '5m 00s',
                paperType: 'comprehension',
                attemptNumber: 1,
                errors,
              };
              recordStudentAttempt(newRec);
              finishLessonAndNavigate();
            }}
          />
        ) : isBasicAdjectivesLesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - BASIC ADJECTIVES ── */
          <BasicAdjectivesA1LessonView
            key={`a1_u07_basic_adjectives_${lessonResetKey}`}
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onLessonCompleted={({ score, total, errors }) => {
              stopAudio();
              const unitId = 'a1_u07_basic_adjectives';
              setCompletedStories((prev) => {
                const next = new Set(prev);
                next.add(unitId);
                next.add(`lesson_${unitId}`);
                next.add('Basic_Adjectives');
                return Array.from(next);
              });

              const pct = Math.round((score / total) * 100);
              const grade = pct >= 80 ? 'A (Mastery)' : pct >= 60 ? 'B (Proficient)' : 'C (Developing)';
              const now = new Date();
              const newRec: StudentAttemptRecord = {
                attemptId: `a1_u07_basic_adjectives_${Date.now()}`,
                studentId: displayStudentId,
                timestamp: now.toISOString(),
                formattedDate:
                  now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                  ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                spaceId: '02_level_a1_foundation',
                spaceName: 'A1 Foundation',
                unitName: 'Basic Adjectives',
                topicName: 'Basic Adjectives Lesson & Exercises',
                category: 'Daily Life And Basic Grammar',
                score,
                total,
                percentage: pct,
                grade,
                difficulty: 'A1 Beginner',
                cefrLevel: 'A1',
                timeSpentSeconds: 300,
                formattedDuration: '5m 00s',
                paperType: 'comprehension',
                attemptNumber: 1,
                errors,
              };
              recordStudentAttempt(newRec);
              finishLessonAndNavigate();
            }}
          />
        ) : isSingularPluralLesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - SINGULAR AND PLURAL NOUNS ── */
          <SingularPluralA1LessonView
            key={`a1_u07_singular_plural_${lessonResetKey}`}
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onLessonCompleted={({ score, total, errors }) => {
              stopAudio();
              const unitId = 'a1_u07_singular_plural';
              setCompletedStories((prev) => {
                const next = new Set(prev);
                next.add(unitId);
                next.add(`lesson_${unitId}`);
                next.add('Singular_And_Plural_Nouns');
                return Array.from(next);
              });

              const pct = Math.round((score / total) * 100);
              const grade = pct >= 80 ? 'A (Mastery)' : pct >= 60 ? 'B (Proficient)' : 'C (Developing)';
              const now = new Date();
              const newRec: StudentAttemptRecord = {
                attemptId: `a1_u07_singular_plural_${Date.now()}`,
                studentId: displayStudentId,
                timestamp: now.toISOString(),
                formattedDate:
                  now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                  ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                spaceId: '02_level_a1_foundation',
                spaceName: 'A1 Foundation',
                unitName: 'Singular And Plural Nouns',
                topicName: 'Singular and Plural Nouns Lesson & Exercises',
                category: 'Daily Life And Basic Grammar',
                score,
                total,
                percentage: pct,
                grade,
                difficulty: 'A1 Beginner',
                cefrLevel: 'A1',
                timeSpentSeconds: 300,
                formattedDuration: '5m 00s',
                paperType: 'comprehension',
                attemptNumber: 1,
                errors,
              };
              recordStudentAttempt(newRec);
              finishLessonAndNavigate();
            }}
          />
        ) : isThereIsAreLesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - THERE IS AND THERE ARE MASTERCLASS ── */
          <ThereIsAreA1LessonView
            key={`a1_u07_there_is_are_${lessonResetKey}`}
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onLessonCompleted={({ score, total, errors }) => {
              stopAudio();
              const unitId = 'a1_u07_there_is_are';
              setCompletedStories((prev) => {
                const next = new Set(prev);
                next.add(unitId);
                next.add(`lesson_${unitId}`);
                next.add('There_Is_And_There_Are');
                return Array.from(next);
              });

              const pct = Math.round((score / total) * 100);
              const grade = pct >= 80 ? 'A (Mastery)' : pct >= 60 ? 'B (Proficient)' : 'C (Developing)';
              const now = new Date();
              const newRec: StudentAttemptRecord = {
                attemptId: `a1_u07_there_is_are_${Date.now()}`,
                studentId: displayStudentId,
                timestamp: now.toISOString(),
                formattedDate:
                  now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                  ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                spaceId: '02_level_a1_foundation',
                spaceName: 'A1 Foundation',
                unitName: 'There Is And There Are',
                topicName: 'There Is and There Are Masterclass',
                category: 'Daily Life And Basic Grammar',
                score,
                total,
                percentage: pct,
                grade,
                difficulty: 'A1 Beginner',
                cefrLevel: 'A1',
                timeSpentSeconds: 240,
                formattedDuration: '4m 00s',
                paperType: 'comprehension',
                attemptNumber: 1,
                errors,
              };
              recordStudentAttempt(newRec);
              finishLessonAndNavigate();
            }}
          />
        ) : isHaveAndHasLesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - HAVE AND HAS MASTERCLASS ── */
          <HaveAndHasA1LessonView
            key={`a1_u07_have_has_${lessonResetKey}`}
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onLessonCompleted={({ score, total, errors }) => {
              stopAudio();
              const unitId = 'a1_u07_have_has';
              setCompletedStories((prev) => {
                const next = new Set(prev);
                next.add(unitId);
                next.add(`lesson_${unitId}`);
                next.add('Have_And_Has');
                return Array.from(next);
              });

              const pct = Math.round((score / total) * 100);
              const grade = pct >= 80 ? 'A (Mastery)' : pct >= 60 ? 'B (Proficient)' : 'C (Developing)';
              const now = new Date();
              const newRec: StudentAttemptRecord = {
                attemptId: `a1_u07_have_has_${Date.now()}`,
                studentId: displayStudentId,
                timestamp: now.toISOString(),
                formattedDate:
                  now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                  ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                spaceId: '02_level_a1_foundation',
                spaceName: 'A1 Foundation',
                unitName: 'Have And Has',
                topicName: 'Have and Has Masterclass',
                category: 'Daily Life And Basic Grammar',
                score,
                total,
                percentage: pct,
                grade,
                difficulty: 'A1 Beginner',
                cefrLevel: 'A1',
                timeSpentSeconds: 240,
                formattedDuration: '4m 00s',
                paperType: 'comprehension',
                attemptNumber: 1,
                errors,
              };
              recordStudentAttempt(newRec);
              finishLessonAndNavigate();
            }}
          />
        ) : isArticlesLesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - ARTICLES A AN THE MASTERCLASS ── */
          <ArticlesA1LessonView
            key={`a1_u04_articles_${lessonResetKey}`}
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onLessonCompleted={(score, total) => {
              stopAudio();
              const unitId = 'a1_u04_articles';
              setCompletedStories((prev) => {
                const next = new Set(prev);
                next.add(unitId);
                next.add(`lesson_${unitId}`);
                next.add('Articles_A_An_The');
                return Array.from(next);
              });

              const pct = Math.round((score / total) * 100);
              const grade = pct >= 80 ? 'A (Mastery)' : pct >= 60 ? 'B (Proficient)' : 'C (Developing)';
              const now = new Date();
              const newRec: StudentAttemptRecord = {
                attemptId: `articles_${Date.now()}`,
                studentId: displayStudentId,
                timestamp: now.toISOString(),
                formattedDate:
                  now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                  ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                spaceId: '02_level_a1_foundation',
                spaceName: 'A1 Foundation',
                unitName: 'Articles – A, An, The (आर्टिकल्स)',
                topicName: 'Articles Masterclass & Paginated Quiz',
                category: 'Diagnostic Exam',
                score,
                total,
                percentage: pct,
                grade,
                difficulty: 'A1 Beginner',
                cefrLevel: 'A1',
                timeSpentSeconds: 240,
                formattedDuration: '4m 00s',
                paperType: 'comprehension',
                attemptNumber: 1,
              };
              recordStudentAttempt(newRec);
              finishLessonAndNavigate();
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isDemonstrativesLesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - THIS THAT THESE THOSE MASTERCLASS ── */
          <DemonstrativesA1LessonView
            key={`a1_u04_demonstratives_${lessonResetKey}`}
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onLessonCompleted={(score, total) => {
              stopAudio();
              const unitId = 'a1_u04_demonstratives';
              setCompletedStories((prev) => {
                const next = new Set(prev);
                next.add(unitId);
                next.add(`lesson_${unitId}`);
                next.add('This_That_These_Those');
                return Array.from(next);
              });

              const pct = Math.round((score / total) * 100);
              const grade = pct >= 80 ? 'A (Mastery)' : pct >= 60 ? 'B (Proficient)' : 'C (Developing)';
              const now = new Date();
              const newRec: StudentAttemptRecord = {
                attemptId: `demonstratives_${Date.now()}`,
                studentId: displayStudentId,
                timestamp: now.toISOString(),
                formattedDate:
                  now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                  ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                spaceId: '02_level_a1_foundation',
                spaceName: 'A1 Foundation',
                unitName: 'This, That, These, Those (यह, वह, ये, वे)',
                topicName: 'Demonstratives Masterclass & Paginated Quiz',
                category: 'Diagnostic Exam',
                score,
                total,
                percentage: pct,
                grade,
                difficulty: 'A1 Beginner',
                cefrLevel: 'A1',
                timeSpentSeconds: 240,
                formattedDuration: '4m 00s',
                paperType: 'comprehension',
                attemptNumber: 1,
              };
              recordStudentAttempt(newRec);
              finishLessonAndNavigate();
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isAmIsAreLesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - AM IS ARE MASTERCLASS ── */
          <AmIsAreA1LessonView
            key={`a1_u04_am_is_are_${lessonResetKey}`}
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onLessonCompleted={(score, total) => {
              stopAudio();
              const unitId = 'a1_u04_am_is_are';
              setCompletedStories((prev) => {
                const next = new Set(prev);
                next.add(unitId);
                next.add(`lesson_${unitId}`);
                next.add('Am_Is_Are');
                return Array.from(next);
              });

              const pct = Math.round((score / total) * 100);
              const grade = pct >= 80 ? 'A (Mastery)' : pct >= 60 ? 'B (Proficient)' : 'C (Developing)';
              const now = new Date();
              const newRec: StudentAttemptRecord = {
                attemptId: `am_is_are_${Date.now()}`,
                studentId: displayStudentId,
                timestamp: now.toISOString(),
                formattedDate:
                  now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                  ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                spaceId: '02_level_a1_foundation',
                spaceName: 'A1 Foundation',
                unitName: 'Is, Am, Are (हूँ, है, हैं)',
                topicName: 'Is, Am, Are Masterclass & Paginated Quiz',
                category: 'Diagnostic Exam',
                score,
                total,
                percentage: pct,
                grade,
                difficulty: 'A1 Beginner',
                cefrLevel: 'A1',
                timeSpentSeconds: 240,
                formattedDuration: '4m 00s',
                paperType: 'comprehension',
                attemptNumber: 1,
              };
              recordStudentAttempt(newRec);
              finishLessonAndNavigate();
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isSubjectPronounsLesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - SUBJECT PRONOUNS MASTERCLASS ── */
          <SubjectPronounsA1LessonView
            key={`a1_u04_subject_pronouns_${lessonResetKey}`}
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onLessonCompleted={(score, total) => {
              stopAudio();
              const unitId = 'a1_u04_subject_pronouns';
              setCompletedStories((prev) => {
                const next = new Set(prev);
                next.add(unitId);
                next.add(`lesson_${unitId}`);
                next.add('Subject_Pronouns');
                next.add('a1_u04_sp_singular');
                next.add('a1_u04_sp_plural');
                next.add('lesson_a1_u04_sp_singular');
                next.add('lesson_a1_u04_sp_plural');
                return Array.from(next);
              });

              const pct = Math.round((score / total) * 100);
              const grade = pct >= 80 ? 'A (Mastery)' : pct >= 60 ? 'B (Proficient)' : 'C (Developing)';
              const now = new Date();
              const newRec: StudentAttemptRecord = {
                attemptId: `subj_pronouns_${Date.now()}`,
                studentId: displayStudentId,
                timestamp: now.toISOString(),
                formattedDate:
                  now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                  ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                spaceId: '02_level_a1_foundation',
                spaceName: 'A1 Foundation',
                unitName: 'Subject Pronouns (कर्ता सर्वनाम)',
                topicName: 'Subject Pronouns Masterclass & Paginated Quiz',
                category: 'Diagnostic Exam',
                score,
                total,
                percentage: pct,
                grade,
                difficulty: 'A1 Beginner',
                cefrLevel: 'A1',
                timeSpentSeconds: 240,
                formattedDuration: '4m 00s',
                paperType: 'comprehension',
                attemptNumber: 1,
              };
              recordStudentAttempt(newRec);
              finishLessonAndNavigate();
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isA1InteractiveExercisesLesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - INTERACTIVE EXERCISES MASTERCLASS ── */
          <InteractiveExercisesA1LessonView
            key={`a1_u02_interactive_exercises_${lessonResetKey}`}
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onLessonCompleted={(score, total) => {
              stopAudio();
              const unitId = 'a1_u02_interactive_exercises';
              setCompletedStories((prev) => {
                const next = new Set(prev);
                next.add(unitId);
                next.add(`lesson_${unitId}`);
                next.add('Interactive_Exercises');
                return Array.from(next);
              });

              const pct = Math.round((score / total) * 100);
              const grade = pct >= 80 ? 'A (Mastery)' : pct >= 60 ? 'B (Proficient)' : 'C (Developing)';
              const now = new Date();
              const newRec: StudentAttemptRecord = {
                attemptId: `interactive_ex_${Date.now()}`,
                studentId: displayStudentId,
                timestamp: now.toISOString(),
                formattedDate:
                  now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                  ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                spaceId: '02_level_a1_foundation',
                spaceName: 'A1 Foundation',
                unitName: 'Interactive Exercises (Word Builder & Timed Spelling)',
                topicName: 'Interactive Exercises Assessment',
                category: 'Diagnostic Exam',
                score,
                total,
                percentage: pct,
                grade,
                difficulty: 'A1 Beginner',
                cefrLevel: 'A1',
                timeSpentSeconds: 180,
                formattedDuration: '3m 00s',
                paperType: 'comprehension',
                attemptNumber: 1,
              };
              recordStudentAttempt(newRec);
              finishLessonAndNavigate();
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isA1ListeningPracticeLesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - LISTENING PRACTICE MASTERCLASS ── */
          <ListeningPracticeA1LessonView
            key={`a1_u02_listening_practice_${lessonResetKey}`}
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onLessonCompleted={(score, total) => {
              stopAudio();
              const unitId = 'a1_u02_listening_practice';
              setCompletedStories((prev) => {
                const next = new Set(prev);
                next.add(unitId);
                next.add(`lesson_${unitId}`);
                next.add('Listening_Practice');
                return Array.from(next);
              });

              const pct = Math.round((score / total) * 100);
              const grade = pct >= 80 ? 'A (Mastery)' : pct >= 60 ? 'B (Proficient)' : 'C (Developing)';
              const now = new Date();
              const newRec: StudentAttemptRecord = {
                attemptId: `listening_prac_${Date.now()}`,
                studentId: displayStudentId,
                timestamp: now.toISOString(),
                formattedDate:
                  now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                  ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                spaceId: '02_level_a1_foundation',
                spaceName: 'A1 Foundation',
                unitName: 'Listening Practice (सुनकर सही शब्द पहचानें)',
                topicName: 'Listening Practice Assessment',
                category: 'Diagnostic Exam',
                score,
                total,
                percentage: pct,
                grade,
                difficulty: 'A1 Beginner',
                cefrLevel: 'A1',
                timeSpentSeconds: 150,
                formattedDuration: '2m 30s',
                paperType: 'comprehension',
                attemptNumber: 1,
              };
              recordStudentAttempt(newRec);
              finishLessonAndNavigate();
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isPictureWordMatchingLesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - PICTURE AND WORD MATCHING MASTERCLASS ── */
          <PictureWordMatchingLessonView
            key={`a1_u02_picture_word_matching_${lessonResetKey}`}
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onLessonCompleted={(score, total) => {
              stopAudio();
              const unitId = 'a1_u02_picture_word_matching';
              setCompletedStories((prev) => {
                const next = new Set(prev);
                next.add(unitId);
                next.add(`lesson_${unitId}`);
                next.add('Picture_And_Word_Matching');
                return Array.from(next);
              });

              const pct = Math.round((score / total) * 100);
              const grade = pct >= 80 ? 'A (Mastery)' : pct >= 60 ? 'B (Proficient)' : 'C (Developing)';
              const now = new Date();
              const newRec: StudentAttemptRecord = {
                attemptId: `pic_match_${Date.now()}`,
                studentId: displayStudentId,
                timestamp: now.toISOString(),
                formattedDate:
                  now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                  ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                spaceId: '02_level_a1_foundation',
                spaceName: 'A1 Foundation',
                unitName: 'Picture and Word Matching (चित्र और शब्द मिलान)',
                topicName: 'Picture and Word Matching Assessment',
                category: 'Diagnostic Exam',
                score,
                total,
                percentage: pct,
                grade,
                difficulty: 'A1 Beginner',
                cefrLevel: 'A1',
                timeSpentSeconds: 120,
                formattedDuration: '2m 00s',
                paperType: 'comprehension',
                attemptNumber: 1,
              };
              recordStudentAttempt(newRec);
              finishLessonAndNavigate();
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isWordRecognitionLesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - WORD RECOGNITION MASTERCLASS ── */
          <WordRecognitionLessonView
            key={`a1_u02_word_recognition_${lessonResetKey}`}
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onLessonCompleted={(score, total) => {
              stopAudio();
              const unitId = 'a1_u02_word_recognition';
              setCompletedStories((prev) => {
                const next = new Set(prev);
                next.add(unitId);
                next.add(`lesson_${unitId}`);
                next.add('Word_Recognition');
                return Array.from(next);
              });

              const pct = Math.round((score / total) * 100);
              const grade = pct >= 80 ? 'A (Mastery)' : pct >= 60 ? 'B (Proficient)' : 'C (Developing)';
              const now = new Date();
              const newRec: StudentAttemptRecord = {
                attemptId: `word_rec_${Date.now()}`,
                studentId: displayStudentId,
                timestamp: now.toISOString(),
                formattedDate:
                  now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                  ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                spaceId: '02_level_a1_foundation',
                spaceName: 'A1 Foundation',
                unitName: 'Word Recognition (शब्द पहचान)',
                topicName: 'Word Recognition Assessment',
                category: 'Diagnostic Exam',
                score,
                total,
                percentage: pct,
                grade,
                difficulty: 'A1 Beginner',
                cefrLevel: 'A1',
                timeSpentSeconds: 150,
                formattedDuration: '2m 30s',
                paperType: 'comprehension',
                attemptNumber: 1,
              };
              recordStudentAttempt(newRec);
              finishLessonAndNavigate();
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isSimpleWordReadingLesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - SIMPLE WORD READING MASTERCLASS ── */
          <SimpleWordReadingLessonView
            key={`a1_u02_simple_word_reading_${lessonResetKey}`}
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onLessonCompleted={(score, total) => {
              stopAudio();
              const unitId = 'a1_u02_simple_word_reading';
              setCompletedStories((prev) => {
                const next = new Set(prev);
                next.add(unitId);
                next.add(`lesson_${unitId}`);
                next.add('Simple_Word_Reading');
                return Array.from(next);
              });

              const pct = Math.round((score / total) * 100);
              const grade = pct >= 80 ? 'A (Mastery)' : pct >= 60 ? 'B (Proficient)' : 'C (Developing)';
              const now = new Date();
              const newRec: StudentAttemptRecord = {
                attemptId: `word_reading_${Date.now()}`,
                studentId: displayStudentId,
                timestamp: now.toISOString(),
                formattedDate:
                  now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                  ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                spaceId: '02_level_a1_foundation',
                spaceName: 'A1 Foundation',
                unitName: 'Simple Word Reading (सरल शब्द पठन)',
                topicName: 'Simple Word Reading Assessment',
                category: 'Diagnostic Exam',
                score,
                total,
                percentage: pct,
                grade,
                difficulty: 'A1 Beginner',
                cefrLevel: 'A1',
                timeSpentSeconds: 150,
                formattedDuration: '2m 30s',
                paperType: 'comprehension',
                attemptNumber: 1,
              };
              recordStudentAttempt(newRec);
              finishLessonAndNavigate();
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isBasicPhonicsLesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - BASIC PHONICS MASTERCLASS ── */
          <BasicPhonicsLessonView
            key={`a1_u01_basic_phonics_${lessonResetKey}`}
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onLessonCompleted={(score, total) => {
              stopAudio();
              const unitId = 'a1_u01_basic_phonics';
              setCompletedStories((prev) => {
                const next = new Set(prev);
                next.add(unitId);
                next.add(`lesson_${unitId}`);
                next.add('Basic_Phonics');
                return Array.from(next);
              });

              const pct = Math.round((score / total) * 100);
              const grade = pct >= 80 ? 'A (Mastery)' : pct >= 60 ? 'B (Proficient)' : 'C (Developing)';
              const now = new Date();
              const newRec: StudentAttemptRecord = {
                attemptId: `phonics_${Date.now()}`,
                studentId: displayStudentId,
                timestamp: now.toISOString(),
                formattedDate:
                  now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                  ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                spaceId: '02_level_a1_foundation',
                spaceName: 'A1 Foundation',
                unitName: 'Basic Phonics (अक्षरों की आवाज़ें और ब्लेंडिंग)',
                topicName: 'Basic Phonics Assessment',
                category: 'Diagnostic Exam',
                score,
                total,
                percentage: pct,
                grade,
                difficulty: 'A1 Beginner',
                cefrLevel: 'A1',
                timeSpentSeconds: 150,
                formattedDuration: '2m 30s',
                paperType: 'comprehension',
                attemptNumber: 1,
              };
              recordStudentAttempt(newRec);
              finishLessonAndNavigate();
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isVowelsConsonantsLesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - VOWELS AND CONSONANTS MASTERCLASS ── */
          <VowelsConsonantsLessonView
            key={`a1_u01_vowels_consonants_${lessonResetKey}`}
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onLessonCompleted={(score, total) => {
              stopAudio();
              const unitId = 'a1_u01_vowels_consonants';
              setCompletedStories((prev) => {
                const next = new Set(prev);
                next.add(unitId);
                next.add(`lesson_${unitId}`);
                next.add('Vowels_And_Consonants');
                return Array.from(next);
              });

              const pct = Math.round((score / total) * 100);
              const grade = pct >= 80 ? 'A (Mastery)' : pct >= 60 ? 'B (Proficient)' : 'C (Developing)';
              const now = new Date();
              const newRec: StudentAttemptRecord = {
                attemptId: `vowels_${Date.now()}`,
                studentId: displayStudentId,
                timestamp: now.toISOString(),
                formattedDate:
                  now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                  ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                spaceId: '02_level_a1_foundation',
                spaceName: 'A1 Foundation',
                unitName: 'Vowels and Consonants (स्वर और व्यंजन)',
                topicName: 'Vowels & Consonants Assessment',
                category: 'Diagnostic Exam',
                score,
                total,
                percentage: pct,
                grade,
                difficulty: 'A1 Beginner',
                cefrLevel: 'A1',
                timeSpentSeconds: 120,
                formattedDuration: '2m 00s',
                paperType: 'comprehension',
                attemptNumber: 1,
              };
              recordStudentAttempt(newRec);
              finishLessonAndNavigate();
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isLetterNamesSoundsLesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - LETTER NAMES AND SOUNDS MASTERCLASS ── */
          <LetterNamesSoundsLessonView
            key={`a1_u01_letter_names_sounds_${lessonResetKey}`}
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('a1_u01_letter_names_sounds', 'Letter_Names_And_Sounds')
            }
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isUppercaseLowercaseLesson ? (
          /* ── VIEW: LEVEL A1 FOUNDATION - UPPERCASE AND LOWERCASE MASTERCLASS ── */
          <UppercaseLowercaseLessonView
            key={`a1_u01_uppercase_lowercase_${lessonResetKey}`}
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onLessonCompleted={(score, total) => {
              stopAudio();
              const unitId = 'a1_u01_uppercase_lowercase';
              setCompletedStories((prev) => {
                const next = new Set(prev);
                next.add(unitId);
                next.add(`lesson_${unitId}`);
                next.add('Uppercase_And_Lowercase');
                return Array.from(next);
              });

              const pct = Math.round((score / total) * 100);
              const grade = pct >= 80 ? 'A (Mastery)' : pct >= 60 ? 'B (Proficient)' : 'C (Developing)';
              const now = new Date();
              const newRec: StudentAttemptRecord = {
                attemptId: `alphabet_${Date.now()}`,
                studentId: displayStudentId,
                timestamp: now.toISOString(),
                formattedDate:
                  now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                  ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                spaceId: '02_level_a1_foundation',
                spaceName: 'A1 Foundation',
                unitName: 'Uppercase and Lowercase (बड़े और छोटे अक्षर)',
                topicName: 'Uppercase & Lowercase Assessment',
                category: 'Diagnostic Exam',
                score,
                total,
                percentage: pct,
                grade,
                difficulty: 'A1 Beginner',
                cefrLevel: 'A1',
                timeSpentSeconds: 120,
                formattedDuration: '2m 00s',
                paperType: 'comprehension',
                attemptNumber: 1,
              };
              recordStudentAttempt(newRec);
              finishLessonAndNavigate();
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isA2RevisionAssessmentLesson ? (
          /* ── VIEW 2M: LEVEL A2 ELEMENTARY - REVISION AND ASSESSMENT WRITING STUDIO ── */
          <WritingAssessmentView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onLessonCompleted={handleA2RevisionCompleted}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('a2_u08_revision_assessment', 'Revision_And_Assessment')
            }
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                'a2_u08_revision_assessment',
                'Revision_And_Assessment',
                '03_level_a2_elementary',
                'B1_Narration'
              );
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
            spaceId="03_level_a2_elementary"
            spaceName="A2 Elementary"
            unitName="Revision And Assessment"
            cefrLevel="A2"
          />
        ) : isDailyRoutinesLesson ? (
          /* ── VIEW 2E: LEVEL A2 ELEMENTARY - DAILY ROUTINES LESSON ── */
          <DailyRoutinesLessonView
            key={`a2_u01_daily_routines_${lessonResetKey}`}
            initialMode={lessonInitialMode}
            onBackToDashboard={() => {
              stopAudio();
              finishLessonAndNavigate();
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('a2_u01_daily_routines', 'Daily_Routines')
            }
            onNextLesson={() => {
              pendingNextLessonRef.current = true;
              markA2LessonDoneAndExit(
                'a2_u01_daily_routines',
                'Daily_Routines',
                '03_level_a2_elementary',
                'A2_Vocabulary'
              );
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : (currentSpace.id === '03_level_a2_elementary' || currentSpace.sidebarLabel === 'Level_A2_Elementary') ? (
          /* ── VIEW 2F: LEVEL A2 ELEMENTARY GUARANTEED CATCH-ALL (REVISION, PARAGRAPH, LISTENING, READING, CONVERSATION, ROLEPLAY, SHOPPING, TRAVEL, DESCRIBING, TENSES, DAILY ROUTINES, OR VERB FORMS) ── */
          activeUnitId === 'a2_u08_revision_assessment' || activeUnitId?.toLowerCase()?.includes('revision') || activeLessonTitle?.toLowerCase()?.includes('revision') ? (
            <WritingAssessmentView
              onBackToDashboard={() => {
                stopAudio();
                setActiveTab('dashboard');
              }}
              onLessonCompleted={handleA2RevisionCompleted}
              onSaveAndExit={() =>
                markA2LessonDoneAndExit('a2_u08_revision_assessment', 'Revision_And_Assessment')
              }
              onNextLesson={() => {
                pendingNextLessonRef.current = true;
                markA2LessonDoneAndExit(
                  'a2_u08_revision_assessment',
                  'Revision_And_Assessment',
                  '03_level_a2_elementary',
                  'B1_Narration'
                );
              }}
              studentId={student.id || student.serviceNumber}
              studentName={student.fullName}
              spaceId="03_level_a2_elementary"
              spaceName="A2 Elementary"
              unitName="Revision And Assessment"
              cefrLevel="A2"
            />
          ) : activeUnitId?.toLowerCase()?.includes('paragraph') || activeLessonTitle?.toLowerCase()?.includes('paragraph') ? (
            <ParagraphWritingLessonView
              onBackToDashboard={() => {
                stopAudio();
                finishLessonAndNavigate();
              }}
              onSaveAndExit={() =>
                markA2LessonDoneAndExit('a2_u07_paragraph_writing', 'Paragraph_Writing')
              }
              onNextLesson={() => {
                pendingNextLessonRef.current = true;
                markA2LessonDoneAndExit(
                  'a2_u07_paragraph_writing',
                  'Paragraph_Writing',
                  '03_level_a2_elementary',
                  'A2_Vocabulary'
                );
              }}
              studentId={student.id || student.serviceNumber}
              studentName={student.fullName}
            />
          ) : activeUnitId?.toLowerCase()?.includes('listening_reading') || activeLessonTitle?.toLowerCase()?.includes('listening and reading') || activeLessonTitle?.toLowerCase()?.includes('listening & reading') || activeLessonTitle?.toLowerCase()?.includes('listening_and_reading') ? (
            <ListeningReadingLessonView
              onBackToDashboard={() => {
                stopAudio();
                setActiveTab('dashboard');
              }}
              onSaveAndExit={() =>
                markA2LessonDoneAndExit('a2_u06_listening_reading', 'Listening_And_Reading')
              }
              onNextLesson={() => {
                pendingNextLessonRef.current = true;
                markA2LessonDoneAndExit(
                  'a2_u06_listening_reading',
                  'Listening_And_Reading',
                  '03_level_a2_elementary',
                  'A2_Vocabulary'
                );
              }}
              studentId={student.id || student.serviceNumber}
              studentName={student.fullName}
            />
          ) : activeUnitId?.toLowerCase()?.includes('conversation') || activeLessonTitle?.toLowerCase()?.includes('conversation') || activeUnitId?.toLowerCase()?.includes('roleplay') || activeLessonTitle?.toLowerCase()?.includes('roleplay') ? (
            <ConversationRoleplayLessonView
              onBackToDashboard={() => {
                stopAudio();
                setActiveTab('dashboard');
              }}
              onSaveAndExit={() =>
                markA2LessonDoneAndExit('a2_u05_conversation_roleplay', 'Conversation_And_Roleplay')
              }
              onNextLesson={() => {
                pendingNextLessonRef.current = true;
                markA2LessonDoneAndExit(
                  'a2_u05_conversation_roleplay',
                  'Conversation_And_Roleplay',
                  '03_level_a2_elementary',
                  'A2_Speaking'
                );
              }}
              studentId={student.id || student.serviceNumber}
              studentName={student.fullName}
            />
          ) : activeUnitId?.toLowerCase()?.includes('shopping') || activeLessonTitle?.toLowerCase()?.includes('shopping') || activeUnitId?.toLowerCase()?.includes('travel') || activeLessonTitle?.toLowerCase()?.includes('travel') ? (
            <ShoppingTravelLessonView
              onBackToDashboard={() => {
                stopAudio();
                setActiveTab('dashboard');
              }}
              onSaveAndExit={() =>
                markA2LessonDoneAndExit('a2_u04_shopping_travel', 'Shopping_And_Travel')
              }
              onNextLesson={() => {
                pendingNextLessonRef.current = true;
                markA2LessonDoneAndExit(
                  'a2_u04_shopping_travel',
                  'Shopping_And_Travel',
                  '03_level_a2_elementary',
                  'A2_Vocabulary'
                );
              }}
              studentId={student.id || student.serviceNumber}
              studentName={student.fullName}
            />
          ) : activeUnitId?.toLowerCase()?.includes('describing') || activeLessonTitle?.toLowerCase()?.includes('describing') ? (
            <DescribingPeoplePlacesLessonView
              onBackToDashboard={() => {
                stopAudio();
                setActiveTab('dashboard');
              }}
              onSaveAndExit={() =>
                markA2LessonDoneAndExit('a2_u03_describing_people', 'Describing_People_And_Places')
              }
              onNextLesson={() => {
                pendingNextLessonRef.current = true;
                markA2LessonDoneAndExit(
                  'a2_u03_describing_people',
                  'Describing_People_And_Places',
                  '03_level_a2_elementary',
                  'A2_Vocabulary'
                );
              }}
              studentId={student.id || student.serviceNumber}
              studentName={student.fullName}
            />
          ) : activeUnitId?.toLowerCase()?.includes('tense') || activeLessonTitle?.toLowerCase()?.includes('tense') ? (
            <TensesGrammarLessonView
              key={`a2_u02_tenses_grammar_fallback_${lessonResetKey}`}
              initialMode={lessonInitialMode}
              onBackToDashboard={() => {
                stopAudio();
                setActiveTab('dashboard');
              }}
              onSaveAndExit={() =>
                markA2LessonDoneAndExit('a2_u02_tenses_grammar', 'Tenses_And_Grammar')
              }
              onNextLesson={() => {
                pendingNextLessonRef.current = true;
                markA2LessonDoneAndExit(
                  'a2_u02_tenses_grammar',
                  'Tenses_And_Grammar',
                  '03_level_a2_elementary',
                  'A2_Grammar'
                );
              }}
              studentId={student.id || student.serviceNumber}
              studentName={student.fullName}
            />
          ) : activeUnitId?.toLowerCase()?.includes('daily') || activeLessonTitle?.toLowerCase()?.includes('daily') ? (
            <DailyRoutinesLessonView
              key={`a2_u01_daily_routines_fb_${lessonResetKey}`}
              initialMode={lessonInitialMode}
              onBackToDashboard={() => {
                stopAudio();
                setActiveTab('dashboard');
              }}
              onSaveAndExit={() =>
                markA2LessonDoneAndExit('a2_u01_daily_routines', 'Daily_Routines')
              }
              onNextLesson={() => {
                pendingNextLessonRef.current = true;
                markA2LessonDoneAndExit(
                  'a2_u01_daily_routines',
                  'Daily_Routines',
                  '03_level_a2_elementary',
                  'A2_Vocabulary'
                );
              }}
              studentId={student.id || student.serviceNumber}
              studentName={student.fullName}
            />
          ) : (
            <VerbFormsLessonView
              onBackToDashboard={() => {
                stopAudio();
                setActiveTab('dashboard');
              }}
              onSaveAndExit={() =>
                markA2LessonDoneAndExit('a2_verb_and_its_forms', 'Verb_And_Its_Forms')
              }
              onNextLesson={() => {
                pendingNextLessonRef.current = true;
                markA2LessonDoneAndExit(
                  'a2_verb_and_its_forms',
                  'Verb_And_Its_Forms',
                  '03_level_a2_elementary',
                  'A2_Grammar'
                );
              }}
              studentId={student.id || student.serviceNumber}
              studentName={student.fullName}
            />
          )
        ) : (currentSpace.id === '04_level_b1_intermediate' || currentSpace.sidebarLabel === 'Level_B1_Intermediate' || currentSpace.slug === 'level_b1_intermediate' || currentSpace.id?.toLowerCase()?.includes('b1')) ? (
          /* ── VIEW 3: LEVEL B1 INTERMEDIATE GUARANTEED CATCH-ALL ── */
          activeUnitId?.toLowerCase()?.includes('stress') || activeLessonTitle?.toLowerCase()?.includes('stress') || activeUnitId?.toLowerCase()?.includes('rhythm') || activeLessonTitle?.toLowerCase()?.includes('rhythm') ? (
            <StressRhythmLessonView
              onBackToDashboard={() => {
                stopAudio();
                setActiveTab('dashboard');
              }}
              onSaveAndExit={() =>
                markA2LessonDoneAndExit('b1_u07_stress_rhythm', 'Stress_And_Rhythm')
              }
              onNextLesson={() => {
                pendingNextLessonRef.current = true;
                markA2LessonDoneAndExit(
                  'b1_u07_stress_rhythm',
                  'Stress_And_Rhythm',
                  '04_level_b1_intermediate',
                  'B2_Vocabulary'
                );
              }}
              studentId={student.id || student.serviceNumber}
              studentName={student.fullName}
            />
          ) : activeUnitId?.toLowerCase()?.includes('essay') || activeLessonTitle?.toLowerCase()?.includes('essay') ? (
            <EssayWritingLessonView
              onBackToDashboard={() => {
                stopAudio();
                setActiveTab('dashboard');
              }}
              onSaveAndExit={() =>
                markA2LessonDoneAndExit('b1_u06_essay_writing', 'Essay_Writing')
              }
              onNextLesson={() => {
                pendingNextLessonRef.current = true;
                markA2LessonDoneAndExit(
                  'b1_u06_essay_writing',
                  'Essay_Writing',
                  '04_level_b1_intermediate',
                  'Stress_And_Rhythm'
                );
              }}
              studentId={student.id || student.serviceNumber}
              studentName={student.fullName}
            />
          ) : activeUnitId?.toLowerCase()?.includes('reading') || activeLessonTitle?.toLowerCase()?.includes('reading') ? (
            <ReadingComprehensionB1LessonView
              onBackToDashboard={() => {
                stopAudio();
                setActiveTab('dashboard');
              }}
              onSaveAndExit={() =>
                markA2LessonDoneAndExit('b1_u05_reading_comp', 'Reading_Comprehension')
              }
              onNextLesson={() => {
                pendingNextLessonRef.current = true;
                markA2LessonDoneAndExit(
                  'b1_u05_reading_comp',
                  'Reading_Comprehension',
                  '04_level_b1_intermediate',
                  'Essay_Writing'
                );
              }}
              studentId={student.id || student.serviceNumber}
              studentName={student.fullName}
            />
          ) : activeUnitId?.toLowerCase()?.includes('interview') || activeLessonTitle?.toLowerCase()?.includes('interview') ? (
            <InterviewListeningLessonView
              onBackToDashboard={() => {
                stopAudio();
                setActiveTab('dashboard');
              }}
              onSaveAndExit={() =>
                markA2LessonDoneAndExit('b1_u04_interviews_listening', 'Interviews_And_Listening')
              }
              onNextLesson={() => {
                pendingNextLessonRef.current = true;
                markA2LessonDoneAndExit(
                  'b1_u04_interviews_listening',
                  'Interviews_And_Listening',
                  '04_level_b1_intermediate',
                  'Reading_Comprehension'
                );
              }}
              studentId={student.id || student.serviceNumber}
              studentName={student.fullName}
            />
          ) : activeUnitId?.toLowerCase()?.includes('discussion') || activeLessonTitle?.toLowerCase()?.includes('discussion') ? (
            <GroupDiscussionLessonView
              onBackToDashboard={() => {
                stopAudio();
                setActiveTab('dashboard');
              }}
              onSaveAndExit={() =>
                markA2LessonDoneAndExit('b1_u03_group_discussion', 'Group_Discussion')
              }
              studentId={student.id || student.serviceNumber}
              studentName={student.fullName}
            />
          ) : (
            <NarrationExperiencesLessonView
              onBackToDashboard={() => {
                stopAudio();
                setActiveTab('dashboard');
              }}
              onSaveAndExit={() =>
                markA2LessonDoneAndExit('b1_u01_narration', 'Narration_And_Experiences')
              }
              onNextLesson={() => {
                pendingNextLessonRef.current = true;
                markA2LessonDoneAndExit(
                  'b1_u01_narration',
                  'Narration_And_Experiences',
                  '04_level_b1_intermediate',
                  'Group_Discussion'
                );
              }}
              studentId={student.id || student.serviceNumber}
              studentName={student.fullName}
            />
          )
        ) : (currentSpace.id === '05_level_b2_upper_intermediate' || currentSpace.sidebarLabel === 'Level_B2_Upper_Inter.' || currentSpace.sidebarLabel === 'Level_B2_Upper_Intermediate' || currentSpace.slug === 'level_b2_upper_intermediate' || currentSpace.id?.toLowerCase()?.includes('b2')) ? (
          /* ── VIEW 4: LEVEL B2 UPPER INTERMEDIATE GUARANTEED CATCH-ALL ── */
          activeUnitId?.toLowerCase()?.includes('debate') || activeLessonTitle?.toLowerCase()?.includes('debate') || activeUnitId === 'b2_u07_debates' || activeUnitId?.toLowerCase()?.includes('discussion') || activeLessonTitle?.toLowerCase()?.includes('discussion') ? (
            <DebatesDiscussionsB2LessonView
              onBackToDashboard={() => {
                stopAudio();
                setActiveTab('dashboard');
              }}
              onSaveAndExit={() =>
                markA2LessonDoneAndExit('b2_u07_debates', 'Debates_And_Discussions')
              }
              onNextLesson={() => {
                pendingNextLessonRef.current = true;
                markA2LessonDoneAndExit(
                  'b2_u07_debates',
                  'Debates_And_Discussions',
                  '06_level_c1_advanced',
                  'Professional_Communication'
                );
              }}
              studentId={student.id || student.serviceNumber}
              studentName={student.fullName}
            />
          ) : activeUnitId?.toLowerCase()?.includes('connected') || activeLessonTitle?.toLowerCase()?.includes('connected') ? (
            <ConnectedSpeechB2LessonView
              onBackToDashboard={() => {
                stopAudio();
                setActiveTab('dashboard');
              }}
              onSaveAndExit={() =>
                markA2LessonDoneAndExit('b2_u06_connected_speech', 'Connected_Speech')
              }
              onNextLesson={() => {
                pendingNextLessonRef.current = true;
                markA2LessonDoneAndExit(
                  'b2_u06_connected_speech',
                  'Connected_Speech',
                  '05_level_b2_upper_intermediate',
                  'Debates_And_Discussions'
                );
              }}
              studentId={student.id || student.serviceNumber}
              studentName={student.fullName}
            />
          ) : activeUnitId?.toLowerCase()?.includes('formal') || activeLessonTitle?.toLowerCase()?.includes('formal') ? (
            <FormalWritingB2LessonView
              onBackToDashboard={() => {
                stopAudio();
                setActiveTab('dashboard');
              }}
              onSaveAndExit={() =>
                markA2LessonDoneAndExit('b2_u05_formal_writing', 'Formal_Writing')
              }
              onNextLesson={() => {
                pendingNextLessonRef.current = true;
                markA2LessonDoneAndExit(
                  'b2_u05_formal_writing',
                  'Formal_Writing',
                  '05_level_b2_upper_intermediate',
                  'Connected_Speech'
                );
              }}
              studentId={student.id || student.serviceNumber}
              studentName={student.fullName}
            />
          ) : activeUnitId?.toLowerCase()?.includes('critical') || activeLessonTitle?.toLowerCase()?.includes('critical') ? (
            <CriticalReadingB2LessonView
              onBackToDashboard={() => {
                stopAudio();
                setActiveTab('dashboard');
              }}
              onSaveAndExit={() =>
                markA2LessonDoneAndExit('b2_u04_critical_reading', 'Critical_Reading')
              }
              onNextLesson={() => {
                pendingNextLessonRef.current = true;
                markA2LessonDoneAndExit(
                  'b2_u04_critical_reading',
                  'Critical_Reading',
                  '05_level_b2_upper_intermediate',
                  'Formal_Writing'
                );
              }}
              studentId={student.id || student.serviceNumber}
              studentName={student.fullName}
            />
          ) : activeUnitId?.toLowerCase()?.includes('authentic') || activeLessonTitle?.toLowerCase()?.includes('authentic') ? (
            <AuthenticListeningB2LessonView
              onBackToDashboard={() => {
                stopAudio();
                setActiveTab('dashboard');
              }}
              onSaveAndExit={() =>
                markA2LessonDoneAndExit('b2_u03_authentic_listening', 'Authentic_Listening')
              }
              studentId={student.id || student.serviceNumber}
              studentName={student.fullName}
            />
          ) : activeUnitId?.toLowerCase()?.includes('grammar') || activeLessonTitle?.toLowerCase()?.includes('grammar') || activeUnitId?.toLowerCase()?.includes('grammer') || activeLessonTitle?.toLowerCase()?.includes('grammer') ? (
            <B2GrammarLessonView
              key={`b2_u02_grammar_fb_${lessonResetKey}`}
              initialMode={lessonInitialMode}
              onBackToDashboard={() => {
                stopAudio();
                setActiveTab('dashboard');
              }}
              onSaveAndExit={() =>
                markA2LessonDoneAndExit('b2_u02_grammar', 'Grammer', 'Grammar')
              }
              onNextLesson={() => {
                pendingNextLessonRef.current = true;
                markA2LessonDoneAndExit(
                  'b2_u02_grammar',
                  'Grammer',
                  '05_level_b2_upper_intermediate',
                  'Authentic_Listening'
                );
              }}
              studentId={student.id || student.serviceNumber}
              studentName={student.fullName}
            />
          ) : (
            <PresentationLessonView
              onBackToDashboard={() => {
                stopAudio();
                setActiveTab('dashboard');
              }}
              lessonTitle="Presentations"
              onSaveAndExit={() =>
                markA2LessonDoneAndExit('b2_u01_presentations', 'Presentations')
              }
              onNextLesson={() => {
                pendingNextLessonRef.current = true;
                markA2LessonDoneAndExit(
                  'b2_u01_presentations',
                  'Presentations',
                  '05_level_b2_upper_intermediate',
                  'Grammer'
                );
              }}
              studentId={student.id || student.serviceNumber}
              studentName={student.fullName}
            />
          )
        ) : (currentSpace.id === '06_level_c1_advanced' || currentSpace.sidebarLabel === 'Level_C1_Advanced' || currentSpace.sidebarLabel?.toLowerCase()?.includes('c1') || currentSpace.slug === 'level_c1_advanced' || currentSpace.id?.toLowerCase()?.includes('c1')) ? (
          /* ── VIEW 5: LEVEL C1 ADVANCED GUARANTEED CATCH-ALL ── */
          activeUnitId?.toLowerCase()?.includes('vocab') || activeLessonTitle?.toLowerCase()?.includes('vocab') ? (
            <AdvVocabC1LessonView
              onBackToDashboard={() => {
                stopAudio();
                setActiveTab('dashboard');
              }}
              onSaveAndExit={() =>
                markA2LessonDoneAndExit('c1_u02_adv_vocab', 'Advanced_Vocabulary')
              }
              studentId={student.id || student.serviceNumber}
              studentName={student.fullName}
            />
          ) : activeUnitId?.toLowerCase()?.includes('intonation') || activeLessonTitle?.toLowerCase()?.includes('intonation') ? (
            <IntonationC1LessonView
              onBackToDashboard={() => {
                stopAudio();
                setActiveTab('dashboard');
              }}
              onSaveAndExit={() =>
                markA2LessonDoneAndExit('c1_u06_intonation', 'Intonation')
              }
              studentId={student.id || student.serviceNumber}
              studentName={student.fullName}
            />
          ) : activeUnitId?.toLowerCase()?.includes('negotiat') || activeLessonTitle?.toLowerCase()?.includes('negotiat') || activeUnitId?.toLowerCase()?.includes('negociation') || activeLessonTitle?.toLowerCase()?.includes('negociation') ? (
            <NegotiationDebateC1LessonView
              onBackToDashboard={() => {
                stopAudio();
                setActiveTab('dashboard');
              }}
              onSaveAndExit={() =>
                markA2LessonDoneAndExit('c1_u05_negotiation_debate', 'Negotiation_And_Debate')
              }
              studentId={student.id || student.serviceNumber}
              studentName={student.fullName}
            />
          ) : activeUnitId?.toLowerCase()?.includes('report') || activeLessonTitle?.toLowerCase()?.includes('report') || activeUnitId?.toLowerCase()?.includes('proposal') || activeLessonTitle?.toLowerCase()?.includes('proposal') ? (
            <ReportsProposalsC1LessonView
              onBackToDashboard={() => {
                stopAudio();
                setActiveTab('dashboard');
              }}
              onSaveAndExit={() =>
                markA2LessonDoneAndExit('c1_u04_reports_proposals', 'Reports_And_Proposals')
              }
              studentId={student.id || student.serviceNumber}
              studentName={student.fullName}
            />
          ) : activeUnitId?.toLowerCase()?.includes('listening') || activeLessonTitle?.toLowerCase()?.includes('listening') || activeUnitId?.toLowerCase()?.includes('reading') || activeLessonTitle?.toLowerCase()?.includes('reading') ? (
            <AdvListeningReadingC1LessonView
              onBackToDashboard={() => {
                stopAudio();
                setActiveTab('dashboard');
              }}
              onSaveAndExit={() =>
                markA2LessonDoneAndExit('c1_u03_adv_listening_reading', 'Advanced_Listening_And_Reading')
              }
              studentId={student.id || student.serviceNumber}
              studentName={student.fullName}
            />
          ) : (
            <ProfessionalCommC1LessonView
              onBackToDashboard={() => {
                stopAudio();
                setActiveTab('dashboard');
              }}
              onSaveAndExit={() =>
                markA2LessonDoneAndExit('c1_u01_prof_comm', 'Professional_Communication')
              }
              onNextLesson={() => {
                pendingNextLessonRef.current = true;
                markA2LessonDoneAndExit(
                  'c1_u01_prof_comm',
                  'Professional_Communication',
                  '06_level_c1_advanced',
                  'Advanced_Vocabulary'
                );
              }}
              studentId={student.id || student.serviceNumber}
              studentName={student.fullName}
            />
          )
        ) : currentSpace.id === 'pre_a1' ? (
          /* ── VIEW 2A: PRE-A1 READING BATTERY (THE TORTOISE AND THE HARE + STORIES) ── */
          <main className="flex-1 min-h-0 overflow-y-auto p-6 flex flex-col justify-between gap-3 bg-student-canvas">
            {/* Top Subheader */}
            <div className="flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setActiveTab('dashboard');
                }}
                className="flex items-center gap-2 text-xs font-semibold text-student-muted hover:text-student-ink transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to dashboard
              </button>
              <div className="flex items-center gap-2 text-xs text-student-muted">
                <span className="flex h-2 w-2 rounded-full bg-student-primary" />
                <span>Pre-A1 Bilingual Reading Lab · Native Voice Read-Aloud Active</span>
              </div>
            </div>

            {/* Lesson Title Banner */}
            <div className="flex items-center justify-between rounded-xl border border-student-border bg-white px-5 py-2.5 shadow-card shrink-0">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-student-soft px-2.5 py-0.5 text-[10px] font-bold text-student-primary">
                    PRE-A1 · CLASSICAL READING LAB
                  </span>
                  <span className="text-xs font-medium text-student-muted">
                    {preA1Mode === 'story'
                      ? `Story ${activeStory.storyNumber} of ${PRE_A1_STORIES.length} · ${activeStory.title}`
                      : `${activeReadingLevel.title} · ${activeReadingLevel.rangeText}`}
                  </span>
                </div>
                <h1 className="text-base font-bold tracking-tight text-student-ink">
                  {preA1Mode === 'story'
                    ? `${activeStory.title} (${activeStory.hindiTitle})`
                    : 'Pre-A1 Placement Diagnostic: Progressive Sentence Reading (60 Sentences)'}
                </h1>
              </div>

              {preA1Mode === 'sentences' && preA1QuizSubmitted && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSaveAndQuitSentences}
                    className="flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-1.5 text-xs font-bold text-white hover:bg-student-primary transition-colors cursor-pointer shadow-xs"
                    title="Save quiz score, mark as Done, and return to dashboard"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Save &amp; Quit</span>
                  </button>
                  <NextLessonButton onBeforeNavigate={handleSaveAndQuitSentences} />
                </div>
              )}
            </div>

            {/* 2-Column Pre-A1 Workspace */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 flex-1 min-h-0">
              {/* Left 2 Cols: Main Reader */}
              <div className="lg:col-span-2 rounded-2xl border border-student-border bg-white p-5 shadow-card flex flex-col justify-between min-h-0">
                {/* Mode Selector Tabs (Moral Stories vs 60 Sentences) */}
                <div className="flex items-center justify-between pb-2 shrink-0 border-b border-student-border">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        stopAudio();
                        setPreA1Mode('story');
                      }}
                      className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${preA1Mode === 'story'
                        ? 'bg-student-primary text-white shadow-card'
                        : 'bg-slate-100 text-student-muted hover:bg-slate-200 hover:text-student-ink'
                        }`}
                    >
                      <BookMarked className="h-3.5 w-3.5" />
                      <span>5 Classical Moral Stories</span>
                    </button>
                    {(() => {
                      const sentencesFlat = syllabusProgress.bySpaceId['pre_a1']?.flatLessons.find(
                        (f) => f.leaf.id === '01_pt_reading'
                      );
                      const isSentencesUnlocked = sentencesFlat ? sentencesFlat.unlocked : false;
                      return (
                        <button
                          type="button"
                          disabled={!isSentencesUnlocked}
                          title={
                            isSentencesUnlocked
                              ? 'Open 60 Progressive Sentences'
                              : sentencesFlat?.lockedReason || 'Complete all 5 Classical Moral Stories first to unlock'
                          }
                          onClick={() => {
                            if (!isSentencesUnlocked) return;
                            stopAudio();
                            if (preA1Mode !== 'sentences' && !preA1QuizSubmitted && preA1AnsweredCount === 0) {
                              preA1SentencesStartRef.current = Date.now();
                            }
                            setPreA1Mode('sentences');
                          }}
                          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${!isSentencesUnlocked
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed opacity-70'
                            : preA1Mode === 'sentences'
                              ? 'bg-student-primary text-white shadow-card'
                              : 'bg-slate-100 text-student-muted hover:bg-slate-200 hover:text-student-ink'
                            }`}
                        >
                          {!isSentencesUnlocked ? <Lock className="h-3.5 w-3.5" /> : <Route className="h-3.5 w-3.5" />}
                          <span>60 Progressive Sentences</span>
                        </button>
                      );
                    })()}
                  </div>

                  {/* Hindi Translation Visibility Toggle */}
                  <button
                    type="button"
                    onClick={() => setShowHindi(!showHindi)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-student-primary hover:underline"
                  >
                    {showHindi ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    <span>{showHindi ? 'Hide Hindi' : 'Show Hindi'}</span>
                  </button>
                </div>

                {/* ── SUB-MODE 1: 5 CLASSICAL MORAL STORIES READING WITH DUAL VOICES (ENGLISH & HINDI) ── */}
                {preA1Mode === 'story' ? (
                  <div className="flex-1 min-h-0 flex flex-col justify-between overflow-y-auto space-y-4 my-2 pr-1">
                    {/* Story Header with Full Story Audio Listeners */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0 bg-student-soft/40 rounded-xl p-3 border border-student-primary/20">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{activeStory.icon || '🐢'}</span>
                        <div>
                          <div className="flex items-center gap-2">
                            <h2 className="text-base font-bold text-student-ink">
                              {activeStory.title}
                            </h2>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-student-muted bg-white px-2 py-0.5 rounded-md border border-student-border">
                              3 Paragraphs
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-student-primary">
                            {activeStory.hindiTitle}
                          </p>
                        </div>
                      </div>

                      {/* Full Story Voice Listeners */}
                      <div className="flex items-center gap-2">
                        {/* English Full Story */}
                        <button
                          type="button"
                          onClick={() => {
                            const key = 'story-full-en';
                            if (isPlayingAudio && playingAudioKey === key) {
                              stopAudio();
                            } else {
                              const fullEn = `${activeStory.title}. ` + activeStory.englishParagraphs.join(' ') + ` Moral: ${activeStory.englishMoral}`;
                              playAudio(fullEn, undefined, 'en', key);
                            }
                          }}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-card ${isPlayingAudio && playingAudioKey === 'story-full-en'
                            ? 'bg-student-primary text-white ring-2 ring-student-primary/40'
                            : 'bg-white text-student-primary border border-student-primary/30 hover:bg-student-primary hover:text-white'
                            }`}
                          title="Listen to full story in English voice"
                        >
                          {isPlayingAudio && playingAudioKey === 'story-full-en' ? (
                            <Pause className="h-3.5 w-3.5 fill-current" />
                          ) : (
                            <Volume2 className="h-3.5 w-3.5" />
                          )}
                          <span>Full Story (EN)</span>
                        </button>

                        {/* Hindi Full Story */}
                        <button
                          type="button"
                          onClick={() => {
                            const key = 'story-full-hi';
                            if (isPlayingAudio && playingAudioKey === key) {
                              stopAudio();
                            } else {
                              const fullHi = `${activeStory.hindiTitle}। ` + activeStory.hindiParagraphs.join(' ') + ` सीख: ${activeStory.hindiMoral}`;
                              playAudio(fullHi, undefined, 'hi', key);
                            }
                          }}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-card ${isPlayingAudio && playingAudioKey === 'story-full-hi'
                            ? 'bg-amber-600 text-white ring-2 ring-amber-600/40'
                            : 'bg-amber-50 text-amber-800 border border-amber-300 hover:bg-amber-600 hover:text-white'
                            }`}
                          title="Listen to full story in Hindi voice (पूरी कहानी हिन्दी आवाज़ में सुनें)"
                        >
                          {isPlayingAudio && playingAudioKey === 'story-full-hi' ? (
                            <Pause className="h-3.5 w-3.5 fill-current" />
                          ) : (
                            <Volume2 className="h-3.5 w-3.5" />
                          )}
                          <span>पूरी कहानी (हिन्दी)</span>
                        </button>
                      </div>
                    </div>

                    {/* Story Paragraphs with Exact Hindi Translations & Dual Voice Controls */}
                    <div className="space-y-3 shrink-0">
                      {activeStory.englishParagraphs.map((enPara, pIdx) => {
                        const hiPara = activeStory.hindiParagraphs[pIdx] || '';
                        const isPlayingEn = isPlayingAudio && playingAudioKey === `para-${pIdx}-en`;
                        const isPlayingHi = isPlayingAudio && playingAudioKey === `para-${pIdx}-hi`;

                        return (
                          <div
                            key={pIdx}
                            className={`rounded-xl border p-4 transition-all ${isPlayingEn
                              ? 'border-student-primary bg-student-soft/30 shadow-xs'
                              : isPlayingHi
                                ? 'border-amber-400 bg-amber-50/40 shadow-xs'
                                : 'border-student-border bg-white hover:border-slate-300'
                              }`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-slate-100 text-[10px] font-bold text-student-muted">
                                {pIdx + 1}
                              </span>

                              <div className="space-y-2 flex-1">
                                {/* English Paragraph */}
                                <p className="text-sm font-semibold text-student-ink leading-relaxed">
                                  {enPara}
                                </p>

                                {/* Hindi Paragraph (User's Exact Translation) */}
                                {showHindi && (
                                  <p className="text-xs font-medium text-amber-950 bg-amber-50/80 rounded-lg p-2.5 border border-amber-200/60 leading-relaxed font-sans">
                                    {hiPara}
                                  </p>
                                )}
                              </div>

                              {/* Dual Audio Buttons: English Voice & Hindi Voice */}
                              <div className="flex flex-col gap-1.5 shrink-0 items-end">
                                {/* English Voice */}
                                <button
                                  type="button"
                                  onClick={() => {
                                    const key = `para-${pIdx}-en`;
                                    if (isPlayingEn) stopAudio();
                                    else playAudio(enPara, pIdx, 'en', key);
                                  }}
                                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all shadow-card ${isPlayingEn
                                    ? 'bg-student-primary text-white ring-2 ring-student-primary/30'
                                    : 'bg-student-soft text-student-primary hover:bg-student-primary hover:text-white'
                                    }`}
                                  title="Listen in English voice"
                                >
                                  {isPlayingEn ? (
                                    <Pause className="h-3 w-3 fill-current" />
                                  ) : (
                                    <Volume2 className="h-3 w-3" />
                                  )}
                                  <span>EN</span>
                                </button>

                                {/* Hindi Voice */}
                                <button
                                  type="button"
                                  onClick={() => {
                                    const key = `para-${pIdx}-hi`;
                                    if (isPlayingHi) stopAudio();
                                    else playAudio(hiPara, pIdx, 'hi', key);
                                  }}
                                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all shadow-card ${isPlayingHi
                                    ? 'bg-amber-600 text-white ring-2 ring-amber-600/30'
                                    : 'bg-amber-100 text-amber-900 border border-amber-200 hover:bg-amber-600 hover:text-white'
                                    }`}
                                  title="Listen in Hindi voice (हिन्दी आवाज़ में सुनें)"
                                >
                                  {isPlayingHi ? (
                                    <Pause className="h-3 w-3 fill-current" />
                                  ) : (
                                    <Volume2 className="h-3 w-3" />
                                  )}
                                  <span>हिन्दी</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Moral Banner with English & Hindi Voice */}
                    <div className="rounded-xl border border-student-border bg-student-soft p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 shrink-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Sparkles className="h-4 w-4 text-student-primary shrink-0" />
                        <span className="text-xs font-bold text-student-primary">Moral / सीख:</span>
                        <span className="text-xs font-bold text-student-ink">
                          “{activeStory.englishMoral}”
                        </span>
                        {showHindi && (
                          <span className="text-xs font-semibold text-student-primary">
                            ({activeStory.hindiMoral})
                          </span>
                        )}
                      </div>

                      {/* Moral Audio Controls */}
                      <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
                        <button
                          type="button"
                          onClick={() => {
                            const key = 'moral-en';
                            if (isPlayingAudio && playingAudioKey === key) stopAudio();
                            else playAudio(activeStory.englishMoral, undefined, 'en', key);
                          }}
                          className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-bold transition-all ${isPlayingAudio && playingAudioKey === 'moral-en'
                            ? 'bg-student-primary text-white'
                            : 'bg-white text-student-primary border border-student-border hover:bg-student-primary hover:text-white'
                            }`}
                          title="Listen to Moral in English"
                        >
                          {isPlayingAudio && playingAudioKey === 'moral-en' ? (
                            <Pause className="h-2.5 w-2.5 fill-current" />
                          ) : (
                            <Volume2 className="h-2.5 w-2.5" />
                          )}
                          <span>EN Moral</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const key = 'moral-hi';
                            if (isPlayingAudio && playingAudioKey === key) stopAudio();
                            else playAudio(activeStory.hindiMoral, undefined, 'hi', key);
                          }}
                          className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-bold transition-all ${isPlayingAudio && playingAudioKey === 'moral-hi'
                            ? 'bg-amber-600 text-white'
                            : 'bg-amber-50 text-amber-800 border border-amber-300 hover:bg-amber-600 hover:text-white'
                            }`}
                          title="Listen to Moral in Hindi (हिन्दी सीख)"
                        >
                          {isPlayingAudio && playingAudioKey === 'moral-hi' ? (
                            <Pause className="h-2.5 w-2.5 fill-current" />
                          ) : (
                            <Volume2 className="h-2.5 w-2.5" />
                          )}
                          <span>हिन्दी सीख</span>
                        </button>
                      </div>
                    </div>

                    {/* Interactive Vocabulary Chips with Pronunciation Audio */}
                    <div className="space-y-1.5 shrink-0">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-bold text-student-ink">
                          Story Vocabulary & Key Phrases ({activeStory.vocabulary.length})
                        </h3>
                        <span className="text-[10px] text-student-muted">Click any word to hear English / हिन्दी pronunciation</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {activeStory.vocabulary.map((vocab, vIdx) => {
                          const isPlayingVocabEn = isPlayingAudio && playingAudioKey === `vocab-${vIdx}-en`;
                          const isPlayingVocabHi = isPlayingAudio && playingAudioKey === `vocab-${vIdx}-hi`;

                          return (
                            <div
                              key={vIdx}
                              className={`inline-flex items-center gap-1.5 rounded-lg border bg-white px-2.5 py-1 text-xs shadow-card transition-all ${isPlayingVocabEn
                                ? 'border-student-primary bg-student-soft/40 ring-1 ring-student-primary'
                                : isPlayingVocabHi
                                  ? 'border-amber-400 bg-amber-50 ring-1 ring-amber-400'
                                  : 'border-student-border'
                                }`}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  const key = `vocab-${vIdx}-en`;
                                  if (isPlayingVocabEn) stopAudio();
                                  else playAudio(vocab.word, undefined, 'en', key);
                                }}
                                className="font-bold text-student-primary hover:underline flex items-center gap-1"
                                title="Listen in English"
                              >
                                <Volume2 className="h-3 w-3 inline opacity-70" />
                                {vocab.word}
                              </button>
                              <span className="text-[11px] text-student-muted font-medium">=</span>
                              <button
                                type="button"
                                onClick={() => {
                                  const key = `vocab-${vIdx}-hi`;
                                  if (isPlayingVocabHi) stopAudio();
                                  else playAudio(vocab.hindi, undefined, 'hi', key);
                                }}
                                className="text-[11px] text-amber-900 font-semibold hover:underline flex items-center gap-1 font-sans"
                                title="Listen in Hindi (हिन्दी आवाज़)"
                              >
                                <Volume2 className="h-3 w-3 inline text-amber-700 opacity-70" />
                                {vocab.hindi}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Interactive 5-Question Comprehension Quiz */}
                    <div id="assessment-section" data-assessment-section="true" className="rounded-xl border border-student-border bg-student-card p-4 space-y-3 shrink-0">
                      <div className="flex items-center justify-between border-b border-student-border pb-2 flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <HelpCircle className="h-4 w-4 text-student-primary" />
                          <span className="text-xs font-bold text-student-ink">
                            Story Comprehension Quiz — Question {storyQuizIdx + 1} of{' '}
                            {totalQuizQuestions}
                          </span>
                        </div>

                        {/* Question progress and direct jump pills (1 to 5) */}
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-medium text-student-muted mr-1 hidden sm:inline">
                            {answeredQuizCount} / {totalQuizQuestions} attempted
                          </span>
                          {activeStory.quiz.map((_, qIndex) => {
                            const isCurrent = storyQuizIdx === qIndex;
                            const isAnswered = storyQuizAnswers[qIndex] !== undefined;
                            return (
                              <button
                                key={qIndex}
                                type="button"
                                onClick={() => setStoryQuizIdx(qIndex)}
                                className={`h-6 w-6 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${isCurrent
                                  ? 'bg-student-primary text-white shadow-card ring-2 ring-student-primary/30'
                                  : isAnswered
                                    ? 'bg-student-soft text-student-primary border border-student-primary/40 hover:bg-student-primary hover:text-white'
                                    : 'bg-slate-100 text-student-muted hover:bg-slate-200'
                                  }`}
                                title={`Go to Question ${qIndex + 1}${isAnswered ? ' (Attempted)' : ' (Not attempted)'}`}
                              >
                                {qIndex + 1}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <h4 className="text-xs font-bold text-student-ink">
                        {activeQuizQuestion.question}
                      </h4>

                      <div className="grid grid-cols-2 gap-2">
                        {activeQuizQuestion.options.map((opt, oIdx) => {
                          const isSelected = storyQuizAnswers[storyQuizIdx] === oIdx;
                          const isCorrect = oIdx === activeQuizQuestion.correctIndex;

                          let style = 'border-student-border hover:border-slate-300 bg-white';
                          if (storyQuizSubmitted) {
                            if (isCorrect) {
                              style = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                            } else if (isSelected && !isCorrect) {
                              style = 'border-rose-400 bg-rose-50 text-rose-900 font-bold';
                            } else {
                              style = 'border-slate-200 bg-slate-50 text-slate-400';
                            }
                          } else if (isSelected) {
                            style = 'border-student-primary bg-student-soft/60 shadow-xs ring-1 ring-student-primary';
                          }

                          return (
                            <button
                              key={oIdx}
                              type="button"
                              disabled={storyQuizSubmitted}
                              onClick={() => {
                                setStoryQuizAnswers((prev) => ({
                                  ...prev,
                                  [storyQuizIdx]: oIdx,
                                }));
                              }}
                              className={`flex items-center gap-2 rounded-xl border-2 p-2.5 text-left transition-all ${storyQuizSubmitted ? 'cursor-default' : 'cursor-pointer'} ${style}`}
                            >
                              <span
                                className={`flex h-5 w-5 items-center justify-center rounded-md text-[10px] font-bold ${storyQuizSubmitted
                                  ? isCorrect
                                    ? 'bg-emerald-600 text-white'
                                    : isSelected
                                      ? 'bg-rose-600 text-white'
                                      : 'bg-slate-200 text-slate-500'
                                  : isSelected
                                    ? 'bg-student-primary text-white'
                                    : 'bg-slate-100 text-student-muted'
                                  }`}
                              >
                                {String.fromCharCode(65 + oIdx)}
                              </span>
                              <span className="text-xs font-medium text-student-ink">{opt}</span>
                            </button>
                          );
                        })}
                      </div>

                      {storyQuizSubmitted && activeQuizQuestion.explanation && (
                        <div className="rounded-lg bg-slate-50 border border-slate-200 p-2.5 text-[11px] text-student-muted">
                          <span className="font-bold text-student-ink">Explanation: </span>
                          {activeQuizQuestion.explanation}
                        </div>
                      )}

                      {/* Quiz Navigation */}
                      <div className="flex items-center justify-between pt-1">
                        <button
                          type="button"
                          disabled={storyQuizIdx === 0}
                          onClick={() => setStoryQuizIdx((prev) => Math.max(0, prev - 1))}
                          className="text-xs font-semibold text-student-muted hover:text-student-ink disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                        >
                          ← Previous Question
                        </button>

                        <div className="flex items-center gap-2">
                          {storyQuizIdx < totalQuizQuestions - 1 ? (
                            <button
                              type="button"
                              onClick={() => setStoryQuizIdx((prev) => Math.min(totalQuizQuestions - 1, prev + 1))}
                              className="rounded-lg bg-student-primary px-4 py-1.5 text-xs font-bold text-white hover:bg-student-primary-hover shadow-card transition-all cursor-pointer"
                            >
                              Next Question →
                            </button>
                          ) : !storyQuizSubmitted ? (
                            <button
                              type="button"
                              disabled={!allQuizAttempted}
                              onClick={() => setStoryQuizSubmitted(true)}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-student-primary px-4 py-1.5 text-xs font-bold text-white hover:bg-student-primary-hover shadow-card transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                              title={
                                allQuizAttempted
                                  ? 'Submit Quiz Answers'
                                  : `Please attempt all questions before submitting (${answeredQuizCount}/${totalQuizQuestions})`
                              }
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>
                                Submit {allQuizAttempted ? '' : `(${answeredQuizCount}/${totalQuizQuestions})`}
                              </span>
                            </button>
                          ) : (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={handleSaveAndQuitStory}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-student-primary px-4 py-1.5 text-xs font-bold text-white hover:bg-student-primary shadow-card transition-all cursor-pointer"
                                title="Save test score and return to dashboard"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span>Save &amp; Exit</span>
                              </button>
                              <NextLessonButton onBeforeNavigate={handleSaveAndQuitStory} />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* ── SUB-MODE 2: 60 PROGRESSIVE BILINGUAL SENTENCES ── */
                  <div className="flex-1 min-h-0 overflow-y-auto flex flex-col justify-between space-y-3 my-2 pr-1">
                    {/* Level Tabs */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 shrink-0 border-b border-student-border">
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
                            ? 'bg-student-primary text-white shadow-card'
                            : 'bg-slate-100 text-student-muted hover:bg-slate-200 hover:text-student-ink'
                            }`}
                        >
                          {lvl.shortName} ({lvl.sentences.length})
                        </button>
                      ))}
                    </div>

                    {/* Sentence Stepper Header */}
                    <div className="flex items-center justify-between text-xs font-bold shrink-0 pt-1 flex-wrap gap-2">
                      <div className="flex items-center gap-2 text-student-primary">
                        <BookOpen className="h-4 w-4" />
                        <span>
                          {activeReadingLevel.title.toUpperCase()} · SENTENCE{' '}
                          {preA1SentenceIdx + 1} OF {activeReadingLevel.sentences.length}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 border border-emerald-200" title="1 question = 1 mark (Total 60 Marks)">
                          Score: {preA1CorrectCount} / 60 marks (1 mark/Q)
                        </span>
                        <span className="rounded-full bg-student-soft px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                          Answered: {preA1AnsweredCount} / {totalPreA1Sentences}
                        </span>
                        <span className="rounded-full bg-student-canvas px-2.5 py-0.5 text-[11px] font-semibold text-student-muted border border-student-border">
                          Overall: Sentence #{activeSentence.id} of {totalPreA1Sentences}
                        </span>
                      </div>
                    </div>

                    {/* Segmented Progress Bar */}
                    <div className="grid grid-flow-col auto-cols-fr gap-1 shrink-0">
                      {activeReadingLevel.sentences.map((sItem, i) => {
                        const isAnswered = preA1SentenceAnswers[sItem.id] !== undefined;
                        return (
                          <button
                            key={sItem.id}
                            type="button"
                            onClick={() => {
                              stopAudio();
                              setPreA1SentenceIdx(i);
                              setPreA1Checked(false);
                              setPreA1SelectedOption(null);
                            }}
                            title={`Sentence #${sItem.id}${isAnswered ? ' (Attempted)' : ''}`}
                            className={`h-2 rounded-full transition-all cursor-pointer ${i === preA1SentenceIdx
                              ? 'bg-student-primary'
                              : isAnswered || i < preA1SentenceIdx
                                ? 'bg-student-primary'
                                : 'bg-student-border hover:bg-slate-300'
                              }`}
                          />
                        );
                      })}
                    </div>

                    {/* Active Sentence Display Box */}
                    <div className="rounded-2xl border-2 border-student-primary/30 bg-gradient-to-br from-white via-white to-student-soft/30 p-5 text-center shadow-xs space-y-2 shrink-0">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-student-primary">
                        ENGLISH SENTENCE • READ ALOUD
                      </span>
                      <h2 className="text-2xl font-bold tracking-tight text-student-ink leading-snug">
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
                    <div className="rounded-xl border border-student-border bg-student-canvas p-3 space-y-2 shrink-0">
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => {
                            if (isPlayingAudio) stopAudio();
                            else playAudio(activeSentence.en);
                          }}
                          className="flex h-10 w-10 items-center justify-center rounded-full bg-student-primary text-white shadow-card hover:bg-student-primary-hover transition-all shrink-0"
                        >
                          {isPlayingAudio ? (
                            <Pause className="h-4 w-4 fill-white" />
                          ) : (
                            <Play className="h-4 w-4 fill-white ml-0.5" />
                          )}
                        </button>

                        <div className="flex-1 space-y-1">
                          <div className="flex justify-between text-xs font-semibold text-student-muted">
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
                                  ? 'bg-student-primary'
                                  : 'bg-student-border'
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
                            className="rounded-lg border border-student-border bg-white px-2 py-1 text-xs font-bold text-student-ink hover:bg-slate-100"
                          >
                            {audioSpeed}
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsMuted(!isMuted)}
                            className="rounded-lg p-1.5 text-student-muted hover:bg-slate-200"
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
                      <div className="flex items-center justify-between text-xs font-bold text-student-ink">
                        <span>Comprehension Check: Select the matching Hindi translation</span>
                        {(preA1Checked || preA1QuizSubmitted) && (
                          <span
                            className={`text-xs font-bold ${currentPreA1Selection === activeSentence.id
                              ? 'text-student-primary'
                              : 'text-red-500'
                              }`}
                          >
                            {currentPreA1Selection === activeSentence.id
                              ? '✓ Correct Translation!'
                              : currentPreA1Selection !== null
                                ? '✕ Incorrect (Correct translation highlighted)'
                                : 'Not attempted'}
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {preA1Options.map((opt, oIdx) => {
                          const isSelected = currentPreA1Selection === opt.id;
                          let style = 'border-student-border hover:border-slate-300 bg-white';
                          if (preA1QuizSubmitted) {
                            if (opt.correct) {
                              style = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                            } else if (isSelected && !opt.correct) {
                              style = 'border-rose-400 bg-rose-50 text-rose-900 font-bold';
                            } else {
                              style = 'border-slate-200 bg-slate-50 text-slate-400';
                            }
                          } else if (isSelected) {
                            if (preA1Checked) {
                              style = opt.correct
                                ? 'border-student-primary bg-student-soft'
                                : 'border-red-500 bg-red-50';
                            } else {
                              style = 'border-student-primary bg-student-soft/40 shadow-xs';
                            }
                          }

                          return (
                            <button
                              key={opt.id}
                              type="button"
                              disabled={preA1QuizSubmitted}
                              onClick={() => {
                                if (preA1QuizSubmitted) return;
                                setPreA1SelectedOption(opt.id);
                                setPreA1SentenceAnswers((prev) => ({
                                  ...prev,
                                  [activeSentence.id]: opt.id,
                                }));
                                setPreA1Checked(false);
                              }}
                              className={`flex items-center gap-2.5 rounded-xl border-2 p-2.5 text-left transition-all ${preA1QuizSubmitted ? 'cursor-default' : 'cursor-pointer'
                                } ${style}`}
                            >
                              <span
                                className={`flex h-5 w-5 items-center justify-center rounded-md text-[10px] font-bold ${preA1QuizSubmitted
                                  ? opt.correct
                                    ? 'bg-emerald-600 text-white'
                                    : isSelected
                                      ? 'bg-rose-600 text-white'
                                      : 'bg-slate-200 text-slate-500'
                                  : isSelected
                                    ? 'bg-student-primary text-white'
                                    : 'bg-slate-100 text-student-muted'
                                  }`}
                              >
                                {String.fromCharCode(65 + oIdx)}
                              </span>
                              <span className="text-xs font-medium text-student-ink truncate">
                                {opt.text}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Sentence Stepper Controls */}
                    <div className="flex items-center justify-between border-t border-student-border pt-2 shrink-0 flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={preA1LevelIdx === 0 && preA1SentenceIdx === 0}
                        onClick={handlePrevSentence}
                        className="flex items-center gap-1.5 rounded-xl border border-student-border px-4 py-2 text-xs font-bold text-student-ink hover:bg-slate-100 disabled:opacity-40 transition-all"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Previous sentence</span>
                      </button>

                      <div className="flex items-center gap-2">
                        {!preA1QuizSubmitted && (
                          <button
                            type="button"
                            disabled={currentPreA1Selection === null}
                            onClick={() => setPreA1Checked(true)}
                            className="rounded-xl border border-student-primary text-student-primary px-4 py-2 text-xs font-bold hover:bg-student-soft disabled:opacity-40 transition-all"
                          >
                            Check translation
                          </button>
                        )}

                        {!isFinal60thSentence ? (
                          <button
                            type="button"
                            onClick={handleNextSentence}
                            className="flex items-center gap-1.5 rounded-xl bg-student-primary px-5 py-2 text-xs font-bold text-white shadow-card hover:bg-student-primary-hover transition-all"
                          >
                            <span>
                              {preA1SentenceIdx < activeReadingLevel.sentences.length - 1
                                ? 'Next sentence'
                                : 'Next level'}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        ) : !preA1QuizSubmitted ? (
                          <button
                            type="button"
                            onClick={() => {
                              stopAudio();
                              setPreA1QuizSubmitted(true);
                            }}
                            className="flex items-center gap-1.5 rounded-xl bg-student-primary px-5 py-2 text-xs font-bold text-white shadow-card hover:bg-student-primary-hover transition-all cursor-pointer"
                            title="Submit all 60 progressive sentences quiz answers"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Submit Quiz</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={handleSaveAndQuitSentences}
                            className="flex items-center gap-1.5 rounded-xl bg-student-primary px-5 py-2 text-xs font-bold text-white shadow-card hover:bg-student-primary transition-all cursor-pointer"
                            title="Save score, mark as Done, and return to dashboard"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Save &amp; Quit</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* End of 60th Question Action Bar: Submit first, then Save & Quit */}
                    {(isFinal60thSentence || preA1QuizSubmitted) && (
                      <div className="rounded-2xl border-2 border-student-primary/30 bg-gradient-to-r from-student-soft via-white to-student-soft p-4 shrink-0 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs animate-in fade-in duration-300">
                        <div className="space-y-1 text-center sm:text-left">
                          <div className="flex items-center justify-center sm:justify-start gap-2">
                            <CheckCircle2 className="h-5 w-5 text-student-primary" />
                            <h4 className="text-sm font-bold text-student-ink">
                              {!preA1QuizSubmitted
                                ? `Sentence #60 of ${totalPreA1Sentences} Reached — Ready to Submit`
                                : `Quiz Submitted! Score: ${preA1CorrectCount} / 60 marks (${Math.round((preA1CorrectCount / totalPreA1Sentences) * 100)}%)`}
                            </h4>
                          </div>
                          <p className="text-xs text-student-muted">
                            {!preA1QuizSubmitted
                              ? `${preA1AnsweredCount} of 60 questions answered. Each question is worth 1 mark (Total 60 marks). Click Submit Quiz to evaluate your score.`
                              : `Evaluated 60 questions at 1 mark each: ${preA1CorrectCount} marks obtained out of 60 marks (${preA1AnsweredCount} attempted). Click Save & Quit to record your score.`}
                          </p>
                        </div>

                        {!preA1QuizSubmitted ? (
                          <button
                            type="button"
                            onClick={() => {
                              stopAudio();
                              setPreA1QuizSubmitted(true);
                            }}
                            className="inline-flex items-center gap-2 rounded-xl bg-student-primary px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover active:scale-98 transition-all shrink-0 cursor-pointer"
                            title="Submit Quiz Answers"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Submit Quiz</span>
                          </button>
                        ) : (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={handleSaveAndQuitSentences}
                              className="inline-flex items-center gap-2 rounded-xl bg-student-primary px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-student-primary active:scale-98 transition-all shrink-0 cursor-pointer"
                              title="Save score, mark Done, and return to dashboard"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                              <span>Save &amp; Quit</span>
                            </button>
                            <NextLessonButton onBeforeNavigate={handleSaveAndQuitSentences} />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Right 1 Col: Pre-A1 Companion Panel */}
              <div className="flex flex-col justify-between gap-3 min-h-0">
                {/* Dynamic Placement & Exercise Score Card */}
                {preA1Mode === 'sentences' ? (
                  (() => {
                    const latestSentenceAttempt = studentAttempts.find(
                      (a) =>
                        a.spaceId === 'pre_a1' &&
                        (a.attemptId.startsWith('01_pt_reading_') ||
                          a.topicName.toLowerCase().includes('60 progressive') ||
                          a.unitName.toLowerCase().includes('60 progressive'))
                    );
                    const pct = Math.round((preA1CorrectCount / 60) * 100);
                    const grade =
                      pct >= 80
                        ? 'A (Mastery)'
                        : pct >= 60
                          ? 'B (Proficient)'
                          : pct >= 40
                            ? 'C (Developing)'
                            : 'Needs Practice';

                    if (preA1QuizSubmitted) {
                      return (
                        <div className="rounded-2xl border border-student-border bg-student-soft p-3.5 space-y-2 shrink-0 shadow-card">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-student-primary">
                              <Award className="h-4 w-4" />
                              <span>Diagnostic Score (Evaluated)</span>
                            </div>
                            <span className="rounded-full bg-student-primary text-white px-2 py-0.5 text-[10px] font-extrabold">
                              {pct}% • Grade {grade}
                            </span>
                          </div>
                          <div className="text-xs text-student-ink space-y-1">
                            <div className="font-bold text-sm text-student-primary">
                              Score: {preA1CorrectCount} / 60 marks
                            </div>
                            <p className="text-[11px] text-student-primary/90 leading-snug">
                              Calculated from 60 questions (1 mark per question). {preA1CorrectCount} correct, {60 - preA1CorrectCount} incorrect/unanswered.
                            </p>
                          </div>
                        </div>
                      );
                    }

                    if (latestSentenceAttempt) {
                      return (
                        <div className="rounded-2xl border border-student-border bg-student-soft p-3.5 space-y-2 shrink-0 shadow-card">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-student-primary">
                              <Award className="h-4 w-4" />
                              <span>Diagnostic Score on Record</span>
                            </div>
                            <span className="rounded-full bg-student-primary text-white px-2 py-0.5 text-[10px] font-extrabold">
                              {latestSentenceAttempt.percentage}% • Grade {latestSentenceAttempt.grade}
                            </span>
                          </div>
                          <div className="text-xs text-student-ink space-y-1">
                            <div className="font-bold">
                              Score: {latestSentenceAttempt.score} / {latestSentenceAttempt.total} marks
                            </div>
                            <p className="text-[11px] text-student-primary/90 leading-snug">
                              60 questions evaluated at 1 mark each. {latestSentenceAttempt.teacherNotes || 'Verified placement baseline.'}
                            </p>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div className="rounded-2xl border border-student-primary/25 bg-student-soft/40 p-3.5 space-y-2 shrink-0 shadow-card">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-student-primary">
                            <Award className="h-4 w-4" />
                            <span>Sentence Diagnostic Scoring</span>
                          </div>
                          <span className="rounded-full bg-student-primary text-white px-2 py-0.5 text-[10px] font-extrabold">
                            1 Mark / Q
                          </span>
                        </div>
                        <div className="text-xs text-student-ink space-y-1">
                          <div className="font-bold text-sm text-student-primary">
                            Current Score: {preA1CorrectCount} / 60 marks
                          </div>
                          <p className="text-[11px] text-student-muted leading-snug">
                            Total 60 questions · 1 mark per question. {preA1AnsweredCount} of 60 answered ({preA1AnsweredCount > 0 ? Math.round((preA1CorrectCount / preA1AnsweredCount) * 100) : 0}% accuracy).
                          </p>
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  (() => {
                    const matchedStoryAttempt = studentAttempts.find(
                      (a) =>
                        a.spaceId === 'pre_a1' &&
                        (a.attemptId.includes(activeStory.id) ||
                          a.topicName.toLowerCase().includes(activeStory.title.toLowerCase()) ||
                          a.unitName.toLowerCase().includes(activeStory.title.toLowerCase()))
                    );
                    if (storyQuizSubmitted) {
                      const total = activeStory.quiz.length;
                      const sCorrect = activeStory.quiz.filter(
                        (q, qi) => storyQuizAnswers[qi] !== undefined && storyQuizAnswers[qi] === q.correctIndex
                      ).length;
                      const sPct = Math.round((sCorrect / total) * 100);
                      return (
                        <div className="rounded-2xl border border-student-border bg-student-soft p-3.5 space-y-2 shrink-0 shadow-card">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-student-primary">
                              <Award className="h-4 w-4" />
                              <span>Story Quiz Evaluated</span>
                            </div>
                            <span className="rounded-full bg-student-primary text-white px-2 py-0.5 text-[10px] font-extrabold">
                              {sPct}%
                            </span>
                          </div>
                          <div className="text-xs text-student-ink space-y-1">
                            <div className="font-bold">Score: {sCorrect} / {total} correct</div>
                            <p className="text-[11px] text-student-primary/90 leading-snug">
                              {activeStory.title} comprehension quiz submitted.
                            </p>
                          </div>
                        </div>
                      );
                    }
                    if (matchedStoryAttempt) {
                      return (
                        <div className="rounded-2xl border border-student-border bg-student-soft p-3.5 space-y-2 shrink-0 shadow-card">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-student-primary">
                              <Award className="h-4 w-4" />
                              <span>Story Score on Record</span>
                            </div>
                            <span className="rounded-full bg-student-primary text-white px-2 py-0.5 text-[10px] font-extrabold">
                              {matchedStoryAttempt.percentage}% • Grade {matchedStoryAttempt.grade}
                            </span>
                          </div>
                          <div className="text-xs text-student-ink space-y-1">
                            <div className="font-bold">Score: {matchedStoryAttempt.score} / {matchedStoryAttempt.total} correct</div>
                            <p className="text-[11px] text-student-primary/90 leading-snug">
                              {matchedStoryAttempt.recommendations || 'Verified fable reading baseline.'}
                            </p>
                          </div>
                        </div>
                      );
                    }
                    return (
                      <div className="rounded-2xl border border-student-border bg-student-soft p-3.5 space-y-2 shrink-0 shadow-card">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-student-primary">
                            <Award className="h-4 w-4" />
                            <span>Story Reading Mode</span>
                          </div>
                          <span className="rounded-full bg-student-primary text-white px-2 py-0.5 text-[10px] font-extrabold">
                            5 Questions
                          </span>
                        </div>
                        <div className="text-xs text-student-ink space-y-1">
                          <div className="font-bold">{activeStory.title}</div>
                          <p className="text-[11px] text-student-primary/90 leading-snug">
                            Read the bilingual story and complete the 5-question comprehension quiz.
                          </p>
                        </div>
                      </div>
                    );
                  })()
                )}

                {/* Pre-A1 Study Notebook */}
                <div className="rounded-2xl border border-student-border bg-white p-4 flex flex-col justify-between flex-1 min-h-0 shadow-card">
                  <div className="flex items-center justify-between shrink-0 pb-1">
                    <h3 className="text-xs font-bold text-student-ink">My notebook</h3>
                    <button
                      type="button"
                      onClick={() => setIsAddingNote(true)}
                      className="flex items-center gap-1 text-xs font-bold text-student-primary hover:underline"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add note</span>
                    </button>
                  </div>

                  <div className="flex-1 min-h-0 overflow-y-auto space-y-1.5 my-1 pr-1">
                    {notes.map((note, i) => (
                      <div
                        key={i}
                        className="rounded-lg bg-slate-50 p-2 text-xs text-student-ink border border-student-border/60"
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
                          className="w-full rounded-md border border-student-primary p-2 text-xs outline-hidden resize-none"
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
                            className="rounded bg-student-primary px-2.5 py-1 text-xs font-bold text-white"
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
        ) : isWritingAssessmentLesson ? (
          /* ── VIEW: WRITING ASSESSMENT TASKS (10 STRUCTURED WRITING TASKS) ── */
          <WritingAssessmentView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onLessonCompleted={(score, total) => {
              stopAudio();
              const unitId = '10_wr_tasks';
              setCompletedStories((prev) => {
                const next = new Set(prev);
                next.add(unitId);
                next.add(`lesson_${unitId}`);
                next.add('Writing_Assessment_Tasks');
                return Array.from(next);
              });

              const pct = Math.round((score / total) * 100);
              const grade = pct >= 80 ? 'A (Mastery)' : pct >= 60 ? 'B (Proficient)' : 'C (Developing)';
              const now = new Date();
              const newRec: StudentAttemptRecord = {
                attemptId: `wr_task_${Date.now()}`,
                studentId: displayStudentId,
                timestamp: now.toISOString(),
                formattedDate:
                  now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                  ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                spaceId: '10_grammar_and_test_bank',
                spaceName: 'Grammar & Test Bank',
                unitName: 'Writing Assessment Tasks: 10 Structured Writing Tasks',
                topicName: 'Writing Assessment Tasks (Sentence, Paragraph, Letter, Story, Resume & Job App)',
                category: 'Writing Assessment',
                score,
                total,
                percentage: pct,
                grade,
                difficulty: 'All Levels Assessment',
                cefrLevel: 'B1-B2',
                timeSpentSeconds: 600,
                formattedDuration: '10m 00s',
                paperType: 'comprehension',
                attemptNumber: 1,
              };
              recordStudentAttempt(newRec);
              finishLessonAndNavigate();
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isListeningBankLesson ? (
          /* ── VIEW: LISTENING QUESTION BANK (10 AUDIOS · 30 QUESTIONS) ── */
          <ListeningQuestionBankView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onLessonCompleted={(score, total) => {
              stopAudio();
              const unitId = '10_lis_bank';
              setCompletedStories((prev) => {
                const next = new Set(prev);
                next.add(unitId);
                next.add(`lesson_${unitId}`);
                next.add('Listening_Question_Bank');
                return Array.from(next);
              });

              const pct = Math.round((score / total) * 100);
              const grade = pct >= 80 ? 'A (Mastery)' : pct >= 60 ? 'B (Proficient)' : 'C (Developing)';
              const now = new Date();
              const newRec: StudentAttemptRecord = {
                attemptId: `lis_bank_${Date.now()}`,
                studentId: displayStudentId,
                timestamp: now.toISOString(),
                formattedDate:
                  now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                  ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                spaceId: '10_grammar_and_test_bank',
                spaceName: 'Grammar & Test Bank',
                unitName: 'Listening Question Bank: 10 Passages & 30 Questions',
                topicName: 'Listening Question Bank (30 Diagnostic MCQs)',
                category: 'Listening Comprehension',
                score,
                total,
                percentage: pct,
                grade,
                difficulty: 'All Levels Diagnostic',
                cefrLevel: 'B1-B2',
                timeSpentSeconds: 420,
                formattedDuration: '7m 00s',
                paperType: 'comprehension',
                attemptNumber: 1,
              };
              recordStudentAttempt(newRec);
              finishLessonAndNavigate();
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isReadingBankLesson ? (
          /* ── VIEW: READING QUESTION BANK (9 PASSAGES · 45 QUESTIONS) ── */
          <ReadingQuestionBankView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('10_rd_bank', 'Reading_Question_Bank')
            }
            onSaveAndNext={() => {
              stopAudio();
              markA2LessonDoneAndExit('10_rd_bank', 'Reading_Question_Bank');
              if (typeof window !== 'undefined' && (window as any).labLessonNavigation?.triggerNextLesson) {
                (window as any).labLessonNavigation.triggerNextLesson();
              }
            }}
            onLessonCompleted={(score, total) => {
              stopAudio();
              const unitId = '10_rd_bank';
              setCompletedStories((prev) => {
                const next = new Set(prev);
                next.add(unitId);
                next.add(`lesson_${unitId}`);
                next.add('Reading_Question_Bank');
                return Array.from(next);
              });

              const pct = Math.round((score / total) * 100);
              const grade = pct >= 85 ? 'A (Mastery)' : pct >= 70 ? 'B (Proficient)' : 'C (Developing)';
              const now = new Date();
              const newRec: StudentAttemptRecord = {
                attemptId: `rd_bank_${Date.now()}`,
                studentId: displayStudentId,
                timestamp: now.toISOString(),
                formattedDate:
                  now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                  ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                spaceId: '10_grammar_and_test_bank',
                spaceName: 'Grammar & Test Bank',
                unitName: 'Reading Question Bank: 9 Passages & 45 Questions',
                topicName: 'Reading Question Bank (45 Standardized MCQs)',
                category: 'Reading Comprehension',
                score,
                total,
                percentage: pct,
                grade,
                difficulty: 'All Levels Diagnostic',
                cefrLevel: 'B1-B2',
                timeSpentSeconds: 600,
                formattedDuration: '10m 00s',
                paperType: 'comprehension',
                attemptNumber: 1,
              };
              recordStudentAttempt(newRec);
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isSpeakingTasksLesson ? (
          /* ── VIEW: SPEAKING ASSESSMENT TASKS (10 IMAGE DESCRIPTIONS · 3-MIN VOICE RECORDINGS) ── */
          <SpeakingAssessmentView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('10_spk_tasks', 'Speaking_Assessment_Tasks')
            }
            onTaskSubmitted={(taskNumber, taskTopic, score, total, submission) => {
              const now = new Date();
              const pct = Math.round((score / total) * 100);
              const newRec: StudentAttemptRecord = {
                attemptId: `spk_task_${taskNumber}_${Date.now()}`,
                studentId: displayStudentId,
                timestamp: now.toISOString(),
                formattedDate:
                  now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                  ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                spaceId: '10_grammar_and_test_bank',
                spaceName: 'Grammar & Test Bank',
                unitName: 'Speaking Assessment Tasks',
                topicName: `Task ${taskNumber}: ${taskTopic}`,
                category: 'Speaking Assessment',
                score: Math.round(score),
                total: total,
                percentage: pct,
                grade: submission.transcriptUnavailable
                  ? 'Pending review'
                  : submission.overallBand.split(' · ')[0] || 'Band 8.0',
                difficulty: 'B2-C1 Assessment',
                cefrLevel: 'B2-C1',
                timeSpentSeconds: submission.durationSeconds,
                formattedDuration: '3m 00s',
                paperType: 'comprehension',
                attemptNumber: 1,
                writtenSubmission: {
                  taskType: 'Oral Speaking Assessment (3-Minute Description)',
                  prompt: `Task ${taskNumber}: Describe the image and speak for 3 minutes in English (${taskTopic})`,
                  submittedText: submission.transcribedText,
                  wordCount: submission.wordCount,
                  grammarAccuracy: submission.grammarScore * 10,
                  cefrEstimate: submission.overallBand,
                  strengths: submission.strengths,
                  improvements: submission.tips,
                  voiceResponses: [
                    {
                      questionIndex: taskNumber,
                      questionPrompt: `Task ${taskNumber}: Describe the image and speak for 3 minutes (${taskTopic})`,
                      writtenAnswer: submission.transcribedText,
                      audioDataUrl: submission.audioUrl,
                      durationSeconds: submission.durationSeconds,
                      score: Math.round(score),
                      grade: submission.transcriptUnavailable
                        ? 'Pending teacher review'
                        : submission.overallBand,
                    },
                  ],
                },
              };
              recordStudentAttempt(newRec);
            }}
            onLessonCompleted={(score, total) => {
              stopAudio();
              const unitId = '10_spk_tasks';
              setCompletedStories((prev) => {
                const next = new Set(prev);
                next.add(unitId);
                next.add(`lesson_${unitId}`);
                next.add('Speaking_Assessment_Tasks');
                return Array.from(next);
              });

              const pct = Math.round((score / total) * 100);
              const grade = pct >= 85 ? 'Band 8.5 (Mastery)' : pct >= 70 ? 'Band 8.0 (Proficient)' : 'Band 7.0 (Developing)';
              const now = new Date();
              const newRec: StudentAttemptRecord = {
                attemptId: `spk_tasks_${Date.now()}`,
                studentId: displayStudentId,
                timestamp: now.toISOString(),
                formattedDate:
                  now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                  ' ' +
                  now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                spaceId: '10_grammar_and_test_bank',
                spaceName: 'Grammar & Test Bank',
                unitName: 'Speaking Assessment Tasks',
                topicName: 'Speaking Assessment Tasks',
                category: 'Speaking Assessment',
                score,
                total,
                percentage: pct,
                grade,
                difficulty: 'All Levels Diagnostic',
                cefrLevel: 'B2-C1',
                timeSpentSeconds: 1800,
                formattedDuration: '30m 00s',
                paperType: 'comprehension',
                attemptNumber: 1,
              };
              recordStudentAttempt(newRec);
            }}
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
          />
        ) : isAttemptHistoryLesson ? (
          /* ── VIEW: GRAMMAR & TEST BANK -> ATTEMPT HISTORY ── */
          <AttemptHistoryBankView
            attempts={studentAttempts}
            studentId={displayStudentId}
            studentName={studentName}
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('10_attempt_history', 'Attempt_History')
            }
            onOpenTopic={(record) => openAttemptRecordInWorkspace(record, false)}
            onSwitchGrammarModule={(target) => {
              const gFlats = syllabusProgress.bySpaceId['10_grammar_and_test_bank']?.flatLessons ?? [];
              const targetIdMap: Record<string, string> = {
                wr_tasks: '10_wr_tasks',
                spk_tasks: '10_spk_tasks',
                lis_bank: '10_lis_bank',
                vocab_bank: '10_vocab_bank',
                rd_bank: '10_rd_bank',
                quiz: '10_tense_quizzes',
                guide: '10_tense_quizzes',
              };
              const targetUnitId = targetIdMap[target];
              const targetFlat = gFlats.find((f) => f.leaf.id === targetUnitId);
              if (targetFlat && !targetFlat.unlocked) return;

              stopAudio();
              if (target === 'wr_tasks') {
                setActiveUnitId('10_wr_tasks');
                setActiveLessonTitle('Writing Assessment Tasks');
              } else if (target === 'spk_tasks') {
                setActiveUnitId('10_spk_tasks');
                setActiveLessonTitle('Speaking Assessment Tasks');
              } else if (target === 'lis_bank') {
                setActiveUnitId('10_lis_bank');
                setActiveLessonTitle('Listening Question Bank');
              } else if (target === 'vocab_bank') {
                setActiveUnitId('10_vocab_bank');
                setActiveLessonTitle('Vocabulary Question Bank');
              } else if (target === 'rd_bank') {
                setActiveUnitId('10_rd_bank');
                setActiveLessonTitle('Reading Question Bank');
              } else {
                setActiveUnitId('10_tense_quizzes');
                setActiveLessonTitle('Tense-Wise Quizzes & Diagnostics');
                setTenseMode(target);
              }
              setActiveTab('lesson');
            }}
          />
        ) : isVocabBankLesson ? (
          /* ── VIEW: VOCABULARY QUESTION BANK & DICTIONARY EXPLORER (DATABASE SEARCH) ── */
          <VocabularyBankDictionaryView
            onBackToDashboard={() => {
              stopAudio();
              setActiveTab('dashboard');
            }}
            onSaveAndExit={() =>
              markA2LessonDoneAndExit('10_vocab_bank', 'Vocabulary_Question_Bank')
            }
            studentId={student.id || student.serviceNumber}
            studentName={student.fullName}
            stationToken={stationToken}
          />
        ) : currentSpace.id === '10_grammar_and_test_bank' &&
          activeUnitId !== '10_rd_bank' &&
          activeUnitId !== '10_spk_tasks' ? (
          /* ── VIEW 2C: TENSE-WISE QUIZZES & 12 TENSES MASTERCLASS (DATABASE + PROCEDURAL ENGINE) ── */
          <main className="flex-1 min-h-0 overflow-y-auto p-6 flex flex-col justify-between gap-3 bg-student-canvas relative">
            {/* Top Subheader */}
            <div className="flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setActiveTab('dashboard');
                }}
                className="flex items-center gap-2 text-xs font-semibold text-student-muted hover:text-student-ink transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Return to Grammar Hub</span>
              </button>

              {/* Timer & Header Action Controls */}
              <div className="flex items-center gap-3">
                {/* Finish Test Header Button (Active only when exam is ongoing) */}
                {tenseTimerActive && !isTestSubmitted ? (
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
                ) : !isTestSubmitted ? (
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 border border-amber-200">
                    <Lock className="h-3.5 w-3.5 text-amber-600" />
                    <span>Test Locked</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleGenerateFreshPaper}
                    className="flex items-center gap-1.5 rounded-xl bg-student-primary px-3.5 py-1.5 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs transition-all"
                    title="Synthesize 50 brand-new procedural questions"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Fresh 50 Qs Paper</span>
                  </button>
                )}

                {/* Wall-Clock Continuous Timer */}
                <div
                  className={`flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-bold border transition-colors ${isTestSubmitted
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200 shadow-card'
                    : tenseTimerSeconds < 300
                      ? 'bg-red-50 text-red-600 border-red-200 animate-pulse'
                      : 'bg-white text-student-ink border-student-border shadow-card'
                    }`}
                >
                  <Clock3 className="h-3.5 w-3.5 text-student-primary" />
                  <span>
                    {isTestSubmitted ? 'Finished' : formatTenseTimer(tenseTimerSeconds)}
                  </span>
                  {!isTestSubmitted && (
                    <button
                      type="button"
                      disabled={tenseTimerActive}
                      onClick={() => {
                        if (!tenseTimerActive) {
                          setTargetEndTime(Date.now() + tenseTimerSeconds * 1000);
                          setTenseTimerActive(true);
                        }
                      }}
                      className={`ml-1 flex items-center gap-1 rounded-lg px-2.5 py-0.5 text-[11px] font-bold transition-all ${
                        tenseTimerActive
                          ? 'bg-slate-100 text-slate-400 border border-slate-200 opacity-60 cursor-not-allowed select-none'
                          : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs cursor-pointer active:scale-95'
                      }`}
                      title={
                        tenseTimerActive
                          ? 'Timer is running (cannot be paused)'
                          : 'Click to start the timer'
                      }
                    >
                      <Play className="h-3 w-3 fill-current" />
                      <span>{tenseTimerActive ? 'Running' : 'Start'}</span>
                    </button>
                  )}
                </div>

                <div className="hidden sm:flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-3 py-1.5 text-xs font-bold text-student-ink shadow-card">
                  <Target className="h-3.5 w-3.5 text-student-primary" />
                  <span>Pass: 30/50</span>
                </div>
              </div>
            </div>

            {/* ── SUB-VIEW A: EXAM / REVIEW WORKSPACE ───────────────────────── */}
            {tenseMode === 'quiz' ? (
              !tenseTimerActive && !isTestSubmitted ? (
                /* ── TENSE QUIZ LOCKED INSTRUCTIONS & START SCREEN ── */
                <div className="flex-1 min-h-0 overflow-y-auto flex flex-col items-center justify-start py-6 px-4 sm:px-6">
                  <div className="w-full max-w-4xl rounded-3xl border border-student-border bg-white p-6 sm:p-8 shadow-xs space-y-6">
                    {/* Header with lock status */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-student-border pb-5">
                      <div className="flex items-start gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-500 text-white shadow-md">
                          <Lock className="h-6 w-6" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-extrabold uppercase tracking-wider text-student-primary">
                              Grammar &amp; Test Bank • Tenses Wise Quizzes
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-black text-amber-800 border border-amber-200">
                              <Lock className="h-3 w-3 text-amber-600" />
                              Test Locked (परीक्षा लॉक है)
                            </span>
                          </div>
                          <h2 className="text-xl sm:text-2xl font-black text-student-ink mt-0.5">
                            Tense-Wise Comprehensive Assessment
                          </h2>
                          <p className="text-xs sm:text-sm font-semibold text-student-primary">
                            काल-वार व्याकरण प्रश्नोत्तरी (12 Tenses Assessment)
                          </p>
                        </div>
                      </div>

                      {/* Prominent Start Button (Top) */}
                      <button
                        type="button"
                        onClick={() => {
                          setTargetEndTime(Date.now() + tenseTimerSeconds * 1000);
                          setTenseTimerActive(true);
                        }}
                        className="inline-flex items-center justify-center gap-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 px-6 py-3 text-sm font-black text-white shadow-md shadow-emerald-600/20 transition-all cursor-pointer shrink-0"
                        title="Click to start 25-minute test"
                      >
                        <Play className="h-4 w-4 fill-current" />
                        <span>Start Test • टेस्ट शुरू करें</span>
                      </button>
                    </div>

                    {/* Quick Stats Grid (4 Badges) */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="rounded-2xl border border-student-primary/25 bg-student-canvas p-4 text-center space-y-1">
                        <span className="text-[11px] font-extrabold text-student-primary uppercase tracking-wide block">
                          Total Questions
                        </span>
                        <div className="text-xl sm:text-2xl font-black text-student-ink">50 MCQs</div>
                        <span className="text-[11px] text-student-muted">All 12 Tenses Covered</span>
                      </div>

                      <div className="rounded-2xl border border-blue-100 bg-blue-50/40 p-4 text-center space-y-1">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase tracking-wide block">
                          Time Allowed
                        </span>
                        <div className="text-xl sm:text-2xl font-black text-student-ink">25 Mins</div>
                        <span className="text-[11px] text-student-muted">Continuous Countdown</span>
                      </div>

                      <div className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4 text-center space-y-1">
                        <span className="text-[11px] font-extrabold text-emerald-700 uppercase tracking-wide block">
                          Pass Benchmark
                        </span>
                        <div className="text-xl sm:text-2xl font-black text-student-ink">30 / 50</div>
                        <span className="text-[11px] text-student-muted">60% Passing Score</span>
                      </div>

                      <div className="rounded-2xl border border-amber-100 bg-amber-50/40 p-4 text-center space-y-1">
                        <span className="text-[11px] font-extrabold text-amber-800 uppercase tracking-wide block">
                          Evaluation
                        </span>
                        <div className="text-xl sm:text-2xl font-black text-student-ink">Instant</div>
                        <span className="text-[11px] text-student-muted">Score &amp; Explanations</span>
                      </div>
                    </div>

                    {/* Instructions Box (Easy, Simple, Short) */}
                    <div className="rounded-2xl border border-student-border bg-student-canvas p-5 sm:p-6 space-y-4">
                      <div className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-student-primary" />
                        <h3 className="text-sm sm:text-base font-extrabold text-student-ink">
                          Important Instructions &amp; Rules (महत्वपूर्ण निर्देश एवं नियम)
                        </h3>
                      </div>

                      <div className="space-y-3 text-xs sm:text-sm text-student-ink">
                        <div className="flex items-start gap-3 rounded-xl bg-white p-3.5 border border-student-border shadow-xs">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-student-soft text-xs font-black text-student-primary">
                            1
                          </span>
                          <div>
                            <p className="font-bold text-student-ink">
                              50 Questions on All 12 Tenses (सभी 12 Tenses के प्रश्न)
                            </p>
                            <p className="text-xs text-student-muted mt-0.5">
                              Present, Past, and Future tenses (Simple, Continuous, Perfect, Perfect Continuous).
                              <span className="text-student-muted ml-1 block sm:inline">
                                • वर्तमान, भूत और भविष्य काल के सभी 12 रूपों का परीक्षण किया जाएगा।
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3 rounded-xl bg-white p-3.5 border border-student-border shadow-xs">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-student-soft text-xs font-black text-student-primary">
                            2
                          </span>
                          <div>
                            <p className="font-bold text-student-ink">
                              Select One Option (A, B, C, or D) (एक सही विकल्प चुनें)
                            </p>
                            <p className="text-xs text-student-muted mt-0.5">
                              Read each sentence carefully and select the best answer. You can change your choice anytime before finishing.
                              <span className="text-student-muted ml-1 block sm:inline">
                                • प्रत्येक वाक्य को पढ़कर सही विकल्प चुनें। आप सबमिट करने से पहले उत्तर बदल सकते हैं।
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3 rounded-xl bg-white p-3.5 border border-student-border shadow-xs">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-student-soft text-xs font-black text-student-primary">
                            3
                          </span>
                          <div>
                            <p className="font-bold text-student-ink">
                              25-Minute Countdown Starts on Click (टाइमर शुरू करने के निर्देश)
                            </p>
                            <p className="text-xs text-student-muted mt-0.5">
                              The test remains <strong>locked</strong> until you click the <strong>Start Test</strong> button. Once started, the 25-minute timer cannot be paused.
                              <span className="text-student-muted ml-1 block sm:inline">
                                • जब तक आप "Start Test" नहीं दबाते, टेस्ट लॉक रहेगा। शुरू होने पर टाइमर नहीं रुकेगा।
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3 rounded-xl bg-white p-3.5 border border-student-border shadow-xs">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-student-soft text-xs font-black text-student-primary">
                            4
                          </span>
                          <div>
                            <p className="font-bold text-student-ink">
                              Free Question Navigation (प्रश्नों के बीच नेविगेशन)
                            </p>
                            <p className="text-xs text-student-muted mt-0.5">
                              Use the Question Palette on the right or Next/Previous buttons to move between questions freely.
                              <span className="text-student-muted ml-1 block sm:inline">
                                • आप किसी भी प्रश्न (1-50) पर कभी भी जा सकते हैं।
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3 rounded-xl bg-white p-3.5 border border-student-border shadow-xs">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-student-soft text-xs font-black text-student-primary">
                            5
                          </span>
                          <div>
                            <p className="font-bold text-student-ink">
                              No Negative Marking &amp; Instant Submission (कोई नकारात्मक अंक नहीं)
                            </p>
                            <p className="text-xs text-student-muted mt-0.5">
                              There is no negative marking. Attempt all 50 questions, then click <strong>Finish Test</strong> to see your score and explanations.
                              <span className="text-student-muted ml-1 block sm:inline">
                                • कोई निगेटिव मार्किंग नहीं है। सभी 50 प्रश्नों का उत्तर अवश्य दें।
                              </span>
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Action Footer with Start Button */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                      <div className="flex items-center gap-2 text-xs text-student-muted">
                        <AlertCircle className="h-4 w-4 text-amber-500 shrink-0" />
                        <span>The test is currently locked. Click Start Test when you are ready to begin.</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            stopAudio();
                            setTenseMode('guide');
                          }}
                          className="rounded-xl border border-student-border bg-white px-4 py-2.5 text-xs font-bold text-student-ink hover:bg-student-canvas transition-all cursor-pointer shadow-xs"
                        >
                          Study 12 Tenses Guide
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setTargetEndTime(Date.now() + tenseTimerSeconds * 1000);
                            setTenseTimerActive(true);
                          }}
                          className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-2.5 text-xs sm:text-sm font-black text-white hover:from-emerald-700 hover:to-teal-700 active:scale-95 transition-all shadow-md cursor-pointer"
                        >
                          <Play className="h-4 w-4 fill-current" />
                          <span>Start Test (टेस्ट शुरू करें)</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 min-h-0 flex flex-col gap-3 overflow-hidden">
                {/* Review Mode Banner (Visible only after test is finished) */}
                {isTestSubmitted && (
                  <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-2.5 text-xs shrink-0 shadow-card">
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
                        className="flex items-center gap-1.5 rounded-lg bg-student-primary px-3 py-1 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs transition-all"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Generate Fresh 50 Questions</span>
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex-1 min-h-0 flex gap-4 overflow-hidden">
                  {/* ── LEFT: QUESTION & ANSWER PANEL (70%) ───────────────────── */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between overflow-hidden bg-white rounded-2xl border border-student-border p-6 shadow-card">
                    {/* Section Title & Progress Bar */}
                    <div className="space-y-2 shrink-0 pb-3 border-b border-student-border">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-student-soft px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                            {currentTenseQuestion.section}
                          </span>
                          <span className="text-xs text-student-muted">
                            Question {currentTenseQuestion.number} of {totalTenseQuestions}
                          </span>
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-student-muted">
                            Attempt #{tenseAttemptCount} · {currentPaperType}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs font-semibold text-student-muted">
                          <span>
                            Answered:{' '}
                            <strong className="text-student-ink">
                              {examEvaluation.answeredCount}
                            </strong>{' '}
                            / 50
                          </span>
                        </div>
                      </div>

                      {/* Progress track */}
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-student-primary transition-all duration-300"
                          style={{ width: `${((tenseCurrentQIdx + 1) / totalTenseQuestions) * 100}%` }}
                        />
                      </div>
                    </div>

                    {/* Scrollable Question Content */}
                    <div className="flex-1 min-h-0 overflow-y-auto py-4 space-y-5 pr-1">
                      {/* Prompt Box */}
                      <div className="flex items-start justify-between gap-4 bg-student-canvas p-5 rounded-xl border border-student-border">
                        <div className="space-y-1">
                          <span className="text-[11px] font-bold text-student-primary uppercase tracking-wider">
                            Fill in the blank with the correct verb form
                          </span>
                          <h3 className="text-xl font-bold text-student-ink leading-relaxed">
                            Q{currentTenseQuestion.number}. {currentTenseQuestion.question}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => playAudio(currentTenseQuestion.question.replace(/_{2,}/g, 'blank'))}
                          className="shrink-0 flex items-center justify-center h-10 w-10 rounded-xl bg-white border border-student-border text-student-primary hover:bg-student-soft hover:border-student-primary/40 transition-colors shadow-card"
                          title="Listen to question"
                        >
                          <Volume2 className="h-5 w-5" />
                        </button>
                      </div>

                      {/* 4 Options Grid */}
                      <div className="space-y-2.5">
                        <div className="text-xs font-bold uppercase tracking-wider text-student-muted">
                          Choose the correct option:
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {currentTenseQuestion.options.map((opt, optIdx) => {
                            const letter = String.fromCharCode(65 + optIdx);
                            const isSelected = tenseSelectedAnswers[tenseCurrentQIdx] === opt;
                            const isCorrectOption = optIdx === currentTenseQuestion.correctIndex;

                            let cardStyle =
                              'border-student-border bg-white text-student-ink hover:border-student-primary/60 hover:bg-slate-50/50';
                            let badgeStyle = 'bg-slate-100 text-slate-700';

                            if (!isTestSubmitted) {
                              // During active exam: only show user selection, no right/wrong indicators
                              if (isSelected) {
                                cardStyle =
                                  'border-student-primary bg-student-soft/50 text-student-primary shadow-card ring-2 ring-student-primary/30';
                                badgeStyle = 'bg-student-primary text-white';
                              }
                            } else {
                              // After test finished: show exact correct and wrong indicators
                              if (isCorrectOption) {
                                cardStyle = 'border-emerald-500 bg-emerald-50/80 text-emerald-950 shadow-card ring-1 ring-emerald-400';
                                badgeStyle = 'bg-emerald-600 text-white';
                              } else if (isSelected && !isCorrectOption) {
                                cardStyle = 'border-rose-400 bg-rose-50/80 text-rose-950 shadow-card';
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
                                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-student-primary text-white text-[10px] font-bold">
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
                    <div className="shrink-0 pt-4 border-t border-student-border flex items-center justify-between">
                      <button
                        type="button"
                        disabled={tenseCurrentQIdx === 0}
                        onClick={() => {
                          stopAudio();
                          if (tenseCurrentQIdx > 0) setTenseCurrentQIdx(tenseCurrentQIdx - 1);
                        }}
                        className="flex items-center gap-2 rounded-xl border border-student-border bg-white px-4 py-2 text-xs font-bold text-student-ink hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-all shadow-card"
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
                            className="flex items-center gap-2 rounded-xl border border-student-primary bg-student-soft px-4 py-2 text-xs font-bold text-student-primary hover:bg-student-primary hover:text-white transition-all shadow-card"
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
                            className="flex items-center gap-2 rounded-xl bg-student-ink px-5 py-2 text-xs font-bold text-white hover:bg-black transition-all shadow-xs"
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
                  <div className="w-80 shrink-0 flex flex-col justify-between overflow-hidden bg-white rounded-2xl border border-student-border p-4 shadow-card">
                    <div className="flex-1 min-h-0 flex flex-col">
                      {/* Header */}
                      <div className="flex items-center justify-between pb-2.5 border-b border-student-border">
                        <h4 className="text-xs font-bold text-student-ink uppercase tracking-wider">
                          Question Navigator
                        </h4>
                        <span className="text-[11px] font-semibold text-student-muted">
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
                              ? 'bg-student-primary text-white shadow-card'
                              : 'bg-slate-100 text-student-muted hover:bg-slate-200'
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
                                btnStyle = 'bg-student-soft text-student-primary font-bold border-student-primary/60 shadow-card';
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
                                className={`h-9 rounded-lg border text-xs font-bold transition-all flex items-center justify-center ${btnStyle} ${isCurrent ? 'ring-2 ring-student-primary ring-offset-1 scale-105 shadow-xs z-10' : ''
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
                    <div className="shrink-0 pt-3 border-t border-student-border space-y-2">
                      <div className="flex items-center justify-between text-xs font-medium text-student-muted px-1">
                        {isTestSubmitted ? (
                          <>
                            <span className="flex items-center gap-1.5">
                              <span className="h-2 w-2 rounded-full bg-emerald-500" />
                              Correct: <strong className="text-student-ink">{examEvaluation.score}</strong>
                            </span>
                            <span className="flex items-center gap-1.5">
                              <span className="h-2 w-2 rounded-full bg-rose-500" />
                              Wrong: <strong className="text-student-ink">{50 - examEvaluation.score - examEvaluation.unansweredCount}</strong>
                            </span>
                            <span className="flex items-center gap-1.5">
                              <span className="h-2 w-2 rounded-full bg-slate-300" />
                              Skipped: <strong className="text-student-ink">{examEvaluation.unansweredCount}</strong>
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="flex items-center gap-1.5">
                              <span className="h-2.5 w-2.5 rounded-full bg-student-primary" />
                              Answered: <strong className="text-student-ink">{examEvaluation.answeredCount}</strong>
                            </span>
                            <span className="flex items-center gap-1.5">
                              <span className="h-2.5 w-2.5 rounded-full bg-slate-200 border border-slate-300" />
                              Remaining: <strong className="text-student-ink">{examEvaluation.unansweredCount}</strong>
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
                          className="w-full flex items-center justify-center gap-2 rounded-xl bg-student-primary py-2.5 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs transition-all"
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
                        className="w-full flex items-center justify-center gap-2 rounded-xl border border-student-border bg-slate-50 py-2 text-xs font-bold text-student-ink hover:bg-slate-100 transition-colors shadow-card"
                      >
                        <BookOpen className="h-3.5 w-3.5 text-student-primary" />
                        <span>12 Tenses Reference Guide</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              )
            ) : tenseMode === 'guide' ? (
              /* ── SUB-VIEW B: 12 TENSES MASTERCLASS REFERENCE ───────────────────────── */
              <div className="flex-1 min-h-0 flex gap-4 overflow-hidden">
                {/* Left: 12 Tenses Navigation Accordion (280px) */}
                <div className="w-72 shrink-0 flex flex-col justify-between overflow-hidden bg-white rounded-2xl border border-student-border p-3 shadow-card">
                  <div className="flex items-center justify-between pb-2 px-1 border-b border-student-border">
                    <span className="text-xs font-bold uppercase tracking-wider text-student-muted">
                      12 English Tenses
                    </span>
                    <span className="rounded-full bg-student-soft px-2 py-0.5 text-[10px] font-bold text-student-primary">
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
                            ? 'bg-student-soft text-student-primary font-bold shadow-card'
                            : 'text-student-ink hover:bg-slate-50 font-medium'
                            }`}
                        >
                          <div className="truncate pr-2">
                            <div className="text-xs font-bold truncate">{t.name}</div>
                            <div className="text-[10px] text-student-muted truncate">{t.category}</div>
                          </div>
                          <span className="shrink-0 rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold border border-student-border">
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
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-student-primary py-2.5 text-xs font-bold text-white hover:bg-student-primary-hover transition-colors shadow-xs"
                  >
                    <BookCheck className="h-3.5 w-3.5" />
                    <span>Return to Diagnostic Exam</span>
                  </button>
                </div>

                {/* Right: Masterclass Content for Selected Tense */}
                <div className="flex-1 min-w-0 flex flex-col justify-between overflow-hidden bg-white rounded-2xl border border-student-border p-6 shadow-card">
                  {/* Tense Header & Subtab Switch */}
                  <div className="flex items-center justify-between pb-3 border-b border-student-border shrink-0">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-student-soft px-2.5 py-0.5 text-[10px] font-bold uppercase text-student-primary">
                          {activeTenseGuide.category}
                        </span>
                        <h3 className="text-lg font-bold text-student-ink">
                          {activeTenseGuide.name}
                        </h3>
                      </div>
                      <p className="text-xs text-student-muted">
                        Lesson {activeTenseGuide.lessonId}: {activeTenseGuide.lessonTitle}
                      </p>
                    </div>

                    <div className="flex items-center rounded-xl bg-slate-100 p-1 border border-slate-200">
                      <button
                        type="button"
                        onClick={() => setTenseGuideSubTab('rules')}
                        className={`rounded-lg px-3 py-1 text-xs font-bold transition-all ${tenseGuideSubTab === 'rules'
                          ? 'bg-white text-student-ink shadow-card'
                          : 'text-student-muted hover:text-student-ink'
                          }`}
                      >
                        Grammar Rules & Structure
                      </button>
                      <button
                        type="button"
                        onClick={() => setTenseGuideSubTab('quiz')}
                        className={`rounded-lg px-3 py-1 text-xs font-bold transition-all ${tenseGuideSubTab === 'quiz'
                          ? 'bg-white text-student-ink shadow-card'
                          : 'text-student-muted hover:text-student-ink'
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
                        <div className="bg-student-soft/40 rounded-xl p-4 border border-student-primary/30 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-extrabold uppercase tracking-wider text-student-primary">
                              Tense Construction Formula
                            </span>
                            <button
                              type="button"
                              onClick={() => playAudio(activeTenseGuide.formula)}
                              className="flex items-center gap-1.5 text-xs font-semibold text-student-primary hover:underline"
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                              <span>Listen</span>
                            </button>
                          </div>
                          <code className="block rounded-lg bg-white p-3 font-mono text-sm font-bold text-student-ink border border-student-border">
                            {activeTenseGuide.formula}
                          </code>
                        </div>

                        {/* Usage Card */}
                        <div className="space-y-1.5">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-student-muted">
                            Core Pedagogical Usage & Concept
                          </h4>
                          <p className="text-sm text-student-ink bg-slate-50 p-4 rounded-xl border border-slate-200/60 leading-relaxed font-medium">
                            {activeTenseGuide.usage}
                          </p>
                        </div>

                        {/* Keywords Pills */}
                        <div className="space-y-1.5">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-student-muted">
                            Signal Words & Time Keywords
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {activeTenseGuide.keywords.map((kw) => (
                              <span
                                key={kw}
                                className="rounded-lg bg-white border border-student-border px-3 py-1 text-xs font-bold text-student-primary shadow-card"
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
                          <h4 className="text-xs font-bold uppercase tracking-wider text-student-muted">
                            Grammatical Summary & Application Notes
                          </h4>
                          <p className="text-xs text-student-muted leading-relaxed bg-white p-4 rounded-xl border border-student-border">
                            {activeTenseGuide.summary}
                          </p>
                        </div>
                      </>
                    ) : (
                      /* Drill Questions for this Tense */
                      <div className="space-y-4">
                        <div className="flex items-center justify-between pb-1">
                          <span className="text-xs font-bold uppercase tracking-wider text-student-muted">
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
                              className="rounded-xl border border-student-border bg-white p-4 space-y-3 shadow-card"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <span className="text-sm font-bold text-student-ink">
                                  {qIdx + 1}. {q.question}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => playAudio(q.question.replace(/_{2,}/g, 'blank'))}
                                  className="shrink-0 text-student-muted hover:text-student-primary"
                                  title="Listen"
                                >
                                  <Volume2 className="h-4 w-4" />
                                </button>
                              </div>

                              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                {q.options.map((opt) => {
                                  const isSel = userAns === opt;
                                  let style = 'bg-slate-50 border-slate-200 text-student-ink hover:bg-slate-100';
                                  if (isSel && !isChk) {
                                    style = 'bg-student-soft border-student-primary text-student-primary font-bold';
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
                                    className="rounded-lg bg-student-primary px-3 py-1.5 text-[11px] font-bold text-white hover:bg-student-primary-hover disabled:opacity-40 transition-all"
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
                                  <span className="text-[11px] text-student-muted">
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
                            /* ── SUB-VIEW C: SCORE & PERFORMANCE SUMMARY VIEW ──────────────────────── */
              <div className="flex-1 min-h-0 overflow-y-auto bg-white rounded-2xl border border-student-border p-8 shadow-card space-y-6">
                {/* Result Hero Banner */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-6 p-6 rounded-2xl bg-gradient-to-r from-student-soft to-white border border-student-primary/30">
                  <div className="space-y-2 text-center sm:text-left">
                    <span className="rounded-full bg-student-primary px-3 py-1 text-xs font-bold text-white uppercase tracking-wider">
                      Assessment Diagnostics
                    </span>
                    <h2 className="text-2xl font-bold text-student-ink">
                      Tense-Wise Examination Result
                    </h2>
                    <p className="text-xs text-student-muted">
                      Candidate: <strong>{displayStudentId}</strong> · Attempt #{tenseAttemptCount} ({currentPaperType === 'procedural' ? 'Procedurally Generated 50-Question Paper' : 'Standard Baseline Paper'}) · Time spent: {Math.floor((1500 - tenseTimerSeconds) / 60)}m {(1500 - tenseTimerSeconds) % 60}s
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-center p-4 bg-white rounded-xl border border-student-border shadow-card min-w-[130px]">
                      <div className="text-3xl font-extrabold text-student-primary">
                        {examEvaluation.score} / 50
                      </div>
                      <div className="text-xs font-bold text-student-muted uppercase tracking-wider mt-1">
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
                  <h3 className="text-sm font-bold uppercase tracking-wider text-student-muted">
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
                        className="rounded-xl border border-student-border p-4 bg-slate-50/50 space-y-2"
                      >
                        <div className="text-xs font-bold text-student-ink">{sec.title}</div>
                        <div className="text-[11px] text-student-muted">{sec.range}</div>
                        <div className="flex items-center justify-between text-sm font-bold pt-2 border-t border-student-border">
                          <span>Correct:</span>
                          <span className="text-student-primary">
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
                <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-student-border">
                  <button
                    type="button"
                    onClick={() => {
                      stopAudio();
                      setTenseMode('quiz');
                    }}
                    className="flex items-center gap-2 rounded-xl bg-student-primary px-5 py-2.5 text-xs font-bold text-white hover:bg-student-primary-hover transition-all shadow-xs"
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
                    className="flex items-center gap-2 rounded-xl bg-student-ink px-5 py-2.5 text-xs font-bold text-white hover:bg-[#151724] transition-all shadow-xs"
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
                    className="flex items-center gap-2 rounded-xl border border-student-border bg-white px-5 py-2.5 text-xs font-bold text-student-ink hover:bg-slate-50 transition-all shadow-card"
                  >
                    <LayoutDashboard className="h-4 w-4 text-student-primary" />
                    <span>Return to Dashboard</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopAudio();
                      setTenseMode('guide');
                    }}
                    className="flex items-center gap-2 rounded-xl border border-student-border bg-white px-5 py-2.5 text-xs font-bold text-student-ink hover:bg-slate-50 transition-all shadow-card"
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
                <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-student-border space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-700 shrink-0">
                      <AlertCircle className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-student-ink">
                        Ready to finish your exam?
                      </h3>
                      <p className="text-xs text-student-muted">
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
                      className="rounded-xl border border-student-border px-4 py-2 text-xs font-bold text-student-muted hover:bg-slate-50 transition-colors"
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
          <main className="flex-1 min-h-0 overflow-y-auto p-6 flex flex-col justify-between gap-3 bg-student-canvas relative">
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
                className="flex items-center gap-2 text-xs font-semibold text-student-muted hover:text-student-ink transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to dashboard
              </button>

              {/* Lesson Switcher Pill */}
              <div className="flex items-center gap-1.5 rounded-xl border border-student-border bg-white p-1 shadow-card">
                <button
                  type="button"
                  onClick={() => {
                    stopAudio();
                    setIsReadingTimerActive(false);
                    setIsCustomStopwatchRunning(false);
                    setRlLabMode('read_up_speed_up');
                  }}
                  className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${rlLabMode === 'read_up_speed_up'
                      ? 'bg-student-primary text-white shadow-xs'
                      : 'text-student-muted hover:text-student-ink'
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
                      ? 'bg-student-primary text-white shadow-xs'
                      : 'text-student-muted hover:text-student-ink'
                    }`}
                >
                  <Headphones className="h-3.5 w-3.5" />
                  <span>Active Listening (Listening)</span>
                </button>
              </div>

              {/* Status Indicator */}
              <div className="flex items-center gap-2 text-xs text-student-muted">
                <span className={`flex h-2 w-2 rounded-full ${isPlayingAudio ? 'bg-amber-500 animate-pulse' : 'bg-student-primary'}`} />
                <span>{isPlayingAudio ? 'Audio Speaking...' : 'Reading & Listening Lab Active'}</span>
              </div>
            </div>

            {/* ── SUB-VIEW A: READ UP SPEED UP (TIMED READING STUDIO) ─────────────── */}
            {rlLabMode === 'read_up_speed_up' ? (
              <div className="flex-1 min-h-0 flex flex-col gap-3">
                {/* Level Dropdown Bar */}
                {(() => {
                  const isCustom = speedLevelIdx >= READ_UP_SPEED_UP_DATA.exercises.length;
                  const currentEx = !isCustom ? READ_UP_SPEED_UP_DATA.exercises[speedLevelIdx] : null;
                  const hasPrev = speedLevelIdx > 0;
                  const hasNext =
                    speedLevelIdx < READ_UP_SPEED_UP_DATA.exercises.length - 1 &&
                    speedLevelIdx + 1 <= unlockedSpeedTaskMax;

                  return (
                    <div className="flex flex-wrap items-center justify-between rounded-xl border border-student-border bg-white px-4 py-2.5 shadow-card shrink-0 gap-3">
                      <div className="flex items-center gap-3 flex-1 min-w-[280px]">
                        <label htmlFor="read-up-speed-up-select" className="text-xs font-bold text-student-muted whitespace-nowrap flex items-center gap-1.5">
                          <Timer className="h-3.5 w-3.5 text-student-primary" />
                          <span>Reading Task:</span>
                        </label>
                        <div className="relative flex-1 max-w-lg">
                          <select
                            id="read-up-speed-up-select"
                            value={speedLevelIdx}
                            onChange={(e) => handleSelectSpeedLevel(Number(e.target.value))}
                            className="w-full appearance-none rounded-xl border border-student-border bg-student-canvas hover:bg-white pl-3.5 pr-9 py-2 text-xs font-bold text-student-ink focus:border-student-primary focus:outline-none focus:ring-2 focus:ring-student-primary/20 transition-all cursor-pointer shadow-card"
                          >
                            <optgroup label="Timed Reading Tasks (Sequential Progression)">
                              {READ_UP_SPEED_UP_DATA.exercises.map((ex, idx) => {
                                const isLocked = idx > unlockedSpeedTaskMax;
                                return (
                                  <option key={ex.id} value={idx} disabled={isLocked}>
                                    {isLocked ? '🔒 ' : ''}{ex.title} • {ex.durationMinutes}m ({ex.levelCode.toUpperCase()}){isLocked ? ' — Locked (Submit previous task to unlock)' : ''}
                                  </option>
                                );
                              })}
                            </optgroup>
                            <optgroup label="Interactive Speedometer">
                              <option
                                value={READ_UP_SPEED_UP_DATA.exercises.length}
                                disabled={unlockedSpeedTaskMax < READ_UP_SPEED_UP_DATA.exercises.length - 1}
                              >
                                {unlockedSpeedTaskMax < READ_UP_SPEED_UP_DATA.exercises.length - 1 ? '🔒 ' : ''}Custom Speedometer • Live Stopwatch Assessment
                              </option>
                            </optgroup>
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-student-muted" />
                        </div>

                        {/* Level badge */}
                        {!isCustom && currentEx ? (
                          <span
                            className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider shrink-0 hidden sm:inline-flex ${
                              currentEx.levelCode === 'easy'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : currentEx.levelCode === 'medium'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-student-soft text-student-primary border border-student-primary/25'
                            }`}
                          >
                            {currentEx.levelCode}
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider shrink-0 hidden sm:inline-flex bg-student-soft text-student-primary border border-student-primary/25">
                            Live WPM
                          </span>
                        )}

                        {/* Stepper buttons (Prev / Next) */}
                        <div className="flex items-center gap-1 border-l border-student-border pl-2">
                          <button
                            type="button"
                            disabled={!hasPrev}
                            onClick={() => {
                              if (hasPrev) handleSelectSpeedLevel(speedLevelIdx - 1);
                            }}
                            className="p-1.5 rounded-lg border border-student-border text-student-muted hover:text-student-ink hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                            title="Previous Task"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            disabled={!hasNext}
                            onClick={() => {
                              if (hasNext) handleSelectSpeedLevel(speedLevelIdx + 1);
                            }}
                            className="p-1.5 rounded-lg border border-student-border text-student-muted hover:text-student-ink hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                            title={hasNext ? 'Next Task' : 'Next Task is locked (submit current task to unlock)'}
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {/* Right side controls: Hindi toggle & Phase */}
                      {!isCustom && (
                        <div className="flex items-center gap-3 text-xs text-student-muted shrink-0">
                          <span className="text-xs font-semibold text-student-muted hidden md:inline">
                            Task {speedLevelIdx + 1} of {READ_UP_SPEED_UP_DATA.exercises.length}
                          </span>

                          <button
                            type="button"
                            onClick={() => setSpeedShowHindi((v) => !v)}
                            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold transition-all cursor-pointer ${
                              speedShowHindi
                                ? 'border-student-primary bg-student-soft text-student-primary hover:bg-student-primary hover:text-white'
                                : 'border-slate-300 bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                            }`}
                            title={speedShowHindi ? 'Click to hide Hindi translations' : 'Click to show Hindi translations'}
                          >
                            <Languages className="h-3.5 w-3.5" />
                            <span>{speedShowHindi ? 'Hide Hindi' : 'Show Hindi'}</span>
                          </button>

                          <span className="font-semibold text-student-primary border-l border-student-border pl-3 hidden lg:inline">
                            Phase: {speedReadingPhase === 'reading' ? '1. Read Passage' : speedReadingPhase === 'quiz' ? '2. Answer Quiz' : '3. Results'}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Content Area for Tasks 1-10 */}
                {speedLevelIdx < READ_UP_SPEED_UP_DATA.exercises.length ? (() => {
                  if (speedLevelIdx > unlockedSpeedTaskMax) {
                    return (
                      <div className="flex-1 min-h-0 flex flex-col items-center justify-center rounded-2xl border border-student-border bg-white p-8 text-center space-y-4">
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                          <Lock className="h-8 w-8" />
                        </div>
                        <div className="space-y-1 max-w-md">
                          <h3 className="text-base font-bold text-student-ink">This Task is Locked</h3>
                          <p className="text-xs text-student-muted">
                            Complete and submit previous tasks in sequence to unlock Task {speedLevelIdx + 1}.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSelectSpeedLevel(unlockedSpeedTaskMax)}
                          className="flex items-center gap-2 rounded-xl bg-student-primary px-5 py-2.5 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs transition-all cursor-pointer"
                        >
                          <span>Go to Current Task (Task {unlockedSpeedTaskMax + 1})</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  }
                  const currentEx = READ_UP_SPEED_UP_DATA.exercises[speedLevelIdx];
                  const wordCount = currentEx.passage.trim().split(/\s+/).length;
                  const minutes = Math.floor(speedReadingSeconds / 60);
                  const seconds = speedReadingSeconds % 60;
                  const timeFormatted = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

                  return (
                    <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3.5 overflow-hidden">
                      {/* ── LEFT HAND SIDE: SCROLLABLE FIXED PASSAGE DIV ── */}
                      <div className="lg:col-span-6 flex flex-col min-h-0 rounded-2xl border border-student-border bg-white p-5 shadow-card overflow-hidden">
                        {/* Passage Header */}
                        <div className="flex items-center justify-between pb-3.5 border-b border-student-border shrink-0">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="rounded-md bg-student-soft px-2 py-0.5 text-[10px] font-extrabold text-student-primary">
                                {currentEx.badge}
                              </span>
                              <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800 border border-amber-200">
                                {wordCount} words
                              </span>
                            </div>
                            <h2 className="text-base font-bold text-student-ink">{currentEx.title}</h2>
                          </div>

                          {/* Audio & Translation Controls */}
                          <div className="flex items-center gap-2">
                            {currentEx.passageHi && (
                              <button
                                type="button"
                                onClick={() => setSpeedShowHindi((v) => !v)}
                                className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-bold transition-all shadow-card cursor-pointer ${
                                  speedShowHindi
                                    ? 'border-student-primary bg-student-soft text-student-primary hover:bg-student-primary hover:text-white'
                                    : 'border-slate-300 bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                                }`}
                              >
                                <Languages className="h-3.5 w-3.5" />
                                <span>{speedShowHindi ? 'Hide Hindi' : 'Show Hindi'}</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => {
                                if (isPlayingAudio) stopAudio();
                                else playAudio(currentEx.passage);
                              }}
                              className="flex items-center gap-1.5 rounded-xl border border-student-primary bg-student-soft px-2.5 py-1 text-xs font-bold text-student-primary hover:bg-student-primary hover:text-white transition-all shadow-card cursor-pointer"
                            >
                              {isPlayingAudio ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                              <span>{isPlayingAudio ? 'Stop' : 'Read Aloud'}</span>
                            </button>

                            <div className="flex items-center gap-0.5 rounded-lg bg-slate-100 p-0.5 text-[10px] font-semibold text-student-muted">
                              {(['0.75×', '1×', '1.25×'] as const).map((spd) => (
                                <button
                                  key={spd}
                                  type="button"
                                  onClick={() => setAudioSpeed(spd)}
                                  className={`rounded px-1.5 py-0.5 transition-all cursor-pointer ${
                                    audioSpeed === spd ? 'bg-white font-bold text-student-primary shadow-card' : 'hover:text-student-ink'
                                  }`}
                                >
                                  {spd}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Passage Body: Scrollable & Fixed */}
                        <div className="flex-1 min-h-0 overflow-y-auto py-3.5 pr-2">
                          <div className="space-y-3">
                            <div className="flex items-center gap-1.5 text-xs text-student-muted font-semibold">
                              <BookOpen className="h-3.5 w-3.5 text-student-primary" />
                              <span>Reading Passage (Reference text for comprehension questions on the right):</span>
                            </div>
                            <div className="text-[14.5px] leading-[1.85] text-student-ink font-normal tracking-wide whitespace-pre-line bg-student-canvas p-5 rounded-2xl border border-student-border/80 select-text">
                              {currentEx.passage}
                            </div>
                            {speedShowHindi && currentEx.passageHi && (
                              <div className="mt-4 pt-4 border-t border-student-border">
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-center gap-2">
                                    <span className="rounded-md bg-amber-100 text-amber-900 px-2 py-0.5 text-[11px] font-bold border border-amber-200">
                                      हिंदी अनुवाद (Hindi Translation)
                                    </span>
                                    {currentEx.titleHi && (
                                      <span className="text-xs font-bold text-slate-700">
                                        {currentEx.titleHi}
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-[10px] font-medium text-slate-500">
                                    Toggle above to hide
                                  </span>
                                </div>
                                <div className="text-[14.5px] leading-[1.85] text-slate-800 font-normal tracking-wide whitespace-pre-line bg-amber-50/40 p-5 rounded-2xl border border-amber-200/80 select-text">
                                  {currentEx.passageHi}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Passage Footer Info */}
                        <div className="pt-3 border-t border-student-border shrink-0 flex items-center justify-between text-xs text-student-muted">
                          <div className="flex items-center gap-1.5">
                            <Sparkles className="h-3.5 w-3.5 text-student-primary" />
                            <span>{currentEx.instruction}</span>
                          </div>
                          <span className="text-[11px] font-semibold text-student-muted">
                            Scrollable Reference Passage
                          </span>
                        </div>
                      </div>

                      {/* ── RIGHT HAND SIDE: QUIZ & RESULTS DIV ── */}
                      <div className="lg:col-span-6 flex flex-col min-h-0 rounded-2xl border border-student-border bg-white p-5 shadow-card overflow-hidden">
                        {/* Phase 1: Reading Pace & Start Quiz Card */}
                        {speedReadingPhase === 'reading' && (
                          <div className="flex-1 min-h-0 flex flex-col justify-between">
                            <div className="flex items-center justify-between pb-3.5 border-b border-student-border shrink-0">
                              <div className="space-y-0.5">
                                <span className="text-xs font-bold uppercase tracking-wider text-student-primary">
                                  Step 1: Reading Pace Timer
                                </span>
                                <h3 className="text-base font-bold text-student-ink">
                                  Timed Reading in Progress
                                </h3>
                              </div>
                              <div className="flex items-center gap-2 rounded-xl bg-slate-50 border border-student-border px-3.5 py-1.5">
                                <Timer className="h-4 w-4 text-student-primary animate-pulse" />
                                <span className="text-xs font-mono font-bold text-student-ink">{timeFormatted}</span>
                              </div>
                            </div>

                            <div className="flex-1 min-h-0 overflow-y-auto flex flex-col items-center justify-center text-center p-4">
                              <div className="max-w-md space-y-4 my-auto">
                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-student-soft text-student-primary">
                                  <BookOpen className="h-7 w-7" />
                                </div>

                                <div>
                                  <h4 className="text-lg font-bold text-student-ink">
                                    Read the Passage on the Left
                                  </h4>
                                  <p className="text-xs text-student-muted mt-1.5 leading-relaxed">
                                    Take your time to read the passage on the left side. When you finish reading, click the button below to start the comprehension quiz questions on this panel!
                                  </p>
                                </div>

                                <div className="rounded-2xl border border-student-border bg-student-canvas p-4 flex items-center justify-around">
                                  <div>
                                    <span className="text-[10px] font-bold uppercase text-student-muted block">Passage Words</span>
                                    <span className="text-xl font-extrabold text-student-ink">{wordCount}</span>
                                  </div>
                                  <div className="h-8 w-px bg-slate-200" />
                                  <div>
                                    <span className="text-[10px] font-bold uppercase text-student-muted block">Target Time</span>
                                    <span className="text-xl font-extrabold text-student-primary">~{currentEx.durationMinutes}m</span>
                                  </div>
                                  <div className="h-8 w-px bg-slate-200" />
                                  <div>
                                    <span className="text-[10px] font-bold uppercase text-student-muted block">Quiz Questions</span>
                                    <span className="text-xl font-extrabold text-emerald-600">{currentEx.questions.length} MCQs</span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="pt-3.5 border-t border-student-border shrink-0">
                              <button
                                type="button"
                                onClick={() => handleFinishReadingPassage(currentEx)}
                                className="w-full flex items-center justify-center gap-2 rounded-xl bg-student-primary py-3.5 px-6 text-xs font-extrabold text-white hover:bg-student-primary-hover shadow-xs transition-all cursor-pointer"
                              >
                                <span>I'm Done Reading — Start Quiz ({currentEx.questions.length} Questions)</span>
                                <ArrowRight className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Phase 2: Comprehension Quiz */}
                        {speedReadingPhase === 'quiz' && (
                          <div className="flex-1 min-h-0 flex flex-col justify-between">
                            {/* Quiz Header */}
                            <div className="flex items-center justify-between pb-3.5 border-b border-student-border shrink-0">
                              <div className="space-y-0.5">
                                <div className="flex items-center gap-2">
                                  <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800 border border-emerald-200">
                                    Reading Speed: {calculatedWpm} WPM ({timeFormatted})
                                  </span>
                                  <span className="text-xs text-student-muted">
                                    Question {speedQuizCurrentQ + 1} of {currentEx.questions.length}
                                  </span>
                                </div>
                                <h3 className="text-sm font-bold text-student-ink">{currentEx.title} — Comprehension</h3>
                              </div>

                              <div className="flex items-center gap-2">
                                {currentEx.passageHi && (
                                  <button
                                    type="button"
                                    onClick={() => setSpeedShowHindi((v) => !v)}
                                    className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold transition-all cursor-pointer ${
                                      speedShowHindi
                                        ? 'border-student-primary bg-student-soft text-student-primary hover:bg-student-primary hover:text-white'
                                        : 'border-slate-300 bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                                    }`}
                                  >
                                    <Languages className="h-3 w-3" />
                                    <span>{speedShowHindi ? 'Hide Hindi' : 'Show Hindi'}</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleSelectSpeedLevel(speedLevelIdx)}
                                  className="flex items-center gap-1.5 text-xs font-semibold text-student-muted hover:text-student-ink hover:underline cursor-pointer"
                                  title="Restart reading timer and quiz from beginning"
                                >
                                  <RotateCcw className="h-3 w-3" />
                                  <span>Restart Timer</span>
                                </button>
                              </div>
                            </div>

                            {/* Active Question Box */}
                            <div className="flex-1 min-h-0 overflow-y-auto py-4 pr-1">
                              {(() => {
                                const currQ = currentEx.questions[speedQuizCurrentQ];
                                const userSelected = speedQuizAnswers[currQ.id];
                                const isAnswered = typeof userSelected === 'number';

                                return (
                                  <div className="space-y-4">
                                    <div className="rounded-xl bg-slate-50 p-4 border border-student-border">
                                      <span className="text-[11px] font-bold uppercase tracking-wider text-student-primary block mb-1">
                                        Question {speedQuizCurrentQ + 1}
                                      </span>
                                      <h4 className="text-sm font-bold text-student-ink leading-snug">{currQ.question}</h4>
                                      {speedShowHindi && currQ.questionHi && (
                                        <p className="text-xs font-medium text-slate-600 mt-2 pt-2 border-t border-slate-200/60 leading-relaxed">
                                          {currQ.questionHi}
                                        </p>
                                      )}
                                    </div>

                                    <div className="space-y-2.5">
                                      {currQ.options.map((opt, oIdx) => {
                                        const isChosen = userSelected === oIdx;
                                        const optHi = speedShowHindi && currQ.optionsHi && currQ.optionsHi[oIdx];

                                        return (
                                          <button
                                            key={opt}
                                            type="button"
                                            onClick={() => setSpeedQuizAnswers((prev) => ({ ...prev, [currQ.id]: oIdx }))}
                                            className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-xs text-left transition-all cursor-pointer ${
                                              isChosen
                                                ? 'border-student-primary bg-student-soft/60 text-student-ink font-semibold ring-2 ring-student-primary/25 shadow-xs'
                                                : 'border-student-border bg-white hover:border-student-primary/60 hover:bg-slate-50/70 text-student-ink'
                                            }`}
                                          >
                                            <div className="flex items-start gap-2.5">
                                              <span
                                                className={`flex h-6 w-6 items-center justify-center rounded-lg text-xs font-bold transition-colors shrink-0 mt-0.5 ${
                                                  isChosen
                                                    ? 'bg-student-primary text-white shadow-card'
                                                    : 'bg-slate-100 text-[#4c5166]'
                                                }`}
                                              >
                                                {String.fromCharCode(65 + oIdx)}
                                              </span>
                                              <div>
                                                <span className="leading-relaxed block">{opt}</span>
                                                {optHi && (
                                                  <span className="text-[11px] font-normal text-slate-600 block mt-0.5">
                                                    {optHi}
                                                  </span>
                                                )}
                                              </div>
                                            </div>
                                            <div
                                              className={`h-4 w-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ml-2 ${
                                                isChosen ? 'border-student-primary bg-student-primary' : 'border-slate-300 bg-white'
                                              }`}
                                            >
                                              {isChosen && <div className="h-1.5 w-1.5 rounded-full bg-white" />}
                                            </div>
                                          </button>
                                        );
                                      })}
                                    </div>

                                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs text-student-muted flex items-center justify-between">
                                      <span>
                                        {isAnswered ? (
                                          <span className="text-student-primary font-bold">
                                            ✓ Option {String.fromCharCode(65 + userSelected)} selected
                                          </span>
                                        ) : (
                                          <span className="italic text-slate-400">
                                            Select an option above to answer
                                          </span>
                                        )}
                                      </span>
                                      <span className="text-[11px] text-student-muted">
                                        Answers revealed after submit
                                      </span>
                                    </div>
                                  </div>
                                );
                              })()}
                            </div>

                            {/* Footer Quiz Navigation */}
                            <div className="flex items-center justify-between pt-3.5 border-t border-student-border shrink-0">
                              <button
                                type="button"
                                disabled={speedQuizCurrentQ === 0}
                                onClick={() => setSpeedQuizCurrentQ((prev) => Math.max(0, prev - 1))}
                                className="flex items-center gap-1.5 rounded-xl border border-student-border px-3.5 py-2 text-xs font-bold text-student-muted hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer"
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
                                      className={`h-2.5 rounded-full transition-all cursor-pointer ${
                                        isCurrent
                                          ? 'w-6 bg-student-primary'
                                          : isAns
                                            ? 'w-2.5 bg-student-primary/60'
                                            : 'w-2.5 bg-slate-200'
                                      }`}
                                      title={`Question ${idx + 1}${isAns ? ' (Answered)' : ' (Unanswered)'}`}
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
                                className="flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover transition-colors cursor-pointer"
                              >
                                <span>{speedQuizCurrentQ < currentEx.questions.length - 1 ? 'Next' : 'Submit Quiz'}</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        )}

                      {/* Phase 3: Results */}
                      {speedReadingPhase === 'results' && (
                        <div className="flex-1 min-h-0 flex flex-col justify-between">
                          {/* Results Header */}
                          <div className="flex items-center justify-between pb-4 border-b border-student-border shrink-0">
                            <div className="space-y-1">
                              <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800 border border-emerald-200">
                                Verified Assessment Result
                              </span>
                              <h3 className="text-base font-bold text-student-ink">{currentEx.title} — Complete</h3>
                            </div>

                            <div className="flex items-center gap-2">
                              {currentEx.passageHi && (
                                <button
                                  type="button"
                                  onClick={() => setSpeedShowHindi((v) => !v)}
                                  className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                                    speedShowHindi
                                      ? 'border-student-primary bg-student-soft text-student-primary hover:bg-student-primary hover:text-white'
                                      : 'border-slate-300 bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                                  }`}
                                >
                                  <Languages className="h-3.5 w-3.5" />
                                  <span>{speedShowHindi ? 'Hide Hindi' : 'Show Hindi'}</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleSelectSpeedLevel(speedLevelIdx)}
                                className="flex items-center gap-1.5 rounded-xl border border-student-border px-3.5 py-1.5 text-xs font-bold text-student-muted hover:bg-slate-50 transition-colors cursor-pointer"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                                <span>Retake Assessment</span>
                              </button>
                            </div>
                          </div>

                          {/* Results Summary Box */}
                          <div className="flex-1 min-h-0 overflow-y-auto py-5 pr-2">
                            <div className="max-w-2xl mx-auto space-y-6">
                              <div className="grid grid-cols-3 gap-4">
                                <div className="rounded-2xl border border-student-border bg-slate-50/70 p-4 text-center">
                                  <span className="text-[11px] font-bold uppercase text-student-muted block mb-1">Comprehension</span>
                                  <span className="text-2xl font-extrabold text-student-ink">
                                    {currentEx.questions.filter((q) => speedQuizAnswers[q.id] === q.correctIndex).length} / {currentEx.questions.length}
                                  </span>
                                  <span className="text-[11px] font-bold text-emerald-600 block mt-1">
                                    {Math.round((currentEx.questions.filter((q) => speedQuizAnswers[q.id] === q.correctIndex).length / currentEx.questions.length) * 100)}%
                                  </span>
                                </div>

                                <div className="rounded-2xl border border-student-border bg-slate-50/70 p-4 text-center">
                                  <span className="text-[11px] font-bold uppercase text-student-muted block mb-1">Reading Velocity</span>
                                  <span className="text-2xl font-extrabold text-student-primary">
                                    {calculatedWpm || 180}
                                  </span>
                                  <span className="text-[11px] font-bold text-student-primary block mt-1">Words / Min</span>
                                </div>

                                <div className="rounded-2xl border border-student-border bg-slate-50/70 p-4 text-center">
                                  <span className="text-[11px] font-bold uppercase text-student-muted block mb-1">Time Elapsed</span>
                                  <span className="text-2xl font-extrabold text-student-ink">
                                    {timeFormatted}
                                  </span>
                                  <span className="text-[11px] font-semibold text-student-muted block mt-1">Total Time</span>
                                </div>
                              </div>

                              {/* Question Breakdown */}
                              <div className="space-y-4">
                                <div className="flex items-center justify-between border-b border-student-border pb-2">
                                  <span className="text-xs font-bold uppercase tracking-wider text-student-muted">
                                    Question Review &amp; Explanations
                                  </span>
                                  <span className="text-[11px] font-semibold text-student-primary">
                                    Answers &amp; reasoning revealed after submission
                                  </span>
                                </div>
                                {currentEx.questions.map((q, idx) => {
                                  const userAns = speedQuizAnswers[q.id];
                                  const isCorrect = userAns === q.correctIndex;
                                  return (
                                    <div
                                      key={q.id}
                                      className={`rounded-2xl border p-4 text-xs transition-all ${
                                        isCorrect ? 'border-emerald-200 bg-emerald-50/40' : 'border-rose-200 bg-rose-50/40'
                                      }`}
                                    >
                                      <div className="flex items-start justify-between gap-3 mb-3">
                                        <div className="space-y-1">
                                          <div className="flex items-center gap-2">
                                            <span
                                              className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                                                isCorrect
                                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                                  : 'bg-rose-100 text-rose-800 border border-rose-200'
                                              }`}
                                            >
                                              Question {idx + 1}
                                            </span>
                                            <span className="font-bold text-student-ink text-sm">
                                              {q.question}
                                            </span>
                                          </div>
                                          {speedShowHindi && q.questionHi && (
                                            <p className="text-xs font-medium text-slate-600 mt-1 pl-1">
                                              {q.questionHi}
                                            </p>
                                          )}
                                        </div>
                                        {isCorrect ? (
                                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-1 text-[11px] font-bold shrink-0">
                                            <CheckCircle2 className="h-3.5 w-3.5" />
                                            <span>Correct (+1)</span>
                                          </span>
                                        ) : (
                                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 text-rose-800 px-2.5 py-1 text-[11px] font-bold shrink-0">
                                            <XCircle className="h-3.5 w-3.5" />
                                            <span>Incorrect</span>
                                          </span>
                                        )}
                                      </div>

                                      {/* All Options Review */}
                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 my-2.5">
                                        {q.options.map((opt, oIdx) => {
                                          const wasChosen = userAns === oIdx;
                                          const isRight = oIdx === q.correctIndex;
                                          const optHi = speedShowHindi && q.optionsHi && q.optionsHi[oIdx];
                                          let optReviewStyle = 'border-slate-200 bg-white text-slate-700';
                                          if (isRight) {
                                            optReviewStyle = 'border-emerald-400 bg-emerald-100/70 text-emerald-950 font-bold';
                                          } else if (wasChosen && !isRight) {
                                            optReviewStyle = 'border-rose-400 bg-rose-100/70 text-rose-950 font-semibold';
                                          }

                                          return (
                                            <div
                                              key={opt}
                                              className={`p-2.5 rounded-xl border text-xs flex items-center justify-between gap-2 ${optReviewStyle}`}
                                            >
                                              <div className="flex items-start gap-2">
                                                <span className="flex h-5 w-5 items-center justify-center rounded-md bg-white/80 border border-current text-[10px] font-bold shrink-0 mt-0.5">
                                                  {String.fromCharCode(65 + oIdx)}
                                                </span>
                                                <div>
                                                  <span className="leading-tight block">{opt}</span>
                                                  {optHi && (
                                                    <span className="text-[10.5px] font-normal text-slate-600 block mt-0.5">
                                                      {optHi}
                                                    </span>
                                                  )}
                                                </div>
                                              </div>
                                              <div>
                                                {isRight && (
                                                  <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-800 bg-emerald-200/60 px-1.5 py-0.5 rounded-md shrink-0">
                                                    <CheckCircle2 className="h-3 w-3" />
                                                    <span>Correct Answer</span>
                                                  </span>
                                                )}
                                                {wasChosen && !isRight && (
                                                  <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-rose-800 bg-rose-200/60 px-1.5 py-0.5 rounded-md shrink-0">
                                                    <XCircle className="h-3 w-3" />
                                                    <span>Your Answer</span>
                                                  </span>
                                                )}
                                              </div>
                                            </div>
                                          );
                                        })}
                                      </div>

                                      {/* Detailed Explanation */}
                                      {(q.explanation || (speedShowHindi && q.explanationHi)) && (
                                        <div className="mt-2.5 rounded-xl border border-blue-200 bg-blue-50/80 p-3 text-xs text-blue-900 flex items-start gap-2">
                                          <Lightbulb className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                                          <div className="flex-1 space-y-1">
                                            <strong className="font-bold text-blue-950 block text-[11px]">
                                              Explanation:
                                            </strong>
                                            {q.explanation && (
                                              <p className="leading-relaxed">{q.explanation}</p>
                                            )}
                                            {speedShowHindi && q.explanationHi && (
                                              <div className="mt-1.5 pt-1.5 border-t border-blue-200/60">
                                                <span className="font-bold text-blue-950 text-[10.5px] block mb-0.5">व्याख्या (Hindi Explanation):</span>
                                                <p className="leading-relaxed text-blue-950/90 whitespace-pre-line">{q.explanationHi}</p>
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>

                          {/* Footer Next Level CTA */}
                          <div className="flex items-center justify-between pt-4 border-t border-student-border shrink-0">
                            <span className="text-xs text-student-muted">
                              Saved to verified student score history automatically.
                            </span>

                            {speedLevelIdx < READ_UP_SPEED_UP_DATA.exercises.length - 1 ? (
                              <button
                                type="button"
                                onClick={() => handleSelectSpeedLevel(speedLevelIdx + 1)}
                                className="flex items-center gap-2 rounded-xl bg-student-primary px-6 py-2.5 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs transition-all cursor-pointer"
                              >
                                <span>Advance to Next Task ({READ_UP_SPEED_UP_DATA.exercises[speedLevelIdx + 1].level})</span>
                                <ArrowRight className="h-4 w-4" />
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  stopAudio();
                                  markA2LessonDoneAndExit(
                                    '09_read_up_speed_up',
                                    'Read_Up_Speed_Up',
                                    '09_reading_and_listening_lab',
                                    'Reading_Listening_Lab'
                                  );
                                }}
                                className="flex items-center gap-2 rounded-xl bg-student-primary px-6 py-2.5 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs transition-all cursor-pointer"
                                title="Mark Read Up Speed Up completed and return to dashboard"
                              >
                                <span>Save &amp; Quit</span>
                                <CheckCircle2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                      </div>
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
                      <div className="flex-1 min-h-0 flex flex-col justify-between rounded-2xl border border-student-border bg-white p-6 shadow-card">
                        {/* Header */}
                        <div className="flex items-center justify-between pb-4 border-b border-student-border shrink-0">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="rounded-md bg-student-soft px-2 py-0.5 text-[10px] font-extrabold text-student-primary">
                                {cEx.badge}
                              </span>
                              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-student-muted">
                                {words} words • ~{estSec}s est.
                              </span>
                            </div>
                            <h2 className="text-lg font-bold text-student-ink">{cEx.title}</h2>
                          </div>

                          {/* Stopwatch Controls */}
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2 rounded-xl bg-slate-50 border border-student-border px-3.5 py-1.5">
                              <Timer className={`h-4 w-4 ${isCustomStopwatchRunning ? 'text-amber-500 animate-pulse' : 'text-student-muted'}`} />
                              <span className="text-xs font-mono font-bold text-student-ink">{stopwatchFormatted}</span>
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
                                className="flex items-center gap-1.5 rounded-xl border border-student-border px-3.5 py-1.5 text-xs font-bold text-student-muted hover:bg-slate-50 transition-colors"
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
                            <div className="flex items-center justify-between text-xs text-student-muted">
                              <span className="font-semibold">Type or paste any English passage to test reading speed:</span>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setCustomText(READ_UP_SPEED_UP_DATA.customLevel.defaultSampleText)}
                                  className="text-student-primary hover:underline font-semibold"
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
                              className="w-full rounded-2xl border border-student-border bg-student-canvas p-5 text-sm leading-relaxed text-student-ink outline-none focus:border-student-primary transition-all disabled:opacity-90 resize-none"
                            />
                          </div>

                          {/* Benchmark Comparison Card */}
                          <div className="rounded-2xl border border-student-border bg-slate-50/70 p-5 space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold uppercase tracking-wider text-student-muted">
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
                                        ? 'border-student-primary bg-student-soft shadow-card scale-[1.02]'
                                        : 'border-student-border bg-white'
                                      }`}
                                  >
                                    <span className={`text-[10px] font-extrabold uppercase block ${isCurrent ? 'text-student-primary' : 'text-student-muted'}`}>
                                      {bm.range}
                                    </span>
                                    <span className="text-xs font-bold text-student-ink block mt-0.5 truncate">{bm.label}</span>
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
                {/* Active Listening Sub-Tab Navigation Bar */}
                {(() => {
                  const ALL_ACTIVE_LISTENING_TABS = [
                    { id: 'ex1_choose', label: 'Exercise 1: Listen & Choose (Rohan)', short: 'Ex 1', level: 'Easy' },
                    { id: 'ex2_fill', label: 'Exercise 2: Listen & Fill Blanks (Priya)', short: 'Ex 2', level: 'Easy' },
                    { id: 'ex3_retell', label: 'Exercise 3: Remember & Retell (Drive)', short: 'Ex 3', level: 'Easy' },
                    { id: 'ex4_fill_family', label: 'Exercise 4: Listen & Fill in the Blanks', short: 'Ex 4', level: 'Easy' },
                    { id: 'ex5_arrange_events', label: 'Exercise 5: Listen & Arrange the Events', short: 'Ex 5', level: 'Easy' },
                    { id: 'ex6_identify_location', label: 'Exercise 6: Listen & Identify the Location', short: 'Ex 6', level: 'Easy' },
                    { id: 'ex7_telephone_conversation', label: 'Exercise 7: Listen to Telephone Conversation', short: 'Ex 7', level: 'Medium' },
                    { id: 'ex8_main_idea', label: 'Exercise 8: Listen & Identify Main Idea', short: 'Ex 8', level: 'Medium' },
                    { id: 'ex9_detect_incorrect', label: 'Exercise 9: Detect Incorrect Information', short: 'Ex 9', level: 'Medium' },
                    { id: 'ex10_take_notes', label: 'Exercise 10: Listen & Take Notes', short: 'Ex 10', level: 'Med-Hard' },
                    { id: 'ex11_understand_problem', label: 'Exercise 11: Listen & Understand a Problem', short: 'Ex 11', level: 'Med-Hard' },
                    { id: 'ex12_respond_appropriately', label: 'Exercise 12: Respond Appropriately', short: 'Ex 12', level: 'Hard' },
                    { id: 'ex13_reconstruct_conversation', label: 'Exercise 13: Reconstruct Conversation', short: 'Ex 13', level: 'Hard' },
                    { id: 'video', label: 'Masterclass Video', short: 'Video', level: 'Video' },
                  ];

                  const currentIdx = ALL_ACTIVE_LISTENING_TABS.findIndex((tab) => tab.id === activeListeningSubTab);
                  const currentTab = ALL_ACTIVE_LISTENING_TABS[currentIdx >= 0 ? currentIdx : 0];
                  const hasPrev = currentIdx > 0;
                  const hasNext =
                    currentIdx >= 0 &&
                    currentIdx < ALL_ACTIVE_LISTENING_TABS.length - 1 &&
                    currentIdx + 1 <= unlockedListeningExMax;

                  return (
                    <div className="flex flex-wrap items-center justify-between rounded-xl border border-student-border bg-white px-4 py-2.5 shadow-card shrink-0 gap-3">
                      <div className="flex items-center gap-3 flex-1 min-w-[280px]">
                        <label htmlFor="active-listening-select" className="text-xs font-bold text-student-muted whitespace-nowrap flex items-center gap-1.5">
                          <span>Exercise:</span>
                        </label>
                        <div className="relative flex-1 max-w-lg">
                          <select
                            id="active-listening-select"
                            value={activeListeningSubTab}
                            onChange={(e) => {
                              const targetIdx = ALL_ACTIVE_LISTENING_TABS.findIndex((t) => t.id === e.target.value);
                              if (targetIdx > unlockedListeningExMax) return;
                              stopAudio();
                              setActiveListeningSubTab(e.target.value);
                            }}
                            className="w-full appearance-none rounded-xl border border-student-border bg-student-canvas hover:bg-white pl-3.5 pr-9 py-2 text-xs font-bold text-student-ink focus:border-student-primary focus:outline-none focus:ring-2 focus:ring-student-primary/20 transition-all cursor-pointer shadow-card"
                          >
                            <optgroup label="Foundation Exercises (Sequential Progression)">
                              {ALL_ACTIVE_LISTENING_TABS.slice(0, 3).map((tab, idx) => {
                                const isLocked = idx > unlockedListeningExMax;
                                return (
                                  <option key={tab.id} value={tab.id} disabled={isLocked}>
                                    {isLocked ? '🔒 ' : ''}{tab.label} • {tab.level}{isLocked ? ' — Locked' : ''}
                                  </option>
                                );
                              })}
                            </optgroup>
                            <optgroup label="Core & Advanced Exercises (Sequential Progression)">
                              {ALL_ACTIVE_LISTENING_TABS.slice(3, 13).map((tab, sliceIdx) => {
                                const actualIdx = sliceIdx + 3;
                                const isLocked = actualIdx > unlockedListeningExMax;
                                return (
                                  <option key={tab.id} value={tab.id} disabled={isLocked}>
                                    {isLocked ? '🔒 ' : ''}{tab.label} • {tab.level}{isLocked ? ' — Locked' : ''}
                                  </option>
                                );
                              })}
                            </optgroup>
                            <optgroup label="Video Lessons">
                              {(() => {
                                const isVideoLocked = 13 > unlockedListeningExMax;
                                return (
                                  <option value="video" disabled={isVideoLocked}>
                                    {isVideoLocked ? '🔒 ' : ''}Masterclass Video • Expert Guidance{isVideoLocked ? ' — Locked' : ''}
                                  </option>
                                );
                              })()}
                            </optgroup>
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-student-muted" />
                        </div>

                        <span
                          className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider shrink-0 hidden sm:inline-flex ${
                            currentTab.level === 'Easy'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : currentTab.level === 'Medium'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : currentTab.level === 'Med-Hard' || currentTab.level === 'Hard'
                              ? 'bg-student-soft text-student-primary border border-student-primary/25'
                              : 'bg-student-soft text-student-primary border border-student-primary/25'
                          }`}
                        >
                          {currentTab.level}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-semibold text-student-muted pr-1 hidden md:inline">
                          {currentIdx >= 0 && currentIdx < 13 ? `Exercise ${currentIdx + 1} of 13` : 'Masterclass'}
                        </span>

                        <div className="flex items-center gap-1 border-l border-student-border pl-2">
                          <button
                            type="button"
                            disabled={!hasPrev}
                            onClick={() => {
                              if (hasPrev) {
                                stopAudio();
                                setActiveListeningSubTab(ALL_ACTIVE_LISTENING_TABS[currentIdx - 1].id);
                              }
                            }}
                            className="p-1.5 rounded-lg border border-student-border text-student-muted hover:text-student-ink hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                            title="Previous Exercise"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            disabled={!hasNext}
                            onClick={() => {
                              if (hasNext) {
                                stopAudio();
                                setActiveListeningSubTab(ALL_ACTIVE_LISTENING_TABS[currentIdx + 1].id);
                              }
                            }}
                            className="p-1.5 rounded-lg border border-student-border text-student-muted hover:text-student-ink hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                            title={hasNext ? 'Next Exercise' : 'Next Exercise is locked (submit current exercise to unlock)'}
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Locked Exercise Screen Guard */}
                {(() => {
                  const ALL_ACTIVE_LISTENING_TABS = [
                    { id: 'ex1_choose', label: 'Exercise 1: Listen & Choose (Rohan)' },
                    { id: 'ex2_fill', label: 'Exercise 2: Listen & Fill Blanks (Priya)' },
                    { id: 'ex3_retell', label: 'Exercise 3: Remember & Retell (Drive)' },
                    { id: 'ex4_fill_family', label: 'Exercise 4: Listen & Fill in the Blanks' },
                    { id: 'ex5_arrange_events', label: 'Exercise 5: Listen & Arrange the Events' },
                    { id: 'ex6_identify_location', label: 'Exercise 6: Listen & Identify the Location' },
                    { id: 'ex7_telephone_conversation', label: 'Exercise 7: Listen to Telephone Conversation' },
                    { id: 'ex8_main_idea', label: 'Exercise 8: Listen & Identify Main Idea' },
                    { id: 'ex9_detect_incorrect', label: 'Exercise 9: Detect Incorrect Information' },
                    { id: 'ex10_take_notes', label: 'Exercise 10: Listen & Take Notes' },
                    { id: 'ex11_understand_problem', label: 'Exercise 11: Listen & Understand a Problem' },
                    { id: 'ex12_respond_appropriately', label: 'Exercise 12: Respond Appropriately' },
                    { id: 'ex13_reconstruct_conversation', label: 'Exercise 13: Reconstruct Conversation' },
                    { id: 'video', label: 'Masterclass Video' },
                  ];
                  const currentIdx = ALL_ACTIVE_LISTENING_TABS.findIndex((tab) => tab.id === activeListeningSubTab);
                  if (currentIdx > unlockedListeningExMax) {
                    return (
                      <div className="flex-1 min-h-0 flex flex-col items-center justify-center rounded-2xl border border-student-border bg-white p-8 text-center space-y-4">
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                          <Lock className="h-8 w-8" />
                        </div>
                        <div className="space-y-1 max-w-md">
                          <h3 className="text-base font-bold text-student-ink">This Exercise is Locked</h3>
                          <p className="text-xs text-student-muted">
                            Complete and submit previous exercises in sequence to unlock {ALL_ACTIVE_LISTENING_TABS[currentIdx]?.label || 'this exercise'}.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            stopAudio();
                            setActiveListeningSubTab(ALL_ACTIVE_LISTENING_TABS[unlockedListeningExMax].id);
                          }}
                          className="flex items-center gap-2 rounded-xl bg-student-primary px-5 py-2.5 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs transition-all cursor-pointer"
                        >
                          <span>Go to Current Exercise ({ALL_ACTIVE_LISTENING_TABS[unlockedListeningExMax].label})</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  }
                  return null;
                })()}

                {/* Exercise 1: Listen and Choose (Rohan) */}
                {activeListeningSubTab === 'ex1_choose' && (() => {
                  const ex1 = ACTIVE_LISTENING_LAB_DATA.exercise1;
                  const answeredCount = Object.keys(ex1SelectedAnswers).length;
                  const correctCount = ex1.questions.filter((q) => ex1SelectedAnswers[q.id] === q.correctIndex).length;

                  return (
                    <div className="flex-1 min-h-0 overflow-y-auto rounded-2xl border border-student-border bg-white p-6 shadow-card space-y-6">
                      {/* Header + Audio Player Bar */}
                      <div className="space-y-4 pb-4 border-b border-student-border">
                        <div className="flex items-center justify-between">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="rounded-md bg-student-soft px-2 py-0.5 text-[10px] font-bold text-student-primary">
                                SPEAKER: ROHAN • A2
                              </span>
                              <span className="text-xs text-student-muted">{ex1.subtitle}</span>
                            </div>
                            <h2 className="text-lg font-bold text-student-ink">{ex1.title}</h2>
                            <p className="text-xs text-student-muted">{ex1.instruction}</p>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setShowListeningTranscript(!showListeningTranscript)}
                              className="flex items-center gap-1.5 rounded-lg border border-student-border px-3 py-1.5 text-xs font-semibold text-student-muted hover:bg-slate-50 transition-colors"
                            >
                              {showListeningTranscript ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                              <span>{showListeningTranscript ? 'Hide Transcript' : 'Show Transcript'}</span>
                            </button>
                          </div>
                        </div>

                        {/* Audio Bar */}
                        <div className="rounded-xl border border-student-border bg-slate-50 p-3.5 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                if (isPlayingAudio) stopAudio();
                                else playAudio(ex1.passage);
                              }}
                              className="flex items-center gap-2 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs transition-all"
                            >
                              {isPlayingAudio ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                              <span>{isPlayingAudio ? 'Pause Narration' : 'Play Rohan\'s Audio'}</span>
                            </button>

                            <span className="text-xs text-student-muted">Listen carefully to Rohan describing his daily routine.</span>
                          </div>

                          <div className="flex items-center gap-1 rounded-lg bg-white border border-student-border p-0.5 text-[11px] font-semibold text-student-muted">
                            {(['0.75×', '1×', '1.25×'] as const).map((spd) => (
                              <button
                                key={spd}
                                type="button"
                                onClick={() => setAudioSpeed(spd)}
                                className={`rounded px-1.5 py-0.5 transition-all ${audioSpeed === spd ? 'bg-student-primary font-bold text-white shadow-card' : 'hover:text-student-ink'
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
                          const isChosen = typeof chosen === 'number';

                          return (
                            <div key={q.id} className="rounded-xl border border-student-border bg-white p-4 space-y-3 shadow-card">
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-bold uppercase text-student-primary">Question {q.id}</span>
                                {ex1Submitted ? (
                                  <span className={`text-[11px] font-bold ${chosen === q.correctIndex ? 'text-emerald-600' : 'text-rose-600'}`}>
                                    {chosen === q.correctIndex ? '✓ Correct' : '✗ Incorrect'}
                                  </span>
                                ) : isChosen ? (
                                  <span className="text-[11px] font-semibold text-student-primary bg-student-soft px-2 py-0.5 rounded">
                                    Answered
                                  </span>
                                ) : null}
                              </div>
                              <h4 className="text-sm font-bold text-student-ink">{q.question}</h4>

                              <div className="space-y-2">
                                {q.options.map((opt, oIdx) => {
                                  const isSelected = chosen === oIdx;
                                  const isCorrect = oIdx === q.correctIndex;
                                  let style = 'border-student-border bg-slate-50/60 hover:border-student-primary/60 text-student-ink';

                                  if (ex1Submitted) {
                                    if (isCorrect) style = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-bold';
                                    else if (isSelected) style = 'border-rose-500 bg-rose-50 text-rose-950';
                                    else style = 'border-student-border bg-slate-50 text-slate-400 opacity-60';
                                  } else if (isSelected) {
                                    style = 'border-student-primary bg-student-soft text-student-primary font-bold shadow-card ring-1 ring-student-primary/30';
                                  }

                                  return (
                                    <button
                                      key={opt}
                                      type="button"
                                      disabled={ex1Submitted}
                                      onClick={() => setEx1SelectedAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                                      className={`flex w-full items-center justify-between rounded-lg border p-2.5 text-xs text-left transition-all ${style}`}
                                    >
                                      <span>{opt}</span>
                                      {ex1Submitted ? (
                                        <>
                                          {isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                                          {isSelected && !isCorrect && <XCircle className="h-4 w-4 text-rose-600" />}
                                        </>
                                      ) : (
                                        <div className={`h-4 w-4 rounded-full border flex items-center justify-center transition-all ${
                                          isSelected ? 'border-student-primary bg-student-primary' : 'border-slate-300 bg-white'
                                        }`}>
                                          {isSelected && <div className="h-1.5 w-1.5 rounded-full bg-white" />}
                                        </div>
                                      )}
                                    </button>
                                  );
                                })}
                              </div>

                              {ex1Submitted && (
                                <p className="text-[11px] text-blue-900 bg-blue-50/70 p-2.5 rounded-lg border border-blue-200 leading-relaxed">
                                  💡 {q.explanation}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Footer Score Bar */}
                      <div className="rounded-xl border border-student-border bg-slate-50 p-4 flex items-center justify-between">
                        <div className="space-y-0.5">
                          <span className="text-xs font-bold text-student-ink">
                            Progress: {answeredCount} of {ex1.questions.length} answered
                          </span>
                          {ex1Submitted ? (
                            <p className="text-[11px] font-bold text-emerald-700">
                              Score: {correctCount} / {ex1.questions.length} ({Math.round((correctCount / ex1.questions.length) * 100)}%)
                            </p>
                          ) : (
                            <p className="text-[11px] text-student-muted">
                              Select an answer for each question, then click Submit to verify.
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEx1SelectedAnswers({});
                              setEx1Submitted(false);
                              stopAudio();
                            }}
                            className="rounded-lg border border-student-border px-3 py-1.5 text-xs font-semibold text-student-muted hover:bg-white transition-colors"
                          >
                            Reset
                          </button>

                          <button
                            type="button"
                            disabled={answeredCount < ex1.questions.length || ex1Submitted}
                            onClick={handleSaveActiveListeningEx1}
                            className={`flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold shadow-xs transition-all ${
                              ex1Submitted
                                ? 'bg-emerald-600 text-white cursor-default'
                                : 'bg-student-primary text-white hover:bg-student-primary-hover disabled:opacity-40'
                            }`}
                          >
                            <CheckCheck className="h-3.5 w-3.5" />
                            <span>{ex1Submitted ? '✓ Submitted & Saved' : 'Submit Answers'}</span>
                          </button>

                          {ex1Submitted && (
                            <button
                              type="button"
                              onClick={() => {
                                stopAudio();
                                setActiveListeningSubTab('ex2_fill');
                              }}
                              className="flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs transition-all animate-in fade-in"
                              title="Start Next Exercise (Exercise 2: Listen & Fill Blanks)"
                            >
                              <span>Next Exercise</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          )}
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
                    <div className="flex-1 min-h-0 overflow-y-auto rounded-2xl border border-student-border bg-white p-6 shadow-card space-y-6">
                      {/* Header + Audio Player */}
                      <div className="space-y-4 pb-4 border-b border-student-border">
                        <div className="flex items-center justify-between">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="rounded-md bg-student-soft px-2 py-0.5 text-[10px] font-bold text-student-primary">
                                NARRATOR: PRIYA • A2 CLOZE
                              </span>
                              <span className="text-xs text-student-muted">{ex2.subtitle}</span>
                            </div>
                            <h2 className="text-lg font-bold text-student-ink">{ex2.title}</h2>
                            <p className="text-xs text-student-muted">{ex2.instruction}</p>
                          </div>

                          <button
                            type="button"
                            onClick={() => setShowListeningTranscript(!showListeningTranscript)}
                            className="flex items-center gap-1.5 rounded-lg border border-student-border px-3 py-1.5 text-xs font-semibold text-student-muted hover:bg-slate-50 transition-colors"
                          >
                            {showListeningTranscript ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                            <span>{showListeningTranscript ? 'Hide Transcript' : 'Show Transcript'}</span>
                          </button>
                        </div>

                        {/* Audio Bar */}
                        <div className="rounded-xl border border-student-border bg-slate-50 p-3.5 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                if (isPlayingAudio) stopAudio();
                                else playAudio(ex2.passage);
                              }}
                              className="flex items-center gap-2 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs transition-all"
                            >
                              {isPlayingAudio ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                              <span>{isPlayingAudio ? 'Pause Narration' : 'Play Priya\'s Audio'}</span>
                            </button>

                            <span className="text-xs text-student-muted">Listen to Priya's Sunday story and type the exact missing words.</span>
                          </div>

                          <div className="flex items-center gap-1 rounded-lg bg-white border border-student-border p-0.5 text-[11px] font-semibold text-student-muted">
                            {(['0.75×', '1×', '1.25×'] as const).map((spd) => (
                              <button
                                key={spd}
                                type="button"
                                onClick={() => setAudioSpeed(spd)}
                                className={`rounded px-1.5 py-0.5 transition-all ${audioSpeed === spd ? 'bg-student-primary font-bold text-white shadow-card' : 'hover:text-student-ink'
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
                            <div key={q.id} className="rounded-xl border border-student-border bg-white p-4 space-y-2.5 shadow-card">
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-bold text-student-primary">Blank #{idx + 1}</span>
                                {ex2Checked && (
                                  <span className={`font-bold flex items-center gap-1 ${isCorrect ? 'text-emerald-600' : 'text-rose-600'}`}>
                                    {isCorrect ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                                    {isCorrect ? 'Correct' : 'Needs Correction'}
                                  </span>
                                )}
                              </div>

                              <div className="text-sm text-student-ink flex flex-wrap items-center gap-1.5 font-medium leading-relaxed">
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
                                      : 'border-student-border bg-slate-50 focus:border-student-primary focus:bg-white'
                                    }`}
                                />
                                <span>{q.promptSuffix}</span>
                              </div>

                              {ex2Checked && (
                                <div className="rounded-lg bg-slate-50 p-2.5 border border-student-border text-xs text-student-muted space-y-0.5">
                                  <p>Expected: <strong className="text-emerald-700">{q.displayAnswer}</strong></p>
                                  <p className="text-[11px] text-slate-500">{q.explanation}</p>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Footer Actions */}
                      <div className="rounded-xl border border-student-border bg-slate-50 p-4 flex items-center justify-between max-w-2xl mx-auto">
                        <div>
                          {ex2Checked ? (
                            <div className="space-y-0.5">
                              <span className="text-xs font-bold text-student-ink">
                                Completed: {ex2.questions.length} of {ex2.questions.length} blanks
                              </span>
                              <p className="text-[11px] font-bold text-emerald-700">
                                Score: {correctCount} / {ex2.questions.length} ({Math.round((correctCount / ex2.questions.length) * 100)}%)
                              </p>
                            </div>
                          ) : (
                            <span className="text-xs font-medium text-student-muted">
                              Filled: {Object.values(ex2InputAnswers).filter((v) => v.trim().length > 0).length} of {ex2.questions.length} blanks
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
                            className="rounded-lg border border-student-border px-3 py-1.5 text-xs font-semibold text-student-muted hover:bg-white transition-colors"
                          >
                            Clear All
                          </button>

                          <button
                            type="button"
                            disabled={Object.values(ex2InputAnswers).filter((v) => v.trim().length > 0).length < ex2.questions.length || ex2Checked}
                            onClick={handleCheckActiveListeningEx2}
                            className={`flex items-center gap-1.5 rounded-xl px-6 py-2 text-xs font-bold shadow-xs transition-all ${
                              ex2Checked
                                ? 'bg-emerald-600 text-white cursor-default'
                                : 'bg-student-primary text-white hover:bg-student-primary-hover disabled:opacity-40'
                            }`}
                          >
                            <CheckCheck className="h-4 w-4" />
                            <span>{ex2Checked ? '✓ Submitted & Saved' : 'Submit Answers'}</span>
                          </button>

                          {ex2Checked && (
                            <button
                              type="button"
                              onClick={() => {
                                stopAudio();
                                setActiveListeningSubTab('ex3_retell');
                              }}
                              className="flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs transition-all animate-in fade-in"
                              title="Start Next Exercise (Exercise 3: Remember & Retell)"
                            >
                              <span>Next Exercise</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          )}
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
                    <div className="flex-1 min-h-0 overflow-y-auto rounded-2xl border border-student-border bg-white p-6 shadow-card space-y-6">
                      <div className="space-y-4 pb-4 border-b border-student-border">
                        <div className="space-y-1">
                          <span className="rounded-md bg-student-soft px-2 py-0.5 text-[10px] font-bold text-student-primary">
                            COMPREHENSIVE RETELLING • SPOKEN & WRITTEN RETENTION
                          </span>
                          <h2 className="text-lg font-bold text-student-ink">{ex4.title}</h2>
                          <p className="text-xs text-student-muted">{ex4.instruction}</p>
                        </div>

                        {/* Audio Bar */}
                        <div className="rounded-xl border border-student-border bg-slate-50 p-3.5 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                if (isPlayingAudio) stopAudio();
                                else playAudio(ex4.passage);
                              }}
                              className="flex items-center gap-2 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs transition-all"
                            >
                              {isPlayingAudio ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                              <span>{isPlayingAudio ? 'Stop Recording' : 'Listen to Recording'}</span>
                            </button>
                            <span className="text-xs text-student-muted">Listen to the narrative once or twice without taking notes.</span>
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
                            <span className="text-student-muted font-medium">Your Retelling</span>
                            <div className="flex items-center gap-2">
                              <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold border ${wordStatusColor}`}>
                                {wordCount} / {ex4.recommendedWordsMin}–{ex4.recommendedWordsMax} words
                              </span>
                              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-student-muted">
                                {sentenceCount} / {ex4.minSentences}–{ex4.maxSentences} sentences
                              </span>
                            </div>
                          </div>

                          <textarea
                            value={ex3RetellText}
                            onChange={(e) => setEx3RetellText(e.target.value)}
                            rows={6}
                            placeholder="In your own words, summarize Priya's trip to the market, who she met, and what they decided to do..."
                            className="w-full rounded-xl border border-student-border bg-student-canvas p-4 text-sm text-student-ink focus:border-student-primary focus:outline-hidden leading-relaxed"
                          />
                        </div>

                        {/* Interactive Key Points Checklist */}
                        <div className="rounded-xl border border-student-border bg-slate-50 p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-student-ink">Key Points Checklist (Verify your retelling)</span>
                            <button
                              type="button"
                              onClick={() => setEx3ShowKeyPoints(!ex3ShowKeyPoints)}
                              className="text-xs text-student-primary font-semibold hover:underline"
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
                                    className="flex items-start gap-2.5 rounded-lg border border-student-border bg-white p-2.5 text-xs text-student-ink cursor-pointer hover:bg-slate-50 transition-colors"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={isChecked}
                                      onChange={(e) => setEx3CheckedPoints((prev) => ({ ...prev, [pIdx]: e.target.checked }))}
                                      className="mt-0.5 h-4 w-4 rounded-sm border-gray-300 text-student-primary focus:ring-student-primary"
                                    />
                                    <span><strong>{pt.title}:</strong> {pt.description}</span>
                                  </label>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        {/* Sample Retelling Model Reveal */}
                        <div className="rounded-xl border border-student-border bg-white p-4 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-student-ink">Benchmark Sample Retelling (Model Answer)</span>
                            <button
                              type="button"
                              onClick={() => setEx3ShowSample(!ex3ShowSample)}
                              className="text-xs text-student-primary font-semibold hover:underline flex items-center gap-1"
                            >
                              {ex3ShowSample ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                              <span>{ex3ShowSample ? 'Hide Model' : 'Reveal Model'}</span>
                            </button>
                          </div>

                          {ex3ShowSample && (
                            <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-lg border border-student-border leading-relaxed italic">
                              "{ex4.sampleRetelling}"
                            </p>
                          )}
                        </div>

                        {/* Exercise 3 Bottom Navigation */}
                        <div className="rounded-xl border border-student-border bg-slate-50 p-4 flex items-center justify-between">
                          <span className="text-xs text-student-muted">Finished retelling? Proceed to Exercise 4.</span>
                          <button
                            type="button"
                            onClick={() => {
                              stopAudio();
                              setUnlockedListeningExMax((prev) => {
                                const updated = Math.max(prev, 3);
                                if (typeof window !== 'undefined') {
                                  try {
                                    localStorage.setItem(`lab_active_listening_unlocked_${displayStudentId}`, String(updated));
                                  } catch (e) {}
                                }
                                return updated;
                              });
                              setActiveListeningSubTab('ex4_fill_family');
                            }}
                            className="flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs transition-all cursor-pointer"
                            title="Start Next Exercise (Exercise 4: Listen and Fill in the Blanks)"
                          >
                            <span>Next Exercise</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* ── EXTENDED EXERCISES (EXERCISES 4 - 13) ────────────────────────── */}
                {(() => {
                  const currentExtended = EXTENDED_ACTIVE_LISTENING_EXERCISES.find((ex) => ex.id === activeListeningSubTab);
                  if (!currentExtended) return null;

                  const currentIdx = EXTENDED_ACTIVE_LISTENING_EXERCISES.findIndex((ex) => ex.id === activeListeningSubTab);
                  const isLastExercise = currentExtended.id === 'ex13_reconstruct_conversation';
                  const nextExId =
                    currentIdx < EXTENDED_ACTIVE_LISTENING_EXERCISES.length - 1
                      ? EXTENDED_ACTIVE_LISTENING_EXERCISES[currentIdx + 1].id
                      : 'video';

                  return (
                    <ActiveListeningExerciseView
                      key={currentExtended.id}
                      exercise={currentExtended}
                      displayStudentId={displayStudentId}
                      isPlayingAudio={isPlayingAudio}
                      playAudio={playAudio}
                      stopAudio={stopAudio}
                      audioSpeed={audioSpeed}
                      setAudioSpeed={setAudioSpeed}
                      isLastExercise={isLastExercise}
                      onSaveAndExit={() => {
                        stopAudio();
                        markA2LessonDoneAndExit(
                          '09_active_listening',
                          'Active_Listening',
                          '09_reading_and_listening_lab',
                          'Reading_Listening_Lab'
                        );
                      }}
                      onSubmitSuccess={() => {
                        const unlockTabIdx = currentIdx + 4;
                        setUnlockedListeningExMax((prev) => {
                          const updated = Math.max(prev, unlockTabIdx);
                          if (typeof window !== 'undefined') {
                            try {
                              localStorage.setItem(`lab_active_listening_unlocked_${displayStudentId}`, String(updated));
                            } catch (e) {}
                          }
                          return updated;
                        });
                      }}
                      onSaveAttempt={recordStudentAttempt}
                      onNext={() => {
                        stopAudio();
                        setActiveListeningSubTab(nextExId);
                      }}
                    />
                  );
                })()}

                {/* Masterclass Video */}
                {activeListeningSubTab === 'video' && (() => {
                  const video = ACTIVE_LISTENING_LAB_DATA.video;

                  return (
                    <div className="flex-1 min-h-0 overflow-y-auto rounded-2xl border border-student-border bg-white p-6 shadow-card space-y-6">
                      <div className="space-y-1 pb-4 border-b border-student-border">
                        <span className="rounded-md bg-student-soft px-2 py-0.5 text-[10px] font-bold text-student-primary">
                          VIDEO MASTERCLASS
                        </span>
                        <h2 className="text-lg font-bold text-student-ink">{video.title}</h2>
                        <p className="text-xs text-student-muted">{video.description}</p>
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

                        {/* Video Favourite Action */}
                        <div className="flex items-center justify-between -mt-3 mb-2 px-1">
                          <span className="text-xs text-slate-500 font-medium">Masterclass Video</span>
                          <VideoFavouriteButton
                            video={{
                              id: '09_active_listening_video',
                              title: video.title || 'Active Listening Masterclass',
                              lessonTitle: 'Active Listening',
                              spaceId: '09_reading_and_listening_lab',
                              unitId: '09_active_listening',
                              videoUrl: video.primarySrc,
                              fallbackSrc: video.secondarySrc,
                              levelBadge: 'Reading & Listening Lab',
                            }}
                          />
                        </div>

                        {/* Strategy Takeaway Cards */}
                        <div className="space-y-3">
                          <h4 className="text-sm font-bold text-student-ink">Core Active Listening Disciplines</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div className="rounded-xl border border-student-border p-3.5 bg-slate-50 space-y-1">
                              <span className="text-xs font-bold text-student-primary">1. Focused Attention</span>
                              <p className="text-[11px] text-student-muted leading-relaxed">
                                Resist external distractions and eliminate subvocalization while the speaker communicates.
                              </p>
                            </div>
                            <div className="rounded-xl border border-student-border p-3.5 bg-slate-50 space-y-1">
                              <span className="text-xs font-bold text-student-primary">2. Distinguishing Core vs Filler</span>
                              <p className="text-[11px] text-student-muted leading-relaxed">
                                Identify high-value nouns, numbers, and key actions while letting small conversational fillers pass.
                              </p>
                            </div>
                            <div className="rounded-xl border border-student-border p-3.5 bg-slate-50 space-y-1">
                              <span className="text-xs font-bold text-student-primary">3. Mental Chunking</span>
                              <p className="text-[11px] text-student-muted leading-relaxed">
                                Group incoming stream data into meaningful chronological clauses rather than isolated words.
                              </p>
                            </div>
                            <div className="rounded-xl border border-student-border p-3.5 bg-slate-50 space-y-1">
                              <span className="text-xs font-bold text-student-primary">4. Accurate Retelling</span>
                              <p className="text-[11px] text-student-muted leading-relaxed">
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
          <main className="flex-1 min-h-0 overflow-y-auto p-6 flex flex-col justify-between gap-4 bg-student-canvas">
            {/* Top Subheader */}
            <div className="flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setActiveTab('dashboard');
                }}
                className="flex items-center gap-2 text-xs font-semibold text-student-muted hover:text-student-ink transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to dashboard
              </button>
              <span className="text-xs text-student-muted">Your progress is saved automatically</span>
            </div>

            {/* Lesson Title Banner */}
            <div className="flex items-center justify-between rounded-xl border border-student-border bg-white px-5 py-3 shadow-card shrink-0">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-student-soft px-2.5 py-0.5 text-[10px] font-bold text-student-primary">
                    {currentSpace.tag.toUpperCase()}
                  </span>
                  <span className="text-xs font-medium text-student-muted">
                    {activeUnitTitle || currentSpace.pickup.unit}
                  </span>
                </div>
                <h1 className="text-lg font-bold tracking-tight text-student-ink">
                  {activeLessonTitle || currentSpace.pickup.lesson}
                </h1>
              </div>

              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setActiveTab('dashboard');
                }}
                className="flex items-center gap-2 rounded-xl border border-student-border px-4 py-2 text-xs font-bold text-student-ink hover:bg-slate-50 transition-colors"
              >
                <span>Save & exit</span>
              </button>
            </div>

            {/* 2-Column Lesson Workspace */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 flex-1 min-h-0">
              {/* Left 2 Cols: The Interactive Exercise */}
              <div className="lg:col-span-2 rounded-2xl border border-student-border bg-white p-5 shadow-card flex flex-col justify-between min-h-0">
                {/* Progress Header */}
                <div className="space-y-2 shrink-0">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <div className="flex items-center gap-2 text-student-primary">
                      <Headphones className="h-4 w-4" />
                      <span className="tracking-wide">
                        {currentSpace.pickup.category.toUpperCase()}
                      </span>
                    </div>
                    <span className="text-student-muted font-medium text-xs">
                      {currentSpace.pickup.questionProgress}
                    </span>
                  </div>

                  {/* 10-Segment Progress Bar */}
                  <div className="grid grid-cols-10 gap-1.5">
                    <div className="h-2 rounded-full bg-student-primary" />
                    <div className="h-2 rounded-full bg-student-primary" />
                    <div className="h-2 rounded-full bg-student-primary" />
                    <div className="h-2 rounded-full bg-student-primary" />
                    <div className="h-2 rounded-full bg-student-border" />
                    <div className="h-2 rounded-full bg-student-border" />
                    <div className="h-2 rounded-full bg-student-border" />
                    <div className="h-2 rounded-full bg-student-border" />
                    <div className="h-2 rounded-full bg-student-border" />
                    <div className="h-2 rounded-full bg-student-border" />
                  </div>
                </div>

                {/* Question Prompt */}
                <div className="shrink-0 my-1">
                  <h2 className="text-base font-bold text-student-ink">{currentQuestion.prompt}</h2>
                  <p className="text-xs text-student-muted">{currentQuestion.subPrompt}</p>
                </div>

                {/* Audio Player Card */}
                <div className="rounded-xl border border-student-border bg-student-canvas p-3 space-y-2 shrink-0 my-1">
                  <div className="flex items-center gap-4">
                    {/* Play Button */}
                    <button
                      type="button"
                      onClick={() => setIsPlayingAudio(!isPlayingAudio)}
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-student-primary text-white shadow-card hover:bg-student-primary-hover transition-all shrink-0"
                    >
                      {isPlayingAudio ? (
                        <Pause className="h-4 w-4 fill-white" />
                      ) : (
                        <Play className="h-4 w-4 fill-white ml-0.5" />
                      )}
                    </button>

                    {/* Waveform Visualization */}
                    <div className="flex-1 space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-student-muted">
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
                            className={`flex-1 rounded-full transition-all ${i < 16 ? 'bg-student-primary' : 'bg-student-border'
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
                        className="rounded-lg border border-student-border bg-white px-2.5 py-1 text-xs font-bold text-student-ink hover:bg-slate-100"
                      >
                        {audioSpeed}
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsMuted(!isMuted)}
                        className="rounded-lg p-1.5 text-student-muted hover:bg-slate-200"
                      >
                        {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Sentence with blank */}
                <div className="rounded-xl border border-student-border bg-white p-3 text-center shrink-0">
                  <p className="text-sm font-medium text-student-ink">
                    {currentQuestion.sentenceTemplate}
                    <span className="inline-block min-w-32 border-b-2 border-dashed border-student-primary px-2 py-0.5 font-bold text-student-primary">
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
                    let style = 'border-student-border hover:border-slate-300 bg-white';
                    if (isSelected) {
                      if (answerChecked) {
                        style = opt.correct
                          ? 'border-student-primary bg-student-soft'
                          : 'border-red-500 bg-red-50';
                      } else {
                        style = 'border-student-primary bg-student-soft/40 shadow-xs';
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
                              ? 'bg-student-primary text-white'
                              : 'bg-slate-100 text-student-muted'
                            }`}
                        >
                          {opt.key}
                        </span>
                        <span className="text-xs font-bold text-student-ink">{opt.text}</span>
                        {answerChecked && isSelected && (
                          <span className="ml-auto">
                            {opt.correct ? (
                              <CheckCircle2 className="h-4 w-4 text-student-primary" />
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
                <div className="flex items-center justify-between border-t border-student-border pt-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowHint(!showHint)}
                    className="flex items-center gap-1.5 text-xs font-semibold text-student-muted hover:text-student-primary"
                  >
                    <Lightbulb className="h-4 w-4" />
                    <span>Need a hint?</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!selectedAnswer}
                      onClick={() => setAnswerChecked(true)}
                      className="rounded-xl bg-student-primary px-5 py-2 text-xs font-bold text-white shadow-card hover:bg-student-primary-hover disabled:opacity-50 transition-all"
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
                <div className="rounded-2xl border border-student-border bg-white p-4 space-y-2 shrink-0 shadow-card">
                  <h3 className="text-xs font-bold text-student-ink">In this lesson</h3>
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
                            ? 'bg-student-soft text-student-primary font-bold'
                            : step.done
                              ? 'text-student-primary'
                              : 'text-student-muted'
                          }`}
                      >
                        {step.done ? (
                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                        ) : step.active ? (
                          <Play className="h-2.5 w-2.5 fill-student-primary" />
                        ) : (
                          <span className="h-1.5 w-1.5 rounded-full bg-slate-300 ml-1 mr-0.5" />
                        )}
                        <span>{step.title}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Listening Tip */}
                <div className="rounded-2xl border border-student-border bg-student-soft p-3.5 space-y-1 shrink-0 shadow-card">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-student-primary">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Listening tip</span>
                  </div>
                  <p className="text-[11px] text-student-primary/90 leading-snug">
                    {currentQuestion.listeningTip}
                  </p>
                </div>

                {/* Student Notebook */}
                <div className="rounded-2xl border border-student-border bg-white p-4 flex flex-col justify-between flex-1 min-h-0 shadow-card">
                  <div className="flex items-center justify-between shrink-0 pb-1">
                    <h3 className="text-xs font-bold text-student-ink">My notebook</h3>
                    <button
                      type="button"
                      onClick={() => setIsAddingNote(true)}
                      className="flex items-center gap-1 text-xs font-bold text-student-primary hover:underline"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add note</span>
                    </button>
                  </div>

                  <div className="flex-1 min-h-0 overflow-y-auto space-y-1.5 my-1 pr-1">
                    {notes.map((note, i) => (
                      <div
                        key={i}
                        className="rounded-lg bg-slate-50 p-2 text-xs text-student-ink border border-student-border/60"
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
                          className="w-full rounded-md border border-student-primary p-2 text-xs outline-hidden resize-none"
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
                            className="rounded bg-student-primary px-2.5 py-1 text-xs font-bold text-white"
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

      {/* Help & Learning Support Modal */}
      <HelpAndSupportModal
        isOpen={isHelpModalOpen}
        onClose={() => setIsHelpModalOpen(false)}
      />
    </div>
  );
}

