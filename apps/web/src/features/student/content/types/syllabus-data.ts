// Types only, copied from apps/web/src/features/student/syllabus-data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.
export * from './reading-listening-data';

export interface SyllabusNodeItem {
  id: string;
  name: string;
  displayName: string;
  type: 'folder' | 'lesson' | 'exercise' | 'resource';
  description?: string;
  action?: {
    type: string;
    [key: string]: any;
  } | null;
  objectives?: string[];
  children?: SyllabusNodeItem[];
}

export interface SyllabusSpace {
  id: string;
  slug: string;
  sidebarLabel: string;
  displayName: string;
  tag: string;
  cefr: string;
  description: string;
  iconType: 'check' | 'book' | 'lock' | 'audio' | 'music' | 'headphones' | 'notebook' | 'chart' | 'sparkles';
  totalItems: number;
  totalLessons: number;
  totalExercises: number;
  completedCount: number;
  progressPercent: number;
  averageScore: number | null;
  recentTestName?: string;
  recentGrade?: string;
  timeSpentMinutes: number;
  pickup: {
    unit: string;
    lesson: string;
    category: string;
    timeEstimate: string;
    questionProgress: string;
    description: string;
  };
  units: SyllabusNodeItem[];
}

export interface StudentScoreRecord {
  attemptId: string;
  studentId: string;
  studentName: string;
  testId: string;
  unitId: string;
  folderId: string;
  testName: string;
  testCategory: string;
  score: number;
  total: number;
  percentage: number;
  grade: string;
  difficulty: string;
  timeSpentSeconds: number;
  timestamp: number;
  formattedDate: string;
  recommendations?: string;
  teacherNotes?: string;
  teacherNotesDate?: string | null;
  recommendedReviewUnit?: string;
}

export interface ReadingSentence {
  id: number;
  en: string;
  hi: string;
  levelId: number;
  levelTitle: string;
  levelShortName: string;
  levelBadge: string;
}

export interface ReadingLevel {
  levelId: number;
  title: string;
  shortName: string;
  badge: string;
  rangeText: string;
  description: string;
  icon: string;
  sentences: ReadingSentence[];
}

export interface StoryVocabulary {
  word: string;
  hindi: string;
}

export interface StoryQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ParagraphStory {
  id: string;
  storyNumber: number;
  title: string;
  hindiTitle: string;
  icon: string;
  image?: string;
  imageAlt?: string;
  englishParagraphs: string[];
  hindiParagraphs: string[];
  englishMoral: string;
  hindiMoral: string;
  vocabulary: StoryVocabulary[];
  quiz: StoryQuizQuestion[];
}

export interface TenseQuizQuestion {
  id: number;
  number: number;
  section: string;
  question: string;
  options: string[];
  correctAnswer: string;
  correctIndex: number;
  explanation: string;
}

export interface TenseQuizSection {
  id: string;
  title: string;
  range: string;
  marks: number;
  startIdx: number;
  endIdx: number;
  description: string;
}

export interface TenseWiseQuizzesData {
  id: string;
  title: string;
  subtitle: string;
  unitId: string;
  timeLimitMinutes: number;
  timeLimitSeconds: number;
  totalMarks: number;
  passingScore: number;
  sections: TenseQuizSection[];
  questions: TenseQuizQuestion[];
}

export interface TenseMicroQuizItem {
  id: string;
  question: string;
  verb?: string;
  level?: string;
  options: string[];
  answer: string;
  explanation: string;
  [key: string]: any;
}

export interface TenseReference {
  id: string;
  name: string;
  category: string;
  lessonId: number;
  lessonTitle: string;
  formula: string;
  usage: string;
  keywords: string[];
  commonMistakes: string[];
  summary: string;
  quiz: TenseMicroQuizItem[];
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface SyllabusDataContent {
  TENSE_WISE_QUIZZES_DATA: TenseWiseQuizzesData;
  TENSES_DATABASE: TenseReference[];
  PRE_A1_STORIES: ParagraphStory[];
  SENTENCE_READING_DATA: {
  ALL_SENTENCES: ReadingSentence[];
  SENTENCE_READING_LEVELS: ReadingLevel[];
};
  STUDENT_SCORE_RECORDS: StudentScoreRecord[];
  DATABASE_SYLLABUS_SPACES: SyllabusSpace[];
}
