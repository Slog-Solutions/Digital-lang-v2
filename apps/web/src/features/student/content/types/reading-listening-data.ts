// Types only, copied from apps/web/src/features/student/reading-listening-data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface SpeedReadingQuestion {
  id: number;
  question: string;
  questionHi?: string;
  options: string[];
  optionsHi?: string[];
  correctIndex: number;
  correctLetter?: string;
  explanation: string;
  explanationHi?: string;
}

export interface SpeedReadingExercise {
  id: string;
  number: number;
  level: string;
  levelCode: 'easy' | 'medium' | 'advanced';
  title: string;
  titleHi?: string;
  badge: string;
  durationMinutes: number;
  durationSeconds: number;
  instruction: string;
  instructionHi?: string;
  passage: string;
  passageHi?: string;
  questions: SpeedReadingQuestion[];
}

export interface SpeedReadingBenchmark {
  range: string;
  label: string;
  desc: string;
}

export interface SpeedReadingCustomLevel {
  id: string;
  number: number;
  level: string;
  title: string;
  badge: string;
  instruction: string;
  defaultSampleText: string;
  benchmarks: SpeedReadingBenchmark[];
}

export interface ReadUpSpeedUpData {
  unitId: string;
  title: string;
  subtitle: string;
  labBreadcrumb: string;
  exercises: SpeedReadingExercise[];
  customLevel: SpeedReadingCustomLevel;
}

export interface ActiveListeningHeader {
  folderId: string;
  folderName: string;
  unitId: string;
  unitName: string;
  displayName: string;
  badge: string;
  learningObjectives: string;
}

export interface ActiveListeningMCQQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  correctText: string;
  explanation: string;
}

export interface ActiveListeningClozeQuestion {
  id: number;
  promptPrefix: string;
  promptSuffix: string;
  acceptedAnswers: string[];
  displayAnswer: string;
  explanation: string;
}

export interface ActiveListeningExercise1 {
  id: string;
  title: string;
  subtitle: string;
  instruction: string;
  passage: string;
  questions: ActiveListeningMCQQuestion[];
}

export interface ActiveListeningExercise2 {
  id: string;
  title: string;
  subtitle: string;
  instruction: string;
  narratorLabel: string;
  passage: string;
  questions: ActiveListeningClozeQuestion[];
}

export interface ActiveListeningKeyPoint {
  id: string;
  title: string;
  description: string;
  keywords: string[];
}

export interface ActiveListeningExercise4 {
  id: string;
  title: string;
  subtitle: string;
  instruction: string;
  narratorLabel: string;
  passage: string;
  activityTitle: string;
  activityPrompt: string;
  minSentences: number;
  maxSentences: number;
  recommendedWordsMin: number;
  recommendedWordsMax: number;
  keyPoints: ActiveListeningKeyPoint[];
  sampleRetelling: string;
}

export interface ActiveListeningVideo {
  id: string;
  title: string;
  filename: string;
  description: string;
  primarySrc: string;
  secondarySrc: string;
  fallbackSrc: string;
}

export interface ActiveListeningLabData {
  header: ActiveListeningHeader;
  video: ActiveListeningVideo;
  exercise1: ActiveListeningExercise1;
  exercise2: ActiveListeningExercise2;
  exercise4: ActiveListeningExercise4;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface ReadingListeningDataContent {
  READ_UP_SPEED_UP_DATA: ReadUpSpeedUpData;
  ACTIVE_LISTENING_LAB_DATA: ActiveListeningLabData;
}
