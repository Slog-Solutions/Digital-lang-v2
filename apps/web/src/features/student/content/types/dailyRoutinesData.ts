// Types only, copied from apps/web/src/features/student/dailyRoutinesData.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface DailyRoutineActivity {
  id: string;
  title: string;
  sentence: string;
  icon: string;
  imageUrl: string;
  alt: string;
}

export interface TimeExpressionItem {
  expression: string;
  example: string;
}

export interface WordBankCategory {
  category: string;
  icon: string;
  items: string[];
}

export interface DailyRoutinesLessonData {
  header: {
    level: string;
    unitName: string;
    displayName: string;
    badge: string;
  };
  learningObjectives: string;
  video: {
    id: string;
    title: string;
    filename: string;
    description: string;
    primarySrc: string;
    secondarySrc: string;
    fallbackSrc: string;
  };
  section1: {
    id: string;
    title: string;
    subtitle: string;
    activities: DailyRoutineActivity[];
  };
  section2: {
    id: string;
    title: string;
    instruction: string;
    passageTitle: string;
    passageText: string;
    timeExpressionsTitle: string;
    timeExpressions: TimeExpressionItem[];
  };
  section3: {
    id: string;
    title: string;
    subtitle: string;
    activities: DailyRoutineActivity[];
  };
  section4: {
    id: string;
    title: string;
    subtitle: string;
    prompt: string;
    minWords: number;
    maxWords: number;
    recommendedSentences: number;
    wordBank: WordBankCategory[];
    sampleRoutine: string;
  };
}

export type RoutineTimePeriod = 'morning' | 'afternoon' | 'evening' | 'night';

export interface RoutinePresetData {
  id: RoutineTimePeriod;
  label: string;
  emoji: string;
  title: string;
  subtitle: string;
  prompt: string;
  placeholder: string;
  sampleRoutine: string;
  wordBank: {
    category: string;
    icon: string;
    items: string[];
  }[];
}

export interface MorningRoutineCheckResult {
  isRoutine: boolean;
  verdict: string;
  confidenceScore: number;
  detectedActivities: string[];
  detectedTimeExpressions: string[];
  reason: string;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface DailyRoutinesDataContent {
  DAILY_ROUTINES_DATA: DailyRoutinesLessonData;
  ROUTINE_PRESETS: Record<RoutineTimePeriod, RoutinePresetData>;
}
